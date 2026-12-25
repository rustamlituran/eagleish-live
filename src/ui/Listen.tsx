import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { LEVELS } from '../content/library'
import { KINDS, minutes, podcastById, podcasts, type Podcast } from '../content/podcasts'
import { nextPodcast } from '../plan'
import { SPEEDS, isSaved, save, seek, setAuto, setSpeed, skip, start, toggle, close, usePod } from '../podcast'
import { set, useStore } from '../store'
import { Icon, LiveSentence, Quiz } from './bits'

const tone = (p: Podcast) => ({ '--tone': ART[p.id].bg, '--tone-ink': ART[p.id].ink }) as CSSProperties
const long = (p: Podcast) => `${Math.max(1, Math.round(p.at.at(-1)! / 60))} dəq`

export function Listen({ id }: { id?: string }) {
  const p = id ? podcastById(id) : undefined
  return p ? <Episode key={p.id} p={p} /> : <List />
}

function List() {
  const s = useStore()
  const pod = usePod()
  const [level, setLevel] = useState<string>('all')
  const lead = nextPodcast(s)
  const shown = podcasts.filter((p) => level === 'all' || p.level === level)
  const playing = pod.id === lead.id && pod.playing
  return (
    <div className="page listen">
      <div className="top-line"><h1>Yolda dinlə</h1><p>Qısa podkastlar. Ekran bağlı olanda da oxunur.</p></div>
      <section className="lead-pod" style={tone(lead)}>
        <PodArt id={lead.id} />
        <div><p>Sənin üçün, {lead.level}</p><h2 lang="en">{lead.title}</h2><p>{lead.about}</p>
          <div className="actions"><button type="button" className="btn" onClick={() => (pod.id === lead.id ? toggle() : void start(lead))}><Icon name={playing ? 'pause' : 'play'} />{playing ? 'Dayandır' : `Dinlə, ${long(lead)}`}</button>
            <a className="btn see" href={`#/listen/${lead.id}`}>Mətnə bax</a></div></div>
      </section>
      <SaveAll />
      <div className="chips" role="group" aria-label="Səviyyə">{['all', ...LEVELS].map((l) => <button type="button" key={l} aria-pressed={level === l} onClick={() => setLevel(l)}>{l === 'all' ? 'Hamısı' : l}</button>)}</div>
      <ul className="pods">{shown.map((p) => {
        const on = pod.id === p.id && pod.playing
        return (
          <li key={p.id} style={tone(p)}>
            <a href={`#/listen/${p.id}`}><PodArt id={p.id} /><span><strong lang="en">{p.title}</strong><span>{p.titleAz}</span><span className="muted">{p.level}, {KINDS[p.kind]}, {long(p)}{p.id in s.heard && ', dinlənib'}</span></span></a>
            <button type="button" className="play" aria-label={`${on ? 'Dayandır' : 'Dinlə'}: ${p.title}`} onClick={() => (pod.id === p.id ? toggle() : void start(p))}><Icon name={on ? 'pause' : 'play'} /></button>
          </li>
        )
      })}</ul>
    </div>
  )
}

/** Keeps every episode on the device, for a journey without a connection. */
function SaveAll() {
  const [left, setLeft] = useState<Podcast[] | null>(null)
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle')
  const check = () => Promise.all(podcasts.map(isSaved)).then((a) => setLeft(podcasts.filter((_, i) => !a[i])))
  useEffect(() => void check(), [])
  if (!left) return null
  if (!left.length) return <p className="saved-note"><Icon name="check" />Bütün epizodlar bu cihazdadır, internetsiz də dinləyə bilərsən.</p>
  const mb = Math.ceil(left.reduce((n, p) => n + p.at.at(-1)! * 8, 0) / 1000)
  return (
    <div className="save-all">
      <p><strong>Yola çıxmazdan əvvəl yüklə</strong><span>{state === 'failed' ? 'Yükləmə alınmadı. İnterneti yoxla və yenidən cəhd et.' : `${left.length} epizod, təxminən ${mb} MB. Sonra internet lazım olmayacaq.`}</span></p>
      <button type="button" className="btn" disabled={state === 'busy'} onClick={async () => {
        setState('busy')
        try { for (const p of left) { await save(p); setLeft((x) => x!.filter((y) => y !== p)) } setState('idle') } catch { setState('failed') }
      }}>{state === 'busy' ? 'Yüklənir' : 'Yüklə'}</button>
    </div>
  )
}

