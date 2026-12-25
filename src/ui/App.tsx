import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useState, useSyncExternalStore, type CSSProperties } from 'react'
import { hush } from '../speech'
import { coverGap, dayKey, getState, set, streak, useStore } from '../store'
import { Articles } from './Articles'
import { Chat } from './Chat'
import { TONE } from './Cover'
import { Wordmark } from './Eagle'
import { Hint } from './Hint'
import { LevelTest } from './LevelTest'
import { Listen, MiniPlayer } from './Listen'
import { Me } from './Me'
import { Practice } from './Practice'
import { Reader } from './Reader'
import { Shelf } from './Shelf'
import { Today } from './Today'
import { OneBook, Welcome, isFull } from './Welcome'
import { WordPanel } from './WordPanel'
import { Words } from './Words'
import { World } from './World'
import { Accent, Icon } from './bits'

const subscribe = (f: () => void) => (addEventListener('hashchange', f), () => removeEventListener('hashchange', f))
const usePath = () => useSyncExternalStore(subscribe, () => location.hash.replace(/^#\/?/, ''))

export interface Picked { word: string; storyId?: string; index?: number }
const WordContext = createContext<{ picked: Picked | null; pick: (p: Picked | null) => void }>({ picked: null, pick: () => {} })
export const useWord = () => useContext(WordContext)

const TABS = [
  { path: '', label: 'Dərs', icon: 'home' },
  { path: 'books', label: 'Oxu', icon: 'books' },
  { path: 'listen', label: 'Dinlə', icon: 'listen' },
  { path: 'chat', label: 'Danış', icon: 'chat' },
  { path: 'words', label: 'Lüğət', icon: 'dict' },
  { path: 'practice', label: 'Məşq', icon: 'practice' },
] as const

export function App() {
  const path = usePath()
  const s = useStore()
  const level = s.level
  const [picked, setPicked] = useState<Picked | null>(null)
  const pick = useCallback((p: Picked | null) => setPicked(p), [])
  const [section, ...rest] = path.split('/')

  useEffect(() => {
    setPicked(null)
    hush()
    scrollTo(0, 0)
  }, [path])

  useEffect(() => { const c = coverGap(getState()); if (c.days) set(() => c) }, [])

  const sprint = section === 'practice' && rest[0] === 'sprint'
  const run = streak(s.days)
  const tab = section === 'news' ? 'books' : TABS.some((t) => t.path === section) ? section : ''
  // Each section has its own colour; a book and the level page stay neutral.
  const paint = section === 'read' || section === 'world' || section === 'level' || section === 'welcome' || !s.ready ? '' : tab || 'home'
  useLayoutEffect(() => { document.documentElement.dataset.section = paint }, [paint])
  if (section === 'welcome' || !s.ready) return <Welcome />
  if (section === 'level') return <LevelTest />

  // Most of the app teaches English to Azerbaijani speakers; other pairs have one shared book so far.
  if (!isFull(s) && section !== 'world') return (
    <div className="app"><header className="bar"><Wordmark /></header><main><OneBook /></main></div>
  )
  const reading = section === 'read' || section === 'world' || sprint
  return (
    <WordContext value={{ picked, pick }}>
      <div className={`app${picked ? ' has-panel' : ''}${reading ? ' is-reading' : ''}${rest[0] ? '' : ' root'}`}>
        {!reading && (
          <header className="bar">
            <Wordmark />
            <nav aria-label="Əsas menyu" style={{ '--at': TABS.findIndex((t) => t.path === tab) } as CSSProperties}>
              <i className="slide" aria-hidden="true" />
              {TABS.map((t) => (
                <a key={t.path} href={`#/${t.path}`} aria-current={tab === t.path ? 'page' : undefined}>
                  <Icon name={t.icon} /><span>{t.label}</span>
                </a>
              ))}
            </nav>
            <a className="run-link" href="#/me" aria-label={`${run} gün ardıcıl. Nailiyyətlərim`} data-lit={!!s.days[dayKey()] || undefined}><Icon name="flame" />{run}</a>
            <Accent />
            <a className="level-link" href="#/level" style={{ background: TONE[level].bg, color: TONE[level].ink }} aria-label={`Səviyyən ${level}. Dəyiş`}>{level}</a>
          </header>
        )}
        <main>
          {section === 'chat' ? <Chat key={path} id={rest[0]} />
          : section === 'news' ? <Articles />
          : section === 'world' ? <World key={path} id={rest[0]} />
          : section === 'words' ? <Words />
          : section === 'practice' ? <Practice key={path} kind={rest[0]} storyId={rest[1]} />
          : section === 'listen' ? <Listen id={rest[0]} />
          : section === 'me' ? <Me />
          : reading ? <Reader key={rest[0]} id={rest[0]} />
          : section === 'books' ? <Shelf />
          : <Today />}
        </main>
        {picked && <WordPanel key={picked.word + picked.index} {...picked} />}
        {!sprint && section !== 'read' && <MiniPlayer hide={section === 'listen' ? rest[0] : undefined} />}
        <Hint />
      </div>
    </WordContext>
  )
}
