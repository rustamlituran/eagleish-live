import { getState } from './store'
import { voiceKey } from './voicekey'

// Every line is a recording, so it sounds the same on all devices and, unlike the browser's
// own reader, is not silenced by the iPhone's mute switch.
const player = typeof Audio === 'undefined' ? undefined : new Audio()

const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='
// iOS lets an audio element play on its own only after it has played once inside a tap.
globalThis.document?.addEventListener('click', () => {
  if (!player || player.src) return
  player.src = SILENCE
  player.play().catch(() => {})
}, { capture: true, once: true })

const loaded = new Map<string, Promise<string>>()
function recording(text: string): Promise<string> {
  const { accent, voice } = getState()
  const key = voiceKey(text)
  const mine = `${accent}${voice === 'f' ? '-f' : ''}`
  // A line the chosen voice has not recorded is read by another one, the same accent first.
  const others = ['us', 'us-f', 'gb', 'gb-f'].filter((v) => v !== mine).sort((a, b) => Number(b.startsWith(accent)) - Number(a.startsWith(accent)))
  return others.reduce((got, v) => got.catch(() => file(`/voice/${v}/${key}.mp3`)), file(`/voice/${mine}/${key}.mp3`))
}
function file(path: string): Promise<string> {
  let url = loaded.get(path)
  if (!url) {
    url = fetch(path).then(async (r) => {
      if (!r.ok || !r.headers.get('content-type')?.startsWith('audio')) throw new Error('no recording')
      return URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'audio/mpeg' }))
    })
    url.catch(() => loaded.delete(path))
    loaded.set(path, url)
    if (loaded.size > 80) {
      const [oldest, old] = loaded.entries().next().value!
      loaded.delete(oldest)
      old.then(URL.revokeObjectURL, () => {})
    }
  }
  return url
}
/** Fetches a line ahead of time so it follows the previous one without a gap. */
export const prepare = (text: string) => void recording(text).catch(() => {})

let finish: ((ended: boolean) => void) | undefined

/** Speaks and resolves true at the end, or false if it was stopped or failed. */
export const speak = (text: string, rate: number) => play(() => recording(text), rate)
/** The same for a line of a book that exists in several languages. */
export const speakIn = (lang: string, text: string, rate: number) => play(() => file(worldFile(lang, text)), rate)
export const prepareIn = (lang: string, text: string) => void file(worldFile(lang, text)).catch(() => {})
const worldFile = (lang: string, text: string) => `/voice/world/${lang}/${voiceKey(text)}.mp3`

function play(get: () => Promise<string>, rate: number): Promise<boolean> {
  hush()
  globalThis.dispatchEvent?.(new Event('speak'))
  return new Promise((resolve) => {
    const done = (ended: boolean) => { if (finish === done) { finish = undefined; resolve(ended) } }
    finish = done
    get().then((url) => {
      if (finish !== done || !player) return
      player.src = url
      player.defaultPlaybackRate = player.playbackRate = rate
      player.onended = () => done(true)
      player.onerror = () => done(false)
      player.play().catch(() => done(false))
    }, () => done(false))
  })
}
export function hush() {
  player?.pause()
  finish?.(false)
}
