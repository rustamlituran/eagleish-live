import { existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import { LEVELS, articles, glossary, lookup, pieces, stories, texts } from './library'

test('every word in every story has a translation', () => {
  const missing = texts.flatMap((s) => s.sentences.flatMap((x) => pieces(x.en).filter((p) => /[a-z]/i.test(p.text) && !p.word).map((p) => p.text)))
  expect([...new Set(missing)]).toEqual([])
})
test('every example word is reachable and every sentence is translated', () => {
  for (const s of texts) for (const x of s.sentences) expect(x.az?.length, x.en).toBeGreaterThan(0)
  for (const [w, e] of glossary) expect(e.az, w).toBeTruthy()
})
test('every written example contains its headword', () => {
  const bad = [...glossary].filter(([w, e]) => e.example && !pieces(e.example.en).some((p) => p.word === w)).map(([w]) => w)
  expect(bad).toEqual([])
})
test('inflected forms resolve to the right headword', () => {
  const cases = { stories: 'story', stopped: 'stop', living: 'live', went: 'go', wisest: 'wise', thought: 'thought', his: 'he', worn: 'worn', "Holmes’s": 'holmes', earlier: 'early', this: 'this', officer: 'officer' }
  for (const [form, head] of Object.entries(cases)) expect(lookup(form), form).toBe(head)
})
test('target words of writing tasks exist in the glossary', () => {
  for (const s of texts) for (const w of s.writing.use) expect(glossary.has(w), w).toBe(true)
})
test('books are shelved from easy to hard, with a chat for each', async () => {
  const { chats } = await import('./chats')
  const order = stories.map((s) => LEVELS.indexOf(s.level))
  expect(order).toEqual([...order].sort())
  expect(chats.map((c) => c.storyId).sort()).toEqual(stories.map((s) => s.id).sort())
  for (const c of chats) for (const x of c.steps) {
    expect(x.replies.filter((r) => r.back).length, x.en).toBeGreaterThan(0)
    for (const r of x.replies) expect(Boolean(r.back) !== Boolean(r.why), r.en).toBe(true)
  }
})
test('every page has a live picture and every object in it is a known word', async () => {
  const { scenes } = await import('../scenes/scenes')
  for (const s of texts) {
    expect(scenes[s.id].length, s.id).toBe(s.pages.length)
    for (const art of scenes[s.id]) {
      const words = art.things.map((t) => t.word)
      expect(new Set(words).size).toBe(words.length)
      for (const w of words) expect(glossary.has(w), w).toBe(true)
    }
  }
})
test('no sentence card key can clash with a dictionary word', () => {
  for (const w of glossary.keys()) expect(w.includes(':'), w).toBe(false)
})
test('ids are unique and every article names its date and source', () => {
  expect(new Set(texts.map((s) => s.id)).size).toBe(texts.length)
  for (const s of articles) expect(s.news?.url, s.id).toMatch(/^https:/)
})
test('every spoken line is recorded in all four voices (else: node voice/lines.mjs, then voice/record.py)', async () => {
  const { spokenLines } = await import('./lines')
  const { voiceKey } = await import('../voicekey')
  const lines = spokenLines()
  expect(new Set(lines.map(voiceKey)).size).toBe(lines.length)
  for (const accent of ['us', 'us-f', 'gb', 'gb-f']) expect(lines.filter((t) => !existsSync(`public/voice/${accent}/${voiceKey(t)}.mp3`)), accent).toEqual([])
})
