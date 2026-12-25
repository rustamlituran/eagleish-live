import { PAGE_GOALS } from '../ahead'
import { claim, dayKey, set, useStore } from '../store'
import { Icon } from './bits'

/** How many pages to read today, and how many are read. */
export function PageGoal() {
  const s = useStore()
  const day = s.days[dayKey()] ?? {}
  const read = day.read ?? 0
  const left = s.pages - read
  return (
    <section className="page-goal" aria-label="Gündəlik səhifə hədəfi">
      <div><strong>{read} / {s.pages} səhifə</strong><span>{left > 0 ? `Bu gün ${left} səhifə qaldı` : 'Bu günün hədəfi tamamdır'}</span></div>
      <span className="leaves" aria-hidden="true">{Array.from({ length: s.pages }, (_, i) => <i key={i} className={i < read ? 'on' : ''} />)}</span>
      {left <= 0 && !day.pagesGot ? <button type="button" className="btn" onClick={() => claim('pagesGot', s.pages * 2)}>+{s.pages * 2} xalı al</button> : (
        <div className="page-goals" role="group" aria-label="Hədəfi dəyiş">{PAGE_GOALS.map((n) => <button type="button" key={n} aria-pressed={s.pages === n} aria-label={`Gündə ${n} səhifə`} onClick={() => set(() => ({ pages: n }))}>{s.pages === n && left <= 0 ? <Icon name="check" /> : n}</button>)}</div>
      )}
    </section>
  )
}
