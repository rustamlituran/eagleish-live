import { Wordmark } from './Eagle'
import { useState } from 'react'
import { LEVELS, type Level } from '../content/library'
import { set, useStore } from '../store'

type Q = { q: string; options: string[]; correct: number }
const TEST: Record<Level, Q[]> = {
  A1: [
    { q: 'My sister is a doctor. ___ works in a hospital.', options: ['He', 'She', 'It'], correct: 1 },
    { q: 'There ___ two books on the table.', options: ['is', 'are', 'be'], correct: 1 },
    { q: 'I have ___ apple in my bag.', options: ['a', 'an', 'the an'], correct: 1 },
  ],
  A2: [
    { q: 'Yesterday we ___ to the seaside.', options: ['go', 'have gone', 'went'], correct: 2 },
    { q: 'This street is ___ than that one.', options: ['quieter', 'more quiet as', 'quietest'], correct: 0 },
    { q: 'I’m good ___ playing chess.', options: ['in', 'at', 'on'], correct: 1 },
  ],
  B1: [
    { q: 'I ___ in Baku since 2015.', options: ['live', 'am living', 'have lived'], correct: 2 },
    { q: 'If it rains tomorrow, we ___ at home.', options: ['will stay', 'would stay', 'stayed'], correct: 0 },
    { q: 'The letter ___ by my grandfather in 1950.', options: ['wrote', 'was written', 'has written'], correct: 1 },
  ],
  B2: [
    { q: 'If I had known about the party, I ___ .', options: ['would come', 'would have come', 'had come'], correct: 1 },
    { q: 'She denied ___ the window.', options: ['to break', 'break', 'having broken'], correct: 2 },
    { q: '___ the heavy traffic, we arrived on time.', options: ['Despite', 'Although', 'However'], correct: 0 },
  ],
  C1: [
    { q: 'Hardly ___ down when the phone rang.', options: ['I had sat', 'had I sat', 'I sat'], correct: 1 },
    { q: 'The committee insisted that he ___ present.', options: ['be', 'is', 'would'], correct: 0 },
    { q: 'His argument, ___ persuasive, rests on weak evidence.', options: ['despite', 'albeit', 'whereas'], correct: 1 },
  ],
}
const ABOUT: Record<Level, string> = {
  A1: 'Sadə sözlər və qısa cümlələr', A2: 'Gündəlik mövzular, keçmiş zaman', B1: 'Hekayəni əsasən başa düşürəm',
  B2: 'Uzun mətnləri sərbəst oxuyuram', C1: 'Orijinal ədəbiyyat oxumaq istəyirəm',
}

export function LevelTest() {
  const now = useStore().level
  const [at, setAt] = useState<{ level: number; n: number; right: number } | null>(null)
  const [result, setResult] = useState<Level | null>(null)
  const choose = (level: Level) => { set(() => ({ level })); location.hash = '#/' }

  if (result) return (
    <div className="start"><div>
      <h1>Səviyyən təxminən {result}</h1>
      <p>{ABOUT[result]}. Hekayələri buradan başlayaraq təklif edəcəyik. Səviyyəni istənilən vaxt dəyişə bilərsən.</p>
      <div className="actions"><button type="button" className="btn" onClick={() => choose(result)}>Başla</button>
        <button type="button" className="btn quiet" onClick={() => setResult(null)}>Başqa səviyyə seç</button></div>
    </div></div>
  )

  if (at) {
    const level = LEVELS[at.level]
    const q = TEST[level][at.n]
    const answer = (ok: boolean) => {
      const right = at.right + (ok ? 1 : 0)
      if (at.n < 2) return setAt({ ...at, n: at.n + 1, right })
      // Two of three moves on; otherwise this is the level to study.
      if (right >= 2 && at.level < LEVELS.length - 1) return setAt({ level: at.level + 1, n: 0, right: 0 })
      setAt(null)
      setResult(level)
    }
    return (
      <div className="start"><section className="quiz" aria-live="polite">
        <p className="muted">Sual {at.level * 3 + at.n + 1}, ən çoxu 15</p>
        <h1 className="q" lang="en">{q.q}</h1>
        <div className="options" key={q.q}>
          {q.options.map((o, i) => <button type="button" lang="en" key={o} onClick={() => answer(i === q.correct)}>{o}</button>)}
          <button type="button" className="unsure" onClick={() => answer(false)}>Bilmirəm</button>
        </div>
      </section></div>
    )
  }

  return (
    <div className="start"><div>
      <Wordmark />
      <h1>Səviyyəni seç</h1>
      <p>Kitabları, məqalələri və məşqləri bu səviyyəyə görə təklif edirik. Səviyyəni bilmirsənsə, qısa testdən keç.</p>
      <div className="actions"><button type="button" className="btn" onClick={() => setAt({ level: 0, n: 0, right: 0 })}>Səviyyəmi yoxla</button>
        <a className="btn quiet" href="#/">Geri qayıt</a></div>
      <a className="link" href="#/welcome">Dilləri dəyiş, tanışlığa yenidən bax</a>
      <ul className="levels">
        {LEVELS.map((l) => <li key={l}><button type="button" aria-pressed={now === l} onClick={() => choose(l)}><strong>{l}</strong><span>{ABOUT[l]}</span></button></li>)}
      </ul>
    </div></div>
  )
}
