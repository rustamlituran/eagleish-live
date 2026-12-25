import { existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import { voiceKey } from '../voicekey'
import { LANGS, SPOKEN, plain, world } from './world'

test('every line exists in every language with the same linked pieces', () => {
  for (const book of world) for (const line of book.lines) {
    expect(Object.keys(line.bits).sort(), `${line.index}`).toEqual([...LANGS].sort())
    const keys = (l: (typeof LANGS)[number]) => [...new Set(line.bits[l].flatMap((b) => b.key ?? []))].sort((a, b) => a - b)
    for (const l of LANGS) {
      expect(keys(l), `${line.index} ${l}: ${plain(line, l)}`).toEqual(keys('en'))
      expect(plain(line, l)).not.toMatch(/[{}"]|\s{2}/)
    }
  }
})
test('every line of a spoken language is recorded (else: node voice/world.mjs, then voice/world.py)', () => {
  for (const l of SPOKEN) for (const book of world)
    expect(book.lines.map((x) => plain(x, l)).filter((t) => !existsSync(`public/voice/world/${l}/${voiceKey(t)}.mp3`)), l).toEqual([])
})
