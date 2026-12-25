import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { flushSync } from 'react-dom'
import { newWords, stillNew } from '../ahead'
import { LEVELS, articles, glossary, storiesAt, type Level, type Story } from '../content/library'
import { nextStory } from '../plan'
import { speak } from '../speech'
import { short } from '../sprint'
import { StillScene, sceneFor } from '../scenes/LiveScene'
import { familiarity, useStore } from '../store'
import { BOOK, Cover, Emblem, TONE } from './Cover'
import { Courier } from './Eagle'
import { PageGoal } from './PageGoal'
import { ReadTabs } from './bits'

// Spine sizes in px, so the row has the uneven skyline of a real shelf.
const SPINE: Record<string, [w: number, h: number]> = {
  lion: [58, 246], bears: [52, 232], tortoise: [54, 262], rabbit: [56, 242], red: [54, 248], treasure: [60, 280], prince: [52, 254], frank: [64, 288], dracula: [60, 266], tom: [66, 276], oz: [60, 258], alice: [64, 268], holmes: [70, 284], magi: [54, 240], heart: [62, 276],
}
const SHELVES: Level[][] = [['A1', 'A2'], ['B1', 'B2'], ['C1']]
// The spine carries a shorter title than the cover.
const SHORT: Record<string, string> = { lion: 'Lion and Mouse', tortoise: 'Hare and Tortoise', rabbit: 'Peter Rabbit', red: 'Red Riding Hood', prince: 'Happy Prince', tom: 'Tom Sawyer', holmes: 'Red-Headed League', magi: 'Gift of the Magi' }
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function Shelf() {
  const s = useStore()
  const [held, setHeld] = useState<{ story: Story; from: DOMRect } | null>(null)
  const spines = useRef<Record<string, HTMLButtonElement | null>>({})
  const next = nextStory(s)
  const far = (x: Story) => Math.abs(LEVELS.indexOf(x.level) - LEVELS.indexOf(s.level))
  const news = [...articles].sort((a, b) => Number(a.id in s.finished) - Number(b.id in s.finished) || far(a) - far(b)).slice(0, 3)
  const take = (story: Story) => {
    const b = spines.current[story.id]
    if (b) setHeld({ story, from: b.getBoundingClientRect() })
  }
  return (
    <>
      <section className="wall">
        <div className="wall-top">
          <div className="wall-title"><h1>Rəfdən bir kitab götür</h1><ReadTabs now="books" /></div>
        </div>
        <PageGoal />
        <button type="button" className="tonight" onClick={() => take(next)}>
          <StillScene fill art={sceneFor(next, s.page[next.id] ?? 0)} />
          <span><span>{next.level} səviyyəsi</span><strong>{next.titleAz}</strong><span className="btn">{s.page[next.id] ? 'Davam et' : 'Bununla başla'}</span></span>
          <Courier />
        </button>
        <div className="shelves">
          {SHELVES.map((levels) => (
            <div className="shelf-row" key={levels[0]}>
              <div className="stand">
                {levels.map((l) => (
                  <div className="group" key={l}>
                    <div className="spines">
                      {storiesAt(l).map((x) => (
                        <button type="button" key={x.id} ref={(el) => { spines.current[x.id] = el }}
                          className={`spine${held?.story.id === x.id ? ' away' : ''}`}
                          style={{ '--w': `${SPINE[x.id][0]}px`, '--h': `${SPINE[x.id][1]}px` } as CSSProperties}
                          aria-label={`${x.titleAz}, ${x.author}, ${x.level}${x.id in s.finished ? ', oxunub' : ''}. Kitabı götür`}
                          onClick={() => take(x)}>
                          <SpineArt story={x} />
                          {(x.id in s.finished || s.page[x.id] > 0) && <i className={`ribbon${x.id in s.finished ? ' full' : ''}`} style={{ color: BOOK[x.id].ink }} />}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                              </div>
              <div className="board">
                {levels.map((l) => (
                  <span key={l} className={l === s.level ? 'mine' : ''} style={{ '--w': `${storiesAt(l).reduce((n, x) => n + SPINE[x.id][0] + 5, 0)}px` } as CSSProperties}>
                    {l}{l === s.level && <span className="sr"> sənin səviyyən</span>}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="fresh-news page">
        <div className="row"><h2>Təzə məqalələr</h2><a className="link" href="#/news">Hamısı</a></div>
        <ul>{news.map((a) => <li key={a.id}><a href={`#/read/${a.id}`} style={{ background: TONE[a.level].bg, color: TONE[a.level].ink }}><StillScene fill art={sceneFor(a, 0)} /><span><strong lang="en">{a.title}</strong><span>{a.titleAz}, {a.level}</span></span></a></li>)}</ul>
      </section>
      {held && <Held key={held.story.id} {...held} onBack={() => { flushSync(() => setHeld(null)); spines.current[held.story.id]?.focus() }} />}
    </>
  )
}

const SpineArt = ({ story }: { story: Story }) => (
  <span className="spine-body" style={{ background: BOOK[story.id].bg, color: BOOK[story.id].ink }}><span className="spine-title" lang="en">{SHORT[story.id] ?? story.title}</span><Emblem id={story.id} /></span>
)

/** The book in hand: it slides out of its slot, turns its cover to the reader, and goes back the same way. */
function Held({ story, from, onBack }: { story: Story; from: DOMRect; onBack: () => void }) {
  const s = useStore()
  const box = useRef<HTMLDialogElement>(null)
  const book = useRef<HTMLDivElement>(null)
  const move = useRef<Animation | undefined>(undefined)
  const leaving = useRef(false)
  const [opening, setOpening] = useState(false)
  const depth = useRef(60)

  useLayoutEffect(() => {
    const d = box.current!, b = book.current!
    if (!d.open) d.showModal()
    const to = b.getBoundingClientRect()
    const scale = from.height / to.height
    depth.current = from.width / scale
    b.style.setProperty('--d', `${depth.current}px`)
    const x = from.x + from.width / 2 - (to.x + to.width / 2)
    const y = from.y + from.height / 2 - (to.y + to.height / 2)
    const at = (dx: number, dy: number, k: number, z: number, turn: number) =>
      `translate(${dx}px, ${dy}px) scale(${k}) perspective(1600px) translateZ(${z}px) rotateY(${turn}deg)`
    const half = -to.width / 2
    move.current = b.animate([
      { transform: at(x, y, scale, half, 90), easing: 'cubic-bezier(.3,0,.5,1)' },
      { transform: at(x, y - 14, scale * 1.14, half, 90), offset: 0.28, easing: 'cubic-bezier(.35,0,.15,1)' },
      { transform: at(0, 0, 1, -depth.current / 2, 14) },
    ], { duration: still() ? 1 : 900, fill: 'both' })
    return () => move.current?.cancel()
  }, [from])

  function back() {
    if (leaving.current || opening) return
    leaving.current = true
    box.current!.classList.add('leaving')
    const a = move.current!
    let over = false
    const end = () => { if (!over) { over = true; onBack() } }
    a.onfinish = end
    a.updatePlaybackRate(-1.35)
    a.play()
    setTimeout(end, 900) // a hidden tab may never report the end of an animation
  }
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  function open() {
    if (leaving.current || opening) return
    setOpening(true)
    timer.current = window.setTimeout(() => { location.hash = `#/read/${story.id}` }, still() ? 0 : 780)
  }

  const page = s.page[story.id] ?? 0
  const fresh = s.ahead[story.id] ? stillNew(s, story.id) : newWords(s, story)
  return (
    <dialog ref={box} className={`held${opening ? ' opening' : ''}`} aria-labelledby="held-title"
      onCancel={(e) => { e.preventDefault(); back() }} onClick={(e) => { if (e.target === e.currentTarget) back() }}>
      <div className="held-book">
        <div className="book3d" ref={book}>
          <div className="b-back" /><div className="b-edge" />
          <div className="b-page"><StillScene art={sceneFor(story, page)} /></div>
          <div className="b-spine"><SpineArt story={story} /></div>
          <div className="b-cover"><Cover story={story} /></div>
        </div>
      </div>
      <div className="held-text">
        <h2 id="held-title">{story.titleAz}</h2>
        <p>{story.author}. {story.note}.</p>
        <p>{story.level} səviyyəsi, {story.pages.length} səhifə. {story.id in s.finished
          ? 'Bu kitabı oxumusan.' : page > 0 ? `Əlfəcin: səhifə ${page + 1}.` : `Sözlərin təxminən ${familiarity(s, story)}%-i sənə tanışdır.`}</p>
        {fresh.length > 0 && <div className="ahead"><p><strong>Sənə yeni ola biləcək sözlər</strong></p><p className="new-chips">{fresh.slice(0, 8).map((w) => <button type="button" key={w} onClick={() => void speak(glossary.get(w)!.word, 1)}><strong lang="en">{glossary.get(w)!.word}</strong> {short(w)}</button>)}</p></div>}
        <div className="actions">
          <button type="button" className="btn" autoFocus onClick={open}>{page > 0 ? 'Davam et' : 'Aç və oxu'}</button>
          <a className="btn quiet" href={`#/chat/${story.id}`}>Qəhrəmanla danış</a>
          <button type="button" className="btn quiet" onClick={back}>Rəfə qaytar</button>
        </div>
      </div>
    </dialog>
  )
}
