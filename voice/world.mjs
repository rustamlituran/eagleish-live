// Writes voice/world.json, the lines voice/world.py records. Run from the project root: node voice/world.mjs
import { writeFileSync } from 'node:fs'
import { createServer } from 'vite'
const vite = await createServer({ server: { middlewareMode: true, ws: false, hmr: false }, appType: 'custom', logLevel: 'error', configFile: false })
const { SPOKEN, plain, world } = await vite.ssrLoadModule('/src/content/world.ts')
const { voiceKey } = await vite.ssrLoadModule('/src/voicekey.ts')
const out = Object.fromEntries(SPOKEN.map((l) => [l, Object.fromEntries(world.flatMap((b) => b.lines).map((x) => plain(x, l)).map((t) => [voiceKey(t), t]))]))
writeFileSync('voice/world.json', JSON.stringify(out, null, 1))
console.log(Object.entries(out).map(([l, x]) => `${l} ${Object.keys(x).length}`).join(', '))
await vite.close()
