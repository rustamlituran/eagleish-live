// Writes voice/lines.json, the list voice/record.py records. Run from the project root: node voice/lines.mjs
import { writeFileSync } from 'node:fs'
import { createServer } from 'vite'
const vite = await createServer({ server: { middlewareMode: true, ws: false, hmr: false }, appType: 'custom', logLevel: 'error', configFile: false })
const { spokenLines } = await vite.ssrLoadModule('/src/content/lines.ts')
const { voiceKey } = await vite.ssrLoadModule('/src/voicekey.ts')
const lines = spokenLines()
writeFileSync('voice/lines.json', JSON.stringify(Object.fromEntries(lines.map((t) => [voiceKey(t), t])), null, 1))
console.log(lines.length, 'lines')
await vite.close()
