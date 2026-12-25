import { useEffect, useRef, useState } from 'react'
import { glossary, type Story } from '../content/library'
import { shuffle } from '../compare'
import { speak } from '../speech'
import { getState, saveWord, useStore } from '../store'
import { scenes, type SceneArt, type Thing } from './scenes'

export const meaning = (word: string) => glossary.get(word)?.az.split(/[;,(]/)[0].trim() ?? ''
export const sceneFor = (story: Story, page: number): SceneArt => scenes[story.id][page]

/** The drawing on its own, for the page that is being turned. */
export function StillScene({ art, fill }: { art: SceneArt; fill?: boolean }) {
  return (
    <svg viewBox="0 0 400 360" preserveAspectRatio={fill ? 'xMidYMid slice' : undefined} aria-hidden="true">
      {art.back}
      {art.things.map((t) => <g key={t.word} transform={`translate(${t.x} ${t.y}) scale(${t.s})`}>{t.art}</g>)}
      {art.front}
    </svg>
  )
}

/** A picture whose objects move and say their name when touched, with a find-it listening game. */
export function LiveScene({ art, onPick }: { art: SceneArt; onPick?: (word: string) => void }) {
  const cards = useStore().cards
  const [last, setLast] = useState<{ word: string; n: number } | null>(null)
  const [found, setFound] = useState<string[]>([])
  const [game, setGame] = useState<{ order: string[]; at: number; miss: string | null } | null>(null)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  const ask = (word: string) => speak(`Where is the ${word}?`, getState().rate)
  const target = game?.order[game.at]
  const over = game !== null && game.at >= game.order.length

  function touch(t: Thing) {
    setLast((l) => ({ word: t.word, n: (l?.n ?? 0) + 1 }))
    if (game && target) {
      if (t.word !== target) {
        setGame({ ...game, miss: t.word })
        return void speak(`This is the ${t.word}.`, getState().rate)
      }
      const at = game.at + 1
      setGame({ ...game, at, miss: null })
      speak('Yes!', 1)
      clearTimeout(timer.current)
      if (at < game.order.length) timer.current = window.setTimeout(() => ask(game.order[at]), 900)
      return
    }
    setFound((f) => (f.includes(t.word) ? f : [...f, t.word]))
    speak(t.word, getState().rate)
  }
  function start() {
    const order = shuffle(art.things.map((t) => t.word))
    setLast(null)
    setGame({ order, at: 0, miss: null })
    ask(order[0])
  }

  const shown = last && art.things.find((t) => t.word === last.word)
  const tag = shown && (!game || game.miss === shown.word || game.order[game.at - 1] === shown.word) ? shown : null
  const tagText = tag?.word ?? ''
  const tagW = Math.max(56, tagText.length * 12 + 26)
  return (
    <div className="scene">
      <svg viewBox="0 0 400 360" role="group" aria-label="Canlı şəkil">
        {art.back}
        {art.things.map((t, i) => (
          <g key={t.word} transform={`translate(${t.x} ${t.y})`}>
            <g className={`thing${last?.word === t.word ? ` go-${t.move}` : ''}`} key={last?.word === t.word ? last.n : 0}
              style={{ animationDelay: last ? '0s' : `${0.5 + i * 0.12}s` }}
              role="button" tabIndex={0} aria-label={game ? `Əşya ${i + 1}` : t.word}
              onClick={() => touch(t)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touch(t) } }}>
              <g transform={`scale(${t.s})`}>{t.art}</g>
            </g>
          </g>
        ))}
        {art.front}
        {tag && (
          <g className="tag" pointerEvents="none" transform={`translate(${Math.min(396 - tagW / 2, Math.max(4 + tagW / 2, tag.x))} ${Math.min(330, tag.y - 20)})`}>
            <rect x={-tagW / 2} y="-17" width={tagW} height="34" rx="8" /><text textAnchor="middle" y="7">{tagText}</text>
          </g>
        )}
      </svg>
      <div className="scene-foot" aria-live="polite">
        {game ? over ? (
          <><p><strong>Hamısını tapdın!</strong></p><button type="button" className="btn quiet" onClick={() => setGame(null)}>Oyunu bağla</button></>
        ) : (
          <><p lang="en"><strong>Where is the {target}?</strong>{game.miss && <span className="az" lang="az"> Toxunduğun: {meaning(game.miss)}. Yenə bax.</span>}</p>
            <button type="button" className="btn quiet" onClick={() => ask(target!)}>Təkrar de</button>
            <button type="button" className="link" onClick={() => setGame(null)}>Çıx</button></>
        ) : (
          <>
            {tag ? (
              <p><strong lang="en">{tag.word}</strong> <span className="az">{meaning(tag.word)}</span></p>
            ) : <p className="muted">Şəkildəki əşyalara toxun</p>}
            {tag && onPick && <button type="button" className="link" onClick={() => onPick(tag.word)}>Nümunələr</button>}
            {tag && (cards[tag.word] ? <span className="muted">Kartlardadır</span> : <button type="button" className="link" onClick={() => saveWord(tag.word)}>Karta sal</button>)}
            <button type="button" className="btn quiet" onClick={start}>Tap görüm</button>
          </>
        )}
      </div>
      {!game && <div className="found" aria-label={`${art.things.length} əşyadan ${found.length} tapılıb`}>{art.things.map((t) => <i key={t.word} className={found.includes(t.word) ? 'on' : ''} />)}</div>}
    </div>
  )
}
