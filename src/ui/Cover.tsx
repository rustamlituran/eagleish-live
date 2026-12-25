import type { ReactNode } from 'react'
import type { Level, Story } from '../content/library'
import * as P from '../scenes/parts'

const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const line = (c: string, w: number) => ({ fill: 'none', stroke: c, strokeWidth: w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const })

/** Each book is a poster: its own colours and one object that stands for the story, never a face. */
interface Poster { bg: string; ink: string; lines: string[]; art: ReactNode; /** Part of the art shown on the spine and in small pictures. */ crop: string }
const POSTER: Record<string, Poster> = {
  lion: {
    bg: '#f5a302', ink: '#4a040f', lines: ['The Lion and', 'the Mouse'], crop: '85 270 130 130',
    art: (
      <>
        <g transform="translate(150 400)">
          {range(17).map((i) => <path key={i} d="M-21 -150L0 -262L21 -150z" fill="#dd3703" transform={`rotate(${-92 + i * 11.500})`} />)}
          {range(16).map((i) => <path key={i} d="M-20 -110L0 -212L20 -110z" fill="#b20f07" transform={`rotate(${-86 + i * 11.500})`} />)}
          <circle r="128" fill="#4a040f" />
        </g>
        <g transform="translate(142 372) scale(1.5)"><path d="M26 -3q22 2 26 -14" {...line('#ffe6b0', 2.500)} /><path d="M-24 0q2 -9 13 -13q-3 -11 5 -11q7 1 6 9q24 -4 28 15z" fill="#ffe6b0" /></g>
      </>
    ),
  },
  rabbit: {
    bg: '#2d6a4f', ink: '#fff6df', lines: ['The Tale of', 'Peter Rabbit'], crop: '85 205 130 130',
    art: (
      <>
        <ellipse cx="122" cy="182" rx="18" ry="54" transform="rotate(-12 122 182)" fill="#e8c8a0" />
        <ellipse cx="178" cy="182" rx="18" ry="54" transform="rotate(12 178 182)" fill="#e8c8a0" />
        <ellipse cx="122" cy="186" rx="8" ry="34" transform="rotate(-12 122 186)" fill="#f3a69b" />
        <ellipse cx="178" cy="186" rx="8" ry="34" transform="rotate(12 178 186)" fill="#f3a69b" />
        <circle cx="150" cy="248" r="46" fill="#e8c8a0" />
        <path d="M96 300q54 -28 108 0l14 100H82z" fill="#2b6cb0" />
        <circle cx="150" cy="322" r="7" fill="#f6c445" />
        <circle cx="150" cy="352" r="7" fill="#f6c445" />
        <path d="M210 342l56 -42l14 18l-56 42z" fill="#ef6c2f" />
        <path d="M268 302l16 -14M274 310l18 -4" {...line('#81e6a8', 6)} />
      </>
    ),
  },
  bears: {
    bg: '#00817c', ink: '#fae5bc', lines: ['The Three', 'Bears'], crop: '85 200 130 130',
    art: (
      <>
        <path d="M172 184L236 112" {...line('#ea5422', 9)} /><ellipse cx="240" cy="107" rx="10" ry="15" transform="rotate(42 240 107)" fill="#ea5422" />
        <path d="M104 184h92a46 46 0 0 1 -92 0z" fill="#fae5bc" /><path d="M74 222h152a76 76 0 0 1 -152 0z" fill="#ea5422" /><path d="M36 276h228a114 114 0 0 1 -228 0z" fill="#ffab21" />
        <path d="M74 222h152v11h-152zM36 276h228v13h-228z" fill="#125047" opacity=".22" /><path d="M0 388h300v12H0z" fill="#08352f" />
      </>
    ),
  },
  tortoise: {
    bg: '#eacd76', ink: '#1e3f2b', lines: ['The Hare and', 'the Tortoise'], crop: '85 200 130 130',
    art: (
      <>
        {[[126, 250], [146, 180], [166, 280]].map(([y, w]) => <path key={y} d={`M300 ${y}H${300 - w}`} {...line('#dd3703', 7)} />)}
        <path d="M22 340a128 128 0 0 1 256 0z" fill="#2b744f" />
        <g fill="none" stroke="#eacd76" strokeWidth="6" strokeLinejoin="round"><path d="M150 236l44 25v50l-44 25l-44 -25v-50z" /><path d="M150 236v-22M194 261l34 -20M106 261l-34 -20M194 311l58 26M106 311l-58 26" /></g>
        <path d="M0 340h300v60H0z" fill="#1e3f2b" />{range(15).map((i) => <rect key={i} x={i * 20} y={i % 2 ? 340 : 360} width="20" height="20" fill="#f6ecd0" />)}
      </>
    ),
  },
  tom: {
    bg: '#1e7db4', ink: '#fff1d0', lines: ['Tom Sawyer', 'and the Fence'], crop: '110 235 130 130',
    art: (
      <>
        {range(7).map((i) => <path key={i} d={`M${i * 44 - 2} 400V${212}l18 -26l18 26V400z`} fill={i < 4 ? '#fff8e8' : '#9a4816'} />)}
        <path d="M0 250h174v18H0zM0 346h174v18H0z" fill="#d9e2dc" /><path d="M174 250h126v18H174zM174 346h126v18H174z" fill="#692c0a" />
        <g transform="translate(196 292) rotate(34)"><rect x="-10" y="-128" width="20" height="98" rx="9" fill="#fdae13" /><rect x="-30" y="-36" width="60" height="26" fill="#0f2a3a" /><path d="M-30 -10h60l-5 44l-11 -9l-12 15l-13 -13l-12 8z" fill="#fff8e8" /></g>
      </>
    ),
  },
  oz: {
    bg: '#007457', ink: '#ffeaa8', lines: ['The Wizard', 'of Oz'], crop: '85 160 130 130',
    art: (
      <>
        <g fill="#1edb92"><path d="M86 268v-52l14 -26l14 26v52zM186 268v-60l14 -28l14 28v60z" /><path d="M118 268v-92l32 -52l32 52v92z" fill="#81f4ba" /><path d="M150 124l32 52v92h-32z" fill="#1edb92" /></g>
        <path d="M0 268h300v132H0z" fill="#004d3b" />
        <path d="M144 268h14C172 296 92 304 84 330C74 362 250 352 262 400H22C16 344 26 322 78 308C122 296 146 290 144 268z" fill="#ffbc1b" />
        <path d="M84 330q-40 -6 -46 -8M62 352q-34 0 -44 6M120 354l-14 46M190 368l12 32M92 304l12 16" {...line('#e59200', 3.500)} />
      </>
    ),
  },
  red: {
    bg: '#101c1b', ink: '#f4e9d8', lines: ['Little Red', 'Riding Hood'], crop: '85 255 130 130',
    art: (
      <>
        {[[12, 22], [66, 14], [226, 18], [270, 30], [186, 10], [108, 10]].map(([x, w], i) => <path key={x} d={`M${x} ${110 + (i % 3) * 14}h${w}l5 290h${-w - 10}z`} fill={i % 2 ? '#25544a' : '#1a3f39'} />)}
        <path d="M0 356q150 -26 300 0v44H0z" fill="#f0debc" /><path d="M150 372L300 352v48H190z" fill="#101c1b" opacity=".28" />
        <path d="M150 262q22 8 23 34q26 40 26 80q-49 12 -98 0q0 -40 26 -80q1 -26 23 -34z" fill="#ed0427" /><ellipse cx="150" cy="296" rx="11" ry="14" fill="#101c1b" />
        <path d="M238 196q8 -9 17 0q-9 6 -17 0zM262 196q8 -9 17 0q-9 6 -17 0z" fill="#ffb925" />
      </>
    ),
  },
  alice: {
    bg: '#59147d', ink: '#ffd9e0', lines: ['Alice in', 'Wonderland'], crop: '85 145 130 130',
    art: (
      <>
        <path d="M150 128a78 78 0 0 1 40 145l32 127H78l32 -127a78 78 0 0 1 40 -145z" fill="#fe9bb2" />
        <circle cx="150" cy="206" r="58" fill="#fff3e4" />{range(12).map((i) => <rect key={i} x="148" y="154" width="4" height={i % 3 ? 7 : 14} fill="#59147d" transform={`rotate(${i * 30} 150 206)`} />)}
        <path d="M150 206L122 190M150 206V170" {...line('#59147d', 6)} />
        <path d="M130 384q-4 -30 14 -40q-14 -26 -6 -44q10 6 13 38q8 -30 20 -32q4 18 -10 40q12 10 6 22q8 6 6 16z" fill="#59147d" />
      </>
    ),
  },
  holmes: {
    bg: '#cf3508', ink: '#ffe9cf', lines: ['The Red-', 'Headed League'], crop: '75 185 130 130',
    art: (
      <>
        <path d="M206 318L266 386" {...line('#1c1614', 26)} /><circle cx="140" cy="244" r="100" fill="#1c1614" /><circle cx="140" cy="244" r="86" fill="#ffe9cf" />
        <clipPath id="lens"><circle cx="140" cy="244" r="86" /></clipPath>
        <g clipPath="url(#lens)" {...line('#cf3508', 6)}>
          {range(6).map((i) => <path key={i} d={`M${128 - i * 14} ${344 - i * 6}V${244}a${14 + i * 14} ${18 + i * 14} 0 0 1 ${28 + i * 28} 0v${26 + i * 10}`} strokeDasharray={i % 2 ? '70 11 200 12' : '150 12'} />)}
        </g>
      </>
    ),
  },
  magi: {
    bg: '#8c0227', ink: '#ffe1ad', lines: ['The Gift of', 'the Magi'], crop: '55 245 130 130',
    art: (
      <>
        {range(9).map((i) => <path key={i} d={`M${330 - i * 4} ${84 + i * 17}C${190 - i * 6} ${110 + i * 16} ${300 - i * 10} ${250 + i * 10} ${196 - i * 5} ${412 + i * 4}`} {...line(i % 3 ? '#e08d23' : '#f9b54c', 9)} />)}
        <path d="M112 250Q70 180 128 150T300 236" {...line('#ffe1ad', 4)} strokeDasharray="1 9" />
        <circle cx="112" cy="254" r="10" {...line('#ffe1ad', 6)} /><circle cx="112" cy="326" r="62" fill="#ffe1ad" /><circle cx="112" cy="326" r="50" fill="#fffaf0" />
        {range(12).map((i) => <rect key={i} x="110.500" y="281" width="3" height={i % 3 ? 5 : 11} fill="#8c0227" transform={`rotate(${i * 30} 112 326)`} />)}<path d="M112 326L92 338M112 326V290" {...line('#8c0227', 5)} />
      </>
    ),
  },
  treasure: {
    bg: '#ffb733', ink: '#1c2f43', lines: ['Treasure', 'Island'], crop: '85 165 130 130',
    art: (
      <>
        <circle cx="150" cy="220" r="92" fill="#ee4111" />
        <g fill="#1c2f43"><path d="M146 126h7v160h-7zM98 158h6v130h-6zM200 164h6v124h-6z" /><path d="M156 134q44 34 0 72zM156 212q56 24 0 62zM108 164q34 26 0 54zM108 224q36 18 0 46zM209 170q30 24 0 50zM209 226q30 16 0 40z" /><path d="M56 278h194q-8 44 -40 48H96q-30 -8 -40 -48z" /></g>
        <path d="M0 306q25 -14 50 0t50 0t50 0t50 0t50 0t50 0v94H0z" fill="#0c89a6" /><path d="M0 340q25 -14 50 0t50 0t50 0t50 0t50 0t50 0v60H0z" fill="#035a78" />
        <path d="M24 380q60 -26 118 -4t92 -6" {...line('#ffb733', 5)} strokeDasharray="9 12" /><path d="M252 352l26 26M278 352l-26 26" {...line('#ffe3a0', 8)} />
      </>
    ),
  },
  prince: {
    bg: '#112f81', ink: '#ffe6a8', lines: ['The Happy', 'Prince'], crop: '95 150 130 130',
    art: (
      <>
        <circle cx="190" cy="208" r="84" fill="#ffdb7d" />
        <g fill="#0b2161"><path d="M0 400v-70h34v-26l14 -18l14 18v40h30v56zM300 400v-84h-30v-30l-16 -22l-16 22v60h-24v54z" /></g>
        <path d="M120 296h60v104h-60z" fill="#e8e2d2" /><path d="M134 300V400M150 300V400M166 300V400" stroke="#b8b09c" strokeWidth="4" /><path d="M108 284h84v14h-84z" fill="#fffaf0" />
        <path d="M150 170l8 12h-5q14 4 10 22q20 8 20 44v36h-66v-36q0 -36 20 -44q-4 -18 10 -22h-5z" fill="#e28d02" /><path d="M183 226l26 -46" {...line('#e28d02', 7)} /><circle cx="184" cy="226" r="7" fill="#ed0427" />
        <path d="M20 168q34 -34 70 -6q22 -26 50 -26q-18 12 -24 34l22 8q-34 12 -56 0q-26 6 -40 24q2 -20 14 -30q-18 -10 -36 -4z" fill="#071844" />
      </>
    ),
  },
  frank: {
    bg: '#95b622', ink: '#12160c', lines: ['Frankenstein'], crop: '85 185 130 130',
    art: (
      <>
        <path d="M214 74L132 214h40L128 330L262 172h-46l52 -98z" fill="#ffe956" />
        <path d="M62 400V300q-30 -46 -30 -62q12 -10 26 16q-6 -62 2 -72q14 -6 20 58q2 -66 14 -68q14 2 12 70q8 -56 20 -54q12 6 2 72q10 -22 24 -16q0 30 -28 62v94z" fill="#12160c" />
        <path d="M58 340q34 14 70 0" {...line('#95b622', 5)} />{range(5).map((i) => <path key={i} d={`M${66 + i * 13.500} ${333 + (i % 4 ? 5 : 0)}v18`} {...line('#95b622', 5)} />)}
      </>
    ),
  },
  dracula: {
    bg: '#0d0d12', ink: '#f1dcdc', lines: ['Dracula'], crop: '85 125 130 130',
    art: (
      <>
        <circle cx="150" cy="212" r="118" fill="#cf0027" /><g transform="translate(150 176) scale(1.250)"><P.Bat c="#0d0d12" /></g>
        <path d="M0 400v-50l60 -14v-44l16 -30l16 30v26h26v-46l20 -36l20 36v30h30v-14l14 -26l14 26v48l84 20v44z" fill="#0d0d12" />
        <path d="M75 302v12M138 288v14M138 320v12M202 306v12" {...line('#ffb925', 6)} />
      </>
    ),
  },
  heart: {
    bg: '#142738', ink: '#ffd8dc', lines: ['The Tell-Tale', 'Heart'], crop: '85 215 130 130',
    art: (
      <>
        {range(6).map((i) => <path key={i} d={`M0 ${128 + i * 46}h300v40H0z`} fill={i % 2 ? '#20394e' : '#1b3144'} />)}
        {[128, 100, 74].map((r, i) => <circle key={r} cx="150" cy="280" r={r} fill="#ed0427" opacity={0.16 + i * 0.08} />)}
        <path d="M150 340C70 290 86 232 122 236q21 2 28 24q7 -22 28 -24c36 -4 52 54 -28 104z" fill="#ff072d" /><path d="M150 340C70 290 86 232 122 236q21 2 28 24z" fill="#cf0027" />
        <path d="M0 285h84l14 -26l22 58l22 -76l20 62l12 -18H300" {...line('#ffd8dc', 5)} />
      </>
    ),
  },
}
export const BOOK: Record<string, { bg: string; ink: string }> = POSTER

