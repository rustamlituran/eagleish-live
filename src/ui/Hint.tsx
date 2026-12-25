import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { glossary } from '../content/library'
import { speak } from '../speech'
import { getState, removeWord, saveWord, useStore } from '../store'
import { Icon } from './bits'

interface At { el: HTMLElement; word: string; from?: { storyId: string; index: number }; x: number; top: number; bottom: number }

/** Floats above a word while the mouse is over it: the short translation, the sound, and a button that saves it. */
export function Hint() {
  const [at, setAt] = useState<At | null>(null)
  const saved = useStore().cards
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let timer = 0
    const hide = () => { clearTimeout(timer); setAt(null) }
    const over = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !(e.target instanceof Element)) return hide()
      clearTimeout(timer)
      if (box.current?.contains(e.target)) return
      const w = e.target.closest<HTMLElement>('.w:not(.on)')
      const word = w?.dataset.word
      // Leave a moment to move from the word to the buttons.
      if (!w || !word || !glossary.has(word)) { timer = window.setTimeout(hide, 220); return }
      // A word broken over two lines has two boxes: use the one under the mouse.
      const boxes = [...w.getClientRects()]
      const r = boxes.find((b) => e.clientY >= b.top - 2 && e.clientY <= b.bottom + 2) ?? boxes[0]
      const s = w.closest<HTMLElement>('.sentence')?.dataset
      const from = s?.story ? { storyId: s.story, index: Number(s.index) } : undefined
      setAt({ el: w, word, from, x: r.left + r.width / 2, top: r.top, bottom: r.bottom })
    }
    const click = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) hide() }
    document.addEventListener('pointerover', over)
    document.addEventListener('click', click)
    document.documentElement.addEventListener('pointerleave', hide)
    addEventListener('scroll', hide, { passive: true, capture: true })
    addEventListener('hashchange', hide)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('pointerover', over)
      document.removeEventListener('click', click)
      document.documentElement.removeEventListener('pointerleave', hide)
      removeEventListener('scroll', hide, { capture: true })
      removeEventListener('hashchange', hide)
    }
  }, [])
  useLayoutEffect(() => {
    const el = box.current
    if (!el || !at) return
    const half = el.offsetWidth / 2
    const x = Math.max(half + 8, Math.min(document.documentElement.clientWidth - half - 8, at.x))
    const above = at.top - el.offsetHeight - 7
    el.style.left = `${x - half}px`
    el.style.top = `${above > 8 ? above : at.bottom + 7}px`
  }, [at])
  // Keep the word marked while the mouse is on the box.
  useEffect(() => {
    if (!at) return
    at.el.dataset.hinted = ''
    return () => { delete at.el.dataset.hinted }
  }, [at])
  if (!at) return null
  const { word, from } = at
  const has = word in saved
  // Only the mouse opens this. The panel offers the same to the keyboard and screen readers.
  return (
    <div className="tip" ref={box} aria-hidden="true">
      <span>{glossary.get(word)!.az}</span>
      <button type="button" tabIndex={-1} title="Dinlə" onClick={() => speak(glossary.get(word)!.word, getState().rate)}><Icon name="sound" /></button>
      <button type="button" tabIndex={-1} className={has ? 'has' : ''} title={has ? 'Kartlardan çıxar' : 'Kartlara əlavə et'} onClick={() => (has ? removeWord(word) : saveWord(word, from))}><Icon name={has ? 'check' : 'plus'} /></button>
    </div>
  )
}
