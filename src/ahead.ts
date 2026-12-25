import { LEVELS, wordLevel, type Story } from './content/library'
import { nextStory } from './plan'
import { good, material } from './sprint'
import { getState, set, type State } from './store'

/** Pages to read in a day. */
export const PAGE_GOALS = [5, 10, 20, 30]

/** Words of a text that are probably new: from the reader's level or above, not on a card and not marked as known. The harder ones come first. */
export function newWords(s: Pick<State, 'level' | 'cards' | 'known'>, story: Story): string[] {
  const mine = LEVELS.indexOf(s.level)
  const rank = (w: string) => LEVELS.indexOf(wordLevel.get(w)!)
  return story.words.filter((w) => good(w) && !s.cards[w] && !s.known[w] && rank(w) >= mine)
    .sort((a, b) => rank(b) - rank(a) || b.length - a.length).slice(0, 12)
}
/** Puts them in the dictionary when the book is opened for the first time. They become cards only when the reader says so. */
export function lookAhead(story: Story) {
  if (!getState().ahead[story.id]) set((s) => ({ ahead: { ...s.ahead, [story.id]: newWords(s, story) } }))
}
/** Five words for a reader who has no cards yet: from the book being read, then from texts of the level. */
export function firstCards(s: State): string[] {
  const free = (w: string) => !s.cards[w] && !s.known[w]
  return [...new Set([...newWords(s, nextStory(s)), ...material(s.level).words.filter(free)])].slice(0, 5)
}
/** Those still not on a card and not known. */
export const stillNew = (s: State, id: string) => (s.ahead[id] ?? []).filter((w) => !s.cards[w] && !s.known[w])
