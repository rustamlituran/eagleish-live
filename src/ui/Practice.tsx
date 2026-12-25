import { useCallback, useEffect, useMemo, useState } from 'react'
import { storiesAt, bare, glossary, pieces, sentenceAt, storyById, usages, type Level, type Sentence } from '../content/library'
import { compareWords, shuffle } from '../compare'
import { firstCards } from '../ahead'
import { speak } from '../speech'
import { short } from '../sprint'
import { gapText, review, type Grade } from '../srs'
import { SLOW, dueCards, getState, isSentence, gradeCard, logDay, saveWord, set, useStore } from '../store'
import { Speak } from './Speak'
import { Sprint, SprintCard } from './Sprint'
import { NextStep, SKILL, paint } from './Today'
import { Icon, Marked, SpeakButton, type IconName } from './bits'

export function Practice({ kind, storyId }: { kind?: string; storyId?: string }) {
  if (kind === 'cards') return <Cards />
  if (kind === 'dictation') return <Dictation />
  if (kind === 'speak') return <Speak storyId={storyId} />
  if (kind === 'build') return <Build />
  if (kind === 'sprint') return <Sprint />
  if (kind === 'write') return <Write storyId={storyId} />
  return <Menu />
}

function Menu() {
  const s = useStore()
  const due = dueCards(s).length
  const items: { href: string; skill: keyof typeof SKILL; icon: IconName; title: string; text: string }[] = [
    { href: 'cards', skill: 'cards', icon: 'cards', title: 'Kartlar', text: due ? `${due} kart təkrar gözləyir` : 'Sözləri unutmağa yaxın təkrarla' },
    { href: 'dictation', skill: 'listen', icon: 'listen', title: 'Diktant', text: 'Cümləni dinlə və yaz' },
    { href: 'speak', skill: 'talk', icon: 'mic', title: 'Ucadan de', text: 'Cümləni mikrofona de, hansı sözün aydın çıxdığını gör' },
    { href: 'build', skill: 'build', icon: 'build', title: 'Cümlə qur', text: 'Qarışıq sözləri düzgün sıraya düz' },
    { href: 'write', skill: 'write', icon: 'pencil', title: 'Yazı', text: 'Oxuduğun hekayə haqqında öz sözlərinlə yaz' },
  ]
  return (
    <div className="page">
      <h1>Məşq</h1>
      <SprintCard />
      <ul className="menu">{items.map((i) => <li key={i.href}><a href={`#/practice/${i.href}`} style={paint(SKILL[i.skill])}><span className="stop"><Icon name={i.icon} /></span><span className="stop-text"><strong>{i.title}</strong><span>{i.text}</span></span><Icon name={i.icon} /></a></li>)}</ul>
      {s.texts.length > 0 && (
        <section>
          <h2>Yazılarım</h2>
          {[...s.texts].reverse().map((t) => (
            <details key={t.at}><summary>{storyById(t.storyId)?.titleAz}, {new Date(t.at).toLocaleDateString('az')}</summary><p className="own-text" lang="en">{t.text}</p></details>
          ))}
        </section>
      )}
    </div>
  )
}

export const Back = () => <a className="back" href="#/practice"><Icon name="back" />Məşqlər</a>

export function Done({ title, text, again }: { title: string; text: string; again: () => void }) {
  return (
    <div className="page narrow"><Back /><h1>{title}</h1><p>{text}</p>
      <NextStep /><button type="button" className="btn quiet wide" onClick={again}>Yenə məşq et</button>
    </div>
  )
}

// ---- cards ----------------------------------------------------------------

