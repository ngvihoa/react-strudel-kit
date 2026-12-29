import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { chromium, expect } from '@playwright/test'
import { preview } from 'vite'
import { installOutputProbe } from './audio-contract-checks.mjs'

// Keep forced collections out of the continuous, real-time hour test.
const pkg = JSON.parse(readFileSync('artifacts/package-validation.json', 'utf8'))
const bytes = readFileSync(resolve('artifacts', pkg.filename))
assert.equal(pkg.sourceDirty, false)
assert.equal(pkg.installSource, 'tarball')
assert.equal(pkg.integrity, 'sha512-' + createHash('sha512').update(bytes).digest('base64'))
assert.equal(pkg.consumer, 'consumer-' + createHash('sha1').update(bytes).digest('hex'))
const server = await preview({
  root: resolve('artifacts', pkg.consumer), configFile: false,
  preview: { host: '127.0.0.1', port: 0 },
})
const results = { sourceCommit: pkg.sourceCommit, integrity: pkg.integrity, rows: [], errors: [] }
let browser
try {
  browser = await chromium.launch({ args: ['--mute-audio'] })
  results.browser = browser.version()
  for (const probe of [false, true]) {
    const page = await browser.newPage()
    page.on('pageerror', error => results.errors.push(error.message))
    if (probe) await installOutputProbe(page)
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Performance.enable')
    await page.goto('http://127.0.0.1:' + server.httpServer.address().port)
    const measure = async iteration => {
      await cdp.send('HeapProfiler.collectGarbage')
      const { usedSize, embedderHeapUsedSize, backingStorageSize } = await cdp.send('Runtime.getHeapUsage')
      const { metrics } = await cdp.send('Performance.getMetrics')
      const counters = Object.fromEntries(metrics.filter(({ name }) =>
        ['Nodes', 'Documents', 'JSEventListeners', 'AudioHandlers'].includes(name)
      ).map(({ name, value }) => [name, value]))
      results.rows.push({ probe, iteration, usedSize, embedderHeapUsedSize, backingStorageSize, ...counters })
      writeFileSync('artifacts/audio-memory.json', JSON.stringify(results, null, 2))
    }
    await page.getByRole('button', { name: 'High tone' }).click()
    await expect(page.getByLabel('Playback')).toHaveText('playing')
    await page.getByRole('button', { name: 'Stop' }).click()
    await expect(page.getByLabel('Playback')).toHaveText('idle')
    for (let i = 0; i < 200; i++) {
      if (i % 25 === 0) await measure(i)
      await page.evaluate(async () => {
        const pause = ms => new Promise(resolve => setTimeout(resolve, ms))
        const click = name => Array.from(document.querySelectorAll('button')).find(el => el.textContent === name).click()
        const check = async status => {
          const playback = document.querySelector('[aria-label="Playback"]')
          const deadline = performance.now() + 5000
          while (playback.textContent !== status) {
            if (performance.now() > deadline || playback.textContent === 'error') throw Error('Expected ' + status)
            await pause(20)
          }
        }
        for (const name of ['High tone', 'Silent pattern', 'High tone']) {
          click(name)
          await pause(100)
          await check('playing')
          if (name === 'High tone') {
            click('Master half')
            click('Master full')
            click('Update')
            await pause(40)
          }
          click('Stop')
          await pause(40)
          await check('idle')
        }
      })
    }
    await measure(200)
    await page.waitForTimeout(12000)
    await measure('settled')
    await page.close()
    assert.deepEqual(results.errors, [])
  }
} finally {
  await browser?.close()
  await server.close()
}
