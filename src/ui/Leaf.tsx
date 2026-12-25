import { useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react'

const N = 7
const TIME = 850

/** A leaf held by a finger: how far it has turned (0 to 1), and whether it should finish the turn once let go. */
export interface Hand { t: number; held: boolean; go: boolean; drop?: () => void }

/**
 * One flexible sheet turning about the spine. It is cut into N hinged strips so it can curl:
 * the free edge leads and the bound edge follows. `front` is the earlier page's text, `back` the later page's picture.
 */
export function Leaf({ width, left, forward, front, back, hand, onDone }: {
  width: number; left: number; forward: boolean; front: ReactNode; back: ReactNode; hand?: RefObject<Hand | null>; onDone: (turned: boolean) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    let frame = 0
    let over = false
    let guard = 0
    const h = hand?.current
    const finish = () => { if (!over) { over = true; done.current(h ? h.go : true) } }
    let from = 0
    let t0 = 0
    let time = TIME
    const letGo = (now: number) => {
      t0 = now
      if (h) { from = h.t; time = 180 + 420 * (h.go ? 1 - h.t : h.t) }
      guard = window.setTimeout(finish, time + 400) // animation frames stop in a hidden tab
    }
    const step = (now: number) => {
      if (!t0 && !h?.held) letGo(now)
      const t = t0 ? Math.min(1, Math.max(0, (now - t0) / time)) : 0
      const e = h ? (t0 ? from + ((h.go ? 1 : 0) - from) * (1 - (1 - t) ** 2) : h.t) : t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2
      const p = forward ? e : 1 - e // 0 lies on the right, 1 on the left
      const lift = Math.sin(Math.PI * p)
      const sign = forward ? -1 : 1
      const style = ref.current?.style
      style?.setProperty('--bend', `${sign * 14 * lift}deg`)
      style?.setProperty('--base', `${-180 * p - sign * 42 * lift}deg`)
      style?.setProperty('--shade', `${lift * 0.22}`)
      if (t < 1) frame = requestAnimationFrame(step)
      else finish()
    }
    if (h) h.drop = () => { if (!t0 && !over) letGo(performance.now()) }
    step(performance.now())
    return () => { over = true; cancelAnimationFrame(frame); clearTimeout(guard) }
  }, [forward, hand])

  const w = width / N
  const strip = (i: number): ReactNode => (
    <div className="strip" style={{ width: w + 0.6, left: i ? w : 0 }}>
      <div className="side front"><div className="sheet" style={{ width, left: -i * w }}>{front}</div></div>
      <div className="side back"><div className="sheet" style={{ width, left: -(width - (i + 1) * w) }}>{back}</div></div>
      {i < N - 1 && strip(i + 1)}
    </div>
  )
  return <div className="leaf" ref={ref} aria-hidden="true" inert style={{ left, width, '--base': forward ? '0deg' : '-180deg' } as CSSProperties}>{strip(0)}</div>
}
