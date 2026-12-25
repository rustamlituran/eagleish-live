import { getState } from './store'

// Speech recognition is only in Chrome, Edge and Safari, and still behind a prefix in most of them.
interface Recognition {
  lang: string; interimResults: boolean; maxAlternatives: number
  start(): void; abort(): void; stop(): void
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
}
const g = globalThis as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition }
const Engine = g.SpeechRecognition ?? g.webkitSpeechRecognition
export const canListen = Boolean(Engine)

/** Listens for one sentence. Returns the possible transcripts, or an error code. */
export function listen(): { heard: Promise<{ said: string[] } | { error: string }>; stop: () => void } {
  const r = new Engine!()
  r.lang = getState().accent === 'gb' ? 'en-GB' : 'en-US'
  r.interimResults = false
  r.maxAlternatives = 3
  const heard = new Promise<{ said: string[] } | { error: string }>((resolve) => {
    r.onresult = (e) => resolve({ said: Array.from(e.results[0], (a) => a.transcript) })
    r.onerror = (e) => resolve({ error: e.error })
    r.onend = () => resolve({ error: 'no-speech' })
  })
  try { r.start() } catch { return { heard: Promise.resolve({ error: 'failed' }), stop: () => {} } }
  return { heard, stop: () => r.stop() }
}
