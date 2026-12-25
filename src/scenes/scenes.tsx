import type { ReactNode } from 'react'
import * as P from './parts'
import { C, Person } from './parts'

export type Move = 'hop' | 'wiggle' | 'sway' | 'spin' | 'grow'
export interface Thing { word: string; x: number; y: number; s: number; art: ReactNode; move: Move }
export interface SceneArt { back: ReactNode; things: Thing[]; front?: ReactNode }

const t = (word: string, x: number, y: number, s: number, art: ReactNode, move: Move = 'hop'): Thing => ({ word, x, y, s, art, move })
const Out = ({ sky = C.sky, far = '#6bbd8f', near = '#3f9a6c' }) => <><rect width="400" height="360" fill={sky} /><path d="M0 236q90 -54 200 -20t200 -24v168H0z" fill={far} /><path d="M0 284q120 -28 220 -6t180 -12v94H0z" fill={near} /></>
const Room = ({ wall = '#e9c9a4', floor = '#a86a3c', stripe = '#0000000d' }) => <><rect width="400" height="360" fill={wall} />{[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={i * 60} width="30" height="262" fill={stripe} />)}<rect y="256" width="400" height="8" fill="#0003" /><rect y="262" width="400" height="98" fill={floor} /></>

const goldi = <Person cut="long" hair={C.saffron} dress top={C.nar} />
const tom = <Person cut="curl" hair="#c4702c" top="#f1e0c0" bottom={C.blue} hat={<path d="M-40 -112q40 -14 80 0q-14 -4 -18 -8q-4 -20 -22 -20t-22 20q-4 4 -18 8z" fill="#e2b65c" />} />
const ben = <Person hair="#2f2320" skin={C.skinDark} top={C.leaf} bottom="#6b4532" />
const doro = <Person cut="long" hair="#7a4a24" dress top={C.blue} />
const alice = <Person cut="long" hair={C.saffron} dress top="#4a9bd1" />
const holmes = <Person hair={C.ink} top="#a5744a" bottom="#5c3a29" hat={<P.DeerHat />} />
const della = <Person cut="long" hair="#7b3f1d" dress top="#6d8d5e" sad />
const dellaShort = <Person cut="curl" hair="#7b3f1d" dress top="#6d8d5e" />
const teller = <Person hair="#0b1620" skin="#e3cdb6" top="#33475a" bottom="#0b1620" />
const redGirl = <><Person cut="short" hair="#6b3a1e" dress top={C.nar} /><P.Hood /></>
const jimBoy = <Person cut="curl" hair="#8a5229" top="#f1e0c0" bottom="#33475a" />
const victor = <Person cut="curl" hair="#2b1c15" skin="#eccfb4" top="#5c3a29" bottom="#2b2f36" sad />
const harker = <Person hair="#6b4532" top="#4b5a50" bottom="#2d2a2a" />
const scientist = <Person cut="bun" hair="#5b3420" top="#ffffff" bottom="#33475a" />
const night = { sky: C.night, far: '#1d4351', near: '#16353f' }
const dim = { wall: '#24394a', floor: '#4a3227', stripe: '#ffffff08' }

const Hotspot = () => (
  <g>
    <circle r="34" fill="#ffc21a" opacity="0.18" />
    <circle r="24" fill="transparent" stroke="#fff6df" strokeWidth="2.5" strokeDasharray="5 4" opacity="0.85" />
    <circle r="5" fill="#ffc21a" stroke="#1b2620" strokeWidth="1.5" />
  </g>
)
const Photo = ({ src }: { src: string }) => <image href={src} width="400" height="360" preserveAspectRatio="xMidYMid slice" />

