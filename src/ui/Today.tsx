import type { CSSProperties } from 'react'
import { LEVELS, articles, stories, type Story } from '../content/library'
import { lesson, nextPodcast, nextStory, type Skill } from '../plan'
import { StillScene, sceneFor } from '../scenes/LiveScene'
import { claim, dayKey, daysBack, streak, useStore, type State } from '../store'
import { BOOK, Cover } from './Cover'
import { Flight } from './Flight'
import { PodArt, podTone } from './Listen'
import { SprintCard } from './Sprint'
import { Icon } from './bits'

export const WEEKDAY = ['B', 'BE', 'ÇA', 'Ç', 'CA', 'C', 'Ş']
/** One colour per skill, the same here and on the practice page. */
export const SKILL: Record<Skill | 'write', { bg: string; ink: string }> = {
  read: { bg: '#e8344e', ink: '#ffffff' }, cards: { bg: '#ff6a1a', ink: '#2a0d00' }, listen: { bg: '#00c2e0', ink: '#00222e' }, talk: { bg: '#7a2ff0', ink: '#ffffff' }, build: { bg: '#ffc21a', ink: '#2a1a00' }, write: { bg: '#e01e8c', ink: '#ffffff' },
}
export const paint = (t: { bg: string; ink: string }) => ({ '--tone': t.bg, '--tone-ink': t.ink }) as CSSProperties
const share = (s: State, x: Story) => (x.id in s.finished ? 1 : (s.page[x.id] ?? 0) / x.pages.length)

const Bar = ({ value, label }: { value: number; label: string }) => (
  <span className="meter" role="img" aria-label={label}><i style={{ width: `${Math.round(value * 100)}%` }} /></span>
)

const QUESTS = [
  { key: 'pagesGot', icon: 'words', xp: 20, color: '#008554' }, { key: 'goalGot', icon: 'star', xp: 10, color: '#d97a00' }, { key: 'minGot', icon: 'practice', xp: 20, color: '#d9370a' }, { key: 'comboGot', icon: 'flame', xp: 20, color: '#d1187f' },
] as const

