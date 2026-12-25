import { useEffect, useRef, useState, type ReactNode } from 'react'
import { pieces, type Sentence } from '../content/library'
import { speak } from '../speech'
import { RATES, SLOW, set, useStore } from '../store'
import { useWord } from './App'

// Drawn for this app on a 24 px grid: solid shapes in two tones. `d` is the lighter layer, `s` a line.
const R = ({ at: [x, y, w, h], r = 2, c, turn }: { at: [number, number, number, number]; r?: number; c?: string; turn?: number }) => (
  <rect x={x} y={y} width={w} height={h} rx={r} className={c} transform={turn ? `rotate(${turn} ${x + w / 2} ${y + h / 2})` : undefined} />
)
const ICONS = {
  home: <><path className="d" d="M5 10v9a2.500 2.500 0 0 0 2.500 2.500h9A2.500 2.500 0 0 0 19 19v-9l-7-6z" /><path className="s" d="M2.800 11.300 10.600 4a2 2 0 0 1 2.800 0l7.800 7.300" /><path d="M9.500 21.500V17a2.500 2.500 0 0 1 5 0v4.500z" /></>,
  books: <><R at={[3, 4, 5.200, 17]} /><R c="d" at={[9.200, 7.500, 4.600, 13.500]} /><R at={[15.800, 4.600, 4.800, 16.200]} turn={-13} /></>,
  chat: <><path className="d" d="M10 9h8.500A2.500 2.500 0 0 1 21 11.500V16a2.500 2.500 0 0 1-2 2.450v2.650a.700.700 0 0 1-1.200.500L14.700 18.500H11.500A2.500 2.500 0 0 1 9 16z" /><path fillRule="evenodd" d="M5.800 2.500h8.400A3.300 3.300 0 0 1 17.500 5.800v4.400a3.300 3.300 0 0 1-3.300 3.300H9.600l-3.200 3a.800.800 0 0 1-1.400-.600v-2.500a3.300 3.300 0 0 1-2.500-3.200V5.800A3.300 3.300 0 0 1 5.800 2.500zM5.400 8a1.100 1.100 0 1 0 2.200 0a1.100 1.100 0 1 0-2.200 0zM8.900 8a1.100 1.100 0 1 0 2.200 0a1.100 1.100 0 1 0-2.200 0zM12.400 8a1.100 1.100 0 1 0 2.200 0a1.100 1.100 0 1 0-2.200 0z" /></>,
  words: <><path className="d" d="M12.700 6.600C14.500 5 17 4.300 20 4.300A1.700 1.700 0 0 1 21.700 6v10.600a1.700 1.700 0 0 1-1.700 1.700c-3 0-5.300.6-7.300 2.100z" /><path d="M11.300 6.600C9.500 5 7 4.300 4 4.300A1.700 1.700 0 0 0 2.300 6v10.600A1.700 1.700 0 0 0 4 18.300c3 0 5.300.6 7.300 2.100z" /></>,
  dict: <><path className="d" d="M6.800 17.200H20v2.600a1.700 1.700 0 0 1-1.700 1.700H6.800a2.150 2.150 0 0 1 0-4.300z" /><path fillRule="evenodd" d="M6.800 2.500h10.700A2.500 2.500 0 0 1 20 5v10.700H6.800A4 4 0 0 0 4 17V5.300a2.800 2.800 0 0 1 2.800-2.800zM12 4.900l3.600 8.300h-2.100l-.600-1.500h-1.800l-.600 1.500H8.400zM12 7.900l-.700 2.100h1.400z" /></>,
  practice: <g transform="rotate(-38 12 12)"><R c="d" at={[7, 10.400, 10, 3.200]} r={0} /><R at={[5, 5.500, 4.200, 13]} r={1.900} /><R at={[14.800, 5.500, 4.200, 13]} r={1.900} /><R c="d" at={[1.300, 8.200, 3.100, 7.600]} r={1.500} /><R c="d" at={[19.600, 8.200, 3.100, 7.600]} r={1.500} /></g>,
  pencil: <><path d="M13.800 6.200l4 4L9.300 18.700a2 2 0 0 1-1 .550l-3.900.850a.700.700 0 0 1-.850-.850l.850-3.900a2 2 0 0 1 .550-1z" /><path className="d" d="M15 5l1.400-1.400a2 2 0 0 1 2.800 0l1.200 1.200a2 2 0 0 1 0 2.800L19 9z" /><R c="d" at={[12.500, 18.500, 8.500, 2.300]} r={1.150} /></>,
  cards: <><R c="d" at={[3.500, 3.500, 11.500, 15]} r={2.800} turn={-12} /><path fillRule="evenodd" d="M10.800 5.500h7.400A2.800 2.800 0 0 1 21 8.300v10.400a2.800 2.800 0 0 1-2.800 2.800h-7.400A2.800 2.800 0 0 1 8 18.700V8.300a2.800 2.800 0 0 1 2.800-2.800zM14.500 9l1.250 3.250L19 13.500l-3.250 1.250L14.500 18l-1.250-3.250L10 13.500l3.250-1.250z" /></>,
  listen: <><path className="s" d="M4.500 14v-2a7.500 7.500 0 0 1 15 0v2" /><R at={[2.800, 12.500, 5.400, 8.800]} r={2.400} /><R at={[15.800, 12.500, 5.400, 8.800]} r={2.400} /></>,
  build: <><R at={[2.800, 4, 9.700, 7]} r={2.200} /><R c="d" at={[14, 4, 7.200, 7]} r={2.200} /><R c="d" at={[2.800, 13, 6.200, 7]} r={2.200} /><R at={[10.500, 13, 10.700, 7]} r={2.200} /></>,
  mic: <><R at={[8.200, 2.500, 7.600, 12.500]} r={3.800} /><path className="s d" d="M4.800 11.500a7.200 7.200 0 0 0 14.400 0" /><path className="s" d="M12 19v2.300" /></>,
  sound: <><path d="M11.300 4.300a1.100 1.100 0 0 1 1.800.850v13.700a1.100 1.100 0 0 1-1.800.850L7.200 16.200H5a2.200 2.200 0 0 1-2.200-2.200v-4A2.200 2.200 0 0 1 5 7.800h2.200z" /><path className="s" d="M16.200 9.300a4 4 0 0 1 0 5.400" /><path className="s d" d="M18.800 6.500a8 8 0 0 1 0 11" /></>,
  flame: <path fillRule="evenodd" d="M13 2.300c.300 3.900 6.500 5.900 6.500 12.200a7.500 7.500 0 0 1-15 0c0-2.700 1.300-4.600 2.900-6.100.200 1.500.9 2.500 1.900 3C9 7.900 10.200 4.600 13 2.300zM12.200 13c1.700 1.400 2.600 2.500 2.600 4.100a2.700 2.700 0 0 1-5.400 0c0-1.600 1-2.700 2.800-4.100z" />,
  play: <path d="M7 5.300v13.400a1.300 1.300 0 0 0 2 1.100l10.700-6.700a1.300 1.300 0 0 0 0-2.200L9 4.200a1.300 1.300 0 0 0-2 1.100z" />,
  pause: <><R at={[6, 4.500, 4.300, 15]} r={1.500} /><R at={[13.700, 4.500, 4.300, 15]} r={1.500} /></>,
  plus: <path className="s" d="M12 5v14M5 12h14" />,
  close: <path className="s" d="M6 6l12 12M18 6 6 18" />,
  back: <path className="s" d="M14.500 5l-7 7 7 7" />,
  voice: <><circle cx="8.800" cy="7.500" r="4.300" /><path d="M1.500 19.500c0-3.600 3.200-6 7.300-6s7.300 2.400 7.300 6a1.500 1.500 0 0 1-1.500 1.500H3a1.500 1.500 0 0 1-1.500-1.500z" /><path className="s" d="M16.300 5.300a4 4 0 0 1 0 4.900" /><path className="s d" d="M19.300 3a8 8 0 0 1 0 9.500" /></>,
  swap: <><path className="s" d="M4 8.500h15M15 4.500l4 4-4 4" /><path className="s d" d="M20 16H5M9 12.500 5 16l4 3.500" /></>,
  shield: <><path d="M12 2l8.500 3v6c0 5.500 -3.500 9 -8.500 11c-5 -2 -8.500 -5.500 -8.500 -11V5z" /><path className="s" d="M8.500 11.800l2.500 2.500l4.600 -4.800" style={{ stroke: 'var(--surface)' }} /></>,
  star: <path d="M12 2.200l2.900 6.100l6.700 .9l-4.900 4.600l1.200 6.600L12 17.200l-5.900 3.200l1.200 -6.600l-4.900 -4.600l6.700 -.9z" />,
  check: <path className="s" d="M5 12.500l4.500 4.500L19 7.500" />,
}
export type IconName = keyof typeof ICONS

