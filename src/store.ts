import { useSyncExternalStore } from 'react'
import { LEVELS, wordLevel, type Level, type Story } from './content/library'
import type { Lang } from './content/world'
import { isDue, isLearned, newCard, review, type Card, type Grade } from './srs'

export interface Day {
  read?: number; cards?: number; listen?: number; write?: number; talk?: number
  /** Points, minutes of quick practice, longest run of right answers. */
  xp?: number; min?: number; combo?: number
  /** Rewards already taken today. */
  chest?: number; pagesGot?: number; goalGot?: number; minGot?: number; comboGot?: number
  /** Nothing was done, but a shield kept the streak. */
  saved?: number
}
const XP: Partial<Record<keyof Day, number>> = { read: 10, cards: 2, listen: 15, write: 10, talk: 15 }
export interface State {
  v: 1
  level: Level
  cards: Record<string, Card>
  known: Record<string, 1>
  /** Quiz score by story id; present once a story is finished. */
  finished: Record<string, number>
  page: Record<string, number>
  lastStory: string | null
  days: Record<string, Day>
  rate: number
  accent: 'us' | 'gb'
  voice: 'm' | 'f'
  /** For books in several languages: the one the reader knows and the one being learned. */
  know: Lang
  learn: Lang
  /** Set once the introduction has been gone through. */
  ready: boolean
  /** Points to earn each day. */
  goal: number
  /** Shields that keep the streak through a missed day. */
  shields: number
  /** Podcast episodes listened to the end. */
  heard: Record<string, 1>
  /** Pages to read each day. */
  pages: number
  /** Words of each opened book that were probably new to the reader. */
  ahead: Record<string, string[]>
  texts: { storyId: string; text: string; at: number }[]
}

/** Stretching a recording much further than this makes it sound metallic. */
export const RATES = [0.8, 1, 1.15]
export const SLOW = 0.8

const KEY = 'vereq'
export const empty: State = {
  v: 1, level: 'A1', cards: {}, known: {}, finished: {}, page: {}, lastStory: null, days: {}, rate: 1, accent: 'us', voice: 'm', know: 'az', learn: 'en', ready: false, goal: 50, shields: 1, heard: {}, pages: 10, ahead: {}, texts: [],
}

function load(): State {
  try {
    const saved = { ...empty, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
    return { ...saved, level: saved.level ?? empty.level, rate: RATES.includes(saved.rate) ? saved.rate : 1 }
  } catch {
    return empty
  }
}

let state = load()
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export function set(change: (s: State) => Partial<State>) {
  state = { ...state, ...change(state) }
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch { /* private mode or full storage: keep working in memory */ }
  emit()
}
// Keep two open tabs from overwriting each other's progress.
globalThis.addEventListener?.('storage', (e) => {
  if ((e as StorageEvent).key === KEY) { state = load(); emit() }
})

export const useStore = () =>
  useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => state)
export const getState = () => state

// ---- days -----------------------------------------------------------------

export function dayKey(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
export function daysBack(n: number, from = new Date()) {
  const d = new Date(from)
  d.setDate(d.getDate() - n)
  return d
}
export function logDay(task: keyof Day, n = 1) {
  set((s) => {
    const k = dayKey()
    const day = s.days[k] ?? {}
    const days = { ...s.days, [k]: { ...day, [task]: (day[task] ?? 0) + n, xp: (day.xp ?? 0) + (task === 'xp' ? n : (XP[task] ?? 0) * n) } }
    // Every seventh day in a row earns a shield.
    const run = s.days[k] ? 0 : streak(days)
    return { days, shields: run > 0 && run % 7 === 0 ? Math.min(2, s.shields + 1) : s.shields }
  })
}
/** Takes a reward of the day once. */
export function claim(key: 'chest' | 'pagesGot' | 'goalGot' | 'minGot' | 'comboGot', xp: number) {
  if (state.days[dayKey()]?.[key]) return
  logDay(key)
  logDay('xp', xp)
}
export function logCombo(n: number) {
  const best = state.days[dayKey()]?.combo ?? 0
  if (n > best) logDay('combo', n - best)
}
/** Fills missed days with shields, if there are enough to reach the last active day. */
export function coverGap(s: Pick<State, 'days' | 'shields'>, now = new Date()): Partial<State> {
  let gap = 0
  while (gap <= s.shields && !s.days[dayKey(daysBack(gap + 1, now))]) gap++
  if (!gap || gap > s.shields) return {}
  const days = { ...s.days }
  for (let i = 1; i <= gap; i++) days[dayKey(daysBack(i, now))] = { saved: 1 }
  return { days, shields: s.shields - gap }
}
export const totalXp = (s: State) => Object.values(s.days).reduce((n, d) => n + (d.xp ?? 0), 0)
/** Days in a row with any practice. Today does not break the run until it ends. */
export function streak(days: State['days'], now = new Date()) {
  let n = 0
  let i = days[dayKey(now)] ? 0 : 1
  for (let d = days[dayKey(daysBack(i, now))]; d; d = days[dayKey(daysBack(++i, now))]) if (!d.saved) n++
  return n
}

// ---- words ----------------------------------------------------------------

export const saveWord = (word: string, from?: { storyId: string; index: number }) =>
  set((s) => {
    const { [word]: _, ...known } = s.known
    return { cards: { ...s.cards, [word]: s.cards[word] ?? newCard(word, Date.now(), from) }, known }
  })
/** Whole sentences share the card deck; their key is `story:index`. */
export const sentenceKey = (storyId: string, index: number) => `${storyId}:${index}`
export const isSentence = (key: string) => key.includes(':')
export const removeWord = (word: string) =>
  set((s) => {
    const { [word]: _, ...cards } = s.cards
    return { cards }
  })
export const markKnown = (word: string) => {
  removeWord(word)
  set((s) => ({ known: { ...s.known, [word]: 1 } }))
}
export const unmarkKnown = (word: string) =>
  set((s) => {
    const { [word]: _, ...known } = s.known
    return { known }
  })
export function gradeCard(word: string, grade: Grade) {
  set((s) => (s.cards[word] ? { cards: { ...s.cards, [word]: review(s.cards[word], grade, Date.now()) } } : {}))
  logDay('cards')
}
export const dueCards = (s: State, now = Date.now()) =>
  Object.values(s.cards).filter((c) => isDue(c, now)).sort((a, b) => a.due - b.due)

export function finishStory(story: Story, score: number) {
  set((s) => {
    const known = { ...s.known }
    // Words read without being saved are treated as understood.
    for (const w of story.words) if (!s.cards[w]) known[w] = 1
    return { finished: { ...s.finished, [story.id]: Math.max(score, s.finished[story.id] ?? 0) }, known, page: { ...s.page, [story.id]: 0 } }
  })
}

/** Rough share of a story's words the reader already knows, 0–100. */
export function familiarity(s: State, story: Story) {
  const mine = LEVELS.indexOf(s.level)
  const n = story.words.filter((w) => {
    const c = s.cards[w]
    if (c) return isLearned(c)
    return s.known[w] || LEVELS.indexOf(wordLevel.get(w)!) < mine
  }).length
  return Math.round((n / story.words.length) * 100)
}
