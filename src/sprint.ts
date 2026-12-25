import { LEVELS, articles, bare, glossary, pieces, stories, wordLevel, type Level, type Sentence } from './content/library'
import { shuffle } from './compare'
import type { State } from './store'

/** One question of the timed practice. `word` is what goes on a card when the answer is wrong. */
export type Task =
  | { kind: 'mean' | 'word' | 'gap' | 'hear'; prompt: string; hint?: string; options: string[]; correct: number; word?: string; say?: string }
  | { kind: 'build'; s: Sentence }
  | { kind: 'pairs'; pairs: { word: string; en: string; az: string }[] }

export const short = (w: string) => glossary.get(w)!.az.split(/[;(]/)[0].split(',')[0].trim()
// Names and the smallest words make poor questions.
export const good = (w: string) => w.length > 2 && !w.includes("'") && !/\((?!.*:).*(ad|yer|soyad|şəhər|ölkə)/.test(glossary.get(w)!.az) && !/^\p{Lu}/u.test(glossary.get(w)!.az) && /^\p{L}/u.test(short(w)) && short(w).length > 1 && short(w).length < 26

export function material(level: Level) {
  const mine = LEVELS.indexOf(level)
  const texts = [...stories, ...articles].filter((t) => { const d = LEVELS.indexOf(t.level) - mine; return d === 0 || (d === -1 && mine > 0) })
  const sentences = texts.flatMap((t) => t.sentences)
  const words = [...new Set(texts.flatMap((t) => t.words))].filter((w) => good(w) && LEVELS.indexOf(wordLevel.get(w) ?? level) >= mine - 1)
  return { sentences, words }
}

const KINDS = ['mean', 'pairs', 'gap', 'hear', 'word', 'build'] as const
/** Makes the n-th question. The kinds take turns; the reader's own cards come up often. */
export function makeTask(n: number, m: ReturnType<typeof material>, s: Pick<State, 'cards'>): Task {
  const kind = KINDS[n % KINDS.length]
  const own = Object.keys(s.cards).filter((w) => glossary.has(w) && good(w))
  const word = own.length > 2 && n % 4 === 0 ? shuffle(own)[0] : shuffle(m.words)[0]
  const mix = (right: string, others: string[]) => {
    const options = shuffle([right, ...others])
    return { options, correct: options.indexOf(right) }
  }
  const different = (n: number, skip: string, by: (w: string) => string) => {
    const seen = new Set([by(skip)])
    return shuffle(m.words).filter((w) => w !== skip && !seen.has(by(w)) && seen.add(by(w))).slice(0, n)
  }
  const fit = (min: number, max: number) => shuffle(m.sentences.filter((x) => { const l = bare(x.en).length; return l >= min && l <= max && !/[“”]/.test(x.en) }))
  switch (kind) {
    case 'mean': return { kind, word, say: glossary.get(word)!.word, prompt: glossary.get(word)!.word, ...mix(short(word), different(3, word, short).map(short)) }
    case 'word': return { kind, word, prompt: short(word), ...mix(word, different(3, word, short)) }
    case 'pairs': return { kind, pairs: [word, ...different(4, word, short)].map((w) => ({ word: w, en: w, az: short(w) })) }
    case 'hear': {
      const [a, b, c] = fit(3, 12)
      return { kind, prompt: a.en, say: a.en, ...mix(a.az, [b.az, c.az]) }
    }
    case 'gap': {
      for (const x of fit(4, 14)) {
        const parts = pieces(x.en)
        const at = shuffle(parts.map((_, i) => i)).find((i) => parts[i].word && m.words.includes(parts[i].word!) && parts[i].text === parts[i].word)
        if (at === undefined) continue
        const w = parts[at].word!
        return { kind, word: w, hint: x.az, say: x.en, prompt: parts.map((q, i) => (i === at ? '____' : q.text)).join(''), ...mix(w, different(3, w, short)) }
      }
      return { kind: 'build', s: fit(4, 10)[0] }
    }
    default: return { kind: 'build', s: fit(4, 9)[0] }
  }
}