export const Icon = ({ name }: { name: IconName }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">{ICONS[name]}</svg>

export function SpeakButton({ text, label, slow }: { text: string; label?: string; slow?: boolean }) {
  const rate = useStore().rate
  return (
    <button type="button" className={label ? 'btn quiet' : 'round'} aria-label={label ? undefined : `Dinlə: ${text}`}
      onClick={() => speak(text, slow ? SLOW : rate)}>
      <Icon name="sound" />{label}
    </button>
  )
}

// `soon`: not all recorded yet, so it cannot be chosen.
const VOICES: { accent: 'us' | 'gb'; voice: 'm' | 'f'; name: string; about: string; soon?: boolean }[] = [
  { accent: 'us', voice: 'm', name: 'Michael', about: 'Amerikan, kişi' },
  { accent: 'us', voice: 'f', name: 'Heart', about: 'Amerikan, qadın', soon: true },
  { accent: 'gb', voice: 'm', name: 'George', about: 'Britaniya, kişi' },
  { accent: 'gb', voice: 'f', name: 'Emma', about: 'Britaniya, qadın', soon: true },
]
const RATE_NAMES = ['Yavaş', 'Adi', 'Sürətli']

/** Books and articles are the two halves of the reading section. */
export const ReadTabs = ({ now }: { now: 'books' | 'news' }) => (
  <nav className="halves" aria-label="Oxu bölməsi">
    <a href="#/books" aria-current={now === 'books' ? 'page' : undefined}>Kitablar</a>
    <a href="#/news" aria-current={now === 'news' ? 'page' : undefined}>Məqalələr</a>
  </nav>
)

/** An icon that opens a short list of choices. The names appear only in the list. */
function Pick({ label, icon, options, now, onPick }: {
  label: string; icon: ReactNode; now: number; onPick: (i: number) => void
  options: { name: string; about?: string; badge?: string; off?: boolean }[]
}) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    box.current?.querySelector<HTMLElement>('[aria-checked=true]')?.focus()
    const away = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); button.current?.focus(); return }
      const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
      if (!step) return
      e.preventDefault()
      const all = [...box.current!.querySelectorAll<HTMLElement>('[role=menuitemradio]:not(:disabled)')]
      all[(all.indexOf(document.activeElement as HTMLElement) + step + all.length) % all.length].focus()
    }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', key, true)
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', key, true) }
  }, [open])
  return (
    <div className="pick" ref={box}>
      <button type="button" className="pick-button" ref={button} aria-haspopup="menu" aria-expanded={open}
        aria-label={`${label}: ${options[now]?.name ?? ''}. Dəyiş`} title={label} onClick={() => setOpen(!open)}>{icon}</button>
      {open && (
        <div className="pick-list" role="menu" aria-label={label}>
          <p>{label}</p>
          {options.map((o, i) => (
            <button type="button" role="menuitemradio" disabled={o.off} aria-checked={i === now} key={o.name} onClick={() => { onPick(i); setOpen(false); button.current?.focus() }}>
              {o.badge && <b>{o.badge}</b>}
              <span><strong>{o.name}</strong>{o.about && <span className="muted">{o.about}</span>}</span>
              {i === now && <Icon name="check" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/** Chooses the voice, and with it the accent, for the whole app. */
export function Accent() {
  const { accent } = useStore()
  return (
    <Pick label="Səs" icon={<Icon name="voice" />} now={VOICES.findIndex((v) => v.accent === accent && !v.soon)}
      options={VOICES.map((v) => ({ name: v.name, about: v.soon ? 'Hazırlanır' : v.about, off: v.soon, badge: v.accent === 'us' ? 'US' : 'UK' }))}
      onPick={(i) => { set(() => ({ accent: VOICES[i].accent, voice: VOICES[i].voice })); speak('Yes!', 1) }} />
  )
}

/** Chooses how fast the voice reads. The needle on the icon shows the choice. */
export function Speed() {
  const now = RATES.indexOf(useStore().rate)
  return (
    <Pick label="Oxu sürəti" now={now} options={RATE_NAMES.map((name) => ({ name }))} onPick={(i) => set(() => ({ rate: RATES[i] }))}
      icon={<svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path className="s d" d="M4.700 18a9 9 0 1 1 14.600 0" /><path className="s" d="M12 13.500V8" transform={`rotate(${[-55, 0, 55][now] ?? 0} 12 13.500)`} /><circle cx="12" cy="13.500" r="2.300" /></svg>} />
  )
}

/** A sentence whose every word can be tapped for its meaning. */
export function LiveSentence({ s, storyId, speaking }: { s: Sentence; storyId: string; speaking?: boolean }) {
  const { picked, pick } = useWord()
  const { cards, known, ahead } = useStore()
  const fresh = ahead[storyId]
  return (
    <span className={speaking ? 'sentence speaking' : 'sentence'} data-index={s.index} data-story={storyId} lang="en">
      {pieces(s.en).map((p, i) =>
        p.word ? (
          // A span, not a <button>: buttons let a line break between a word and its quote mark.
          <span role="button" tabIndex={0} key={i} data-word={p.word}
            className={`w${cards[p.word] ? ' saved' : !known[p.word] && fresh?.includes(p.word) ? ' new' : ''}${picked?.word === p.word && picked.index === s.index && picked.storyId === storyId ? ' on' : ''}`}
            onClick={() => pick({ word: p.word!, storyId, index: s.index })}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' && e.key !== ' ') return
              e.preventDefault()
              pick({ word: p.word!, storyId, index: s.index })
            }}>
            {p.text}
          </span>
        ) : p.text,
      )}
    </span>
  )
}

/** A sentence with one word picked out in it. */
export const Marked = ({ text, word }: { text: string; word: string }) => (
  <span lang="en">{pieces(text).map((p, i) => (p.word === word ? <mark key={i}>{p.text}</mark> : p.text))}</span>
)

export function Quiz({ questions, onDone }: {
  questions: { q: string; options: string[]; correct: number }[]
  onDone: (right: number) => void
}) {
  const [at, setAt] = useState(0)
  const [chosen, setChosen] = useState<number | null>(null)
  const [right, setRight] = useState(0)
  const q = questions[at]
  const last = at === questions.length - 1
  return (
    <section className="quiz" aria-live="polite">
      <p className="muted">Sual {at + 1} / {questions.length}</p>
      <span className="meter" aria-hidden="true"><i style={{ width: `${((at + (chosen === null ? 0 : 1)) / questions.length) * 100}%` }} /></span>
      <h2 lang="en">{q.q}</h2>
      <div className="options" lang="en">
        {q.options.map((o, i) => (
          <button type="button" key={o} disabled={chosen !== null}
            className={chosen === null ? '' : i === q.correct ? 'right' : i === chosen ? 'wrong' : ''}
            onClick={() => { setChosen(i); if (i === q.correct) setRight(right + 1) }}>
            {o}
          </button>
        ))}
      </div>
      {chosen !== null && (
        <div className={`row verdict ${chosen === q.correct ? 'right' : 'wrong'}`}>
          <p>{chosen === q.correct ? 'Düzdür.' : 'Düz cavab yaşıl rəngdədir.'}</p>
          <button type="button" className="btn" autoFocus onClick={() => (last ? onDone(right) : (setAt(at + 1), setChosen(null)))}>
            {last ? 'Nəticəyə bax' : 'Növbəti sual'}
          </button>
        </div>
      )}
    </section>
  )
}
