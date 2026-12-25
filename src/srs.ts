export interface Card {
  word: string
  storyId?: string
  index?: number
  added: number
  due: number
  /** Days until the next review; 0 while the word is still new. */
  interval: number
  ease: number
}
export type Grade = 'again' | 'hard' | 'good'

const DAY = 86_400_000
const AGAIN = 10 * 60_000

export const newCard = (word: string, now: number, from?: { storyId: string; index: number }): Card => ({
  word, ...from, added: now, due: now, interval: 0, ease: 2.5,
})

/** A simplified SM-2: each good answer stretches the gap, each miss resets it. */
export function review(card: Card, grade: Grade, now: number): Card {
  if (grade === 'again') return { ...card, interval: 0, ease: Math.max(1.3, card.ease - 0.2), due: now + AGAIN }
  const interval =
    grade === 'hard' ? Math.max(1, Math.round(card.interval * 1.2))
    : card.interval === 0 ? 2
    : Math.max(card.interval + 1, Math.round(card.interval * card.ease))
  const ease = grade === 'hard' ? Math.max(1.3, card.ease - 0.15) : card.ease
  return { ...card, interval, ease, due: now + interval * DAY }
}

export const isDue = (c: Card, now: number) => c.due <= now
export const LEARNED_DAYS = 21
export const isLearned = (c: Card) => c.interval >= LEARNED_DAYS

export function gapText(ms: number): string {
  const min = Math.max(1, Math.round(ms / 60_000))
  if (min < 60) return `${min} dəqiqə`
  const h = Math.round(min / 60)
  if (h < 24) return `${h} saat`
  const d = Math.round(h / 24)
  return d < 30 ? `${d} gün` : `${Math.round(d / 30)} ay`
}
