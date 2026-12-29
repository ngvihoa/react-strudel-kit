// @vitest-environment node
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { readmeExamples } from './readme-examples.mjs'

const source = readFileSync(new URL('../packages/react-strudel-kit/README.md', import.meta.url), 'utf8')

it.each(['\n', '\r\n'])('checks every consumer example with %j line endings', newline => {
  const readme = source.replace(/\r?\n/g, newline)
  expect(readmeExamples(readme).map(example => example.language)).toEqual(['tsx', 'tsx', 'tsx', 'ts'])
  expect(() => readmeExamples(readme.replace('```tsx', '```text'))).toThrow(/README/)
})

it('ships the running audio example and the matching versioned install command', () => {
  const demo = readFileSync(new URL('../src/content/OutputExample.tsx', import.meta.url), 'utf8')
  const manifest = JSON.parse(readFileSync(new URL('../packages/react-strudel-kit/package.json', import.meta.url), 'utf8'))
  const examples = readmeExamples(source).map(({ code }) => code.replace(/\r\n/g, '\n').trim())
  expect(examples).toContain(demo.replace(/\r\n/g, '\n').trim())
  expect(source).toContain(`npm install --save-exact ${manifest.name}@${manifest.version}`)
})
