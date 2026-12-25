import { expect, test } from 'vitest'
import { coverGap, dayKey, daysBack, streak } from '../store'
import { material, makeTask } from '../sprint'
import { firstCards, newWords } from '../ahead'
import { getState } from '../store'
import { LEVELS, glossary, pieces, stories, wordLevel } from './library'
import { podcasts } from './podcasts'

test('every podcast has a quiz and a translation for each word', () => {
  const missing = new Set(podcasts.flatMap((p) => p.lines.flatMap((l) => pieces(l.en).map((x) => x.word).filter((w) => w && !glossary.has(w)))))
  expect([...missing]).toEqual([])
  for (const p of podcasts) {
    expect(p.lines.every((l) => l.az)).toBe(true)
    expect(p.quiz.length).toBe(3)
    for (const q of p.quiz) expect(new Set(q.options).size).toBe(3)
  }
})

test('every podcast is recorded and timed line by line', () => {
  for (const p of podcasts) {
    expect(p.at.length, p.id).toBe(p.lines.length + 1)
    expect(p.at.every((t, i) => !i || t > p.at[i - 1])).toBe(true)
  }
})

test('timed practice makes valid questions at every level', () => {
  for (const level of LEVELS) {
    const m = material(level)
    for (let n = 0; n < 60; n++) {
      const t = makeTask(n, m, { cards: {} })
      if (t.kind === 'build') expect(t.s).toBeTruthy()
      else if (t.kind === 'pairs') { expect(t.pairs.length).toBe(5); expect(new Set(t.pairs.map((p) => p.az)).size).toBe(5) }
      else { expect(new Set(t.options).size).toBe(t.options.length); expect(t.options[t.correct]).toBeTruthy(); expect(t.options.length).toBe(t.kind === 'hear' ? 3 : 4) }
    }
  }
})

test('a shield keeps the streak through a missed day, but only if there are enough', () => {
  const now = new Date(2026, 11, 24)
  const day = (n: number) => dayKey(daysBack(n, now))
  const days = { [day(2)]: { read: 1 }, [day(3)]: { read: 1 } }
  const c = coverGap({ days, shields: 1 }, now)
  expect(c.shields).toBe(0)
  expect(streak(c.days!, now)).toBe(2)
  expect(coverGap({ days, shields: 0 }, now)).toEqual({})
  expect(coverGap({ days: { [day(1)]: { read: 1 } }, shields: 2 }, now)).toEqual({})
  expect(coverGap({ days: {}, shields: 2 }, now)).toEqual({})
})

test('new words of a book leave out cards, known words and easier levels', () => {
  const tom = stories.find((x) => x.id === 'tom')!
  const all = newWords({ level: 'A2', cards: {}, known: {} }, tom)
  expect(all.length).toBe(12)
  expect(all.every((w) => glossary.has(w) && wordLevel.get(w) !== 'A1')).toBe(true)
  expect(newWords({ level: 'A2', cards: {}, known: { [all[0]]: 1 } as never }, tom)).not.toContain(all[0])
  expect(newWords({ level: 'C1', cards: {}, known: {} }, tom)).toEqual([])
})

test('a reader without cards gets five words to start with at every level', () => {
  for (const level of LEVELS) expect(firstCards({ ...getState(), level, cards: {}, known: {} }).length).toBe(5)
})
