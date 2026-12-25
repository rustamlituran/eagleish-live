import { useEffect, useMemo, useRef, useState } from 'react'
import { shuffle } from '../compare'
import { minutes } from '../content/podcasts'
import { material, makeTask, type Task } from '../sprint'
import { hush, speak } from '../speech'
import { claim, dayKey, getState, logCombo, logDay, saveWord, useStore } from '../store'
import { Confetti, Courier } from './Eagle'
import { BuildOne } from './Practice'
import { Icon } from './bits'

const LENGTHS = [5, 10, 15]

export function SprintCard() {
  const day = useStore().days[dayKey()] ?? {}
  return (
    <a className="sprint-card" href="#/practice/sprint">
      <span><strong>15 dəqiqəlik məşq</strong><span>{day.min ? `Bu gün ${day.min} dəqiqə məşq etmisən` : 'Söz, dinləmə və cümlə qarışıq gəlir'}</span><span className="btn">Başla</span></span>
      <span className="dial" aria-hidden="true"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" pathLength="100" /><circle className="arc" cx="60" cy="60" r="50" pathLength="100" strokeDasharray={`${Math.min(1, (day.min ?? 0) / 15) * 100} 100`} /></svg><b>15</b></span>
    </a>
  )
}

/** Two short tones, so that an answer can also be felt without looking. */
let audio: AudioContext | undefined
function tone(ok: boolean) {
  try {
    audio ??= new AudioContext()
    void audio.resume()
    ;(ok ? [660, 880] : [220, 180]).forEach((f, i) => {
      const o = audio!.createOscillator(), g = audio!.createGain(), t = audio!.currentTime + i * .09
      o.frequency.value = f; o.type = ok ? 'sine' : 'triangle'
      g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .16)
      o.connect(g).connect(audio!.destination); o.start(t); o.stop(t + .17)
    })
  } catch { /* no sound is fine */ }
}

