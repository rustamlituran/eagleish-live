import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Step } from '../plan'
import { claim, dayKey, useStore } from '../store'
import { Confetti, EagleFly } from './Eagle'
import { SKILL, paint } from './Today'
import { Icon } from './bits'

// Where the stops are, in per cent: on a wide screen from left to right, on a phone from the sky down to the island.
const WIDE = [[10, 37], [26, 64], [42, 37], [58, 64], [74, 37], [89, 73]]
const TALL = [[24, 13], [70, 26.500], [27, 42], [71, 57], [28, 72], [66, 88]]
const curve = (p: number[][], tall: boolean) => p.map(([x, y], i) => {
  if (!i) return `M${x} ${y}`
  const [a, b] = p[i - 1]
  return tall ? `C${a} ${(b + y) / 2} ${x} ${(b + y) / 2} ${x} ${y}` : `C${(a + x) / 2} ${b} ${(a + x) / 2} ${y} ${x} ${y}`
}).join('')
const REWARD = { read: 10, cards: 10, listen: 15, talk: 15, build: 10 }

/** Today's lesson as a flight: tap a stop to see what it is, finish them all to open the chest. */
export function Flight({ steps }: { steps: Step[] }) {
  const opened = !!useStore().days[dayKey()]?.chest
  const first = steps.findIndex((p) => !p.done)
  const now = first < 0 ? steps.length : first
  // The bird starts at the stop before and flies on to the one that is next.
  const [bird, setBird] = useState(Math.max(0, now - 1))
  const [open, setOpen] = useState<number | null>(null)
  const [burst, setBurst] = useState(false)
  const box = useRef<HTMLElement>(null)
  useEffect(() => { const t = setTimeout(() => setBird(now), 500); return () => clearTimeout(t) }, [now])
  useEffect(() => {
    if (open === null) return
    const away = (e: Event) => { if (!(e.target as Element).closest('.stop-card, .coin')) setOpen(null) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(null); box.current?.querySelectorAll<HTMLElement>('.coin')[open]?.focus() } }
    document.addEventListener('pointerdown', away)
    addEventListener('keydown', key)
    return () => { document.removeEventListener('pointerdown', away); removeEventListener('keydown', key) }
  }, [open])
  const at = (i: number) => ({ '--x': `${WIDE[i][0]}%`, '--y': `${WIDE[i][1]}%`, '--mx': `${TALL[i][0]}%`, '--my': `${TALL[i][1]}%` }) as CSSProperties
  const step = open === null ? undefined : steps[open]
  const all = now === steps.length
  const chest = () => {
    if (!all || opened) return setOpen(open === steps.length ? null : steps.length)
    claim('chest', 50); setBurst(true); setOpen(steps.length)
  }
  return (
    <section className="flight" ref={box} aria-label="Bugünkü uçuş xəritəsi">
      <Land />
      {[WIDE, TALL].map((p, i) => (
        <svg key={i} className={i ? 'trail tall' : 'trail wide'} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={curve(p, i === 1)} /><path className="flown" d={curve(p.slice(0, now + 1), i === 1)} />
        </svg>
      ))}
      <ol>
        {steps.map((p, i) => (
          <li key={p.skill} className={`${p.done ? 'done' : i === now ? 'now' : ''}${TALL[i][0] > 50 ? ' right' : ''}`} style={{ ...at(i), ...paint(SKILL[p.skill]) }}>
            <button type="button" className="coin" aria-expanded={open === i} aria-label={`${i + 1}. ${p.title}, ${p.done ? 'edilib' : p.detail}`} onClick={() => setOpen(open === i ? null : i)}>
              <Icon name={p.icon} />{p.done && <span className="tick-badge"><Icon name="check" /></span>}
            </button>
            <strong aria-hidden="true">{p.title}</strong>
          </li>
        ))}
        <li className={`chest${opened ? ' open' : all ? ' now' : ''} right`} style={at(steps.length)}>
          <button type="button" className="coin" aria-expanded={open === steps.length} aria-label={opened ? 'Sandıq açılıb' : all ? 'Sandığı aç, 50 xal' : 'Sandıq: bütün addımları bitirəndə açılır'} onClick={chest}><Chest open={opened} /></button>
          <strong aria-hidden="true">{opened ? 'Açıldı' : '50 xal'}</strong>{burst && <Confetti />}
        </li>
      </ol>
      <span className="bird" style={at(bird)}><EagleFly /></span>
      {open !== null && (
        <div className={`stop-card${(open < steps.length ? TALL[open][1] : 90) > 50 ? ' up' : ''}${WIDE[open][1] < 50 ? ' high' : ''}`} style={{ ...at(open), ...(step ? paint(SKILL[step.skill]) : {}) }} role="group" aria-label={step?.title ?? 'Sandıq'}>
          {step ? (
            <><strong>{step.title}</strong><span>{step.detail}</span>
              <a className="btn wide" href={step.href}>{step.done ? 'Yenə et' : `Başla, +${REWARD[step.skill]} xal`}</a></>
          ) : (
            <><strong>{opened ? '50 xal sənindir' : 'Sandıq bağlıdır'}</strong><span>{opened ? 'Sabah yeni sandıq gələcək.' : `Açmaq üçün ${steps.length - steps.filter((p) => p.done).length} addım qalıb.`}</span></>
          )}
        </div>
      )}
    </section>
  )
}

