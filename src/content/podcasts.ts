import raw from './podcasts.txt?raw'
import times from './podcast-times.json'
import { curly, spoken, type Level, type Question } from './library'

export interface PodLine { who: 'M' | 'F'; en: string; az: string; index: number }
export interface Podcast {
  id: string; level: Level; kind: 'talk' | 'facts' | 'ielts'
  title: string; titleAz: string; about: string; accent: 'us' | 'gb'
  lines: PodLine[]; quiz: Question[]
  /** When each line starts, in seconds, and at the end the length of the whole recording. */
  at: number[]
}
export const KINDS = { talk: 'Dialoq', facts: 'Maraqlı mövzu', ielts: 'IELTS' } as const

/** Two people talk. The text is in podcasts.txt; voice/podcast.py turns it into one MP3 per episode. */
export const podcasts: Podcast[] = raw.trim().split(/\n\n+/).map((block) => {
  const [head, ...rest] = block.split('\n')
  const [id, level, kind, title, titleAz, accent, about] = head.slice(2).split(' | ')
  const lines = rest.filter((l) => /^[MF]: /.test(l)).map((l, index) => {
    const [en, az] = l.slice(3).split(' | ')
    return { who: l[0] as 'M' | 'F', en: curly(en), az: curly(az), index }
  })
  const quiz = rest.filter((l) => l.startsWith('? ')).map((l, n) => {
    const [q, ...options] = l.slice(2).split(' | ').map(curly)
    // The right answer is written first in the file; move it so that it is not always the first choice.
    const [right, ...wrong] = options.map((o) => o.replace(/^\*/, ''))
    const correct = (n + id.length) % 3
    wrong.splice(correct, 0, right)
    return { q, options: wrong, correct }
  })
  return { id, level: level as Level, kind: kind as Podcast['kind'], title: curly(title), titleAz, accent: accent as 'us' | 'gb', about, lines, quiz, at: (times as Record<string, number[]>)[id] ?? [0, 0] }
})
for (const p of podcasts) spoken.set(p.id, p.lines.map((l) => ({ ...l, page: 0 })))
export const podcastById = (id: string) => podcasts.find((p) => p.id === id)
export const podFile = (p: Podcast) => `/voice/pod/${p.id}.mp3`
export const minutes = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`
