import assert from 'node:assert/strict'
import { expect } from '@playwright/test'

export async function installOutputProbe(page) {
  await page.addInitScript(() => {
    const records = []
    const timers = new WeakSet()
    const seen = new WeakSet()
    let contexts = 0
    let lastContext
    let destination
    let sources = 0
    let frequency = 0
    for (const { prototype } of [OscillatorNode, AudioBufferSourceNode, ConstantSourceNode]) {
      const start = prototype.start
      prototype.start = function (...args) {
        const result = Reflect.apply(start, this, args)
        if (this.context instanceof AudioContext) {
          sources++
          if (this instanceof OscillatorNode) frequency = this.frequency.value
          this.addEventListener('ended', () => { sources-- }, { once: true })
        }
        return result
      }
    }
    let resumes = 0
    const resume = AudioContext.prototype.resume
    AudioContext.prototype.resume = function () {
      resumes++
      destination = this.destination
      return resume.call(this)
    }
    const connect = AudioNode.prototype.connect
    const disconnect = AudioNode.prototype.disconnect
    AudioNode.prototype.connect = function (destination, ...ports) {
      const result = Reflect.apply(connect, this, [destination, ...ports])
      // Superdough uses a silent constant source connected to a zero gain as a timer.
      if (this instanceof ConstantSourceNode && destination instanceof GainNode && destination.gain.value === 0) {
        timers.add(destination)
      }
      if (destination instanceof AudioDestinationNode && this.context instanceof AudioContext) {
        const analyser = this.context.createAnalyser()
        analyser.fftSize = 4096
        Reflect.apply(connect, this, [analyser])
        lastContext = this.context
        if (!seen.has(lastContext)) {
          seen.add(lastContext)
          contexts++
        }
        records.push({ source: this, analyser })
      }
      return result
    }
    AudioNode.prototype.disconnect = function (...args) {
      const result = Reflect.apply(disconnect, this, args)
      // The probe itself must not retain disconnected graphs during the hour-long run.
      for (let i = records.length - 1; i >= 0; i--) {
        const record = records[i]
        if (record.source !== this || (args.length && args[0] !== this.context.destination)) continue
        if (args.length) Reflect.apply(disconnect, this, [record.analyser])
        records.splice(i, 1)
      }
      return result
    }
    window.__outputSpec = {
      resumes: () => resumes,
      channels: () => destination && ({ current: destination.channelCount, max: destination.maxChannelCount }),
      active: () => records.filter(({ source }) => !timers.has(source) || source.gain.value !== 0).length,
      connections: () => records.length,
      details: () => records.map(({ source }) => ({
        node: source.constructor.name, gain: source.gain?.value, timer: timers.has(source),
      })),
      contexts: () => contexts,
      sources: () => sources,
      frequency: () => frequency,
      rms: () => Math.max(0, ...records.map(({ analyser }) => {
        const data = new Float32Array(analyser.fftSize)
        analyser.getFloatTimeDomainData(data)
        return Math.sqrt(data.reduce((sum, value) => sum + value * value, 0) / data.length)
      })),
      lowBand: () => Math.max(-Infinity, ...records.map(({ analyser }) => {
        const data = new Float32Array(analyser.frequencyBinCount)
        analyser.getFloatFrequencyData(data)
        const hz = analyser.context.sampleRate / analyser.fftSize
        return Math.max(...data.slice(Math.ceil(40 / hz), Math.floor(160 / hz) + 1))
      })),
      suspend: () => lastContext.suspend(),
      resume: () => lastContext.resume(),
      close: () => lastContext.close(),
    }
  })
}