function Episode({ p }: { p: Podcast }) {
  const pod = usePod()
  const mine = pod.id === p.id
  const [az, setAz] = useState(false)
  const [quiz, setQuiz] = useState<'no' | 'on' | number>('no')
  const time = mine ? pod.time : 0
  const end = p.at.at(-1)!
  const now = mine && (pod.playing || time > 0) ? p.at.slice(0, -1).filter((t) => t <= time + .05).length - 1 : -1
  const list = useRef<HTMLOListElement>(null)
  // Follow the voice, but leave the page alone once the reader has scrolled away from it.
  useEffect(() => {
    if (now < 1 || !pod.playing) return
    const all = list.current!.children
    const was = all[now - 1].getBoundingClientRect()
    if (was.bottom > 0 && was.top < innerHeight) all[now].scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [now, pod.playing])
  const go = (t: number) => (mine ? seek(t) : void start(p, t))
  return (
    <div className="episode" style={tone(p)}>
      <section className="deck">
        <a className="back" href="#/listen"><Icon name="back" />Bütün podkastlar</a>
        <PodArt id={p.id} />
        <h1 lang="en">{p.title}</h1><p>{p.titleAz}. {p.level}, {KINDS[p.kind]}</p>
        <input type="range" className="seek" aria-label="Yazıdakı yer" min={0} max={end} step={1} value={time} aria-valuetext={`${minutes(time)}, cəmi ${minutes(end)}`} style={{ '--at': `${(time / end) * 100}%` } as CSSProperties} onChange={(e) => go(Number(e.target.value))} />
        <p className="clock"><span>{minutes(time)}</span><span>{minutes(end)}</span></p>
        <div className="keys">
          <button type="button" aria-label="10 saniyə geri" disabled={!mine} onClick={() => skip(-10)}>−10</button>
          <button type="button" className="big" aria-label={mine && pod.playing ? 'Dayandır' : 'Dinlə'} onClick={() => (mine ? toggle() : void start(p))}><Icon name={mine && pod.playing ? 'pause' : 'play'} /></button>
          <button type="button" aria-label="10 saniyə irəli" disabled={!mine} onClick={() => skip(10)}>+10</button>
        </div>
        {mine && pod.failed && <p role="alert">Səs yüklənmədi. İnterneti yoxla və yenidən bas.</p>}
        <div className="deck-foot">
          <button type="button" onClick={() => setSpeed(SPEEDS[(SPEEDS.indexOf(pod.speed) + 1) % SPEEDS.length])} aria-label={`Sürət ${pod.speed}. Dəyiş`}>{String(pod.speed).replace('.', ',')}x</button>
          <button type="button" aria-pressed={pod.auto} onClick={() => setAuto(!pod.auto)}>Növbətini özü açsın</button>
        </div>
      </section>
      <section className="script">
        <div className="row"><h2>Mətn</h2><button type="button" className="btn quiet" aria-pressed={az} onClick={() => setAz(!az)}>{az ? 'Tərcüməni gizlət' : 'Tərcüməni göstər'}</button></div>
        <ol ref={list}>{p.lines.map((l, i) => (
          <li key={i} className={`${l.who === 'F' ? 'her' : ''}${i === now ? ' on' : ''}`}>
            <button type="button" className="from" aria-label={`Buradan dinlə: ${minutes(p.at[i] ?? 0)}`} onClick={() => go(p.at[i] ?? 0)}><Icon name="play" /></button>
            <div><p><LiveSentence s={{ ...l, page: 0 }} storyId={p.id} /></p>{az && <p className="az">{l.az}</p>}</div>
          </li>
        ))}</ol>
        {quiz === 'no' ? <button type="button" className="btn wide" onClick={() => setQuiz('on')}>Başa düşdünmü? 3 sual</button>
          : quiz === 'on' ? <Quiz questions={p.quiz} onDone={(n) => { setQuiz(n); set((s) => ({ heard: { ...s.heard, [p.id]: 1 } })) }} />
          : <div className="next-step"><p><strong>Düz cavab: {quiz} / {p.quiz.length}</strong></p><a className="btn wide" href="#/listen">Başqa podkast seç</a></div>}
      </section>
    </div>
  )
}

/** Stays above the menu while an episode plays and other pages are open. */
export function MiniPlayer({ hide }: { hide?: string }) {
  const pod = usePod()
  const p = pod.id ? podcastById(pod.id) : undefined
  if (!p || p.id === hide) return null
  return (
    <aside className="mini" aria-label="Podkast" style={{ ...tone(p), '--at': `${(pod.time / p.at.at(-1)!) * 100}%` } as CSSProperties}>
      <a href={`#/listen/${p.id}`}><PodArt id={p.id} /><span><strong lang="en">{p.title}</strong><span>{minutes(pod.time)} / {minutes(p.at.at(-1)!)}</span></span></a>
      <button type="button" aria-label={pod.playing ? 'Dayandır' : 'Davam et'} onClick={toggle}><Icon name={pod.playing ? 'pause' : 'play'} /></button>
      <button type="button" aria-label="Pleyeri bağla" onClick={close}><Icon name="close" /></button>
    </aside>
  )
}

const L = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const ART: Record<string, { bg: string; ink: string; art: ReactNode }> = {
  cafe: { bg: '#e8344e', ink: '#fff', art: <><circle cx="100" cy="104" r="70" fill="#ff7a59" /><path d="M46 92h96v30a40 40 0 0 1 -40 40H86a40 40 0 0 1 -40 -40z" fill="#fff" /><path d="M142 100h10a17 17 0 0 1 0 34h-12" {...L} stroke="#fff" strokeWidth="10" /><path d="M74 74q-10 -14 0 -26t0 -24M100 74q-10 -14 0 -26t0 -24" {...L} stroke="#ffe08a" strokeWidth="8" /><path d="M34 172h120" {...L} stroke="#8c0f2c" strokeWidth="10" /></> },
  cats: { bg: '#5b2be0', ink: '#fff', art: <><circle cx="146" cy="54" r="30" fill="#ffd23c" /><path d="M24 158c0 -46 34 -66 74 -66c30 0 46 -6 50 -26l14 14l16 -10c6 40 0 88 -44 88z" fill="#12093d" /><path d="M30 158q56 -8 84 -30" {...L} stroke="#5b2be0" strokeWidth="5" /><path d="M150 96q6 5 12 0M170 94q4 4 9 -1" {...L} stroke="#ffd23c" strokeWidth="4" /><path d="M20 162h162" {...L} stroke="#ff7ab8" strokeWidth="12" /></> },
  suitcase: { bg: '#ffb800', ink: '#2a1400', art: <><path d="M74 62V40h52v22" {...L} stroke="#2a1400" strokeWidth="10" /><rect x="28" y="60" width="144" height="104" rx="12" fill="#17203d" /><path d="M52 60h12v104H52zM136 60h12v104h-12z" fill="#33407a" /><path d="M100 76c-20 -26 -44 -6 0 14c44 -20 20 -40 0 -14zM100 90l-16 34l14 -6l4 14l8 -34z" fill="#ff3355" /></> },
  coffee: { bg: '#00a862', ink: '#fff', art: <><circle cx="100" cy="66" r="44" fill="#ffd23c" /><path d="M0 200q90 -70 200 -30v30z" fill="#046b45" /><path d="M50 150l6 -34q0 -22 24 -24l40 -6q8 -26 26 -26l14 8l-6 14l-10 2q0 34 -24 40l10 28M62 120l-22 26M112 112l28 20" {...L} stroke="#fff" strokeWidth="9" /><path d="M64 92h54l6 26H60z" fill="#fff" /><path d="M146 60q-14 -20 -28 -14" {...L} stroke="#5b2a00" strokeWidth="7" /><g fill="#e8344e"><circle cx="34" cy="70" r="7" /><circle cx="52" cy="56" r="7" /><circle cx="168" cy="104" r="7" /></g></> },
  names: { bg: '#0b8bff', ink: '#fff', art: <><rect x="34" y="52" width="132" height="104" rx="12" fill="#fff" /><path d="M34 64a12 12 0 0 1 12 -12h108a12 12 0 0 1 12 12v18H34z" fill="#e8344e" /><path d="M86 108a16 16 0 1 1 22 15q-8 4 -8 12" {...L} stroke="#17203d" strokeWidth="9" /><circle cx="100" cy="148" r="5" fill="#17203d" /><path d="M84 52V34h32v18" {...L} stroke="#ffd23c" strokeWidth="9" /></> },
  interview: { bg: '#ff6a1a', ink: '#2a0d00', art: <><path d="M36 160V96h40v64M36 126h40M164 160V96h-40v64M164 126h-40" {...L} stroke="#2a0d00" strokeWidth="10" /><path d="M78 26h72a12 12 0 0 1 12 12v26a12 12 0 0 1 -12 12h-34l-18 16V76H78a12 12 0 0 1 -12 -12V38a12 12 0 0 1 12 -12z" fill="#fff" /><path d="M88 51h.1M114 51h.1M140 51h.1" {...L} stroke="#ff6a1a" strokeWidth="11" /></> },
  earworm: { bg: '#e01e8c', ink: '#fff', art: <><path d="M56 128V50l82 -18v78" {...L} stroke="#fff" strokeWidth="12" /><path d="M56 66l82 -18" stroke="#fff" strokeWidth="16" /><ellipse cx="42" cy="132" rx="20" ry="15" fill="#ffd23c" /><ellipse cx="124" cy="114" rx="20" ry="15" fill="#ffd23c" /><path d="M18 172q14 -16 28 0t28 0t28 0t28 0t28 0t24 -4" {...L} stroke="#5c0637" strokeWidth="13" /></> },
  sports: { bg: '#00b5d8', ink: '#00222e', art: <><path d="M0 136q25 -16 50 0t50 0t50 0t50 0v64H0z" fill="#0b57d0" /><path d="M0 164q25 -16 50 0t50 0t50 0t50 0v36H0z" fill="#0a3fa0" /><circle cx="138" cy="78" r="19" fill="#ffd23c" /><path d="M44 126l38 -36l-22 -26l44 -20" {...L} stroke="#ffd23c" strokeWidth="17" /><path d="M84 92l44 34" {...L} stroke="#e8344e" strokeWidth="24" /></> },
  tulips: { bg: '#12093d', ink: '#fff', art: <><path d="M100 190v-84" {...L} stroke="#00b86b" strokeWidth="9" /><path d="M100 176q-46 -4 -50 -52q42 6 50 52zM100 176q46 -4 50 -52q-42 6 -50 52z" fill="#00b86b" /><path d="M58 34q22 6 26 22q4 -22 16 -34q12 12 16 34q4 -16 26 -22q10 78 -42 80q-52 -2 -42 -80z" fill="#ff3355" /><path d="M100 22q12 12 16 34q-6 30 -16 58q-10 -28 -16 -58q4 -22 16 -34z" fill="#fff" /><path d="M100 50q8 24 0 50q-8 -26 0 -50z" fill="#ff3355" /></> },
  lights: { bg: '#1b2a8c', ink: '#fff', art: <><path d="M100 60L30 200h140z" fill="#ffd23c" opacity=".28" /><path d="M0 200v-54h26v-28h30v40h16v42zM200 200v-70h-24v-22h-26v50h-18v42z" fill="#0d1552" /><path d="M100 86v114" stroke="#fff" strokeWidth="8" /><path d="M80 38h40l-6 48H86z" fill="#ffd23c" /><path d="M74 38h52L112 20H88z" fill="#fff" /><g fill="#fff"><circle cx="34" cy="40" r="3" /><circle cx="160" cy="28" r="3" /><circle cx="54" cy="84" r="2.500" /><circle cx="172" cy="74" r="2.500" /></g></> },
}
const PodArt = ({ id }: { id: string }) => <svg className="pod-art" viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" fill={ART[id].bg} />{ART[id].art}</svg>
export { PodArt, tone as podTone }