function Cards() {
  const { cards } = useStore()
  const [queue, setQueue] = useState(() => dueCards(getState()).map((c) => c.word))
  const [open, setOpen] = useState(false)
  const [done, setDone] = useState(0)
  const word = queue.find((w) => cards[w])
  const card = word ? cards[word] : undefined

  const grade = useCallback((g: Grade) => {
    if (!word) return
    gradeCard(word, g)
    setQueue((q) => { const rest = q.filter((w) => w !== word); return g === 'again' ? [...rest, word] : rest })
    if (g !== 'again') setDone((n) => n + 1)
    setOpen(false)
  }, [word])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('button, a, input')) return
      if (!open && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); setOpen(true) }
      else if (open && '123'.includes(e.key)) grade((['again', 'hard', 'good'] as const)[Number(e.key) - 1])
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open, grade])

  if (!word || !card) {
    const all = Object.values(cards)
    const starters = all.length ? [] : firstCards(getState())
    if (!all.length) return (
      <div className="page narrow"><Back /><h1>İlk 5 kartın</h1><p>Bu sözlərlə başla. Sonra oxuyarkən toxunduğun sözləri də kartlara əlavə edə bilərsən.</p>
        <p className="new-chips">{starters.map((w) => <button type="button" key={w} onClick={() => void speak(glossary.get(w)!.word, 1)}><strong lang="en">{glossary.get(w)!.word}</strong> {short(w)}</button>)}</p>
        <button type="button" className="btn" onClick={() => { starters.forEach((w) => saveWord(w)); setQueue(starters) }}>Bu sözlərlə başla</button></div>
    )
    const next = Math.min(...all.map((c) => c.due)) - Date.now()
    return <Done title={done ? 'Kartlar bitdi' : 'Hələ təkrar vaxtı deyil'}
      text={`${done ? `${done} kart təkrarladın. ` : ''}${next > 0 ? `Növbəti kart ${gapText(next)} sonra gələcək.` : ''}`}
      again={() => { setDone(0); setQueue(shuffle(all.map((c) => c.word))) }} />
  }

  const whole = isSentence(word)
  const entry = whole ? undefined : glossary.get(word)!
  const from = card.storyId !== undefined && card.index !== undefined ? sentenceAt(card.storyId, card.index) : undefined
  const line = from ?? (whole ? undefined : usages(word)[0])
  const shownText = whole ? line?.en ?? '' : entry!.word
  const gap = (g: Grade) => gapText(review(card, g, 0).due)
  return (
    <div className="page narrow">
      <Back />
      <p className="muted">Qalan kart: {queue.length}</p>
      <article className="card" aria-live="polite">
        <div className={whole ? 'card-word whole' : 'card-word'}><h1 lang="en">{shownText}</h1><SpeakButton text={shownText} /></div>
        {line && !whole && <p className="card-line"><Marked text={line.en} word={word} /></p>}
        {open && <div className="card-back">{entry && <p className="meaning">{entry.az}</p>}{line && <p className="az">{line.az}</p>}</div>}
      </article>
      {open ? (
        <div className="grades">
          <button type="button" onClick={() => grade('again')}><strong>Bilmədim</strong><span>{gap('again')}</span></button>
          <button type="button" onClick={() => grade('hard')}><strong>Çətin idi</strong><span>{gap('hard')}</span></button>
          <button type="button" onClick={() => grade('good')}><strong>Bildim</strong><span>{gap('good')}</span></button>
        </div>
      ) : <button type="button" className="btn wide" onClick={() => setOpen(true)}>Mənasını göstər</button>}
    </div>
  )
}

// ---- sentences for dictation and building ---------------------------------

export function pickSentences(level: Level, min: number, max: number, n = 3, storyId = ''): Sentence[] {
  const one = storyById(storyId)
  const fits = (one ? [one] : storiesAt(level)).flatMap((x) => x.sentences).filter((s) => { const w = bare(s.en).length; return w >= min && w <= max && !/[“”]/.test(s.en) })
  return shuffle(fits).slice(0, n)
}