export function Sprint() {
  const level = useStore().level
  const m = useMemo(() => material(level), [level])
  const [goal, setGoal] = useState(0)
  const [left, setLeft] = useState(0)
  const [n, setN] = useState(0)
  const [task, setTask] = useState<Task | null>(null)
  const [verdict, setVerdict] = useState<{ ok: boolean; answer?: string } | null>(null)
  const [tally, setTally] = useState({ right: 0, all: 0, run: 0, best: 0, xp: 0 })
  const [missed, setMissed] = useState<string[]>([])
  const [over, setOver] = useState(false)
  const again = useRef<{ at: number; task: Task }[]>([])
  // Counts new questions only, so that repeated ones do not push any kind out of its turn.
  const fresh = useRef(0)
  const touched = useRef(Date.now())

  // The clock counts only while the page is open and someone is answering.
  useEffect(() => {
    if (!goal || over) return
    let sec = 0
    const touch = () => { touched.current = Date.now() }
    addEventListener('pointerdown', touch); addEventListener('keydown', touch)
    const t = setInterval(() => {
      if (document.hidden || Date.now() - touched.current > 60_000) return
      if (++sec % 60 === 0) logDay('min')
      setLeft((x) => Math.max(0, x - 1))
    }, 1000)
    return () => { clearInterval(t); removeEventListener('pointerdown', touch); removeEventListener('keydown', touch) }
  }, [goal, over])
  useEffect(() => { if (task?.kind === 'hear' || task?.kind === 'mean') void speak(task.say!, 1) }, [task])

  const next = (k: number) => {
    hush()
    const back = again.current.findIndex((x) => x.at <= k)
    setTask(back >= 0 ? again.current.splice(back, 1)[0].task : makeTask(fresh.current++, m, getState()))
    setN(k); setVerdict(null)
  }
  const start = (min: number) => {
    touched.current = Date.now(); again.current = []; fresh.current = 0
    setGoal(min); setLeft(min * 60); setOver(false); setMissed([]); setTally({ right: 0, all: 0, run: 0, best: 0, xp: 0 }); next(0)
  }
  const mark = (ok: boolean, answer?: string) => {
    tone(ok)
    const run = ok ? tally.run + 1 : 0
    const xp = ok ? 2 + (run % 5 === 0 ? 5 : 0) : 0
    if (xp) logDay('xp', xp)
    logCombo(run)
    setTally({ right: tally.right + Number(ok), all: tally.all + 1, run, best: Math.max(tally.best, run), xp: tally.xp + xp })
    if (!ok && task) {
      again.current.push({ at: n + 6, task })
      const w = 'word' in task ? task.word : undefined
      if (w) setMissed((x) => (x.includes(w) ? x : [...x, w]))
    }
    setVerdict({ ok, answer })
  }
  const go = () => { if (left > 0) return next(n + 1); setOver(true); hush() }

  if (!goal) return (
    <div className="sprint-start"><div>
      <a className="back" href="#/practice"><Icon name="back" />Məşqlər</a>
      <Courier />
      <h1>Nə qədər vaxtın var?</h1>
      <p>Suallar səviyyənə uyğundur. Səhv etdiyin sual bir az sonra yenidən gəlir.</p>
      <div className="lengths">{LENGTHS.map((x) => <button type="button" key={x} className={x === 15 ? 'main' : ''} onClick={() => start(x)}><b>{x}</b><span>dəqiqə</span></button>)}</div>
    </div></div>
  )
  if (over) return <Result tally={tally} missed={missed} full={goal >= 15} again={() => start(goal)} />
  return (
    <div className="sprint">
      <div className="sprint-bar">
        <button type="button" className="round plain" aria-label="Məşqi bitir" onClick={() => (tally.all ? setOver(true) : setGoal(0))}><Icon name="close" /></button>
        <span className="meter" role="img" aria-label={`Qalan vaxt ${minutes(left)}`}><i style={{ width: `${(1 - left / (goal * 60)) * 100}%` }} /></span>
        <span className="left">{minutes(left)}</span>
      </div>
      {task && <div className="sprint-body" key={n}>
        {tally.run >= 3 && <p className="combo" key={tally.run}><Icon name="flame" />{tally.run} düz cavab ardıcıl</p>}
        {task.kind === 'build' ? <><h1>Cümləni qur</h1><BuildOne s={task.s} last={false} onAnswer={(ok) => mark(ok)} onNext={go} /></>
          : task.kind === 'pairs' ? <Pairs pairs={task.pairs} onDone={(slips) => mark(slips < 2)} />
          : <Choice task={task} locked={!!verdict} onPick={(i) => mark(i === task.correct, task.kind === 'gap' ? task.prompt.replace('____', task.options[task.correct]) : task.options[task.correct])} />}
      </div>}
      {verdict && task?.kind !== 'build' && (
        <div className={`sheet-bar ${verdict.ok ? 'right' : 'wrong'}`} role="status">
          <p><strong>{verdict.ok ? (tally.run % 5 === 0 ? 'Ardıcıl beşlik, +5 xal' : 'Düzdür') : 'Düz cavab belədir'}</strong>{!verdict.ok && <span>{verdict.answer ?? 'Bu cütlər bir az sonra yenə gələcək.'}</span>}</p>
          <button type="button" className="btn" autoFocus onClick={go}>{left > 0 ? 'Davam et' : 'Nəticəyə bax'}</button>
        </div>
      )}
    </div>
  )
}

const ASK = { mean: 'Bu söz nə deməkdir?', word: 'İngiliscə necədir?', hear: 'Nə eşidirsən?', gap: 'Boşluğa hansı söz düşür?' }
function Choice({ task, locked, onPick }: { task: Extract<Task, { prompt: string }>; locked: boolean; onPick: (i: number) => void }) {
  const [picked, setPicked] = useState<number | null>(null)
  const choose = (i: number) => { if (locked || picked !== null || i >= task.options.length) return; setPicked(i); onPick(i) }
  const latest = useRef(choose)
  latest.current = choose
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if ('1234'.includes(e.key)) latest.current(Number(e.key) - 1) }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [])
  const english = task.kind === 'word' || task.kind === 'gap'
  return (
    <>
      <h1>{ASK[task.kind]}</h1>
      {task.kind === 'hear' ? <button type="button" className="hear" aria-label="Yenidən dinlə" onClick={() => speak(task.say!, 1)}><Icon name="sound" /></button>
        : <p className="asked" lang={task.kind === 'word' ? 'az' : 'en'}>{task.prompt}{task.kind === 'mean' && <button type="button" className="round" aria-label={`Dinlə: ${task.prompt}`} onClick={() => speak(task.say!, 1)}><Icon name="sound" /></button>}</p>}
      {task.hint && <p className="az">{task.hint}</p>}
      {task.kind === 'hear' && picked !== null && <p className="answer" lang="en">{task.prompt}</p>}
      <div className={`choices${task.kind === 'hear' ? ' long' : ''}`} lang={english ? 'en' : 'az'}>{task.options.map((o, i) => (
        <button type="button" key={o} disabled={picked !== null} className={picked === null ? '' : i === task.correct ? 'right' : i === picked ? 'wrong' : ''} onClick={() => choose(i)}>{o}</button>
      ))}</div>
    </>
  )
}

