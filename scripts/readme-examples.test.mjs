// @vitest-environment node
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { readmeExamples } from './readme-examples.mjs'

const source = readFileSync(new URL('../packages/react-strudel-kit/README.md', import.meta.url), 'utf8')

it.each(['\n', '\r\n'])('checks every consumer example with %j line endings', newline => {
  const readme = source.replace(/\r?\n/g, newline)
  expect(readmeExamples(readme).map(example => example.language)).toEqual(['tsx', 'tsx', 'ts'])
  expect(() => readmeExamples(readme.replace('```tsx', '```text'))).toThrow(/README/)
})