/** One colour per level, on the level pages and labels. */
export const TONE: Record<Level, { bg: string; ink: string }> = {
  A1: { bg: '#ffc21a', ink: '#2a1a00' }, A2: { bg: '#ff7a2f', ink: '#2a0d00' }, B1: { bg: '#00c2e0', ink: '#00222e' }, B2: { bg: '#7a2ff0', ink: '#ffffff' }, C1: { bg: '#e01e6a', ink: '#ffffff' },
}

export function Cover({ story }: { story: Story }) {
  const c = POSTER[story.id]
  return (
    <svg className="cover" viewBox="0 0 300 400" role="img" aria-label={`${story.title}, üz qabığı`}>
      <rect width="300" height="400" fill={c.bg} />
      {c.art}
      <g fill={c.ink} fontFamily="'Literata Variable', serif" fontWeight="750" fontSize={c.lines.length > 1 ? 34 : 39} letterSpacing="-1">
        {c.lines.map((l, i) => <text key={l} x="22" y={52 + i * 37}>{l}</text>)}
      </g>
      <rect width="7" height="400" fill="#000" opacity=".12" /><rect x="7" width="2" height="400" fill="#fff" opacity=".14" />
    </svg>
  )
}

/** The object from the cover without the title: on spines, and where a person is chosen to talk to. */
export function Emblem({ id, wide }: { id: string; wide?: boolean }) {
  const [x, y] = POSTER[id].crop.split(' ').map(Number)
  return (
    <svg className="emblem" viewBox={wide ? `${x - 60} ${Math.min(y - 30, 213)} 250 187` : POSTER[id].crop} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect x="-200" width="800" height="400" fill={POSTER[id].bg} />{POSTER[id].art}
    </svg>
  )
}
