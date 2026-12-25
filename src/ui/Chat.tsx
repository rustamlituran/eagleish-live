import { useEffect, useRef, useState } from 'react'
import { chatFor, type Line, type Reply } from '../content/chats'
import { stories, storyById } from '../content/library'
import { StillScene, sceneFor } from '../scenes/LiveScene'
import { shuffle } from '../compare'
import { hush, speak } from '../speech'
import { getState, logDay, useStore } from '../store'
import { Emblem, TONE } from './Cover'
import { NextStep, paint } from './Today'
import { Icon, SpeakButton } from './bits'

type Bubble = Line & { mine?: boolean; id: number }

export function Chat({ id }: { id?: string }) {
  return chatFor(id ?? '') ? <Talk id={id!} /> : <People />
}

function People() {
  const level = useStore().level
  // Someone new from the reader's level calls each day.
  const near = stories.filter((x) => x.level === level)
  const lead = near[new Date().getDate() % near.length]
  const rest = stories.filter((x) => x !== lead)
  return (
    <div className="page">
      <h1>Kiminlə danışırsan?</h1>
      <a className="caller" href={`#/chat/${lead.id}`}>
        <Emblem id={lead.id} wide />
        <span className="caller-text"><span>{chatFor(lead.id)!.name} sənə yazır</span><q lang="en">{chatFor(lead.id)!.steps[0].en}</q><span className="typing" aria-hidden="true"><i /><i /><i /></span><span className="btn">Cavab ver</span></span>
      </a>
      <ul className="people">
        {rest.map((story) => {
          const c = chatFor(story.id)!
          return <li key={story.id}><a href={`#/chat/${story.id}`} style={paint(TONE[story.level])}><Emblem id={story.id} wide /><span><strong>{c.name}</strong><q lang="en">{c.steps[0].en}</q><span className="tag">{story.level}</span></span></a></li>
        })}
      </ul>
    </div>
  )
}

function Talk({ id }: { id: string }) {
  const chat = chatFor(id)!
  const story = storyById(id)!
  const [log, setLog] = useState<Bubble[]>([{ ...chat.steps[0], id: 0 }])
  const [at, setAt] = useState(0)
  const [wrong, setWrong] = useState<Reply[]>([])
  const [order, setOrder] = useState(() => shuffle(chat.steps[0].replies))
  const [waiting, setWaiting] = useState(false)
  const timers = useRef<number[]>([])
  const alive = useRef(true)
  const end = useRef<HTMLDivElement>(null)
  const over = at >= chat.steps.length
  const say = (l: Line) => speak(l.en, getState().rate)

  useEffect(() => { alive.current = true; say(chat.steps[0]); const t = timers.current; return () => { alive.current = false; t.forEach(clearTimeout); hush() } }, [chat])
  useEffect(() => {
    if (log.length > 1 || wrong.length) end.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [log, wrong])

  function choose(r: Reply) {
    if (r.why) return setWrong([...wrong, r])
    setWrong([])
    setWaiting(true)
    setLog((l) => [...l, { ...r, mine: true, id: l.length }])
    const step = at + 1
    const next = chat.steps[step] ?? chat.bye
    const later = (ms: number, f: () => void) => { timers.current.push(window.setTimeout(f, ms)) }
    later(700, async () => {
      setLog((l) => [...l, { ...r.back!, id: l.length }])
      // Let the character finish speaking, but always leave time to read the line.
      await Promise.all([say(r.back!), new Promise((f) => later(1100 + r.back!.en.length * 30, () => f(0)))])
      if (!alive.current) return
      setLog((l) => [...l, { ...next, id: l.length }])
      say(next)
      setAt(step)
      if (chat.steps[step]) setOrder(shuffle(chat.steps[step].replies))
      else logDay('talk')
      setWaiting(false)
    })
  }
  return (
    <div className="talk">
      <div className="talk-scene">
        <StillScene art={sceneFor(story, 0)} />
        <div className="talk-who"><Emblem id={id} /><strong>{chat.name}</strong></div>
      </div>
      <div className="talk-main">
        <a className="back" href="#/chat"><Icon name="back" />Qəhrəmanlar</a>
        <h1 className="sr">{chat.name} ilə söhbət</h1>
        <ol className="bubbles" aria-live="polite">
          {log.map((b) => <Said key={b.id} b={b} />)}
          {waiting && <li className="typing" aria-label="Cavab yazır"><i /><i /><i /></li>}
        </ol>
        {over ? (
          <div className="talk-end" ref={end}><NextStep /><div className="actions">
            <button type="button" className="btn quiet" onClick={() => { setLog([{ ...chat.steps[0], id: 0 }]); setAt(0); setOrder(shuffle(chat.steps[0].replies)); say(chat.steps[0]) }}>Yenidən danış</button>
            <a className="btn quiet" href={`#/read/${id}`}>Kitabı oxu</a>
            <a className="btn quiet" href="#/chat">Başqası ilə danış</a>
          </div></div>
        ) : !waiting && (
          <div className="replies" ref={end}>
            <p className="muted">Cavabını seç. Birində səhv var.</p>
            <div className="options" lang="en">
              {order.map((r) => (
                <button type="button" key={r.en} disabled={wrong.includes(r)} className={wrong.includes(r) ? 'wrong' : ''} onClick={() => choose(r)}>{r.en}</button>
              ))}
            </div>
            {wrong.length > 0 && <p className="why" role="status">{wrong[wrong.length - 1].why}</p>}
          </div>
        )}
      </div>
    </div>
  )
}

function Said({ b }: { b: Bubble }) {
  const [az, setAz] = useState(false)
  return (
    <li className={b.mine ? 'mine' : ''}>
      <button type="button" className="bubble" aria-expanded={az} aria-label={`${b.en} Tərcümə`} onClick={() => setAz(!az)}><span lang="en">{b.en}</span>{az && <span className="bubble-az">{b.az}</span>}</button>
      {!b.mine && <SpeakButton text={b.en} />}
    </li>
  )
}
