import type { IconName } from './ui/bits'
import { isLearned } from './srs'
import { streak, totalXp, type State } from './store'

export const RANKS = [
  { at: 0, name: 'Yuvadakı bala' }, { at: 150, name: 'İlk uçuş' }, { at: 500, name: 'Çevik qanad' },
  { at: 1500, name: 'Dağ qartalı' }, { at: 4000, name: 'Qızıl qartal' }, { at: 10000, name: 'Səma ustası' },
]
export function rank(s: State) {
  const xp = totalXp(s)
  const i = RANKS.findLastIndex((r) => xp >= r.at)
  return { xp, name: RANKS[i].name, next: RANKS[i + 1], share: RANKS[i + 1] ? (xp - RANKS[i].at) / (RANKS[i + 1].at - RANKS[i].at) : 1 }
}
export function badges(s: State): { name: string; how: string; icon: IconName; have: number; need: number; color: string }[] {
  const days = Object.values(s.days)
  const sum = (k: 'min') => days.reduce((n, d) => n + (d[k] ?? 0), 0)
  return [
    { name: 'İlk səhifələr', how: '1 kitab və ya məqalə bitir', icon: 'books', have: Object.keys(s.finished).length, need: 1, color: '#e8344e' },
    { name: 'Kitab qurdu', how: '5 kitab və ya məqalə bitir', icon: 'words', have: Object.keys(s.finished).length, need: 5, color: '#00a35c' },
    { name: 'Bir həftə', how: '7 gün ardıcıl məşq et', icon: 'flame', have: streak(s.days), need: 7, color: '#ff6a1a' },
    { name: 'Bir ay', how: '30 gün ardıcıl məşq et', icon: 'flame', have: streak(s.days), need: 30, color: '#e01e8c' },
    { name: 'Diqqətli qulaq', how: '5 podkast dinlə', icon: 'listen', have: Object.keys(s.heard).length, need: 5, color: '#0b8bff' },
    { name: 'Söz xəzinəsi', how: '50 kart öyrən', icon: 'cards', have: Object.values(s.cards).filter(isLearned).length, need: 50, color: '#7a2ff0' },
    { name: 'Səhvsiz seriya', how: 'Ardıcıl 20 düz cavab ver', icon: 'check', have: Math.max(0, ...days.map((d) => d.combo ?? 0)), need: 20, color: '#00a9c9' },
    { name: 'Yüz dəqiqə', how: 'Cəmi 100 dəqiqə sürətli məşq et', icon: 'practice', have: sum('min'), need: 100, color: '#d97a00' },
  ]
}
