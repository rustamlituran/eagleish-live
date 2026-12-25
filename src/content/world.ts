import prince from './world/prince.txt?raw'

/** Every book here exists in all of these languages, so any one can be learned from any other. */
export const LANGS = ['az', 'tr', 'en', 'fr', 'de', 'es', 'pt'] as const
export type Lang = (typeof LANGS)[number]
export const LANG_NAME: Record<Lang, string> = {
  az: 'Azərbaycan', tr: 'Türkçe', en: 'English', fr: 'Français', de: 'Deutsch', es: 'Español', pt: 'Português',
}
/** Languages with recorded voices in public/voice/world. */
export const SPOKEN: readonly Lang[] = ['tr', 'en', 'fr', 'de', 'es', 'pt']

/** Pieces with the same `key` mean the same thing in every language of the line. */
export type Bit = { text: string; key?: number }
export interface Line { index: number; bits: Record<Lang, Bit[]> }
export interface WorldBook { id: string; title: Line; pages: Line[][][]; lines: Line[] }

function quotes(s: string, lang: Lang) {
  const [open, close] = lang === 'fr' ? ['«\u00a0', '\u00a0»'] : lang === 'de' ? ['„', '“'] : ['“', '”']
  return s.replace(/(^|\s)"/g, `$1${open}`).replace(/"/g, close).replace(/ !/g, '\u00a0!').replace(/'/g, '’')
}
function parseBits(s: string, lang: Lang): Bit[] {
  return quotes(s, lang).split(/(\{\d+ [^}]*\})/).filter(Boolean).map((part) => {
    const m = part.match(/^\{(\d+) (.*)\}$/)
    return m ? { key: Number(m[1]), text: m[2] } : { text: part }
  })
}
function parse(id: string, raw: string): WorldBook {
  let index = 0
  const line = (block: string): Line => {
    const bits = {} as Record<Lang, Bit[]>
    for (const row of block.trim().split('\n')) bits[row.slice(0, 2) as Lang] = parseBits(row.slice(4), row.slice(0, 2) as Lang)
    return { index: index++, bits }
  }
  // `---` starts a page, `+` a paragraph, and an empty line a sentence.
  const [title, ...pages] = raw.trim().split('\n---\n')
  const book = { id, title: line(title), pages: pages.map((p) => p.split('\n+\n').map((para) => para.split('\n\n').map(line))) }
  return { ...book, lines: [book.title, ...book.pages.flat(2)] }
}

export const plain = (line: Line, lang: Lang) => line.bits[lang].map((b) => b.text).join('')
/** What a piece says in another language; a split verb is joined with dots. */
export const meaning = (line: Line, key: number, lang: Lang) => line.bits[lang].filter((b) => b.key === key).map((b) => b.text).join(' … ')

export const world = [parse('prince', prince)]
