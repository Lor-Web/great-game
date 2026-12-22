import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

const data = require('emoji-picker-react/dist/data/emojis-en.json')

const emojis = Object.values(data.emojis).flat()

const codes = [
  ...new Set(emojis.flatMap(emoji => [emoji.u, ...(emoji.v ?? [])])),
].sort()

const content = `// Generated from emoji-picker-react@5.3.0.
// Do not edit manually.

export const ALLOWED_EMOJI_CODES = new Set([
${codes.map(code => `  '${code}',`).join('\n')}
])
`

const outputDir = new URL('../packages/server/constants/', import.meta.url)

mkdirSync(outputDir, { recursive: true })

writeFileSync(new URL('allowedEmojiCodes.ts', outputDir), content, 'utf8')

console.log(`Generated ${codes.length} emoji codes`)
