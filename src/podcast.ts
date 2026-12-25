import { useSyncExternalStore } from 'react'
import { podFile, podcastById, podcasts, type Podcast } from './content/podcasts'
import { getState, logDay, set } from './store'

/** Plays whole episodes. Each is one recording, so it goes on with the screen locked and while other pages are open. */
interface Now { id: string | null; playing: boolean; loading: boolean; failed: boolean; time: number; speed: number; auto: boolean }
let now: Now = { id: null, playing: false, loading: false, failed: false, time: 0, speed: 1, auto: true }
const listeners = new Set<() => void>()
const put = (n: Partial<Now>) => { now = { ...now, ...n }; listeners.forEach((l) => l()) }
export const usePod = () => useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => now)

const el = typeof Audio === 'undefined' ? undefined : new Audio()
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='
export const SPEEDS = [0.8, 1, 1.2, 1.5]

// The service worker reads the same store, so what is saved here also plays with no connection.
const STORE = 'voice'
const saved = async (url: string) => (typeof caches === 'undefined' ? undefined : caches.open(STORE).then((c) => c.match(url)).catch(() => undefined))
export const isSaved = async (p: Podcast) => Boolean(await saved(podFile(p)))
export async function save(p: Podcast): Promise<Blob> {
  const url = podFile(p)
  const old = await saved(url)
  if (old) return old.blob()
  const r = await fetch(url)
  if (!r.ok || !r.headers.get('content-type')?.startsWith('audio')) throw new Error('no recording')
  await caches?.open(STORE).then((c) => c.put(url, r.clone())).catch(() => {})
  return r.blob()
}
const blobs = new Map<string, Promise<string>>()
function link(p: Podcast) {
  let url = blobs.get(p.id)
  if (!url) {
    url = save(p).then((b) => URL.createObjectURL(b))
    url.catch(() => blobs.delete(p.id))
    blobs.set(p.id, url)
  }
  return url
}
export const following = (id: string) => podcasts[(podcasts.findIndex((p) => p.id === id) + 1) % podcasts.length]

export async function start(p: Podcast, from = 0) {
  if (!el) return
  put({ id: p.id, loading: true, failed: false, playing: true, time: from })
  // iOS allows a later play() only if this element has played inside the tap itself.
  if (!el.src) { el.src = SILENCE; el.play().catch(() => {}) }
  else el.pause()
  try {
    const url = await link(p)
    if (now.id !== p.id) return
    el.src = url
    el.currentTime = from
    el.defaultPlaybackRate = el.playbackRate = now.speed
    put({ loading: false })
    if (now.playing) await el.play()
  } catch {
    if (now.id === p.id) put({ loading: false, playing: false, failed: true })
    return
  }
  if (now.auto) link(following(p.id)).catch(() => {})
  if ('mediaSession' in navigator) {
    const m = navigator.mediaSession
    m.metadata = new MediaMetadata({ title: p.title, artist: 'Eagleish', album: `${p.level}, ${p.titleAz}`, artwork: [{ src: '/icon-512.png', sizes: '512x512', type: 'image/png' }] })
    m.setActionHandler('play', toggle)
    m.setActionHandler('pause', toggle)
    m.setActionHandler('seekbackward', () => skip(-10))
    m.setActionHandler('seekforward', () => skip(10))
    m.setActionHandler('nexttrack', () => void start(following(now.id!)))
  }
}
export function toggle() {
  if (!el || !now.id) return
  if (now.playing) { el.pause(); put({ playing: false }) }
  else if (now.failed || !el.src.startsWith('blob:')) void start(podcastById(now.id)!, now.time)
  else { put({ playing: true }); el.play().catch(() => put({ playing: false })) }
}
export function seek(t: number) {
  if (!el || !now.id) return
  const end = podcastById(now.id)!.at.at(-1)!
  el.currentTime = Math.max(0, Math.min(end - .3, t))
  put({ time: el.currentTime })
}
export const skip = (by: number) => seek(now.time + by)
export function setSpeed(speed: number) { if (el) el.defaultPlaybackRate = el.playbackRate = speed; put({ speed }) }
export const setAuto = (auto: boolean) => put({ auto })
export function close() { el?.pause(); put({ id: null, playing: false }) }

el?.addEventListener('timeupdate', () => { if (!now.loading) put({ time: el.currentTime }) })
el?.addEventListener('pause', () => { if (!now.loading && now.playing && !el.ended && el.src.startsWith('blob:')) put({ playing: false }) })
el?.addEventListener('ended', () => {
  const p = now.id && el.src.startsWith('blob:') && !now.loading ? podcastById(now.id) : undefined
  if (!p) return
  if (!(p.id in getState().heard)) set((s) => ({ heard: { ...s.heard, [p.id]: 1 } }))
  logDay('listen')
  if (now.auto) void start(following(p.id))
  else put({ playing: false, time: 0 })
})
// A word or a sentence is being read somewhere else in the app: do not talk over it.
globalThis.addEventListener?.('speak', () => { if (now.playing) toggle() })
