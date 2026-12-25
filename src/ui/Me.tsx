import { useState } from 'react'
import { PAGE_GOALS } from '../ahead'
import { badges, rank } from '../reward'
import { dayKey, daysBack, set, streak, useStore } from '../store'
import { EagleHead } from './Eagle'
import { WEEKDAY } from './Today'
import { Icon } from './bits'

const GOALS = [{ xp: 20, name: 'Yüngül' }, { xp: 50, name: 'Adi' }, { xp: 100, name: 'Ciddi' }, { xp: 150, name: 'Güclü' }]

/** Points, badges, the daily goal and the reminder. */
export function Me() {
  const s = useStore()
  const r = rank(s)
  const [time, setTime] = useState('20:00')
  const week = [6, 5, 4, 3, 2, 1, 0].map((n) => { const d = daysBack(n); return { d, xp: s.days[dayKey(d)]?.xp ?? 0 } })
  const top = Math.max(s.goal, ...week.map((w) => w.xp))
  // A calendar entry repeats every day and rings by itself, with no server and no permission.
  const remind = () => {
    const [h, m] = time.split(':')
    const at = `${dayKey().replaceAll('-', '')}T${h}${m}00`
    const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Eagleish//AZ', 'BEGIN:VEVENT', `UID:eagleish-${Date.now()}`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${at}`, 'DURATION:PT15M', 'RRULE:FREQ=DAILY', 'SUMMARY:Eagleish: 15 dəqiqə ingiliscə', `URL:${location.origin}/#/practice/sprint`, 'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:15 dəqiqə ingiliscə', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }))
    a.download = 'eagleish.ics'
    a.click()
  }
  return (
    <div className="page me">
      <section className="rank"><span className="medal"><EagleHead /></span><div><h1>{r.name}</h1><p>{r.xp} xal{r.next && `, “${r.next.name}” üçün ${r.next.at - r.xp} qalıb`}</p><span className="meter" aria-hidden="true"><i style={{ width: `${r.share * 100}%` }} /></span></div></section>
      <div className="me-grid">
        <section className="box"><h2>Son yeddi gün</h2>
          <ol className="bars">{week.map((w, i) => <li key={i} className={w.xp >= s.goal ? 'hit' : ''}><b>{w.xp}</b><i style={{ height: `${(w.xp / top) * 110 + 4}px` }} /><span>{WEEKDAY[w.d.getDay()]}</span></li>)}</ol>
        </section>
        <section className="box"><h2>Gündəlik hədəf</h2>
          <div className="goals">{GOALS.map((g) => <button type="button" key={g.xp} aria-pressed={s.goal === g.xp} onClick={() => set(() => ({ goal: g.xp }))}><strong>{g.name}</strong><span>{g.xp} xal</span></button>)}</div>
        </section>
        <section className="box"><h2>Gündə neçə səhifə?</h2>
          <div className="goals">{PAGE_GOALS.map((n) => <button type="button" key={n} aria-pressed={s.pages === n} onClick={() => set(() => ({ pages: n }))}><strong>{n}</strong><span>səhifə</span></button>)}</div>
          <p className="muted">Bir kitab 3-4 səhifədir.</p>
        </section>
        <section className="box"><h2>Seriya: {streak(s.days)} gün</h2>
          <p className="shields">{[0, 1].map((i) => <span key={i} className={i < s.shields ? 'have' : ''}><Icon name="shield" /></span>)}<span>{s.shields ? `${s.shields} qalxanın var. Bir gün buraxsan, seriya itmir.` : 'Qalxanın yoxdur. Hər 7 gün ardıcıl məşqə bir qalxan verilir.'}</span></p>
        </section>
        <section className="box"><h2>Hər gün xatırlat</h2><p className="muted">Fayl təqvimə hər gün təkrarlanan 15 dəqiqəlik qeyd əlavə edir.</p>
          <div className="remind"><input type="time" aria-label="Xatırlatma saatı" value={time} onChange={(e) => setTime(e.target.value || '20:00')} /><button type="button" className="btn" onClick={remind}>Təqvimə əlavə et</button></div>
        </section>
      </div>
      <section><h2>Nişanlar</h2>
        <ul className="badges">{badges(s).map((b) => { const got = b.have >= b.need; return (
          <li key={b.name} className={got ? 'got' : ''} style={{ '--tone': b.color } as React.CSSProperties}><span className="badge"><Icon name={b.icon} /></span><strong>{b.name}</strong><span>{got ? 'Qazanılıb' : b.how}</span>{!got && b.need > 1 && <span className="muted">{b.have} / {b.need}</span>}</li>
        ) })}</ul>
      </section>
    </div>
  )
}
