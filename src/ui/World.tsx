import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { storyById } from '../content/library'
import { LANGS, LANG_NAME, SPOKEN, meaning, plain, world, type Lang, type Line } from '../content/world'
import { StillScene, sceneFor } from '../scenes/LiveScene'
import { hush, prepareIn, speakIn } from '../speech'
import { getState, set, useStore } from '../store'
import { Icon, Speed } from './bits'

/** The page speaks the language the reader knows. */
const SAY: Record<Lang, { know: string; learn: string; swap: string; listen: string; stop: string; show: string; hide: string; back: string; next: string; prev: string; close: string; again: string; silent: string; tap: string; made: string }> = {
  az: { know: 'Bildiyim dil', learn: 'Öyrəndiyim dil', swap: 'Dilləri dəyiş', listen: 'Dinlə', stop: 'Dayandır', show: 'Tərcümə', hide: 'Tərcüməni gizlət', back: 'Kitablara qayıt', next: 'Növbəti', prev: 'Əvvəlki', close: 'Bağla', again: 'Əvvələ qayıt', silent: 'Bu dildə səs hələ yoxdur.', tap: 'Tərcüməsini görmək üçün sözə toxun.', made: 'Səs kompüterlə yaradılıb.' },
  tr: { know: 'Bildiğim dil', learn: 'Öğrendiğim dil', swap: 'Dilleri değiştir', listen: 'Dinle', stop: 'Durdur', show: 'Çeviri', hide: 'Çeviriyi gizle', back: 'Kitaplara dön', next: 'Sonraki', prev: 'Önceki', close: 'Kapat', again: 'Başa dön', silent: 'Bu dilde henüz ses yok.', tap: 'Çevirisini görmek için kelimeye dokun.', made: 'Ses bilgisayarla üretilmiştir.' },
  en: { know: 'I know', learn: 'I’m learning', swap: 'Swap languages', listen: 'Listen', stop: 'Stop', show: 'Translation', hide: 'Hide translation', back: 'Back to books', next: 'Next', prev: 'Previous', close: 'Close', again: 'Back to the start', silent: 'This language has no voice yet.', tap: 'Tap a word to see what it means.', made: 'The voice is computer-generated.' },
  fr: { know: 'Je connais', learn: 'J’apprends', swap: 'Inverser les langues', listen: 'Écouter', stop: 'Arrêter', show: 'Traduction', hide: 'Masquer la traduction', back: 'Retour aux livres', next: 'Suivant', prev: 'Précédent', close: 'Fermer', again: 'Revenir au début', silent: 'Cette langue n’a pas encore de voix.', tap: 'Touche un mot pour voir sa traduction.', made: 'La voix est générée par ordinateur.' },
  de: { know: 'Ich kann', learn: 'Ich lerne', swap: 'Sprachen tauschen', listen: 'Anhören', stop: 'Anhalten', show: 'Übersetzung', hide: 'Übersetzung ausblenden', back: 'Zurück zu den Büchern', next: 'Weiter', prev: 'Zurück', close: 'Schließen', again: 'Zum Anfang', silent: 'Für diese Sprache gibt es noch keine Stimme.', tap: 'Tippe auf ein Wort, um die Übersetzung zu sehen.', made: 'Die Stimme ist computergeneriert.' },
  es: { know: 'Sé', learn: 'Aprendo', swap: 'Intercambiar idiomas', listen: 'Escuchar', stop: 'Parar', show: 'Traducción', hide: 'Ocultar traducción', back: 'Volver a los libros', next: 'Siguiente', prev: 'Anterior', close: 'Cerrar', again: 'Volver al principio', silent: 'Este idioma todavía no tiene voz.', tap: 'Toca una palabra para ver su traducción.', made: 'La voz está generada por ordenador.' },
  pt: { know: 'Eu sei', learn: 'Estou aprendendo', swap: 'Trocar idiomas', listen: 'Ouvir', stop: 'Parar', show: 'Tradução', hide: 'Ocultar tradução', back: 'Voltar aos livros', next: 'Próxima', prev: 'Anterior', close: 'Fechar', again: 'Voltar ao início', silent: 'Este idioma ainda não tem voz.', tap: 'Toque em uma palavra para ver a tradução.', made: 'A voz é gerada por computador.' },
}

