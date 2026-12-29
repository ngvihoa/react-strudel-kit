import assert from 'node:assert/strict'

export function readmeExamples(markdown) {
  const examples = [...markdown.matchAll(/^```(tsx?)\r?\n([\s\S]*?)^```\r?$/gm)]
  assert.equal(examples.length, 3, 'Expected all three TypeScript examples in the package README')
  return examples.map(([, language, code]) => ({ language, code }))
}
