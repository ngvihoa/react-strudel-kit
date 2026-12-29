import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { chromium, expect, firefox, webkit } from '@playwright/test'
import { preview } from 'vite'
import { checkOutputContract, installOutputProbe } from './audio-contract-checks.mjs'

const mode = process.argv[2] ?? 'matrix'
assert(['matrix', 'smoke', 'hour'].includes(mode), 'Expected matrix, smoke or hour')
const artifacts = resolve('artifacts')
const pkg = JSON.parse(readFileSync(join(artifacts, 'package-validation.json'), 'utf8'))
assert.equal(pkg.sourceDirty, false)
assert.equal(pkg.installSource, 'tarball')
const bytes = readFileSync(join(artifacts, pkg.filename))
assert.equal(pkg.integrity, 'sha512-' + createHash('sha512').update(bytes).digest('base64'))
assert.equal(pkg.consumer, 'consumer-' + createHash('sha1').update(bytes).digest('hex'))
const server = await preview({
  root: join(artifacts, pkg.consumer), configFile: false, logLevel: 'warn',
  preview: { host: '127.0.0.1', port: 0 },
})
const url = 'http://127.0.0.1:' + server.httpServer.address().port
const report = { mode, package: pkg, started: new Date().toISOString(), platform: process.platform, browsers: [] }
const selected = process.argv[3]
const suffix = '-' + [pkg.version, mode === 'matrix' && process.platform, selected].filter(Boolean).join('-')
const save = () => writeFileSync(join(artifacts, 'audio-' + mode + suffix + '.json'), JSON.stringify(report, null, 2) + '\n')

async function run(type) {
  const row = { engine: type.name(), errors: [], samples: [], status: 'running' }
  report.browsers.push(row)
  let browser, page
  try {
    browser = await type.launch({
      args: type === chromium ? ['--mute-audio'] : [],
      executablePath: type === webkit ? process.env.PLAYWRIGHT_WEBKIT_EXECUTABLE_PATH : undefined,
    })
    row.version = browser.version()
    page = await browser.newPage()
    page.setDefaultTimeout(10000)
    page.on('pageerror', error => row.errors.push(error.message))
    if (!await page.evaluate(() => typeof AudioContext === 'function')) {
      row.status = 'unavailable'
      row.errors.push('This browser build does not expose Web Audio')
      process.exitCode = 1
      return
    }
    await installOutputProbe(page)
    await page.goto(url)
    const click = name => page.getByRole('button', { name, exact: true }).click()
    const status = async value => {
      const playback = page.getByLabel('Playback')
      await expect(playback).toHaveText(new RegExp(`^(${value}|error)$`))
      if (await playback.textContent() === 'error') throw new Error(await page.getByRole('alert').textContent())
    }
    const rms = () => page.evaluate(() => window.__outputSpec.rms())
    const audible = () => expect.poll(rms).toBeGreaterThan(0.0001)
    const silent = () => expect.poll(rms).toBeLessThan(0.00001)
    const snapshot = () => page.evaluate(() => {
      const probe = window.__outputSpec
      return { contexts: probe.contexts(), outputs: probe.active(), connections: probe.connections(), sources: probe.sources() }
    })
    const checkStop = async () => {
      await click('Stop')
      await status('idle')
      const stopped = await snapshot()
      assert.equal(stopped.outputs, 0, 'Output still connected after Stop')
      await silent()
      // Include even zero-gain timer connections in the post-Stop cleanup check.
      if (stopped.connections) {
        await expect.poll(async () => (await snapshot()).connections, { timeout: 300, intervals: [20, 30] }).toBe(0)
      }
      return stopped
    }
    const started = performance.now()
    const duration = mode === 'hour' ? 3600000 : mode === 'smoke' ? 15000 : 0
    const cdp = type === chromium ? await page.context().newCDPSession(page) : null
    let loops = 0
    await status('idle')
    do {
      await click('Long tone')
      row.channels = await page.evaluate(() => window.__outputSpec.channels())
      await status('playing')
      await audible()
      const active = await snapshot()
      assert.equal(active.outputs, 1)
      assert.equal(active.contexts, 1)
      await click('Master mute')
      await silent()
      await click('Master full')
      await audible()
      await click('Update')
      await expect(page.getByLabel('Update')).toHaveText(String(++loops))
      await status('playing')
      await page.waitForFunction(() => {
        const hz = window.__outputSpec.frequency()
        return hz > 390 && hz < 394 && window.__outputSpec.rms() > 0.0001
      })
      if (duration) await page.waitForTimeout(mode === 'hour' ? 8500 : 1000)
      const updated = await checkStop()
      await click('Silent pattern')
      await status('playing')
      await page.waitForTimeout(350)
      await silent()
      await click('High tone')
      await status('playing')
      await audible()
      await expect.poll(() => page.evaluate(() => window.__outputSpec.lowBand())).toBeLessThan(-75)
      if (!duration || (mode === 'hour' && loops % 10 === 0)) {
        await page.evaluate(() => window.__outputSpec.suspend())
        await status('idle')
        await expect(page.getByLabel('Audio state')).toHaveText('suspended')
        assert.equal((await snapshot()).outputs, 0)
        await silent()
        const resumes = await page.evaluate(() => window.__outputSpec.resumes())
        await click('Master half')
        assert.equal(await page.evaluate(() => window.__outputSpec.resumes()), resumes)
        await page.evaluate(() => window.__outputSpec.resume())
        await expect(page.getByLabel('Audio state')).toHaveText('running')
        await page.waitForTimeout(350)
        await status('idle')
        assert.equal((await snapshot()).outputs, 0)
        await silent()
        await click('High tone')
        await status('playing')
        await audible()
        await click('Master full')
        row.interruptions = (row.interruptions ?? 0) + 1
      }
      const stopped = await checkStop()
      assert.equal(stopped.contexts, 1)
      const elapsed = Math.round(performance.now() - started)
      const heap = cdp ? await cdp.send('Runtime.getHeapUsage') : null
      row.samples.push({ loops, elapsed, ...stopped, updateConnections: updated.connections,
        activeSources: active.sources, heapBytes: heap?.usedSize ?? null })
      assert.deepEqual(row.errors, [])
      save()
    } while (performance.now() - started < duration)
    if (!duration) {
      await checkOutputContract(page)
      assert.deepEqual(row.errors, [])
      row.outputContract = 'pass'
    }
    row.status = 'pass'
  } catch (error) {
    row.errors.push(error.stack ?? error.message)
    row.failure = await page?.evaluate(() => ({
      connections: window.__outputSpec?.details(), rms: window.__outputSpec?.rms(),
      status: document.querySelector('[aria-label="Playback"]')?.textContent,
    })).catch(() => null)
    row.status = 'fail'
    process.exitCode = 1
  } finally {
    await browser?.close()
    save()
    console.log(row.engine, row.version, row.status, row.samples.length, row.errors)
  }
}

try {
  const engines = mode === 'matrix' ? [chromium, firefox, webkit] : [chromium]
  if (selected) assert(mode === 'matrix' && engines.some(type => type.name() === selected))
  for (const type of engines) if (!selected || selected === type.name()) await run(type)
} finally {
  report.finished = new Date().toISOString()
  save()
  await server.close()
}
