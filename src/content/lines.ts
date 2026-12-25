import { scenes } from '../scenes/scenes'
import { chats } from './chats'
import { glossary, texts } from './library'
import { podcasts } from './podcasts'

/** Everything the app can say aloud. Each line has a recording in public/voice (see README). */
export function spokenLines(): string[] {
  const say = new Set(['Yes!'])
  for (const t of texts) for (const s of t.sentences) say.add(s.en)
  for (const p of podcasts) for (const l of p.lines) say.add(l.en)
  for (const c of chats) {
    say.add(c.bye.en)
    for (const s of c.steps) {
      say.add(s.en)
      for (const r of s.replies) if (r.back) say.add(r.en).add(r.back.en)
    }
  }
  for (const art of Object.values(scenes).flat()) for (const t of art.things) say.add(`Where is the ${t.word}?`).add(`This is the ${t.word}.`)
  for (const e of glossary.values()) {
    say.add(e.word)
    if (e.example) say.add(e.example.en)
  }
  return [...say]
}
