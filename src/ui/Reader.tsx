import { useEffect, useRef, useState } from 'react'
import { lookAhead, stillNew } from '../ahead'
import { chatFor } from '../content/chats'
import { storyById, type Story } from '../content/library'
import { LiveScene, StillScene, sceneFor } from '../scenes/LiveScene'
import { hush, prepare, speak } from '../speech'
import { finishStory, getState, logDay, set, useStore } from '../store'
import { useWord } from './App'
import { Leaf, type Hand } from './Leaf'
import { NextStep } from './Today'
import { Accent, Icon, LiveSentence, Quiz, Speed } from './bits'


export function Reader({ id }: { id?: string }) {
  const story = storyById(id ?? '')
  return story ? <Pages story={story} /> : (
    <div className="page"><h1>Bu kitab tapılmadı</h1><a className="btn" href="#/">Dərsə qayıt</a></div>
  )
}

/** The printed text of a page; `live` makes its words tappable. */
function PageText({ story, page, showAz, speaking, live }: { story: Story; page: number; showAz: boolean; speaking?: number | null; live?: boolean }) {
  const fresh = stillNew(useStore(), story.id).length
  return (
    <div className="page-text">
      {page === 0 && (
        <div className="opening-lines">
          {live ? <h1 lang="en">{story.title}</h1> : <p className="h1" lang="en">{story.title}</p>}
          <p className="muted">{story.author}. {story.note}.</p>
          {live && fresh > 0 && <p className="new-note"><span className="w new">{fresh} söz</span> sənə yeni ola bilər. Mətndə belə işarələnib və lüğətindədir.</p>}
        </div>
      )}
      {story.pages[page].map((para) => (
        <div className="para" key={para[0].index}>
          <p>{para.map((s) => (
            <span key={s.index}>{live ? <LiveSentence s={s} storyId={story.id} speaking={speaking === s.index} /> : <span className="sentence">{s.en}</span>}{' '}</span>
          ))}</p>
          {showAz && <p className="az">{para.map((s) => s.az).join(' ')}</p>}
        </div>
      ))}
      {story.news ? (
        <p className="muted source-line">Faktların mənbəyi: {live
          ? <a href={story.news.url} target="_blank" rel="noreferrer">{story.news.source}</a> : <u>{story.news.source}</u>}, {story.news.date}. Mətn öz sözlərimizlə yazılıb.</p>
      ) : <p className="folio">{page + 1}</p>}
    </div>
  )
}

