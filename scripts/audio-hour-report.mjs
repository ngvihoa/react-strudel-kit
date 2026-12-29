import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// Keep the time series alongside the raw run. Heap growth needs a human review.
const read = name => JSON.parse(readFileSync('artifacts/' + name + '.json', 'utf8'))
const pkg = read('package-validation')
const report = read('audio-hour-' + pkg.version)
assert.equal(report.mode, 'hour')
assert.equal(report.package.integrity, pkg.integrity)
assert.equal(report.package.sourceCommit, pkg.sourceCommit)
assert.equal(report.package.sourceDirty, false)
const [run] = report.browsers
assert.equal(run.engine, 'chromium')
assert.deepEqual(run.errors, [])
assert.equal(run.status, 'pass', 'Expected a completed run')
assert(Date.parse(report.finished) - Date.parse(report.started) >= 3600000)
assert(run.samples.at(-1).elapsed >= 3600000)
assert.equal(run.interruptions, Math.floor(run.samples.length / 10))
const buckets = Array.from({ length: 6 }, () => [])
for (const [index, sample] of run.samples.entries()) {
  assert.equal(sample.loops, index + 1)
  assert(sample.elapsed > (run.samples[index - 1]?.elapsed ?? 0))
  assert.equal(sample.contexts, 1)
  assert.equal(sample.outputs, 0)
  assert(sample.heapBytes > 0)
  buckets[Math.min(5, Math.floor(sample.elapsed / 600000))].push(sample)
}
console.log(pkg.sourceCommit, run.engine, run.version, report.started, report.finished)
console.log(run.samples.length, 'loops,', run.interruptions, 'suspend/resume checks')
const trends = buckets.map((samples, i) => {
  assert(samples.length, 'Missing ten-minute window')
  const heap = samples.map(x => x.heapBytes).sort((a, b) => a - b)
  return {
    minutes: `${i * 10}–${(i + 1) * 10}`,
    loops: samples.length,
    minHeap: heap[0], medianHeap: heap[Math.floor(heap.length / 2)], maxHeap: heap.at(-1),
    minSources: Math.min(...samples.map(x => x.sources)),
    maxSources: Math.max(...samples.map(x => x.sources)),
    peakPlaying: Math.max(...samples.map(x => x.activeSources)),
    transientTimers: samples.reduce((sum, x) => sum + x.connections + x.updateConnections, 0),
  }
})
console.table(trends)
for (const metric of ['minHeap', 'medianHeap', 'minSources', 'maxSources']) {
  if (trends.every((row, i) => !i || row[metric] > trends[i - 1][metric])) {
    console.warn(`Review sustained growth in ${metric} before accepting this run.`)
    process.exitCode = 1
  }
}