export const scenes: Record<string, SceneArt[]> = {
  rabbit: [
    {
      back: <Photo src="/illustrations/rabbit-1.jpg" />,
      things: [
        t('tree', 88, 175, 1, <Hotspot />, 'sway'),
        t('rabbit', 202, 225, 1, <Hotspot />, 'hop'),
        t('jacket', 205, 275, 0.85, <Hotspot />, 'wiggle'),
        t('basket', 325, 278, 0.9, <Hotspot />, 'hop'),
      ],
    },
    {
      back: <Photo src="/illustrations/rabbit-2.jpg" />,
      things: [
        t('gate', 76, 200, 1, <Hotspot />, 'wiggle'),
        t('carrot', 198, 286, 1, <Hotspot />, 'hop'),
        t('garden', 210, 145, 0.9, <Hotspot />, 'grow'),
      ],
    },
    {
      back: <Photo src="/illustrations/rabbit-3.jpg" />,
      things: [
        t('rake', 78, 195, 1, <Hotspot />, 'sway'),
        t('rabbit', 205, 195, 1, <Hotspot />, 'hop'),
        t('shoe', 320, 298, 0.95, <Hotspot />, 'wiggle'),
      ],
    },
    {
      back: <Photo src="/illustrations/rabbit-4.jpg" />,
      things: [
        t('lamp', 76, 160, 0.95, <Hotspot />, 'grow'),
        t('bed', 206, 250, 1, <Hotspot />, 'grow'),
        t('tea', 326, 238, 0.95, <Hotspot />, 'wiggle'),
      ],
    },
  ],
  lion: [
    { back: <Out />, things: [t('sun', 66, 66, 1, <P.Sun />, 'spin'), t('tree', 286, 306, 1.7, <P.Tree />, 'sway'), t('lion', 236, 322, 1.05, <P.LyingLion />, 'grow'), t('grass', 60, 336, 1.2, <P.Grass />, 'sway'), t('mouse', 120, 322, 0.9, <P.Mouse />)] },
    { back: <Out sky="#f9d9a0" />, things: [t('tree', 60, 296, 1.3, <P.Tree />, 'sway'), t('lion', 264, 316, 1.6, <P.Lion />, 'grow'), t('foot', 158, 330, 1.1, <P.Paw />), t('mouse', 92, 336, 1.05, <P.Mouse />)] },
    { back: <Out sky="#cfe6df" far="#3f8f6a" near="#2c6e50" />, things: [t('forest', 62, 292, 1.35, <><P.Pine /><g transform="translate(46 8) scale(.8)"><P.Pine c="#2a7355" /></g></>, 'sway'), t('lion', 236, 316, 1.15, <P.Lion mood="sad" />, 'grow'), t('net', 244, 326, 1.35, <P.Net />, 'wiggle'), t('hole', 156, 306, 0.55, <P.Hole c="#1c4a37" />, 'grow'), t('mouse', 104, 334, 1.15, <P.Mouse />)] },
  ],
  bears: [
    { back: <Out />, things: [t('sun', 60, 62, 0.95, <P.Sun />, 'spin'), t('tree', 366, 282, 1.25, <P.Tree />, 'sway'), t('house', 240, 290, 1.5, <P.House />, 'grow'), t('girl', 136, 326, 0.9, goldi), t('bear', 40, 330, 0.75, <><P.Bear /><g transform="translate(48 4) scale(.6)"><P.Bear c="#a8683a" /></g></>)] },
    { back: <Room />, things: [t('window', 74, 176, 1.15, <P.Window />, 'wiggle'), t('girl', 318, 320, 1.1, goldi), t('table', 150, 324, 1.75, <P.Table w={130} h={46} />, 'wiggle'), t('bowl', 146, 229, 1.05, <><g transform="translate(-52 0) scale(1.25)"><P.Bowl /></g><g transform="translate(14 0)"><P.Bowl c={C.blue} steam={false} /></g><g transform="translate(60 0) scale(.65)"><P.Bowl c={C.leaf} /></g></>), t('chair', 246, 348, 0.8, <P.Chair broken />, 'wiggle')] },
    { back: <Room wall="#cfdfe8" floor="#8f6a4a" />, things: [t('window', 318, 160, 1.15, <P.Window />, 'wiggle'), t('bed', 200, 312, 1.55, <P.Bed c={C.nar} />, 'wiggle'), t('girl', 138, 229, 1.55, <g transform="translate(40 54)"><P.SleepHead hair={C.saffron} /></g>, 'grow'), t('bear', 44, 344, 1.1, <P.Bear />), t('baby', 354, 348, 0.62, <P.Bear c="#a8683a" />)] },
  ],
  tom: [
    { back: <Out />, things: [t('sun', 334, 62, 1, <P.Sun />, 'spin'), t('house', 74, 252, 1.15, <P.House c="#fff" roof={C.blue} />, 'grow'), t('fence', 152, 318, 1.25, <P.Fence painted={1} />, 'wiggle'), t('boy', 118, 338, 1.1, tom), t('brush', 176, 306, 0.75, <P.Brush />, 'wiggle'), t('bucket', 52, 342, 0.95, <P.Bucket />)] },
    { back: <Out sky="#bfe3ea" />, things: [t('tree', 356, 268, 1.35, <P.Tree />, 'sway'), t('fence', 8, 306, 1.25, <P.Fence n={7} painted={4} />, 'wiggle'), t('brush', 124, 296, 0.75, <P.Brush />, 'wiggle'), t('friend', 292, 340, 1.15, ben), t('apple', 246, 300, 0.7, <P.Apple />, 'spin')] },
    { back: <Out sky="#f7d08a" far="#5bab7e" />, things: [t('kite', 90, 124, 1.1, <P.Kite />, 'sway'), t('tree', 300, 296, 1.65, <P.Tree />, 'sway'), t('fence', 0, 288, 1, <P.Fence n={6} painted={6} />, 'wiggle'), t('boy', 268, 336, 0.95, tom), t('cat', 344, 342, 0.7, <P.Cat oneEye c="#d98a3d" />), t('glass', 128, 342, 0.85, <P.Shard />, 'spin'), t('key', 66, 342, 1, <P.Key c="#b7791a" />, 'spin'), t('apple', 192, 342, 0.75, <P.Apple />, 'spin')] },
  ],
  oz: [
    { back: <Out sky="#8fa4ac" far="#a79f6d" near="#8b8450" />, things: [t('cloud', 82, 82, 1.2, <P.Cloud c="#5f737b" />, 'sway'), t('storm', 250, 316, 1.35, <P.Storm />, 'sway'), t('house', 288, 164, 0.85, <g transform="rotate(-16)"><P.House c="#c9d0d0" roof="#6b7d84" /></g>, 'spin'), t('girl', 92, 334, 1.05, doro), t('dog', 162, 338, 0.9, <P.Dog />)] },
    { back: <Out sky="#bdeada" far="#7bcf9b" near="#4bb07a" />, things: [t('city', 210, 206, 0.95, <P.City />, 'grow'), t('road', 206, 360, 1, <path d="M-120 0Q40 -60 -16 -100T0 -156h10Q-6 -120 40 -96T70 0z" fill={C.saffron} />, 'grow'), t('scarecrow', 62, 326, 1, <P.Scarecrow />, 'sway'), t('man', 146, 336, 0.95, <P.TinMan />, 'wiggle'), t('girl', 226, 344, 0.9, doro), t('lion', 322, 340, 0.95, <P.Lion mood="sad" />)] },
    { back: <><Room wall="#9fdcbf" floor="#2e8f66" /></>, things: [t('balloon', 78, 218, 1.05, <P.Balloon />, 'sway'), t('wizard', 176, 318, 1, <Person cut="bald" old top="#6a4bb0" bottom={C.ink} hat={<P.PointHat />} />), t('girl', 262, 334, 1.05, doro), t('shoe', 262, 350, 0.62, <P.Shoes />, 'wiggle'), t('witch', 348, 318, 0.95, <Person cut="long" hair="#fff" dress top="#fff" hat={<P.PointHat c="#e58fb0" />} />), t('dog', 112, 344, 0.85, <P.Dog />)] },
  ],
  alice: [
    { back: <Out sky="#cfe9f5" />, things: [t('tree', 74, 268, 1.5, <P.Tree />, 'sway'), t('river', 330, 262, 1, <path d="M-90 -16q40 -18 80 0t80 -4v34q-40 14 -80 0t-80 6z" fill="#5fb6d4" />, 'wiggle'), t('sister', 60, 318, 0.85, <Person cut="bun" hair="#7a4a24" dress top="#b98bc9" />), t('girl', 140, 326, 0.95, alice), t('hole', 340, 334, 1.1, <P.Hole />, 'grow'), t('rabbit', 252, 336, 1.05, <P.Rabbit />), t('watch', 292, 292, 0.5, <P.Watch />, 'spin')] },
    { back: <Room wall="#d8c6ec" floor="#5b4a83" />, things: [t('door', 70, 268, 0.72, <P.Door c={C.leaf} />, 'wiggle'), t('curtain', 128, 270, 1, <P.Curtain />, 'sway'), t('girl', 344, 336, 1.45, alice), t('table', 226, 340, 1.4, <P.GlassTable />, 'wiggle'), t('key', 194, 254, 0.8, <P.Key />, 'spin'), t('bottle', 246, 254, 0.8, <P.Bottle />), t('cake', 74, 338, 0.95, <P.Cake />)] },
    { back: <Out sky="#f6cfe0" far="#6fbf8f" />, things: [t('tree', 356, 252, 1.3, <P.Tree c="#3f9a6c" />, 'sway'), t('clock', 58, 110, 1, <P.Clock />, 'spin'), t('armchair', 336, 318, 1, <P.Armchair />, 'wiggle'), t('girl', 336, 316, 0.85, alice), t('hatter', 108, 304, 1.1, <Person cut="curl" hair={C.rust} top={C.leaf} hat={<P.TopHat c="#5b2a86" band={C.saffron} />} />), t('hare', 212, 294, 1.05, <P.Rabbit c="#b98d5e" coat={C.blue} />), t('table', 176, 350, 1.8, <P.Table w={140} h={38} c="#fff" />, 'wiggle'), t('tea', 170, 268, 0.85, <P.Teapot />, 'wiggle')] },
  ],
  holmes: [
    { back: <Room wall="#8fb3a5" floor="#6b4532" />, things: [t('window', 200, 164, 1.2, <P.Window sky="#c7cfc9" />, 'wiggle'), t('lamp', 336, 206, 1, <><P.Lamp /></>, 'wiggle'), t('friend', 100, 330, 1.4, holmes), t('pipe', 162, 250, 0.9, <P.Pipe />, 'wiggle'), t('table', 336, 300, 1.05, <P.Table w={100} h={78} />, 'wiggle'), t('newspaper', 232, 342, 1.1, <P.Newspaper />), t('hair', 296, 220, 1, <path d="M-26 0q-8 -38 28 -38t28 38q-8 0 -10 -12q-22 4 -32 -4q-2 14 -14 16z" fill="#db3b1e" />, 'grow')], front: <g transform="translate(298 336) scale(1.15)" pointerEvents="none"><path d="M-19 0v-38h38V0z" fill="#5c3a29" /><path d="M-21 -34q-2 -42 21 -44q23 2 21 44z" fill="#33475a" /><circle cy="-95" r="20" fill={C.skin} /><circle cx="-7" cy="-95" r="2.600" fill={C.ink} /><circle cx="7" cy="-95" r="2.600" fill={C.ink} /><path d="M-6 -84h12" stroke={C.ink} strokeWidth="2.500" /></g> },
    { back: <Room wall="#d9cfae" floor="#75563a" />, things: [t('door', 326, 266, 1.4, <P.Door />, 'wiggle'), t('notice', 326, 178, 1, <P.Notice />, 'wiggle'), t('clock', 200, 116, 0.95, <P.Clock />, 'spin'), t('man', 104, 296, 1.25, <Person hair="#db3b1e" top="#33475a" />), t('table', 116, 346, 1.7, <P.Table w={130} h={42} />, 'wiggle'), t('book', 116, 266, 1, <P.Book />, 'wiggle'), t('money', 262, 344, 1, <P.Coins n={3} />)] },
    { back: <><rect width="400" height="360" fill="#c9bfa8" /><rect y="286" width="400" height="74" fill="#8a8f8c" /><rect y="286" width="400" height="16" fill="#b3b8b2" /></>, things: [t('bank', 306, 288, 1.35, <P.Bank />, 'grow'), t('shop', 112, 288, 1.4, <P.Shop />, 'grow'), t('door', 166, 288, 0.8, <P.Door />, 'wiggle'), t('light', 214, 306, 1.1, <P.StreetLamp />, 'sway'), t('friend', 278, 346, 1, holmes), t('stick', 316, 346, 0.8, <P.Cane />, 'wiggle')] },
    { back: <><rect width="400" height="360" fill="#1a2c38" />{[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4].map((c) => <rect key={`${r}${c}`} x={c * 92 - (r % 2 ? 46 : 0)} y={r * 52} width="86" height="46" fill="#22394a" />))}<rect y="262" width="400" height="98" fill="#33424b" /></>, things: [t('policeman', 350, 316, 1.15, <Person top="#1b3f73" bottom="#122a4d" old={false} hat={<path d="M-27 -110q0 -36 27 -38t27 38q-27 8 -54 0z" fill="#122a4d" />} />), t('lantern', 288, 330, 0.95, <P.Lantern />, 'sway'), t('gold', 86, 270, 1.35, <P.GoldBox />, 'wiggle'), t('hole', 190, 326, 1.3, <P.Hole />, 'grow'), t('hand', 190, 326, 0.95, <P.HandUp />, 'wiggle'), t('stone', 104, 348, 1.05, <P.Stone />, 'wiggle')] },
  ],
  magi: [
    { back: <Room wall="#cdbfae" floor="#8f3a3a" />, things: [t('window', 88, 190, 1.4, <P.Window sky="#b8c3c9" />, 'wiggle'), t('fence', 52, 183, 0.33, <P.Fence n={6} painted={0} />, 'wiggle'), t('cat', 92, 157, 0.36, <P.Cat c="#7b858a" />), t('mirror', 206, 208, 1.1, <P.Mirror />, 'wiggle'), t('couch', 306, 318, 1.05, <P.Couch />, 'wiggle'), t('woman', 300, 322, 1.1, della), t('penny', 116, 338, 1.1, <P.Coins n={4} />)] },
    { back: <><rect width="400" height="360" fill="#93aebd" /><rect y="292" width="400" height="68" fill="#e9f0f2" /></>, things: [t('shop', 270, 300, 1.7, <P.Shop c="#7d2742" />, 'grow'), t('hair', 230, 276, 0.8, <path d="M-22 -52q22 -18 44 0q14 40 -4 66q-14 10 -34 0q-20 -30 -6 -66z" fill="#7b3f1d" />, 'sway'), t('woman', 112, 338, 1.3, <Person cut="long" hair="#7b3f1d" dress top="#6b4532" />), t('chain', 218, 340, 1, <P.Chain />, 'wiggle'), t('watch', 56, 146, 1.4, <P.Watch />, 'spin')] },
    { back: <Room wall="#a8455a" floor="#5b2a2f" stripe="#ffffff0d" />, things: [t('window', 200, 150, 1.05, <P.Window sky="#1d3a50" moon />, 'wiggle'), t('man', 78, 330, 1.35, <Person hair="#3a2a20" top="#4b5a50" bottom="#2d2a2a" />), t('woman', 332, 334, 1.25, dellaShort), t('table', 204, 342, 1.25, <P.Table w={110} h={60} />, 'wiggle'), t('comb', 178, 257, 0.85, <P.Comb />, 'wiggle'), t('package', 238, 257, 0.8, <P.Package />), t('chain', 298, 262, 0.6, <P.Chain />, 'wiggle')] },
  ],
  heart: [
    { back: <Out {...night} />, things: [t('moon', 316, 78, 1.3, <P.Moon />, 'spin'), t('cloud', 110, 96, 1.1, <P.Cloud c="#2c4a5e" />, 'sway'), t('house', 286, 278, 1.2, <P.House c="#3a4f5e" roof="#0b1620" />, 'grow'), t('man', 124, 330, 1.5, teller), t('heart', 124, 276, 0.42, <P.Heart />, 'grow')] },
    { back: <Room {...dim} />, things: [t('eye', 200, 146, 1.7, <P.BigEye />, 'grow'), t('vulture', 72, 318, 1.15, <P.Vulture />), t('gold', 326, 338, 0.95, <P.GoldBox />, 'wiggle'), t('man', 212, 330, 1.05, <Person cut="bald" old skin="#e9c8aa" top="#8b9aa3" bottom="#4a5a64" sad />)] },
    { back: <><Room {...dim} /><path d="M284 190L96 262L110 292L284 236z" fill="#ffdf8e" opacity=".5" /></>, things: [t('door', 336, 270, 1.75, <P.Door open c="#5c3a29" />, 'wiggle'), t('head', 326, 262, 1, <g transform="translate(0 76)"><circle cy="-99" r="23" fill="#e3cdb6" /><path d="M-25 -98q-4 -32 25 -32t25 32q-6 -2 -9 -13q-22 4 -30 -4q-2 12 -11 17z" fill="#0b1620" /><circle cx="-11" cy="-99" r="2.800" fill="#12302f" /><circle cx="4" cy="-99" r="2.800" fill="#12302f" /></g>, 'wiggle'), t('lantern', 286, 262, 0.95, <P.Lantern />, 'sway'), t('bed', 108, 336, 1.3, <P.Bed c="#3d5a6c"><P.SleepHead hair="#dfe6e6" old /></P.Bed>, 'wiggle')] },
    { back: <Room {...dim} />, things: [t('window', 84, 156, 1.1, <P.Window sky="#0b1620" moon />, 'wiggle'), t('clock', 200, 120, 0.95, <P.Clock />, 'spin'), t('door', 346, 270, 1.5, <P.Door open c="#5c3a29" />, 'wiggle'), t('bed', 128, 340, 1.45, <P.Bed c="#3d5a6c" />, 'wiggle'), t('man', 86, 296, 0.85, <g><path d="M-21 -30q-2 -46 21 -48q23 2 21 48z" fill="#dfe6e6" /><circle cy="-99" r="23" fill="#e9c8aa" /><circle cx="-8" cy="-101" r="5" fill="#fff" /><circle cx="8" cy="-101" r="5" fill="#fff" /><circle cx="-8" cy="-101" r="2.300" fill="#0b1620" /><circle cx="8" cy="-101" r="2.300" fill="#0b1620" /><path d="M-15 -90q15 34 30 0z" fill="#e8eeee" /><circle cy="-85" r="4" fill="#5b1420" /></g>, 'wiggle'), t('lantern', 268, 338, 1.05, <P.Lantern />, 'sway')] },
  ],
  tortoise: [
    { back: <Out />, things: [t('sun', 64, 64, 1, <P.Sun />, 'spin'), t('hill', 262, 262, 1, <path d="M-130 0q60 -120 130 -120t130 120z" fill="#4ca377" />, 'grow'), t('tree', 292, 180, 0.8, <P.Tree />, 'sway'), t('grass', 52, 340, 1.1, <P.Grass />, 'sway'), t('hare', 128, 326, 1.25, <P.Rabbit c="#b98d5e" coat={C.blue} />), t('tortoise', 268, 332, 1.1, <P.Tortoise />, 'wiggle')] },
    { back: <Out sky="#bfe3ea" />, things: [t('road', 200, 360, 1, <path d="M-200 -52Q-60 -80 60 -60T200 -84V-34Q60 -10 -60 -22T-200 0z" fill="#e8c987" />, 'grow'), t('tree', 316, 282, 1.75, <P.Tree />, 'sway'), t('fox', 62, 292, 1, <P.Fox />, 'wiggle'), t('hare', 274, 330, 1.05, <g transform="rotate(78 0 -30)"><P.Rabbit c="#b98d5e" coat={C.blue} /></g>, 'grow'), t('tortoise', 138, 342, 0.85, <P.Tortoise />, 'wiggle')] },
    { back: <Out sky="#f7d08a" far="#5bab7e" />, things: [t('sun', 96, 74, 0.95, <P.Sun />, 'spin'), t('road', 200, 360, 1, <path d="M-200 -52Q-60 -80 60 -60T200 -84V-34Q60 -10 -60 -22T-200 0z" fill="#e8c987" />, 'grow'), t('fox', 360, 288, 0.95, <P.Fox />, 'wiggle'), t('bear', 306, 274, 0.8, <P.Bear />), t('tortoise', 246, 336, 1.15, <P.Tortoise />, 'hop'), t('hare', 74, 344, 0.95, <P.Rabbit c="#b98d5e" coat={C.blue} />)], front: <g pointerEvents="none"><path d="M192 330V176M342 316V160" stroke="#8a5229" strokeWidth="7" /><path d="M192 176L342 160v30L192 206z" fill="#fff" />{[0, 2, 4, 6].map((i) => <path key={i} d={`M${192 + i * 18.7} ${176 - i * 2}l18.700 -2v15l-18.700 2zM${210.7 + i * 18.7} ${189 - i * 2}l18.700 -2v15l-18.700 2z`} fill={C.ink} />)}</g> },
  ],
  red: [
    { back: <Out sky="#cfe6df" far="#3f8f6a" near="#5aa576" />, things: [t('forest', 330, 280, 1.5, <><P.Pine /><g transform="translate(-52 6) scale(.8)"><P.Pine c="#2a7355" /></g></>, 'sway'), t('path', 150, 360, 1, <path d="M-90 0Q20 -40 -20 -74T40 -118h14Q20 -100 50 -72T70 0z" fill="#e8c987" />, 'grow'), t('house', 58, 250, 0.85, <P.House />, 'grow'), t('wolf', 302, 336, 1.15, <P.Wolf />), t('girl', 134, 334, 1.1, redGirl), t('basket', 186, 336, 0.85, <P.Basket />, 'wiggle')] },
    { back: <Out sky="#f9d9a0" far="#5bab7e" />, things: [t('tree', 60, 280, 1.5, <P.Tree />, 'sway'), t('house', 304, 280, 1.45, <P.House c="#f6efe2" roof="#8a5229" />, 'grow'), t('window', 266, 246, 0.5, <P.Window />, 'wiggle'), t('wolf', 356, 320, 0.95, <P.Wolf />), t('girl', 106, 336, 0.95, redGirl), t('flower', 188, 340, 1.1, <P.Flowers />, 'sway')] },
    { back: <Room wall="#cfdfe8" floor="#8f6a4a" />, things: [t('window', 206, 150, 1, <P.Window />, 'wiggle'), t('cupboard', 330, 300, 1.35, <P.Cupboard open />, 'wiggle'), t('grandmother', 330, 290, 1, <Person cut="bun" hair="#dfe6e6" dress top="#b98bc9" />), t('bed', 122, 326, 1.45, <P.Bed c="#6d8d5e" />, 'wiggle'), t('wolf', 76, 276, 0.95, <g><path d="M-30 -20q-4 -52 30 -54t30 54z" fill="#fff6e4" /><P.Wolf cap /></g>), t('girl', 250, 346, 1.05, redGirl)], front: <path pointerEvents="none" d="M46 262q86 -14 156 10v36H46z" fill="#6d8d5e" /> },
  ],
  treasure: [
    { back: <Room wall="#a9835c" floor="#5d3f28" />, things: [t('window', 86, 170, 1.3, <P.Window sky="#5d7d8f" />, 'wiggle'), t('sailor', 128, 334, 1.4, <Person cut="long" hair="#6b5b4c" old top="#33475a" />), t('boy', 332, 336, 1.05, jimBoy), t('chest', 236, 342, 1.1, <P.Chest open />, 'wiggle'), t('map', 250, 270, 1.05, <P.TreasureMap />, 'wiggle')] },
    { back: <><rect width="400" height="360" fill="#9fd0e0" /><path d="M0 190h400v170H0z" fill="#3c86b4" /><path d="M0 206q25 -10 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="4" /><path d="M0 286h400v74H0z" fill="#8a5229" /><path d="M0 306h400M0 330h400" stroke="#6b3d1c" strokeWidth="3" /></>, things: [t('sun', 60, 60, 0.9, <P.Sun />, 'spin'), t('ship', 250, 220, 0.8, <P.Ship />, 'sway'), t('island', 86, 206, 0.8, <P.Island />, 'grow'), t('cook', 300, 334, 1.35, <P.Silver />), t('parrot', 346, 240, 0.85, <P.Parrot />, 'hop'), t('barrel', 118, 342, 1.35, <P.Barrel><g transform="translate(0 14)"><circle cy="-99" r="23" fill={C.skin} /><g fill="#8a5229">{[-18, -6, 6, 18].map((x) => <circle key={x} cx={x} cy="-116" r="9" />)}</g><circle cx="-8" cy="-99" r="2.800" fill={C.ink} /><circle cx="8" cy="-99" r="2.800" fill={C.ink} /></g></P.Barrel>, 'wiggle'), t('apple', 196, 344, 0.7, <P.Apple />, 'spin')] },
    { back: <Out sky="#a9d9e6" far="#5bab7e" near="#e0bf7a" />, things: [t('cave', 106, 292, 1.1, <P.Cave />, 'grow'), t('treasure', 104, 300, 1, <P.Chest open full />, 'wiggle'), t('man', 206, 322, 1.05, <Person cut="long" hair="#d9d3c4" old skin={C.skinDark} top="#b98d5e" bottom="#8a6a55" />), t('hole', 300, 318, 1.15, <P.Hole c="#6b4a1e" />, 'grow'), t('cross', 300, 318, 0.75, <P.Cross />, 'spin'), t('pirate', 356, 310, 0.95, <P.Silver />, 'wiggle'), t('coin', 184, 346, 0.95, <P.Coins />)] },
  ],
  prince: [
    { back: <><Out {...night} /><g transform="translate(60 262) scale(1)" opacity=".5"><P.City /></g><g transform="translate(340 258) scale(.8)" opacity=".5"><P.City /></g></>, things: [t('moon', 70, 74, 1.1, <P.Moon />, 'spin'), t('column', 214, 346, 1.35, <P.Column h={88} />, 'wiggle'), t('statue', 214, 216, 1.25, <P.Statue />, 'grow'), t('sword', 276, 220, 1, <P.Sword />, 'wiggle'), t('swallow', 110, 190, 1.05, <P.Swallow />, 'hop'), t('drop', 160, 116, 1, <path d="M0 0q-14 -14 0 -34q14 20 0 34z" fill="#8fd0ee" />, 'hop')] },
    { back: <Room wall="#5b6f86" floor="#4a3a34" stripe="#ffffff0a" />, things: [t('window', 200, 168, 1.55, <P.Window sky="#1d3a50" moon />, 'wiggle'), t('swallow', 258, 124, 0.9, <P.Swallow />, 'hop'), t('ruby', 232, 146, 0.9, <path d="M-14 -14l8 -10h12l8 10L0 6z" fill="#d8183f" stroke="#ff9db0" strokeWidth="2.500" />, 'spin'), t('woman', 70, 334, 1.2, <Person cut="bun" hair="#5b3420" dress top="#7c6a5a" sad />), t('child', 242, 262, 1.35, <g transform="translate(40 54)"><P.SleepHead hair="#8a5229" /></g>, 'grow'), t('bed', 296, 334, 1.35, <P.Bed c="#8a6a55" />, 'wiggle'), t('candle', 146, 340, 1.05, <P.Candle />, 'sway')] },
    { back: <><rect width="400" height="360" fill="#c3d3dc" /><path d="M0 250q100 -30 200 -10t200 -14v134H0z" fill="#f4f8fa" />{[[40, 60], [120, 110], [210, 50], [300, 96], [366, 40], [70, 170], [340, 176]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill="#fff" />)}</>, things: [t('statue', 84, 290, 1.25, <P.Statue bare />, 'wiggle'), t('angel', 300, 250, 1.05, <P.Angel />, 'hop'), t('heap', 232, 340, 1.45, <P.Heap />, 'grow'), t('heart', 206, 290, 0.75, <P.SplitHeart />, 'grow'), t('swallow', 268, 306, 0.8, <P.Swallow dead />, 'wiggle')] },
  ],
  frank: [
    { back: <Room wall="#2b3b46" floor="#3a2e2a" stripe="#ffffff08" />, things: [t('window', 74, 176, 1.4, <P.Window sky="#1a2836" />, 'wiggle'), t('table', 276, 316, 1, <P.Table w={210} h={62} />, 'wiggle'), t('book', 326, 346, 0.7, <P.Book c="#6a4bb0" />, 'wiggle'), t('man', 86, 336, 1.25, victor), t('creature', 276, 246, 1, <g transform="translate(76 -40) rotate(-90) scale(.92)"><P.Creature /></g>, 'grow'), t('candle', 206, 346, 1.05, <P.Candle />, 'sway')], front: <g pointerEvents="none" transform="translate(74 170) scale(.34)"><P.Lightning /></g> },
    { back: <Room wall="#33424b" floor="#4a3227" stripe="#ffffff08" />, things: [t('door', 336, 270, 1.6, <P.Door open c="#5c3a29" />, 'wiggle'), t('man', 340, 292, 1.05, victor, 'wiggle'), t('window', 208, 150, 1.05, <P.Window sky="#1a2836" moon />, 'wiggle'), t('creature', 118, 340, 1.5, <P.Creature reach />, 'grow'), t('hand', 218, 246, 1, <g transform="rotate(80 0 -20)"><path d="M-10 84v-110h20v110z" fill="#3d4650" /><path d="M-12 -26q-4 -20 0 -24t6 10q0 -22 4 -22t4 22q2 -20 6 -18t2 22q4 -8 6 -4t-6 18z" fill="#a9c08a" /></g>, 'wiggle')] },
    { back: <><rect width="400" height="360" fill="#b9d3e0" /><rect y="252" width="400" height="108" fill="#e9f3f7" /></>, things: [t('mountain', 118, 256, 1.15, <P.Mountain />, 'grow'), t('cloud', 312, 92, 1.05, <P.Cloud />, 'sway'), t('ice', 330, 344, 1.1, <P.Ice />, 'wiggle'), t('monster', 252, 334, 1.35, <P.Creature sad />, 'grow'), t('man', 92, 338, 1.05, victor), t('stone', 172, 348, 0.7, <P.Stone />, 'wiggle')] },
  ],
  dracula: [
    { back: <><rect width="400" height="360" fill="#1a2430" />{[0, 1, 2, 3, 4, 5].map((r) => [0, 1, 2, 3, 4].map((c) => <rect key={`${r}${c}`} x={c * 92 - (r % 2 ? 46 : 0)} y={r * 52} width="86" height="46" fill="#222f3c" />))}<rect y="296" width="400" height="64" fill="#2f3a45" /></>, things: [t('door', 206, 306, 2.15, <P.Door open c="#5c3a29" />, 'wiggle'), t('man', 196, 318, 1.45, <P.Dracula />, 'grow'), t('lamp', 254, 268, 0.62, <P.Lantern />, 'sway'), t('shadow', 176, 350, 1, <path d="M-90 0Q-10 -34 60 -26L20 0z" fill="#0b1118" />, 'grow')] },
    { back: <><Out {...night} /></>, things: [t('moon', 78, 76, 1.2, <P.Moon />, 'spin'), t('castle', 262, 262, 1.15, <P.Castle />, 'grow'), t('stone', 344, 344, 0.95, <P.Stone c="#4b5b66" />, 'wiggle'), t('lamp', 222, 320, 0.7, <P.Lantern />, 'sway'), t('hand', 170, 300, 0.75, <g transform="rotate(86 0 -20)"><P.HandUp /></g>, 'wiggle')], front: <g pointerEvents="none"><g transform="translate(108 344) scale(1.2)">{harker}</g><g transform="translate(262 344) scale(1.3)"><P.Dracula /></g></g> },
    { back: <Room wall="#6d5a66" floor="#3a2e2a" stripe="#ffffff08" />, things: [t('window', 82, 172, 1.25, <P.Window sky="#cfe0e6" />, 'wiggle'), t('mirror', 206, 226, 1.35, <><P.Mirror /><g transform="translate(0 -20) scale(.36)"><circle cy="-99" r="23" fill={C.skin} /><path d="M-25 -98q-4 -32 25 -32t25 32q-6 -2 -9 -13q-22 4 -30 -4q-2 12 -11 17z" fill="#6b4532" /></g></>, 'wiggle'), t('table', 206, 310, 1.05, <P.Table w={130} h={72} />, 'wiggle'), t('man', 116, 346, 1.3, harker), t('bed', 330, 252, 0.7, <P.Bed c="#8c1230" />, 'wiggle')], front: <g pointerEvents="none" transform="translate(318 348) scale(1.35)"><P.Dracula /></g> },
    { back: <><rect width="400" height="360" fill="#101a26" />{[0, 1, 2, 3, 4, 5, 6].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={118 + c * 78 - (r % 2 ? 26 : 0)} y={r * 52} width="72" height="46" fill={(r + c) % 3 ? '#2b3a47' : '#32434f'} />))}<path d="M0 360V0h92v360z" fill="#101a26" /></>, things: [t('moon', 48, 66, 0.95, <P.Moon />, 'spin'), t('window', 246, 110, 1, <P.Window sky="#3a2412" />, 'wiggle'), t('cloak', 246, 214, 1.15, <P.CrawlingCount />, 'wiggle'), t('stone', 356, 352, 1, <P.Stone c="#4b5b66" />, 'wiggle')], front: <g pointerEvents="none"><g transform="translate(46 190) scale(.5)"><P.Bat c="#4d6273" /></g><g transform="translate(66 250) scale(.32)"><P.Bat c="#4d6273" /></g></g> },
  ],

  // articles
  shrew: [
    { back: <Out />, things: [t('mountain', 230, 262, 1.35, <P.Mountain />, 'grow'), t('sun', 58, 60, 0.9, <P.Sun />, 'spin'), t('scientist', 74, 332, 1.15, scientist), t('shrew', 226, 326, 1.5, <P.Shrew />, 'hop'), t('coin', 336, 336, 1.2, <P.Coins n={1} />, 'spin'), t('insect', 146, 344, 0.8, <P.Insect />, 'wiggle')] },
  ],
  baboon: [
    { back: <Room wall="#bcd9c9" floor="#8a8f6a" />, things: [t('window', 64, 150, 1.1, <P.Window />, 'wiggle'), t('screen', 268, 276, 1.55, <P.Screen><circle cx="-28" cy="-62" r="13" fill="#b3123f" /><path d="M-8 -50l13 -24l13 24z" fill="#2e7d5b" /><rect x="26" y="-74" width="22" height="22" fill="#f6bb37" /></P.Screen>, 'wiggle'), t('table', 268, 330, 1.35, <P.Table w={140} h={34} />, 'wiggle'), t('monkey', 122, 340, 1.45, <P.Baboon />, 'hop'), t('apple', 200, 346, 0.75, <P.Apple />, 'spin')] },
  ],
  saqqara: [
    { back: <><rect width="400" height="360" fill="#f7d9a0" /><path d="M0 196h400v164H0z" fill="#d6ab62" /><path d="M0 240h400v120H0z" fill="#9c7037" /></>, things: [t('sun', 330, 56, 0.95, <P.Sun />, 'spin'), t('monument', 102, 200, 0.95, <P.Pyramid />, 'grow'), t('archaeologist', 160, 244, 0.85, <Person hair="#5b3420" skin={C.skinDark} top="#f1e0c0" bottom="#8a6a55" hat={<path d="M-36 -110q36 -14 72 0q-12 -4 -16 -8q-4 -18 -20 -18t-20 18q-4 4 -16 8z" fill="#c49a45" />} />), t('shaft', 254, 346, 0.95, <P.Shaft />, 'wiggle'), t('room', 340, 346, 1, <path d="M-60 0v-74h110V0z" fill="#3a2614" />, 'grow'), t('coffin', 336, 342, 0.48, <><g transform="translate(-60 0)"><P.Coffin /></g><P.Coffin /><g transform="translate(60 0)"><P.Coffin /></g></>, 'wiggle')] },
  ],
  artemis: [
    { back: <><rect width="400" height="360" fill="#0f2236" />{[[40, 40], [110, 90], [190, 36], [250, 130], [370, 150], [60, 170], [340, 210]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.500" fill="#fff" />)}<path d="M0 306q200 -30 400 0v54H0z" fill="#33505c" /></>, things: [t('moon', 318, 84, 1.7, <P.Moon />, 'spin'), t('earth', 76, 104, 0.95, <P.Earth />, 'spin'), t('rocket', 206, 306, 1.2, <P.Rocket />, 'hop'), t('astronaut', 316, 338, 1.05, <P.Astronaut />), t('engineer', 88, 338, 1, <Person top={C.saffron} bottom="#33475a" hat={<path d="M-30 -112q2 -28 30 -28t30 28z" fill="#fff" />} />)] },
  ],
  brain: [
    { back: <Room wall="#cfc6e6" floor="#5b4a83" />, things: [t('brain', 110, 190, 1.45, <P.Brain />, 'grow'), t('screen', 280, 262, 1.45, <P.Screen><path d="M-50 -58h24l8 -26l12 46l10 -32l6 12h40" fill="none" stroke="#b3123f" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" /></P.Screen>, 'wiggle'), t('table', 280, 330, 1.4, <P.Table w={140} h={42} />, 'wiggle'), t('mouse', 124, 336, 1.2, <P.Mouse />, 'hop'), t('reward', 196, 344, 0.9, <P.Cheese />, 'wiggle')] },
  ],
}
