export type Section = { id: string; title: string; level: number }
/** `number` comes from titles such as "Bab 2. Praproses Data". */
export type Chapter = { id: string; title: string; number?: string; html: string; sections: Section[] }

const HEADING = /<h([2-6]) id="([^"]*)"[^>]*>([\s\S]*?)<\/h\1>/g
const plain = (html: string): string => html.replace(/<math[\s\S]*?<\/math>/g, '').replace(/<[^>]+>/g, '')
  .replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&').trim()

/** Splits a note into what comes before its first `##` heading and one chapter per `##` heading. */
export function splitChapters(html: string): { intro: string; chapters: Chapter[] } {
  const headings = [...html.matchAll(HEADING)].map((m) => ({ level: Number(m[1]), id: m[2] ?? '', title: plain(m[3] ?? ''), at: m.index }))
  const starts = headings.filter((h) => h.level === 2)
  const chapters = starts.map((start, i): Chapter => {
    const end = starts[i + 1]?.at ?? html.length
    const [, number, name] = start.title.match(/^Bab (\d+)\.?\s+(.+)$/i) ?? []
    return {
      id: start.id,
      title: name ?? start.title,
      ...(number ? { number } : {}),
      html: html.slice(start.at, end),
      sections: headings.filter((h) => h.at > start.at && h.at < end && h.level <= 4).map(({ id, title, level }) => ({ id, title, level })),
    }
  })
  return { intro: html.slice(0, starts[0]?.at ?? html.length), chapters }
}

/** Notes in one folder; `folders` is its readable path, empty for the top of the repository. */
export type NoteGroup = { folders: string[]; notes: { title: string; slug: string }[] }

const readable = (part: string): string => (part.charAt(0).toUpperCase() + part.slice(1)).replaceAll('-', ' ')

/** Groups notes by folder: the top of the repository first, then A to Z with numbers in counting order. */
export function groupNotes(notes: { name: string; slug: string }[]): NoteGroup[] {
  const compare = (a: string, b: string): number => a.localeCompare(b, 'id', { numeric: true })
  const groups = new Map<string, NoteGroup>()
  for (const { name, slug } of [...notes].sort((a, b) => compare(a.name, b.name))) {
    const parts = name.split('/')
    const title = readable(parts.pop() ?? name)
    const key = parts.join('/')
    const group = groups.get(key) ?? { folders: parts.map(readable), notes: [] }
    group.notes.push({ title, slug })
    groups.set(key, group)
  }
  // Compared folder by folder, so a semester's own notes come before its courses.
  return [...groups.entries()].sort(([a], [b]) => {
    const x = a.split('/'), y = b.split('/')
    for (let i = 0; i < Math.min(x.length, y.length); i++) { const order = compare(x[i] ?? '', y[i] ?? ''); if (order !== 0) return order }
    return x.length - y.length
  }).map(([, group]) => group)
}
