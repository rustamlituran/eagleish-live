import { useEffect, useMemo, useRef, useState } from 'react'
import { bare, type Sentence } from '../content/library'
import { compareWords, type Mark } from '../compare'
import { canListen, listen } from '../listen'
import { hush } from '../speech'
import { logDay, useStore } from '../store'
import { Back, Done, pickSentences } from './Practice'
import { Icon, SpeakButton } from './bits'

const PROBLEM: Record<string, string> = {
  'not-allowed': 'Mikrofona icazə verilməyib. Brauzerin ünvan sətrindən icazəni aç və yenidən yoxla.',
  'service-not-allowed': 'Bu brauzer nitqi tanımağa icazə vermir. Səhifəni Safari və ya Chrome-da aç.',
  'no-speech': 'Səs eşidilmədi. Mikrofona yaxın danış və yenidən yoxla.',
  'audio-capture': 'Mikrofon tapılmadı. Mikrofonu qoş və yenidən yoxla.',
  network: 'Nitqi tanımaq üçün internet lazımdır.',
}

export function Speak({ storyId }: { storyId?: string }) {
  const level = useStore().level
  const [round, setRound] = useState(0)
  const list = useMemo(() => pickSentences(level, 3, 12, 4, storyId), [level, storyId, round])
  const [at, setAt] = useState(0)
  const [good, setGood] = useState(0)
  const s = list[at]
  if (!canListen) return <div className="page narrow"><Back /><h1>Bu brauzer nitqi tanımır</h1><p>Səhifəni Safari, Chrome və ya Edge-də aç. Oxuyub dinləmək burada da işləyir.</p><a className="btn" href="#/practice">Başqa məşq seç</a></div>
  if (!s) return <Done title="Danışıq məşqi bitdi" text={`Aydın dediyin cümlələr: ${good} / ${list.length}.`} again={() => { setRound(round + 1); setAt(0); setGood(0) }} />
  return (
    <div className="page narrow">
      <Back />
      <h1>Ucadan de</h1>
      <p className="muted">Cümlə {at + 1} / {list.length}</p>
      <One key={`${round}-${at}`} s={s} last={at === list.length - 1} onNext={(ok) => {
        if (ok) setGood(good + 1)
        if (at === list.length - 1) logDay('talk')
        setAt(at + 1)
      }} />
    </div>
  )
}

function One({ s, last, onNext }: { s: Sentence; last: boolean; onNext: (clear: boolean) => void }) {
  const [busy, setBusy] = useState(false)
  const [marks, setMarks] = useState<Mark[] | null>(null)
  const [problem, setProblem] = useState('')
  const stop = useRef(() => {})
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false; stop.current() } }, [])
  const words = bare(s.en)
  const hit = (m: Mark[]) => m.filter((x) => x.state === 'ok').length / words.length
  const share = marks ? hit(marks) : 0

  async function record() {
    if (busy) return stop.current()
    hush()
    setProblem('')
    setBusy(true)
    const l = listen()
    stop.current = l.stop
    const r = await l.heard
    if (!alive.current) return
    setBusy(false)
    if ('error' in r) return setProblem(PROBLEM[r.error] ?? 'Səsi tanımaq alınmadı. Yenidən yoxla.')
    // The recogniser offers a few guesses; judge the learner by the closest one.
    setMarks(r.said.map((t) => compareWords(words, bare(t))).sort((a, b) => hit(b) - hit(a))[0])
  }
  return (
    <>
      <article className="card">
        <p className="say" lang="en">
          {marks ? marks.filter((m) => m.state !== 'extra').map((m, i) => <span key={i} className={m.state === 'ok' ? 'heard' : 'missed'}>{m.word} </span>) : s.en}
        </p>
        <p className="az">{s.az}</p>
        <div className="actions"><SpeakButton text={s.en} label="Dinlə" /><SpeakButton text={s.en} label="Yavaş dinlə" slow /></div>
      </article>
      <button type="button" className={`mic${busy ? ' on' : ''}`} onClick={record}><Icon name="mic" />{busy ? 'Dinləyirəm, danış' : marks ? 'Yenidən de' : 'Bas və cümləni de'}</button>
      <div aria-live="polite">
        {problem && <p>{problem}</p>}
        {marks && !busy && <p><strong>{share === 1 ? 'Hər sözü aydın dedin.' : share >= 0.7 ? 'Yaxşıdır. Altı xətli sözləri yenidən yoxla.' : 'Əvvəlcə yavaş dinlə, sonra hissə-hissə təkrar et.'}</strong></p>}
      </div>
      {(marks || problem) && !busy && <button type="button" className="btn quiet" onClick={() => onNext(share >= 0.8)}>{last ? 'Nəticəyə bax' : 'Növbəti cümlə'}</button>}
      <p className="muted">Səsini mətnə brauzer çevirir və bunun üçün onu Apple, Google və ya Microsoft serverinə göndərə bilər. Vərəq səsini saxlamır.</p>
    </>
  )
}