/** The home page: today's lesson as a flight, quick practice, the current book and the day's tasks. */
export function Today() {
  const s = useStore()
  const story = nextStory(s)
  const pod = nextPodcast(s)
  const steps = lesson(s)
  const day = s.days[dayKey()] ?? {}
  const xp = day.xp ?? 0
  const run = streak(s.days)
  const page = s.page[story.id] ?? 0
  const far = (x: Story) => Math.abs(LEVELS.indexOf(x.level) - LEVELS.indexOf(s.level))
  const books = stories.filter((x) => x.id !== story.id).sort((a, b) => Number(a.id in s.finished) - Number(b.id in s.finished) || far(a) - far(b)).slice(0, 6)
  const news = [...articles].sort((a, b) => Number(a.id in s.finished) - Number(b.id in s.finished) || far(a) - far(b))[0]
  const quests = [
    { ...QUESTS[0], xp: s.pages * 2, title: `${s.pages} səhifə oxu`, have: day.read ?? 0, need: s.pages },
    { ...QUESTS[1], title: `${s.goal} xal qazan`, have: xp, need: s.goal },
    { ...QUESTS[2], title: '15 dəqiqə məşq et', have: day.min ?? 0, need: 15 },
    { ...QUESTS[3], title: 'Ardıcıl 10 düz cavab', have: day.combo ?? 0, need: 10 },
  ]
  return (
    <div className="page today">
      <div className="lesson-top">
        <h1>{steps.every((p) => p.done) ? 'Bugünkü uçuşu bitirdin' : 'Bugünkü uçuş'}</h1>
        <p className="count">{xp} / {s.goal} xal</p>
        <Bar value={Math.min(1, xp / s.goal)} label={`Gündəlik hədəf: ${s.goal} xaldan ${xp}`} />
      </div>
      <section className="lesson">
        <Flight steps={steps} />
        <SprintCard />
        <a className="hero" href={`#/read/${story.id}`} style={paint(BOOK[story.id])}>
          <span className="hero-cover"><Cover story={story} /></span>
          <span className="hero-text">
            <span>{story.level} səviyyəsi</span>
            <strong>{story.titleAz}</strong>
            <span>Səhifə {page + 1} / {story.pages.length}</span>
            <span className="btn">{page > 0 ? 'Davam et' : 'Oxumağa başla'}</span>
          </span>
        </a>
      </section>
      <aside className="side-col">
        <section className="box streak">
          <div className="run"><span className={run ? 'flame lit' : 'flame'}><Icon name="flame" /></span><h2>{run > 0 ? `${run} gün ardıcıl` : 'Seriyanı bu gün başlat'}</h2></div>
          <ol className="week">
            {[6, 5, 4, 3, 2, 1, 0].map((n) => {
              const d = daysBack(n)
              const on = s.days[dayKey(d)]
              return <li key={n} className={`${on ? 'on' : ''}${n === 0 ? ' now' : ''}`}><span>{WEEKDAY[d.getDay()]}</span><i role="img" aria-label={on?.saved ? 'qalxanla qorunub' : on ? 'məşq edilib' : 'məşq edilməyib'}>{on && <Icon name={on.saved ? 'shield' : 'check'} />}</i></li>
            })}
          </ol>
          <a className="btn" href="#/me">Nailiyyətlərim</a>
        </section>
        <section className="box quests"><h2>Günün tapşırıqları</h2>
          <ul>{quests.map((q) => {
            const got = !!day[q.key], full = q.have >= q.need
            return <li key={q.key} style={{ '--tone': q.color } as CSSProperties}><span className="stop"><Icon name={got ? 'check' : q.icon} /></span>
              <span><strong>{q.title}</strong>{full && !got ? <button type="button" className="btn" onClick={() => claim(q.key, q.xp)}>+{q.xp} xalı al</button> : <><Bar value={Math.min(1, q.have / q.need)} label={`${q.have} / ${q.need}`} /><span className="muted">{got ? 'Mükafat alınıb' : `${q.have} / ${q.need}`}</span></>}</span></li>
          })}</ul>
        </section>
        <a className="box story-row pod-row" href={`#/listen/${pod.id}`} style={podTone(pod)}>
          <PodArt id={pod.id} />
          <span><span>Yolda dinlə, {pod.level}</span><strong lang="en">{pod.title}</strong><span>{pod.titleAz}</span></span>
        </a>
        <a className="box story-row" href={`#/read/${news.id}`}>
          <StillScene art={sceneFor(news, 0)} />
          <span><span className="muted">Günün məqaləsi, {news.level}</span><strong lang="en">{news.title}</strong><span>{news.titleAz}</span></span>
        </a>
      </aside>
      <section className="more">
        <div className="row"><h2>Sənə uyğun kitablar</h2><a className="link" href="#/books">Bütün kitablar</a></div>
        <ul className="covers">
          {books.map((x) => (
            <li key={x.id}><a href={`#/read/${x.id}`}>
              <Cover story={x} />
              <strong>{x.titleAz}</strong><span className="muted">{x.level}{x.id in s.finished ? ', oxunub' : ''}</span>
              {share(s, x) > 0 && <Bar value={share(s, x)} label={`${Math.round(share(s, x) * 100)}% oxunub`} />}
            </a></li>
          ))}
        </ul>
      </section>
    </div>
  )
}

/** Shown when an exercise ends, so the lesson carries on without a trip home. */
export function NextStep() {
  const steps = lesson(useStore())
  const next = steps.find((p) => !p.done)
  const done = steps.filter((p) => p.done).length
  return (
    <div className="next-step">
      <p><strong>{next ? `Bugünkü dərs: ${done} / ${steps.length}` : 'Bugünkü dərsi bitirdin'}</strong></p>
      <Bar value={done / steps.length} label={`${steps.length} addımdan ${done} addım edilib`} />
      {next ? <a className="btn wide" href={next.href}>Növbəti addım: {next.title}</a> : <a className="btn wide" href="#/">Dərsə qayıt</a>}
    </div>
  )
}