function Dictation() {
  const level = useStore().level
  const [round, setRound] = useState(0)
  const list = useMemo(() => pickSentences(level, 4, 12), [level, round])
  const [at, setAt] = useState(0)
  const [text, setText] = useState('')
  const [checked, setChecked] = useState(false)
  const [perfect, setPerfect] = useState(0)
  const rate = useStore().rate
  const s = list[at]

  if (!s) return <Done title="Diktant bitdi" text={`Səhvsiz yazdığın: ${perfect} / ${list.length}.`}
    again={() => { setRound(round + 1); setAt(0); setPerfect(0) }} />

  const marks = compareWords(bare(s.en), bare(text))
  const clean = marks.every((m) => m.state === 'ok')
  return (
    <div className="page narrow">
      <Back />
      <h1>Diktant</h1>
      <p className="muted">Cümlə {at + 1} / {list.length}</p>
      <div className="actions">
        <button type="button" className="btn" onClick={() => speak(s.en, rate)}><Icon name="sound" />Dinlə</button>
        <button type="button" className="btn quiet" onClick={() => speak(s.en, SLOW)}>Yavaş dinlə</button>
      </div>
      <form onSubmit={(e) => {
        e.preventDefault()
        if (checked || !text.trim()) return
        setChecked(true)
        if (clean) setPerfect(perfect + 1)
        if (at === list.length - 1) logDay('listen')
      }}>
        <label className="field"><span>Eşitdiyini yaz</span>
          <textarea rows={3} lang="en" value={text} readOnly={checked} onChange={(e) => setText(e.target.value)} autoCapitalize="sentences" autoCorrect="off" spellCheck={false} />
        </label>
        {!checked && <button className="btn" disabled={!text.trim()}>Yoxla</button>}
      </form>
      {checked && (
        <div className="feedback" aria-live="polite">
          <p><strong>{clean ? 'Səhvsiz yazdın.' : 'Fərqlərə bax: altı xətli sözlər çatışmır, üstündən xətt çəkilənlər artıqdır.'}</strong></p>
          {!clean && <p className="diff" lang="en">{marks.map((m, i) => <span key={i}>{m.state === 'ok' ? m.word : m.state === 'missing' ? <ins>{m.word}</ins> : <del>{m.word}</del>} </span>)}</p>}
          <p lang="en" className="answer">{s.en}</p><p className="az">{s.az}</p>
          <button type="button" className="btn" autoFocus onClick={() => { setAt(at + 1); setText(''); setChecked(false) }}>{at === list.length - 1 ? 'Nəticəyə bax' : 'Növbəti cümlə'}</button>
        </div>
      )}
    </div>
  )
}

function Build() {
  const level = useStore().level
  const [round, setRound] = useState(0)
  const list = useMemo(() => pickSentences(level, 4, 11), [level, round])
  const [at, setAt] = useState(0)
  const [right, setRight] = useState(0)
  const s = list[at]
  if (!s) return <Done title="Cümlələr quruldu" text={`Düz qurduğun: ${right} / ${list.length}.`}
    again={() => { setRound(round + 1); setAt(0); setRight(0) }} />
  return (
    <div className="page narrow">
      <Back />
      <h1>Cümlə qur</h1>
      <p className="muted">Cümlə {at + 1} / {list.length}</p>
      <BuildOne key={`${round}-${at}`} s={s} last={at === list.length - 1} onNext={(ok) => {
        if (ok) setRight(right + 1)
        if (at === list.length - 1) logDay('write')
        setAt(at + 1)
      }} />
    </div>
  )
}

