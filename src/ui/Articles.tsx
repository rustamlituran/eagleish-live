import { LEVELS, articles, type Story } from '../content/library'
import { StillScene, sceneFor } from '../scenes/LiveScene'
import { useStore } from '../store'
import { ReadTabs } from './bits'

/** The news page: the article nearest the reader's level leads, the rest follow. */
export function Articles() {
  const s = useStore()
  const mine = LEVELS.indexOf(s.level)
  const far = (a: Story) => Math.abs(LEVELS.indexOf(a.level) - mine)
  const [lead, ...rest] = [...articles].sort((a, b) => Number(a.id in s.finished) - Number(b.id in s.finished) || far(a) - far(b))
  return (
    <div className="page">
      <div>
        <h1>Məqalələr</h1>
        <ReadTabs now="news" />
        <p className="muted">Dünyadan təzə xəbərlər, hər biri bir səviyyəyə uyğun yazılıb. Mənbə məqalənin sonundadır.</p>
      </div>
      <div className="news">
        <a className="lead" href={`#/read/${lead.id}`}>
          <Picture a={lead} />
          <h2 lang="en">{lead.title}</h2>
          <p>{lead.titleAz}</p>
          <Facts a={lead} read={lead.id in s.finished} />
        </a>
        <ul>
          {rest.map((a) => (
            <li key={a.id}><a href={`#/read/${a.id}`}>
              <Picture a={a} />
              <div><h2 lang="en">{a.title}</h2><p>{a.titleAz}</p><Facts a={a} read={a.id in s.finished} /></div>
            </a></li>
          ))}
        </ul>
      </div>
    </div>
  )
}

const Picture = ({ a }: { a: Story }) => <div className="news-picture"><StillScene art={sceneFor(a, 0)} /></div>
const Facts = ({ a, read }: { a: Story; read: boolean }) => (
  <p className="muted"><strong className="news-level">{a.level}</strong> {a.news!.date}{read && ', oxunub'}</p>
)