export async function checkOutputContract(page) {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  const silence = async () => expect.poll(() => page.evaluate(() => window.__outputSpec.rms()), { timeout: 300, intervals: [20, 30] }).toBeLessThan(0.00001)
  const audible = async () => expect.poll(() => page.evaluate(() => window.__outputSpec.rms())).toBeGreaterThan(0.0001)
  const click = name => page.getByRole('button', { name, exact: true }).click()
  await page.reload()
  await click('Master mute')
  await expect(page.getByLabel('Audio state')).toHaveText('uninitialized')
  await click('Read clock')
  await expect(page.getByLabel('Clock')).toHaveText('null')
  assert.equal(await page.evaluate(() => window.__outputSpec.resumes()), 0)
  await click('Long tone')
  await expect(page.getByLabel('Playback')).toHaveText('playing')
  await silence()
  await click('Master full')
  await audible()
  await expect.poll(() => page.evaluate(() => window.__outputSpec.lowBand())).toBeGreaterThan(-60)
  await click('Master mute')
  await silence()
  await click('Master full')
  await audible() // The long held note and its reverb are controlled without re-evaluation.
  await click('Stop')
  await silence()
  await click('Silent pattern')
  await expect(page.getByLabel('Playback')).toHaveText('playing')
  await silence()
  await page.waitForTimeout(300)
  await silence() // Reopening a new generation must never restore the old 16-second voice.
  await click('High tone')
  await audible()
  await expect.poll(() => page.evaluate(() => window.__outputSpec.lowBand())).toBeLessThan(-75)
  assert.equal(await page.evaluate(() => window.__outputSpec.active()), 1)
  assert.equal(await page.evaluate(() => window.__outputSpec.contexts()), 1)

  await page.evaluate(() => window.__outputSpec.suspend())
  await expect(page.getByLabel('Audio state')).toHaveText('suspended')
  await expect(page.getByLabel('Playback')).toHaveText('idle')
  assert.equal(await page.evaluate(() => window.__outputSpec.active()), 0)
  const resumes = await page.evaluate(() => window.__outputSpec.resumes())
  await click('Master half')
  assert.equal(await page.evaluate(() => window.__outputSpec.resumes()), resumes)
  await click('High tone')
  await expect(page.getByLabel('Audio state')).toHaveText('running')
  await audible()
  await expect(page.getByLabel('Master volume')).toHaveText('0.5')
  await page.evaluate(() => {
    for (const name of ['Long tone', 'High tone', 'Stop', 'Silent pattern']) {
      [...document.querySelectorAll('button')].find(button => button.textContent === name).click()
    }
  })
  await expect(page.getByLabel('Playback')).toHaveText('playing')
  await silence()
  await page.waitForTimeout(300)
  await silence()
  await click('Stop')

  // Decode and register generated, local WAV fixtures without resuming audio.
  await page.reload()
  let sampleRequests = 0
  page.on('request', request => { if (request.url().endsWith('/fixture-tone.wav')) sampleRequests++ })
  await click('Prepare sample')
  await expect(page.getByLabel('Asset state')).toHaveText('ready')
  // A constructor may start running after a user activation; preparation never calls resume or starts sources.
  await expect(page.getByLabel('Audio state')).toHaveText(/^(running|suspended)$/)
  assert.equal(await page.evaluate(() => window.__outputSpec.resumes()), 0)
  assert.equal(await page.evaluate(() => window.__outputSpec.active()), 0)
  await click('Prepare sample')
  await expect(page.getByLabel('Asset state')).toHaveText('ready')
  assert.equal(sampleRequests, 1)
  await click('Sample')
  await expect(page.getByLabel('Playback')).toHaveText('playing')
  await audible()
  await click('Stop')
  await silence()
  await click('Abort asset wait')
  await expect(page.getByLabel('Asset state')).toHaveText('aborted')
  await expect(page.getByLabel('Playback')).toHaveText('idle')
  let failure = 'network'
  await page.route('**/fixture-retry.wav', route => failure === 'network' ? route.abort('failed')
    : failure === '404' ? route.fulfill({ status: 404, body: 'missing' })
    : failure === 'decode' ? route.fulfill({ status: 200, body: 'not audio' }) : route.continue())
  for (const mode of ['network', '404', 'decode']) {
    failure = mode
    await click('Prepare retry sample')
    await expect(page.getByLabel('Asset state')).toHaveText('error')
  }
  failure = ''
  await click('Prepare retry sample')
  await expect(page.getByLabel('Asset state')).toHaveText('ready')
  await click('High tone')
  await audible()
  await page.evaluate(() => window.__outputSpec.close())
  await expect(page.getByLabel('Audio state')).toHaveText('closed')
  await expect(page.getByLabel('Playback')).toHaveText('idle')
  await click('High tone')
  await expect(page.getByRole('alert')).toBeVisible()
  assert.deepEqual(errors, [])
}
