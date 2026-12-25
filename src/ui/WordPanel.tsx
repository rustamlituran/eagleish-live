import { useEffect, useRef, useState } from 'react'
import { glossary, sentenceAt, usages } from '../content/library'
import { sentenceKey, markKnown, removeWord, saveWord, unmarkKnown, useStore } from '../store'
import { useWord, type Picked } from './App'
import { Icon, Marked, SpeakButton } from './bits'

export function WordPanel({ word, storyId, index }: Picked) {
  const { pick } = useWord()
  const { cards, known } = useStore()
  const [all, setAll] = useState(false)
  const box = useRef<HTMLElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const entry = glossary.get(word)!
  const here = storyId !== undefined && index !== undefined ? sentenceAt(storyId, index) : undefined
  const others = usages(word, here && { storyId: storyId!, index: index! })
  const shown = all ? others : others.slice(0, 3)

  // The sheet covers the lower part of the page: lift the tapped word clear of it.
  useEffect(() => {
    const tapped = document.querySelector('.w.on')?.getBoundingClientRect()
    const limit = innerHeight - box.current!.offsetHeight - 24
    if (tapped && tapped.bottom > limit) scrollBy(0, tapped.bottom - limit)
  }, [])

  useEffect(() => {
    const from = document.activeElement as HTMLElement | null
    title.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      pick(null)
      from?.focus({ preventScroll: true })
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [pick])

  return (
    <aside className="panel" ref={box} aria-label={`${entry.word} sözü`}>
      <div className="panel-word">
      <div className="panel-head">
        <h2 ref={title} tabIndex={-1} lang="en">{entry.word}</h2>
        <SpeakButton text={entry.word} />
        <button type="button" className="round plain" aria-label="Bağla" onClick={() => pick(null)}><Icon name="close" /></button>
      </div>
      <p className="meaning">{entry.az}</p>

      <div className="actions">
        {cards[word] ? (
          <button type="button" className="btn quiet" onClick={() => removeWord(word)}>Kartlardan çıxar</button>
        ) : (
          <button type="button" className="btn" onClick={() => saveWord(word, here && { storyId: storyId!, index: index! })}>Kartlara əlavə et</button>
        )}
        {known[word] ? (
          <button type="button" className="btn quiet" onClick={() => unmarkKnown(word)}>Bildiklərimdən çıxar</button>
        ) : (
          <button type="button" className="btn quiet" onClick={() => markKnown(word)}>Bu sözü bilirəm</button>
        )}
      </div>
      </div>

      <div className="panel-uses">
      {here && (
        <section>
          <h3>Bu cümlədə</h3>
          <div className="usage">
            <p><Marked text={here.en} word={word} /></p>
            <SpeakButton text={here.en} />
            <p className="az">{here.az}</p>
          </div>
          {cards[sentenceKey(storyId!, index!)]
            ? <button type="button" className="link" onClick={() => removeWord(sentenceKey(storyId!, index!))}>Cümləni kartlardan çıxar</button>
            : <button type="button" className="link" onClick={() => saveWord(sentenceKey(storyId!, index!), { storyId: storyId!, index: index! })}>Bütün cümləni karta sal</button>}
        </section>
      )}
      {shown.length > 0 && (
        <section>
          <h3>Başqa yerlərdə</h3>
          {shown.map((u) => (
            <div className="usage" key={u.en}>
              <p><Marked text={u.en} word={word} /></p>
              <SpeakButton text={u.en} />
              <p className="az">{u.az}{u.source && <span className="source"> ({u.source})</span>}</p>
            </div>
          ))}
          {others.length > 3 && !all && (
            <button type="button" className="link" onClick={() => setAll(true)}>Daha {others.length - 3} nümunə göstər</button>
          )}
        </section>
      )}
      </div>
    </aside>
  )
}
