'use client'

import { useState, type ReactElement } from 'react'
import Link, { useLinkStatus } from 'next/link'
import { FaChevronRight, FaFolder } from 'react-icons/fa6'
import { useSettings } from '../../context/Settings'
import { countNotes, filterFolder, type NoteFolder } from '../../lib/learn-book'
import { CopyLink } from './CopyLink'

/** Fades a title while its note loads. */
function Title({ children }: { children: string }): ReactElement {
  const { pending } = useLinkStatus()
  return <span data-pending={pending || undefined}>{children}</span>
}

/** The owner's notes as folders that open and close, with a filter. `current` (a slug) marks the note being read; without it every row has a copy button. */
export function NoteList({ root, current }: { root: NoteFolder; current?: string }): ReactElement {
  const { lang, t } = useSettings()
  const [query, setQuery] = useState('')
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const searching = words.length > 0
  const shown = filterFolder(root, words)
  const count = countNotes(shown)
  const holdsCurrent = (folder: NoteFolder): boolean => folder.notes.some(({ slug }) => slug === current) || folder.folders.some(holdsCurrent)

  const rows = (notes: NoteFolder['notes']): ReactElement => (
    <ul>
      {notes.map(({ title, slug }) => (
        <li key={slug} className="note-row">
          <Link href={`/${lang}/belajar/${slug}`} prefetch={false} aria-current={slug === current ? 'page' : undefined}><Title>{title}</Title></Link>
          {current === undefined && <CopyLink path={`/${lang}/belajar/${slug}`} label={t({ en: 'Copy link', id: 'Salin link' })} done={t({ en: 'Copied', id: 'Tersalin' })} failed={t({ en: 'Copy failed', id: 'Gagal menyalin' })} />}
        </li>
      ))}
    </ul>
  )
  const branch = (folder: NoteFolder, depth: number): ReactElement => (
    // The key resets what was opened by hand when a filter starts or ends.
    <details key={`${folder.path}:${searching}`} className="note-folder" open={searching || (current === undefined ? depth === 0 : holdsCurrent(folder))}>
      <summary><FaChevronRight aria-hidden="true" /><FaFolder aria-hidden="true" /><span>{folder.name}</span><small>{countNotes(folder)}</small></summary>
      <div>
        {folder.folders.map((child) => branch(child, depth + 1))}
        {folder.notes.length > 0 && rows(folder.notes)}
        {folder.folders.length + folder.notes.length === 0 && <p className="note-empty">{t({ en: 'No notes yet', id: 'Belum ada materi' })}</p>}
      </div>
    </details>
  )

  return (
    <div className="note-list">
      <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t({ en: 'Search all notes…', id: 'Cari semua materi…' })} aria-label={t({ en: 'Find a note', id: 'Cari materi' })} />
      <p className="sr-only" role="status">{count} {t({ en: 'notes', id: 'materi' })}</p>
      {shown.notes.length + shown.folders.length === 0 && <p className="learn-info">{t({ en: 'No results', id: 'Tidak ada hasil' })}</p>}
      {shown.notes.length > 0 && branch({ name: t({ en: 'Independent study', id: 'Belajar mandiri' }), path: '', folders: [], notes: shown.notes }, 0)}
      {shown.folders.map((folder) => branch(folder, 0))}
    </div>
  )
}