function Pages({ story }: { story: Story }) {
  const { page: saved } = useStore()
  const { picked, pick } = useWord()
  const count = story.pages.length
  // `wanted` is the bookmark; `shown` catches up one leaf at a time, so quick double turns stay in order.
  const wanted = Math.min(saved[story.id] ?? 0, count - 1)
  const [shown, setShown] = useState(wanted)
  const [leaf, setLeaf] = useState<{ to: number; width: number; left: number; two: boolean; tall: number; from?: number } | null>(null)
  const [showAz, setShowAz] = useState(false)
  const [speaking, setSpeaking] = useState<number | null>(null)
  const [stage, setStage] = useState<'read' | 'quiz' | 'done'>('read')
  const [score, setScore] = useState(0)
  const spread = useRef<HTMLDivElement>(null)
  const run = useRef(0)
  const last = wanted === count - 1

  // An article is read in one sitting, so it never becomes the book to continue.
  const news = story.news
  const home = news ? '#/news' : '#/'
  useEffect(() => lookAhead(story), [story])
  useEffect(() => { if (!news) set(() => ({ lastStory: story.id })) }, [story.id, news])
  useEffect(() => () => { run.current++; hush() }, [])

  useEffect(() => {
    if (leaf || wanted === shown) return
    const to = shown + Math.sign(wanted - shown)
    const el = spread.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return setShown(wanted)
    const two = el.clientWidth >= 780
    setLeaf({ to, two, width: two ? el.clientWidth / 2 : el.clientWidth, left: two ? el.clientWidth / 2 : 0, tall: el.offsetHeight })
  }, [wanted, shown, leaf])

  const stop = () => { run.current++; hush(); setSpeaking(null) }

  async function play() {
    const mine = ++run.current
    const lines = story.pages[wanted].flat()
    for (const [i, s] of lines.entries()) {
      if (lines[i + 1]) prepare(lines[i + 1].en)
      setSpeaking(s.index)
      const el = document.querySelector(`[data-index="${s.index}"]`)
      const r = el?.getBoundingClientRect()
      if (r && (r.top < 80 || r.bottom > innerHeight - 110)) el!.scrollIntoView({ block: 'center', behavior: 'smooth' })
      const ok = await speak(s.en, getState().rate)
      if (run.current !== mine) return
      if (!ok) break
    }
    setSpeaking(null)
  }

  function turn(to: number) {
    if (to < 0 || to >= count) return
    stop()
    pick(null)
    if (to > wanted) logDay('read')
    set((s) => ({ page: { ...s.page, [story.id]: to } }))
    scrollTo(0, 0)
  }
  function toQuiz() {
    stop(); pick(null); logDay('read'); setStage('quiz'); scrollTo(0, 0)
  }

  useEffect(() => {
    if (stage !== 'read') return
    const onKey = (e: KeyboardEvent) => {
      if (picked || e.altKey || e.metaKey || e.ctrlKey) return
      if (e.key === 'ArrowRight') turn(wanted + 1)
      else if (e.key === 'ArrowLeft') turn(wanted - 1)
      else if (e.key === 'Escape') location.hash = home
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  // Turning by hand: the leaf follows the finger and, when let go, finishes the turn or falls back.
  const finger = useRef<{ id: number; x: number; y: number; to: number; w: number; two: boolean; scroll: number; last: [number, number]; speed: number } | null>(null)
  const hand = useRef<Hand | null>(null)
  function grab(e: React.PointerEvent) {
    if (e.pointerType === 'mouse') return
    finger.current = !e.isPrimary || picked || leaf ? null
      : { id: e.pointerId, x: e.clientX, y: e.clientY, to: -1, w: 0, two: false, scroll: 0, last: [e.clientX, e.timeStamp], speed: 0 }
  }
  function drag(e: React.PointerEvent) {
    const f = finger.current, el = spread.current
    if (!f || !el || e.pointerId !== f.id) return
    const dx = e.clientX - f.x
    if (f.to < 0) {
      if (Math.abs(dx) < 10 || Math.abs(dx) < 1.3 * Math.abs(e.clientY - f.y)) return
      const to = shown + (dx < 0 ? 1 : -1)
      if (to < 0 || to >= count || wanted !== shown) { finger.current = null; return }
      stop()
      f.x = e.clientX
      f.to = to
      f.two = el.clientWidth >= 780
      f.w = f.two ? el.clientWidth / 2 : el.clientWidth
      el.setPointerCapture(f.id) // the touched word is about to be replaced by its printed copy
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        // On a phone the new page starts at its top, and the page being read keeps its place through `from`.
        f.scroll = f.two ? 0 : scrollY
        hand.current = { t: 0, held: true, go: false }
        setLeaf({ to, two: f.two, width: f.w, left: f.two ? f.w : 0, tall: el.offsetHeight, from: f.scroll })
        if (f.scroll) scrollTo({ top: 0, behavior: 'instant' })
      }
    }
    const gone = Math.max(0, Math.min(2 * f.w, (e.clientX - f.x) * (f.to > shown ? -1 : 1)))
    const dt = e.timeStamp - f.last[1]
    if (dt > 0) f.speed = 0.6 * f.speed + 0.4 * ((e.clientX - f.last[0]) / dt) * (f.to > shown ? -1 : 1)
    f.last = [e.clientX, e.timeStamp]
    // Keep the free edge of the leaf under the finger. On a phone a returning leaf enters from the spine.
    const edge = f.two || f.to > shown ? 1 - gone / f.w : -gone / f.w
    if (hand.current) hand.current.t = Math.acos(Math.max(-1, Math.min(1, edge))) / Math.PI
  }
  function release(e: React.PointerEvent) {
    const f = finger.current
    if (!f || e.pointerId !== f.id) return
    finger.current = null
    if (f.to < 0) return
    const gone = (e.clientX - f.x) * (f.to > shown ? -1 : 1)
    const go = e.type === 'pointerup' && gone > 0 && f.speed > -0.1 && (gone > f.w * 0.3 || f.speed > 0.35)
    if (hand.current) { hand.current.go = go; hand.current.held = false; hand.current.drop?.() }
    if (go) turn(f.to)
  }

  // While a leaf is in the air: earlier picture on the left, later text on the right.
  const low = leaf ? Math.min(shown, leaf.to) : shown
  const high = leaf ? Math.max(shown, leaf.to) : shown
  const picturePage = leaf?.two === false ? high : low
  const raised = leaf?.from ? { transform: `translateY(${-leaf.from}px)` } : undefined
  const under = leaf && leaf.to < shown ? raised : undefined
  const chat = chatFor(story.id)

  return (
    <>
      <header className="reader-bar">
        <a className="round plain" href={home} aria-label={news ? 'Məqalələrə qayıt' : 'Dərsə qayıt'}><Icon name="back" /></a>
        <div className="reader-title"><strong lang="en">{story.title}</strong>
          <div className="progress" role="progressbar" aria-label="Oxunan hissə" aria-valuemin={0} aria-valuemax={count}
            aria-valuenow={stage === 'read' ? wanted + 1 : count}>
            {story.pages.map((_, i) => <i key={i} className={i <= wanted ? 'on' : ''} />)}
          </div>
        </div>
      </header>

      {stage === 'read' && (
        <>
          <div className="desk">
            <div className={`spread${leaf ? ' turning' : ''}`} ref={spread}
              style={{ minHeight: leaf?.tall, '--before': shown + 1, '--after': count - shown } as React.CSSProperties}
              onPointerDown={grab} onPointerMove={drag} onPointerUp={release} onPointerCancel={release}>
              <div className="leaf-left" style={under}>
                {leaf ? <Still story={story} page={picturePage} /> : (
                  <LiveScene key={shown} art={sceneFor(story, shown)} onPick={(word) => pick({ word })} />
                )}
              </div>
              <div className="leaf-right" style={under}>
                <PageText story={story} page={high} showAz={showAz} speaking={speaking} live={!leaf} />
                <div className="turn">
                  {wanted > 0 && <button type="button" className="btn quiet" onClick={() => turn(wanted - 1)}>Əvvəlki</button>}
                  {last ? <button type="button" className="btn" onClick={toQuiz}>Sualları cavabla</button>
                    : <button type="button" className="btn" onClick={() => turn(wanted + 1)}>Vərəqi çevir</button>}
                </div>
              </div>
              {leaf && (
                <Leaf key={`${shown}-${leaf.to}`} width={leaf.width} left={leaf.left} forward={leaf.to > shown}
                  front={leaf.two ? <div className="leaf-right"><PageText story={story} page={low} showAz={showAz} /></div>
                    : <div style={leaf.to > shown ? raised : undefined}><div className="leaf-left"><Still story={story} page={low} /></div><div className="leaf-right"><PageText story={story} page={low} showAz={showAz} /></div></div>}
                  back={leaf.two ? <div className="leaf-left"><Still story={story} page={high} /></div> : null}
                  hand={leaf.from === undefined ? undefined : hand}
                  onDone={(turned) => {
                    hand.current = null
                    if (turned) setShown(leaf.to)
                    else if (leaf.from) requestAnimationFrame(() => scrollTo({ top: leaf.from, behavior: 'instant' }))
                    setLeaf(null)
                  }} />
              )}
            </div>
          </div>
          <div className="player">
            <button type="button" className="btn" onClick={() => (speaking === null ? play() : stop())}>
              <Icon name={speaking === null ? 'play' : 'pause'} />{speaking === null ? 'Dinlə' : 'Dayandır'}
            </button>
            <Speed />
            <Accent />
            <button type="button" className="btn quiet" aria-pressed={showAz} onClick={() => setShowAz(!showAz)}>
              {showAz ? 'Tərcüməni gizlət' : 'Tərcümə'}
            </button>
          </div>
        </>
      )}
      {stage === 'quiz' && (
        <div className="page narrow">
          <Quiz questions={story.quiz} onDone={(n) => { finishStory(story, n); setScore(n); setStage('done') }} />
        </div>
      )}
      {stage === 'done' && (
        <div className="page narrow">
          <h1>{news ? 'Məqaləni bitirdin' : 'Kitabı bitirdin'}</h1>
          <p>Düz cavab: {score} / {story.quiz.length}. Kartlara əlavə etmədiyin sözlər bildiklərinə yazıldı.</p>
          <NextStep />
          <div className="actions">
            {chat && <a className="btn quiet" href={`#/chat/${story.id}`}>{chat.name} ilə danış</a>}
            <a className="btn quiet" href={`#/practice/speak/${story.id}`}>Cümlələri ucadan de</a>
            <a className="btn quiet" href={`#/practice/write/${story.id}`}>{news ? 'Mövzu' : 'Hekayə'} haqqında yaz</a>
            {news && <a className="btn quiet" href="#/news">Başqa məqalə seç</a>}
            <button type="button" className="btn quiet" onClick={() => { set((s) => ({ page: { ...s.page, [story.id]: 0 } })); setShown(0); setStage('read') }}>Yenidən oxu</button>
          </div>
        </div>
      )}
    </>
  )
}

const Still = ({ story, page }: { story: Story; page: number }) => <div className="scene"><StillScene art={sceneFor(story, page)} /></div>
