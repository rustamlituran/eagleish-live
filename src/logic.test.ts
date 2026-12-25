import { expect, test } from 'vitest'
import { compareWords } from './compare'
import { gapText, isDue, newCard, review } from './srs'
import { dayKey, daysBack, empty, familiarity, streak } from './store'
import { stories } from './content/library'

const DAY = 86_400_000
test('good answers stretch the gap and a miss resets it', () => {
  let c = newCard('lion', 0)
  expect(isDue(c, 0)).toBe(true)
  const gaps: number[] = []
  for (let i = 0; i < 4; i++) { c = review(c, 'good', c.due); gaps.push(c.interval) }
  expect(gaps).toEqual([2, 5, 13, 33])
  const missed = review(c, 'again', 0)
  expect(missed.interval).toBe(0)
  expect(missed.due).toBeLessThan(DAY)
  expect(review(c, 'hard', 0).interval).toBeGreaterThan(c.interval)
})
test('ease never falls below its floor', () => {
  let c = newCard('x', 0)
  for (let i = 0; i < 20; i++) c = review(c, 'again', 0)
  expect(c.ease).toBe(1.3)
})
test('gap wording', () => {
  expect(gapText(10 * 60_000)).toBe('10 dəqiqə')
  expect(gapText(2 * DAY)).toBe('2 gün')
  expect(gapText(33 * DAY)).toBe('1 ay')
})
test('dictation marks missing and extra words', () => {
  const m = compareWords(['he', 'is', 'very', 'angry'], ['he', 'very', 'hungry'])
  expect(m.filter((x) => x.state === 'missing').map((x) => x.word)).toEqual(['is', 'angry'])
  expect(m.filter((x) => x.state === 'extra').map((x) => x.word)).toEqual(['hungry'])
  expect(m.filter((x) => x.state === 'ok')).toHaveLength(2)
})
test('streak survives an unfinished today and breaks on a gap', () => {
  const now = new Date(2026, 2, 2, 0, 30)
  const k = (n: number) => dayKey(daysBack(n, now))
  expect(streak({ [k(1)]: { read: 1 }, [k(2)]: { read: 1 } }, now)).toBe(2)
  expect(streak({ [k(0)]: { read: 1 }, [k(2)]: { read: 1 } }, now)).toBe(1)
  expect(streak({}, now)).toBe(0)
})
test('higher levels find an easy story more familiar', () => {
  const tom = stories.find((s) => s.id === 'tom')!
  expect(familiarity({ ...empty, level: 'C1' }, tom)).toBe(100)
  expect(familiarity({ ...empty, level: 'A1' }, tom)).toBe(0)
})
