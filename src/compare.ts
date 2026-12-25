export type Mark = { word: string; state: 'ok' | 'missing' | 'extra' }

/** Aligns what was typed with what was said (longest common subsequence). */
export function compareWords(expected: string[], typed: string[]): Mark[] {
  const n = expected.length, m = typed.length
  const t = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0))
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      t[i][j] = expected[i] === typed[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1])
  const out: Mark[] = []
  let i = 0, j = 0
  while (i < n || j < m) {
    if (i < n && j < m && expected[i] === typed[j]) { out.push({ word: expected[i], state: 'ok' }); i++; j++ }
    else if (j < m && (i === n || t[i][j + 1] >= t[i + 1][j])) out.push({ word: typed[j++], state: 'extra' })
    else out.push({ word: expected[i++], state: 'missing' })
  }
  return out
}

export function shuffle<T>(items: T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
