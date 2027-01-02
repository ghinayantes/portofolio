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

/** A folder of the notes repository; `path` is its real path, empty for the top. */
export type NoteFolder = { name: string; path: string; folders: NoteFolder[]; notes: { title: string; slug: string }[] }

// `2-matriks-dan-spl` reads "2. Matriks dan SPL".
const readable = (part: string): string => part.replaceAll('-', ' ').replace(/^(\d+) (?=\D)/, '$1. ').replace(/^(?:\d+\. )?\p{L}/u, (start) => start.toUpperCase()).replace(/\b(?:adt|ai|c|ioai|llm|nlp|spl|svd|lu|qr|uts|uas)\b/gi, (word) => word.toUpperCase()).replace(/\b(?:euclidean|java)\b/g, (word) => word.charAt(0).toUpperCase() + word.slice(1))

// Folder names that cannot be worked out from their path.
const FOLDER_NAMES: Record<string, string> = { 'data-ai': 'Data & AI', 'hmif-academy': 'HMIF Academy', 'sosio-informatika-dan-profesionalisme': 'Sosio-informatika dan Profesionalisme' }
const folderName = (part: string): string => FOLDER_NAMES[part] ?? part.split('-').map((word) => (word === 'dan' ? word : word.charAt(0).toUpperCase() + word.slice(1))).join(' ')

/** The notes as a tree of folders, A to Z with numbers in counting order. `folders` adds paths that may hold no notes yet. */
export function noteTree({ notes, folders }: { notes: { name: string; slug: string }[]; folders: string[] }): NoteFolder {
  const root: NoteFolder = { name: '', path: '', folders: [], notes: [] }
  const order = (a: string, b: string): number => a.localeCompare(b, 'id', { numeric: true })
  const open = (parts: string[]): NoteFolder => parts.reduce((folder, part) => {
    const path = folder.path ? `${folder.path}/${part}` : part
    let next = folder.folders.find((f) => f.path === path)
    if (!next) {
      next = { name: folderName(part), path, folders: [], notes: [] }
      folder.folders.push(next)
      folder.folders.sort((a, b) => order(a.path, b.path))
    }
    return next
  }, root)
  for (const path of folders) open(path.split('/'))
  for (const { name, slug } of [...notes].sort((a, b) => order(a.name, b.name))) {
    const parts = name.split('/')
    const file = parts.pop() ?? name
    open(parts).notes.push({ title: readable(file), slug })
  }
  return root
}

export const countNotes = (folder: NoteFolder): number => folder.folders.reduce((sum, child) => sum + countNotes(child), folder.notes.length)

/** The folders from the top down to `path`; empty when there is no such folder. */
export function folderTrail(root: NoteFolder, path: string): NoteFolder[] {
  const next = root.folders.find((child) => path === child.path || path.startsWith(`${child.path}/`))
  if (!next) return []
  if (next.path === path) return [next]
  const rest = folderTrail(next, path)
  return rest.length > 0 ? [next, ...rest] : []
}

/** Every note with the folder it is in. */
export const allNotes = (folder: NoteFolder): { note: NoteFolder['notes'][number]; folder: NoteFolder }[] => [...folder.notes.map((note) => ({ note, folder })), ...folder.folders.flatMap(allNotes)]

/** A note's slug without its secret code, so the code is not kept in the browser. */
export const noteKey = (slug: string): string => slug.replace(/-[0-9a-f]{24}$/, '')

const RECENT = 'learn-recent'
/** Keys of the notes opened last in this browser, newest first. */
export function readRecent(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(RECENT) ?? '[]')
    return Array.isArray(saved) ? saved.filter((key) => typeof key === 'string') : []
  } catch { return [] }
}
export function saveRecent(slug: string): void {
  const key = noteKey(slug)
  try { localStorage.setItem(RECENT, JSON.stringify([key, ...readRecent().filter((other) => other !== key)].slice(0, 5))) } catch { /* Storage is off: nothing to remember. */ }
}

/** Keeps the notes and folders whose name, together with the folders above, contains every word. */
export function filterFolder(folder: NoteFolder, words: string[]): NoteFolder {
  const left = words.filter((word) => !folder.name.toLowerCase().includes(word))
  if (left.length === 0) return folder
  const named = (child: NoteFolder): boolean => left.every((word) => child.name.toLowerCase().includes(word))
  return {
    ...folder,
    folders: folder.folders.map((child) => filterFolder(child, left)).filter((child) => named(child) || child.folders.length > 0 || child.notes.length > 0),
    notes: folder.notes.filter(({ title }) => left.every((word) => title.toLowerCase().includes(word))),
  }
}

export type SectionNode = Section & { children: Section[] }

/** Puts each `####` section under the `###` section before it. */
export function nestSections(sections: Section[]): SectionNode[] {
  const nodes: SectionNode[] = []
  for (const section of sections) {
    const parent = nodes.at(-1)
    if (section.level > 3 && parent?.level === 3) parent.children.push(section)
    else nodes.push({ ...section, children: [] })
  }
  return nodes
}
