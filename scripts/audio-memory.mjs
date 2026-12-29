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
const profile = process.argv.includes('--profile')
const output = `artifacts/audio-${profile ? 'profile' : 'memory'}-${pkg.version}.json`
const results = { sourceCommit: pkg.sourceCommit, integrity: pkg.integrity, rows: [], errors: [] }

// Save aggregate counts and shallow sizes only. Discard the raw heap after each measurement.
async function census(cdp) {
  const chunks = []
  const receive = ({ chunk }) => chunks.push(chunk)
  cdp.on('HeapProfiler.addHeapSnapshotChunk', receive)
  try {
    await cdp.send('HeapProfiler.takeHeapSnapshot', { reportProgress: false })
  } finally {
    cdp.off('HeapProfiler.addHeapSnapshotChunk', receive)
  }
  const { snapshot, nodes, strings } = JSON.parse(chunks.join(''))
  const fields = snapshot.meta.node_fields
  const type = fields.indexOf('type')
  const name = fields.indexOf('name')
  const size = fields.indexOf('self_size')
  const groups = {}
  for (let i = 0; i < nodes.length; i += fields.length) {
    const kind = snapshot.meta.node_types[type][nodes[i + type]]
    const key = ['native', 'object'].includes(kind) ? kind + '/' + strings[nodes[i + name]] : kind
    const entry = groups[key] ??= { count: 0, bytes: 0 }
    entry.count++
    entry.bytes += nodes[i + size]
  }
  return groups
}
let browser
try {
  browser = await chromium.launch({ args: ['--mute-audio'] })
  results.browser = browser.version()
  for (const probe of profile ? [true] : [false, true]) {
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
      const groups = profile ? await census(cdp) : undefined
      results.rows.push({ probe, iteration, usedSize, embedderHeapUsedSize, backingStorageSize, ...counters, groups })
      writeFileSync(output, JSON.stringify(results, null, 2))
    }
    await page.getByRole('button', { name: 'High tone' }).click()
    await expect(page.getByLabel('Playback')).toHaveText('playing')
    await page.getByRole('button', { name: 'Stop' }).click()
    await expect(page.getByLabel('Playback')).toHaveText('idle')
    const iterations = profile ? 750 : 200
    for (let i = 0; i < iterations; i++) {
      if (profile && [50, 250, 500].includes(i)) {
        await page.waitForTimeout(23000)
        await measure(i)
      }
      if (!profile && i % 25 === 0) await measure(i)
      await page.evaluate(async profile => {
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
        for (const name of [profile ? 'Long tone' : 'High tone', 'Silent pattern', 'High tone']) {
          click(name)
          await pause(profile ? 300 : 100)
          await check('playing')
          if (name !== 'Silent pattern') {
            click('Master half')
            click('Master full')
            click('Update')
            await pause(profile ? 250 : 40)
          }
          click('Stop')
          await pause(40)
          await check('idle')
        }
      }, profile)
    }
    if (!profile) await measure(iterations)
    await page.waitForTimeout(profile ? 23000 : 12000)
    await measure(profile ? iterations : 'settled')
    await page.close()
    assert.deepEqual(results.errors, [])
  }
} finally {
  await browser?.close()
  await server.close()
}
