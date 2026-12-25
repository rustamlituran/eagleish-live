import { useMemo, useState } from 'react'
import { stillNew } from '../ahead'
import { bare, glossary, sentenceAt, storyById } from '../content/library'
import { gapText, isDue, isLearned } from '../srs'
import { speak } from '../speech'
import { material, short } from '../sprint'
import { dayKey, isSentence, removeWord, saveWord, useStore } from '../store'
import { Courier } from './Eagle'
import { useWord } from './App'
import { Icon, SpeakButton } from './bits'

const fold = (s: string) => s.toLocaleLowerCase('az').replace(/ı/g, 'i')

export function Words() {
  const { cards, level } = useStore()
  const { pick } = useWord()
  const [q, setQ] = useState('')
  const mine = Object.values(cards).sort((a, b) => b.added - a.added)
  const query = fold(q.trim())
  const now = Date.now()
  const rank = (w: string) => (fold(w) === query ? 0 : fold(w).startsWith(query) ? 1 : 2)
  const found = query
    ? [...glossary].filter(([w, e]) => fold(w).includes(query) || fold(e.az).includes(query)).map(([w]) => w)
        .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
    : mine.map((c) => c.word)

  const status = (w: string) => {
    const c = cards[w]
    if (!c) return ''
    if (isLearned(c)) return 'Öyrənilib'
    return isDue(c, now) ? 'Təkrar vaxtıdır' : `${gapText(c.due - now)} sonra`
  }

  return (
    <div className="page">
      <h1>Lüğət</h1>
      <label className="search">
        <span>Söz axtar, ingiliscə və ya azərbaycanca</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} autoCapitalize="none" autoCorrect="off" />
      </label>
      {!query && <NewWords key={level} />}
      {!query && <BookWords />}
      {!query && mine.length > 0 && (
        <div className="row"><h2>Kartlarım: {mine.length}</h2><a className="btn" href="#/practice/cards">Təkrarla</a></div>
      )}
      {!query && !mine.length && (
        <div className="empty box"><Courier />
          <h2>Hələ kartın yoxdur</h2>
          <p>Hekayə oxuyarkən bilmədiyin sözə toxun və “Kartlara əlavə et” düyməsini bas.</p>
          <a className="btn" href="#/books">Kitab seç</a>
        </div>
      )}
      {query && !found.length && <p>“{q}” hekayələrin lüğətində yoxdur. Sözün başqa formasını yoxla.</p>}
      <ul className={query ? 'word-list' : 'word-list tiles-list'}>
        {found.map((w) => isSentence(w) ? <SentenceRow key={w} id={w} status={status(w)} /> : (
          <li key={w}>
            <button type="button" className="word-row" onClick={() => pick({ word: w, storyId: cards[w]?.storyId, index: cards[w]?.index })}>
              <strong lang="en">{glossary.get(w)!.word}</strong>
              <span>{glossary.get(w)!.az}</span>
              <span className="muted">{status(w)}</span>
            </button>
            <SpeakButton text={w} />
          </li>
        ))}
      </ul>
    </div>
  )
}

const HUES = ['#ffc21a', '#ff6fa3', '#4be3a4']
/** Three words a day from texts of the reader's level: turn one over, then keep it. */
function NewWords() {
  const { cards, level } = useStore()
  const today = dayKey()
  const words = useMemo(() => {
    // The same three all day: the date decides the order.
    const key = (w: string) => [...(today + w)].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 7)
    return material(level).words.map((w) => [key(w), w] as const).sort((a, b) => a[0] - b[0]).slice(0, 3).map((x) => x[1])
  }, [level, today])
  const [open, setOpen] = useState<string[]>([])
  return (
    <section className="fresh"><h2>Günün 3 sözü</h2>
      <ul>{words.map((w, i) => {
        const on = open.includes(w), kept = w in cards
        return (
          <li key={w} className={on ? 'on' : ''} style={{ background: HUES[i] }}>
            <button type="button" className="face" aria-expanded={on} onClick={() => { if (!on) void speak(glossary.get(w)!.word, 1); setOpen(on ? open.filter((x) => x !== w) : [...open, w]) }}>
              <strong lang="en">{glossary.get(w)!.word}</strong><span>{on ? short(w) : 'Mənasını aç'}</span></button>
            {on && <button type="button" className="btn" disabled={kept} onClick={() => saveWord(w)}>{kept ? 'Kartlarda' : 'Karta at'}</button>}
          </li>
        )
      })}</ul>
    </section>
  )
}

/** New words of the books opened so far, waiting to be learned. */
function BookWords() {
  const s = useStore()
  const { pick } = useWord()
  const books = Object.keys(s.ahead).reverse().map((id) => ({ story: storyById(id), words: stillNew(s, id) })).filter((x) => x.story && x.words.length)
  if (!books.length) return null
  return (
    <section className="book-words"><h2>Kitablarından yeni sözlər</h2>
      {books.map(({ story, words }, i) => (
        <details className="box" key={story!.id} open={i === 0}><summary>{story!.titleAz}: {words.length} söz</summary>
          <p className="new-chips">{words.map((w) => <button type="button" key={w} onClick={() => pick({ word: w, storyId: story!.id, index: story!.sentences.find((x) => bare(x.en).some((b) => b === w))?.index })}><strong lang="en">{glossary.get(w)!.word}</strong> {short(w)}</button>)}</p>
          <button type="button" className="btn" onClick={() => words.forEach((w) => saveWord(w))}>Hamısını kartlara əlavə et</button></details>
      ))}
    </section>
  )
}

function SentenceRow({ id, status }: { id: string; status: string }) {
  const [story, index] = id.split(':')
  const s = sentenceAt(story, Number(index))
  if (!s) return null
  return (
    <li>
      <div className="word-row"><strong lang="en">{s.en}</strong><span>{s.az}</span><span className="muted">{status}</span></div>
      <button type="button" className="round" aria-label="Cümləni kartlardan çıxar" onClick={() => removeWord(id)}><Icon name="close" /></button>
      <SpeakButton text={s.en} />
    </li>
  )
}
