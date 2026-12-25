import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { shuffle } from '../compare'
import { LEVELS, storyById, type Level } from '../content/library'
import { WELCOME } from '../content/welcome'
import { LANGS, LANG_NAME, SPOKEN, meaning, plain, world, type Lang } from '../content/world'
import { hush, speakIn } from '../speech'
import { getState, logDay, set, useStore } from '../store'
import { BOOK, Cover, TONE } from './Cover'
import { Confetti, EagleFly, EagleHead, Courier } from './Eagle'
import { paint } from './Today'
import { Icon } from './bits'

/** Until every pair has its own library, only this one opens the whole app. */
export const isFull = (s: { know: Lang; learn: Lang }) => s.know === 'az' && s.learn === 'en'

const line = world[0].lines.find((l) => plain(l, 'en').startsWith('One night'))!
/** The night, the swallow and the city: each right answer puts one of them into the picture. */
const ASKED = [1, 3, 5]
/** Where each level stands on the mountain, in per cent. */
const LEDGE = [[20, 86], [68, 71], [30, 54], [64, 37], [44, 19]]

/** First opening, under a minute: say hello, read one sentence as a game, choose where to start. */
export function Welcome() {
  const s = useStore()
  const { know, learn, level } = s
  const say = WELCOME[know]
  const [at, setAt] = useState(0)
  const title = useRef<HTMLHeadingElement>(null)
  const seen = useRef(false)
  const full = isFull(s)

  // Before a choice is made, speak the language of the device. It can be changed on the first screen.
  useEffect(() => {
    if (s.ready) return
    // Many phones in Azerbaijan are set to English, so English alone does not decide it.
    const mine = navigator.languages.map((l) => l.slice(0, 2)).find((l): l is Lang => l !== 'en' && LANGS.includes(l as Lang))
    set(() => ({ know: mine ?? 'az', learn: 'en' }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    if (seen.current) title.current?.focus()
    seen.current = true
    hush(); scrollTo(0, 0)
  }, [at])
  useEffect(() => { document.documentElement.lang = know; return () => { document.documentElement.lang = 'az' } }, [know])

  const pick = (which: 'know' | 'learn', lang: Lang) =>
    set((x) => which === 'know' ? { know: lang, learn: lang === x.learn ? x.know : x.learn } : { learn: lang, know: lang === x.know ? x.learn : x.know })
  function finish(to: string) {
    // Points for the first sentence, once.
    if (!getState().ready && !Object.keys(getState().days).length) logDay('xp', 15)
    set(() => ({ ready: true }))
    location.hash = to
  }
  const choose = (which: 'know' | 'learn', now: Lang) => (
    <label><span>{say[which]}</span><select value={now} onChange={(e) => pick(which, e.target.value as Lang)}>{LANGS.map((l) => <option key={l} value={l}>{LANG_NAME[l]}</option>)}</select></label>
  )
  const top = (
    <div className="hello-top">
      {at > 0 ? <button type="button" className="round" aria-label={say.back} onClick={() => setAt(at - 1)}><Icon name="back" /></button> : <p className="wordmark"><EagleHead /><span>Eagleish</span></p>}
      <span className="dots" role="img" aria-label={`${at + 1} / 3`}>{[0, 1, 2].map((i) => <i key={i} className={i <= at ? 'on' : ''} />)}</span>
    </div>
  )

  if (at === 0) return (
    <div className="hello sky" lang={know}>
      {top}
      <div className="stage">
        <Hills />
        {LANGS.map((l, i) => <button type="button" key={l} className={`greet g${i}`} lang={l} aria-pressed={know === l} aria-label={LANG_NAME[l]} onClick={() => pick('know', l)}>{WELCOME[l].hello}</button>)}
        <Courier />
      </div>
      <div className="hello-sheet"><div>
        <h1 ref={title} tabIndex={-1}>{say.hi}</h1><p>{say.hiText}</p>
        <div className="from-to">{choose('know', know)}{choose('learn', learn)}</div>
        {!full && <p className="pair-note">{say.oneBook}</p>}
        <button type="button" className="btn wide" onClick={() => setAt(1)}>{say.fly}</button>
      </div></div>
    </div>
  )
  if (at === 1) return <Play key={know + learn} know={know} learn={learn} top={top} title={title} onDone={() => setAt(2)} />
  const spot = LEVELS.indexOf(level)
  return (
    <div className="hello climb" lang={know}>
      {top}
      <h1 ref={title} tabIndex={-1}>{say.level}</h1>
      <div className="stage peak">
        <Mountain />
        {LEVELS.map((l, i) => (
          <button type="button" key={l} aria-pressed={l === level} aria-label={`${l}. ${say.levels[i]}`} style={{ left: `${LEDGE[i][0]}%`, top: `${LEDGE[i][1]}%`, ...paint(TONE[l]) }} onClick={() => set(() => ({ level: l as Level }))}>{l}</button>
        ))}
        <span className="climber" style={{ left: `${LEDGE[spot][0]}%`, top: `${LEDGE[spot][1]}%` } as CSSProperties}><EagleFly /></span>
      </div>
      <div className="hello-sheet"><div>
        <p className="chosen" aria-live="polite"><strong>{level}</strong><span>{say.levels[spot]}</span></p>
        {!full && <p className="muted">{say.oneBook}</p>}
        <button type="button" className="btn wide" onClick={() => finish('#/')}>{say.start}</button>
        {full && <button type="button" className="link" onClick={() => finish('#/level')}>{say.unsure}</button>}
      </div></div>
    </div>
  )
}

/** One sentence of a book. Each piece that is understood appears in the picture. */
function Play({ know, learn, top, title, onDone }: { know: Lang; learn: Lang; top: React.ReactNode; title: React.RefObject<HTMLHeadingElement | null>; onDone: () => void }) {
  const say = WELCOME[know]
  const [n, setN] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const key = ASKED[n]
  const options = useMemo(() => shuffle([...ASKED]), [])
  const won = n === ASKED.length
  // With no recording in the language being learned, the game is silent.
  const voice = (text: string) => { if (SPOKEN.includes(learn)) void speakIn(learn, text, 1) }
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  function choose(k: number) {
    if (picked !== null) return
    setPicked(k)
    timer.current = window.setTimeout(() => {
      setPicked(null); setN(n + 1)
      if (n + 1 === ASKED.length) voice(plain(line, learn))
    }, k === key ? 900 : 1900)
  }
  const shown = (k: number) => (ASKED.includes(k) && ASKED.indexOf(k) < n) || (picked !== null && k === key)
  return (
    <div className={`hello night${shown(1) ? ' dark' : ''}`} lang={know}>
      {top}
      <div className="stage">
        <Scene night={shown(1)} bird={shown(3)} city={shown(5)} />
        <p className="story-line" lang={learn}>{line.bits[learn].map((b, i) => b.key === undefined ? b.text : <span key={i} className={b.key === key ? 'ask' : shown(b.key) || won ? 'known' : ''}>{b.text}</span>)}</p>
        {won && <Confetti />}
      </div>
      <div className="hello-sheet"><div>
        <h1 ref={title} tabIndex={-1}>{won ? say.won : say.ask}</h1>
        {won ? <><p>{say.wonText}</p><button type="button" className="btn wide" onClick={onDone}>{say.next}</button></> : (
          <div className="choices long">{options.map((k) => (
            <button type="button" key={k} disabled={picked !== null || ASKED.indexOf(k) < n} className={picked !== null && k === key ? 'right' : picked === k ? 'wrong' : ASKED.indexOf(k) < n ? 'used' : ''} onClick={() => choose(k)}>{meaning(line, k, know)}</button>
          ))}</div>
        )}
        <p className="verdict" role="status">{picked === null ? '' : picked === key ? say.right : `${say.wrong}: ${meaning(line, key, know)}`}</p>
      </div></div>
    </div>
  )
}

const Hills = () => (
  <svg className="backdrop" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <circle cx="560" cy="90" r="46" fill="#ffd23c" />
    <path d="M160 96a26 26 0 0 1 48 -12a22 22 0 0 1 38 12zM600 170a22 22 0 0 1 40 -10a18 18 0 0 1 30 10z" fill="#fff" opacity=".85" />
    <path d="M0 330q200 -110 420 -30t380 -40v140H0z" fill="#00b86b" /><path d="M0 368q240 -60 460 -8t340 -16v56H0z" fill="#008f57" />
  </svg>
)

const Scene = ({ night, bird, city }: { night: boolean; bird: boolean; city: boolean }) => (
  <svg className="backdrop scene-play" viewBox="0 0 800 460" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path d="M0 300q200 -40 400 0t400 0v160H0z" fill="#ff6f61" /><circle cx="400" cy="296" r="70" fill={night ? '#1a1f66' : '#ffd23c'} /><path d="M0 330q200 -40 400 0t400 0v130H0z" fill={night ? '#2b2f8f' : '#e0455c'} />
    <g className={night ? 'in' : ''}><circle cx="530" cy="110" r="48" fill="#ffe28a" /><circle cx="552" cy="96" r="42" fill="#1a1f66" />
      {[[260, 70], [330, 140], [420, 60], [610, 190], [300, 210], [500, 220], [220, 160]].map(([x, y]) => <path key={x} d={`M${x} ${y - 8}l2.500 5.500l5.500 2.500l-5.500 2.500l-2.500 5.500l-2.500 -5.500l-5.500 -2.500l5.500 -2.500z`} fill="#fff" />)}</g>
    <g className={city ? 'rise in' : 'rise'}>
      <path d="M160 460V330h60v-40l30 -30l30 30v60h50v-110h70v70h40v-50l35 -40l35 40v90h40v-70h60v180z" fill="#e01e6a" /><path d="M100 460v-80h90v30h80v-50h60v60h100v-40h70v40h90v-60h80v100z" fill="#7a2ff0" />
      {[[350, 270], [370, 270], [350, 300], [464, 270], [480, 300], [250, 310], [560, 310], [580, 340], [130, 410], [300, 390], [460, 410], [620, 400]].map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="10" height="14" rx="2" fill="#ffc21a" />)}
    </g>
    <g className={bird ? 'fly in' : 'fly'}>
      <path d="M330 190Q380 160 400 200Q430 140 490 130Q456 170 440 212Q470 222 500 252Q452 246 424 232Q400 250 376 232Q340 226 330 190z" fill="#12b5ff" /><path d="M376 232Q396 236 412 218Q400 206 384 208Q370 216 376 232z" fill="#fff" />
      <path d="M362 214l-20 8l20 4z" fill="#ffc21a" /><circle cx="374" cy="212" r="4" fill="#17203d" />
    </g>
  </svg>
)

const Mountain = () => (
  <svg className="backdrop" viewBox="0 0 400 400" preserveAspectRatio="none" aria-hidden="true">
    <path d="M-20 400L60 230L120 270L180 60Q200 30 222 62L290 210L330 180L420 400z" fill="#5a4be0" /><path d="M180 60Q200 30 222 62L244 110L222 100L200 124L182 100L164 116z" fill="#fff" />
    <path d="M0 330q100 -40 200 -6t200 -20v96H0z" fill="#00b86b" />
    <path d="M80 344C190 330 260 320 272 284C284 240 110 260 120 216C130 176 250 190 256 148C260 110 190 110 176 76" fill="none" stroke="#ffc21a" strokeWidth="5" strokeDasharray="2 12" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
  </svg>
)

/** Home for a pair of languages that has only the shared books. */
export function OneBook() {
  const { know, learn } = useStore()
  const say = WELCOME[know]
  const book = world[0]
  return (
    <div className="page today" lang={know}>
      <section className="lesson">
        <h1>{say.shelf}</h1>
        <a className="hero" href={`#/world/${book.id}`} style={paint(BOOK[book.id])}>
          <span className="hero-cover"><Cover story={storyById(book.id)!} /></span>
          <span className="hero-text"><span>{LANG_NAME[know]}, {LANG_NAME[learn]}</span><strong lang={learn}>{plain(book.title, learn)}</strong><span>{say.author}</span><span className="btn">{say.read}</span></span>
        </a>
        <p className="muted">{say.shelfText}</p>
        <button type="button" className="btn" onClick={() => { set(() => ({ know: 'az', learn: 'en' })); location.hash = '#/' }}>{LANG_NAME.az}, {LANG_NAME.en}</button>
        <a className="btn quiet" href="#/welcome">{say.again}</a>
      </section>
    </div>
  )
}