export function BuildOne({ s, last, onNext, onAnswer }: { s: Sentence; last: boolean; onAnswer?: (ok: boolean) => void; onNext: (firstTry: boolean) => void }) {
  const words = useMemo(() => pieces(s.en).filter((p) => p.word).map((p) => p.text), [s])
  // Lower-case the opening word so its capital does not give the answer away.
  const tiles = useMemo(() => shuffle(words.map((w, id) => ({ id, text: id > 0 || /^I\b/.test(w) || isName(w) ? w : w.toLowerCase() }))), [words])
  const [picked, setPicked] = useState<number[]>([])
  const [checked, setChecked] = useState(false)
  const text = (id: number) => tiles.find((t) => t.id === id)!.text
  const ok = picked.map(text).join(' ').toLowerCase() === words.join(' ').toLowerCase()
  return (
    <>
      <p className="prompt">{s.az}</p>
      <div className={`tray${checked ? (ok ? ' right' : ' wrong') : ''}`} aria-label="Sənin cümlən" lang="en">
        {picked.map((id) => <button type="button" key={id} disabled={checked} onClick={() => setPicked(picked.filter((x) => x !== id))}>{text(id)}</button>)}
      </div>
      <div className="tiles" aria-label="Sözlər" lang="en">
        {tiles.map((t) => <button type="button" key={t.id} disabled={checked || picked.includes(t.id)} onClick={() => setPicked([...picked, t.id])}>{t.text}</button>)}
      </div>
      {!checked ? <button type="button" className="btn" disabled={picked.length !== words.length} onClick={() => { setChecked(true); onAnswer?.(ok) }}>Yoxla</button> : (
        <div className="feedback" aria-live="polite">
          <p><strong>{ok ? 'Düzdür.' : 'Hekayədəki sıra belədir:'}</strong></p>
          <div className="usage"><p lang="en" className="answer">{s.en}</p><SpeakButton text={s.en} /></div>
          <button type="button" className="btn" autoFocus onClick={() => onNext(ok)}>{last ? 'Nəticəyə bax' : 'Davam et'}</button>
        </div>
      )}
    </>
  )
}
const NAMES = new Set(['tom', 'ben', 'holmes', 'della', 'jim', 'mr', 'goldilocks', 'dorothy', 'toto', 'oz', 'kansas', 'alice', 'hatter', 'march', 'hare', 'silver', 'hawkins', 'gunn', 'livesey', 'john', 'hispaniola', 'egypt', 'victor', 'frankenstein', 'november', 'dracula', 'harker', 'count'])
const isName = (w: string) => NAMES.has(w.toLowerCase())

// ---- writing --------------------------------------------------------------

function Write({ storyId }: { storyId?: string }) {
  const s = useStore()
  const story = storyById(storyId ?? s.lastStory ?? '') ?? storiesAt(s.level)[0]
  const [text, setText] = useState('')
  const [saved, setSaved] = useState(false)
  const { prompt, use, sample } = story.writing
  const used = new Set(pieces(text).map((p) => p.word))
  const clean = text.trim()
  const checks = [
    ...use.map((w) => ({ ok: used.has(w), label: <>“<span lang="en">{w}</span>” sözünü işlət</> })),
    { ok: /^["“]?[A-Z]/.test(clean) && !/[.!?]\s+[a-z]/.test(clean), label: 'Hər cümləni böyük hərflə başla' },
    { ok: /[.!?]["”]?$/.test(clean), label: 'Sonda nöqtə qoy' },
    { ok: clean !== '' && !/(^|\s)i(\s|['’]|$)/.test(clean), label: '“I” həmişə böyük yazılır' },
  ]
  const count = clean ? clean.split(/\s+/).length : 0
  return (
    <div className="page narrow">
      <Back />
      <h1>{story.titleAz}</h1>
      <p className="prompt">{prompt}</p>
      <label className="field"><span>Mətnin, ingiliscə</span>
        <textarea rows={7} lang="en" value={text} onChange={(e) => { setText(e.target.value); setSaved(false) }} />
      </label>
      <p className="muted">{count} söz</p>
      <ul className="checks">{checks.map((c, i) => <li key={i} className={c.ok ? 'ok' : ''}><span className="tick">{c.ok && <Icon name="check" />}</span><span>{c.label}</span></li>)}</ul>
      <p className="muted">Tətbiq qrammatikanı yoxlamır. Yazdıqdan sonra nümunə ilə müqayisə et.</p>
      <div className="actions">
        <button type="button" className="btn" disabled={count < 5 || saved} onClick={() => {
          set((x) => ({ texts: [...x.texts, { storyId: story.id, text: clean, at: Date.now() }] }))
          logDay('write')
          setSaved(true)
        }}>{saved ? 'Yadda saxlandı' : 'Yadda saxla'}</button>
      </div>
      <details open={saved || undefined}><summary>Nümunəyə bax</summary><p lang="en" className="answer">{sample}</p></details>
    </div>
  )
}