interface At { line: Line; key: number }

/** A book that can be read in any of its languages with help in any other. */
export function World({ id }: { id?: string }) {
  const book = world.find((b) => b.id === id) ?? world[0]
  const { know, learn } = useStore()
  const say = SAY[know]
  const [page, setPage] = useState(0)
  const [showAll, setShowAll] = useState(false)
  const [open, setOpen] = useState<At | null>(null)
  const [over, setOver] = useState<(At & { x: number; top: number; bottom: number }) | null>(null)
  const [speaking, setSpeaking] = useState<number | null>(null)
  const run = useRef(0)
  const tip = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLElement>(null)
  const voiced = SPOKEN.includes(learn)

  const stop = () => { run.current++; hush(); setSpeaking(null) }
  useEffect(() => () => { run.current++; hush() }, [])
  useEffect(() => {
    if (!open) return
    const word = document.querySelector('.w.on')?.getBoundingClientRect()
    const limit = innerHeight - panel.current!.offsetHeight - 24
    if (word && word.bottom > limit) scrollBy(0, word.bottom - limit)
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null) }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [open])
  useEffect(() => {
    if (!over) return
    const hide = () => setOver(null)
    addEventListener('scroll', hide, { passive: true })
    return () => removeEventListener('scroll', hide)
  }, [over])
  useLayoutEffect(() => {
    const el = tip.current
    if (!el || !over) return
    const half = el.offsetWidth / 2
    el.style.left = `${Math.max(half + 8, Math.min(document.documentElement.clientWidth - half - 8, over.x)) - half}px`
    const above = over.top - el.offsetHeight - 7
    el.style.top = `${above > 8 ? above : over.bottom + 7}px`
  }, [over])

  function choose(which: 'know' | 'learn', lang: Lang) {
    stop(); setOpen(null)
    // Picking the other side's language swaps the two.
    set((s) => which === 'know' ? { know: lang, learn: lang === s.learn ? s.know : s.learn } : { learn: lang, know: lang === s.know ? s.learn : s.know })
  }
  function turn(to: number) { stop(); setOpen(null); setPage(to); scrollTo(0, 0) }
  async function play(lines: Line[]) {
    const mine = ++run.current
    for (const [i, l] of lines.entries()) {
      if (lines[i + 1]) prepareIn(learn, plain(lines[i + 1], learn))
      setSpeaking(l.index)
      const ok = await speakIn(learn, plain(l, learn), getState().rate)
      if (run.current !== mine) return
      if (!ok) break
    }
    setSpeaking(null)
  }

  const sentence = (line: Line) => (
    <span className={speaking === line.index ? 'sentence speaking' : 'sentence'}>
      {line.bits[learn].map((b, i) => b.key === undefined ? b.text : (
        <span key={i} role="button" tabIndex={0}
          className={`w${open?.line === line && open.key === b.key ? ' on' : ''}`}
          data-hinted={over?.line === line && over.key === b.key ? '' : undefined}
          onClick={() => { setOver(null); setOpen({ line, key: b.key! }) }}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen({ line, key: b.key! }) } }}
          onPointerEnter={(e) => {
            if (e.pointerType !== 'mouse') return
            const boxes = [...e.currentTarget.getClientRects()]
            const r = boxes.find((x) => e.clientY >= x.top - 2 && e.clientY <= x.bottom + 2) ?? boxes[0]
            setOver({ line, key: b.key!, x: r.left + r.width / 2, top: r.top, bottom: r.bottom })
          }}
          onPointerLeave={() => setOver(null)}>{b.text}</span>
      ))}
    </span>
  )
  const picker = (which: 'know' | 'learn') => (
    <label><span>{say[which]}</span>
      <select value={which === 'know' ? know : learn} onChange={(e) => choose(which, e.target.value as Lang)}>
        {LANGS.map((l) => <option key={l} value={l} lang={l}>{LANG_NAME[l]}</option>)}
      </select>
    </label>
  )

  return (
    <>
      <header className="reader-bar world-bar" lang={know}>
        <a className="round plain" href="#/books" aria-label={say.back}><Icon name="back" /></a>
        <div className="langs">
          {picker('know')}
          <button type="button" className="round plain" aria-label={say.swap} title={say.swap} onClick={() => choose('know', learn)}><Icon name="swap" /></button>
          {picker('learn')}
        </div>
      </header>
      <div className="desk">
        <div className="spread">
          <div className="leaf-left"><div className="scene"><StillScene art={sceneFor(storyById(book.id)!, page)} /></div>
            <p className="muted world-tap" lang={know}>{say.tap}{' '}{voiced ? say.made : say.silent}</p></div>
          <div className="leaf-right">
            <div className="page-text" lang={learn}>
              {page === 0 && <h1>{sentence(book.title)}</h1>}
              {book.pages[page].map((para) => (
                <div className="para" key={para[0].index}>
                  <p>{para.map((l) => <span key={l.index}>{sentence(l)}{' '}</span>)}</p>
                  {showAll && <p className="az" lang={know}>{para.map((l) => plain(l, know)).join(' ')}</p>}
                </div>
              ))}
              <p className="folio">{page + 1}</p>
            </div>
            <div className="turn" lang={know}>
              {page > 0 && <button type="button" className="btn quiet" onClick={() => turn(page - 1)}>{say.prev}</button>}
              {page < book.pages.length - 1
                ? <button type="button" className="btn" onClick={() => turn(page + 1)}>{say.next}</button>
                : <button type="button" className="btn" onClick={() => turn(0)}>{say.again}</button>}
            </div>
          </div>
        </div>
      </div>
      <div className="player" lang={know}>
        {voiced && <button type="button" className="btn" onClick={() => speaking === null ? play([...(page ? [] : [book.title]), ...book.pages[page].flat()]) : stop()}>
          <Icon name={speaking === null ? 'play' : 'pause'} />{speaking === null ? say.listen : say.stop}
        </button>}
        {voiced && know === 'az' && <Speed />}
        <button type="button" className="btn quiet" aria-pressed={showAll} onClick={() => setShowAll(!showAll)}>{showAll ? say.hide : say.show}</button>
      </div>
      {over && <div className="tip" ref={tip} aria-hidden="true" lang={know}><span>{meaning(over.line, over.key, know)}</span></div>}
      {open && (
        <aside className="panel world-panel" ref={panel} aria-live="polite">
          <div className="panel-head">
            <h2 lang={learn}>{meaning(open.line, open.key, learn)}</h2>
            <button type="button" className="round plain" aria-label={say.close} onClick={() => setOpen(null)}><Icon name="close" /></button>
          </div>
          <p className="meaning" lang={know}>{meaning(open.line, open.key, know)}</p>
          <div className="usage">
            <p lang={learn}><Lit at={open} lang={learn} /></p>
            {voiced && <button type="button" className="round" aria-label={say.listen} onClick={() => play([open.line])}><Icon name="sound" /></button>}
            <p className="az" lang={know}><Lit at={open} lang={know} /></p>
          </div>
        </aside>
      )}
    </>
  )
}

/** The whole sentence with the chosen piece marked. */
const Lit = ({ at, lang }: { at: At; lang: Lang }) => at.line.bits[lang].map((b, i) => b.key === at.key ? <mark key={i}>{b.text}</mark> : b.text)
