import assert from 'node:assert/strict'

export function readmeExamples(markdown) {
  const examples = [...markdown.matchAll(/^```(tsx?)\r?\n([\s\S]*?)^```\r?$/gm)]
  assert.equal(examples.length, 4, 'Expected all four TypeScript examples in the package README')
  return examples.map(([, language, code]) => ({ language, code }))
}