function Pairs({ pairs, onDone }: { pairs: { word: string; en: string; az: string }[]; onDone: (slips: number) => void }) {
  const right = useMemo(() => shuffle(pairs), [pairs])
  const [a, setA] = useState<string | null>(null)
  const [b, setB] = useState<string | null>(null)
  const [done, setDone] = useState<string[]>([])
  const [bad, setBad] = useState(false)
  const slips = useRef(0)
  const tap = (side: 'a' | 'b', w: string) => {
    if (bad) return
    const x = side === 'a' ? w : a, y = side === 'b' ? w : b
    setA(x); setB(y)
    if (side === 'a') void speak(w, 1)
    if (!x || !y) return
    if (x === y) {
      const all = [...done, w]
      setDone(all); setA(null); setB(null)
      if (all.length === pairs.length) onDone(slips.current)
    } else {
      slips.current++; setBad(true)
      setTimeout(() => { setBad(false); setA(null); setB(null) }, 600)
    }
  }
  const cls = (w: string, on: string | null) => (done.includes(w) ? 'gone' : on === w ? (bad ? 'wrong' : 'on') : '')
  return (
    <>
      <h1>Cütləri tap</h1>
      <div className="pairs">
        <div lang="en">{pairs.map((p) => <button type="button" key={p.word} disabled={done.includes(p.word)} className={cls(p.word, a)} aria-pressed={a === p.word} onClick={() => tap('a', p.word)}>{p.en}</button>)}</div>
        <div>{right.map((p) => <button type="button" key={p.word} disabled={done.includes(p.word)} className={cls(p.word, b)} aria-pressed={b === p.word} onClick={() => tap('b', p.word)}>{p.az}</button>)}</div>
      </div>
    </>
  )
}

function Result({ tally, missed, full, again }: { tally: { right: number; all: number; best: number; xp: number }; missed: string[]; full: boolean; again: () => void }) {
  const [kept, setKept] = useState(false)
  const day = useStore().days[dayKey()] ?? {}
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => title.current?.focus(), [])
  return (
    <div className="sprint-start"><div>
      <Courier /><Confetti />
      <h1 ref={title} tabIndex={-1}>{tally.xp ? `${tally.xp} xal qazandın` : 'Məşq bitdi'}</h1>
      <dl className="score"><div><dt>Düz cavab</dt><dd>{tally.right} / {tally.all}</dd></div><div><dt>Ən uzun sıra</dt><dd>{tally.best}</dd></div><div><dt>Bu gün</dt><dd>{day.min ?? 0} dəq</dd></div></dl>
      {full && (day.min ?? 0) >= 15 && !day.minGot && <button type="button" className="btn wide" onClick={() => claim('minGot', 20)}>15 dəqiqə mükafatını al, +20 xal</button>}
      {missed.length > 0 && (
        <div className="missed-words"><p><strong>Çətin gələn sözlər</strong></p><p lang="en">{missed.join(', ')}</p>
          <button type="button" className="btn quiet" disabled={kept} onClick={() => { missed.forEach((w) => saveWord(w)); setKept(true) }}>{kept ? 'Kartlara əlavə olundu' : 'Hamısını kartlara əlavə et'}</button></div>
      )}
      <div className="actions"><button type="button" className="btn" onClick={again}>Bir də</button><a className="btn quiet" href="#/">Dərsə qayıt</a></div>
    </div></div>
  )
}
