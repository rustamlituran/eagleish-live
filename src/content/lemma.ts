// Turns a word as printed in a story into its dictionary form.
export const TOKEN = /[A-Za-z]+(?:'[A-Za-z]+)*/g

export const normalise = (w: string) => w.toLowerCase().replace(/[’‘]/g, "'")

function* stems(w: string): Generator<string> {
  yield w
  if (w.endsWith("'s")) yield* stems(w.slice(0, -2))
  if (w.endsWith('ies')) yield w.slice(0, -3) + 'y'
  if (w.endsWith('es')) yield w.slice(0, -2)
  if (w.endsWith('s')) yield w.slice(0, -1)
  for (const end of ['ed', 'ing', 'er', 'est']) {
    if (!w.endsWith(end) || w.length < end.length + 2) continue
    const base = w.slice(0, -end.length)
    yield base
    yield base + 'e'
    if (base.endsWith('i')) yield base.slice(0, -1) + 'y'
    if (base.at(-1) === base.at(-2)) yield base.slice(0, -1)
  }
}

/** `forms` maps every headword and irregular form to its headword. */
export function lemmaOf(word: string, forms: Map<string, string>): string | undefined {
  for (const s of stems(normalise(word))) {
    const hit = forms.get(s)
    if (hit) return hit
  }
}