const Chest = ({ open }: { open: boolean }) => (
  <svg className="chest-art" viewBox="0 0 64 56" aria-hidden="true">
    {open && <path d="M10 26L20 2h24l10 24z" fill="#fff3b0" />}
    <path d={open ? 'M8 22L14 6h36l6 16z' : 'M8 26C8 10 16 6 24 6h16c8 0 16 4 16 20z'} fill="#e8590c" />
    <path d="M8 26h48v24a4 4 0 0 1 -4 4H12a4 4 0 0 1 -4 -4z" fill="#b83a00" /><path d="M8 26h48v7H8z" fill="#ffc21a" /><path d="M14 26h6v28h-6zM44 26h6v28h-6z" fill="#ffc21a" />
    <rect x="26" y="24" width="12" height="15" rx="3" fill="#fff" /><circle cx="32" cy="31" r="2.500" fill="#17203d" />
  </svg>
)

/** The country under the flight: sky and sun, mountains, woods, the sea and an island. */
const Land = () => (
  <>
    <svg className="land wide" viewBox="330 0 670 380" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <rect width="1000" height="380" fill="#17a8ff" /><circle cx="940" cy="62" r="40" fill="#ffd23c" />
      <g fill="#fff"><path d="M90 84a24 24 0 0 1 44 -12a20 20 0 0 1 34 12zM560 60a22 22 0 0 1 40 -10a18 18 0 0 1 30 10z" /><path d="M360 110a18 18 0 0 1 34 -8a14 14 0 0 1 24 8z" opacity=".7" /></g>
      <g transform="translate(290)"><path d="M0 300L120 170L210 250L330 130L470 300z" fill="#5a4be0" /><path d="M330 130l-44 44l22 -2l18 14l20 -16l22 4z" fill="#fff" /><path d="M120 170l-32 34l18 -2l14 10l16 -12l16 2z" fill="#fff" /></g>
      <path d="M0 290q160 -70 330 -10t330 -10t340 0v110H0z" fill="#00b86b" /><path d="M0 330q200 -50 400 0t300 0v50H0z" fill="#008f57" />
      {[40, 90, 250, 300, 470, 520, 560].map((x, i) => <path key={x} d={`M${x} ${330 + (i % 3) * 8}l18 -52l18 52z`} fill="#046b45" />)}
      <path d="M690 380q20 -70 130 -78t180 6v72z" fill="#0b6be0" /><path d="M820 380q20 -44 90 -44t90 30v14z" fill="#ffd98a" />
      <path d="M720 350q14 -8 28 0t28 0M740 368q14 -8 28 0" fill="none" stroke="#7cc4ff" strokeWidth="4" strokeLinecap="round" />
    </svg>
    <svg className="land tall" viewBox="0 0 390 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="390" height="700" fill="#17a8ff" /><circle cx="330" cy="62" r="36" fill="#ffd23c" />
      <g fill="#fff"><path d="M190 60a20 20 0 0 1 38 -10a16 16 0 0 1 28 10zM20 172a18 18 0 0 1 34 -8a14 14 0 0 1 24 8z" /></g>
      <path d="M0 330L90 200L170 290L280 170L390 300V420H0z" fill="#5a4be0" /><path d="M280 170l-36 42l20 -2l16 14l18 -14l24 4z" fill="#fff" /><path d="M90 200l-28 40l18 -4l12 10l14 -10l18 2z" fill="#fff" />
      <path d="M0 340q110 -50 210 -6t180 -20v260H0z" fill="#00b86b" /><path d="M0 440q120 -36 220 6t170 -10v150H0z" fill="#008f57" />
      {[[214, 372], [246, 380], [12, 452], [44, 446], [236, 480], [180, 506], [350, 520]].map(([x, y]) => <path key={x} d={`M${x} ${y}l15 -46l15 46z`} fill="#046b45" />)}
      <path d="M0 560q90 -34 200 0t190 -10v150H0z" fill="#0b6be0" /><path d="M150 700q10 -74 110 -78t130 40v38z" fill="#ffd98a" />
      <path d="M24 612q12 -8 24 0t24 0M50 650q12 -8 24 0t24 0M330 594q12 -8 24 0" fill="none" stroke="#7cc4ff" strokeWidth="4" strokeLinecap="round" />
    </svg>
  </>
)
