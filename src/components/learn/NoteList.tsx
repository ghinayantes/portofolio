'use client'

import { useState, type ReactElement } from 'react'
import Link from 'next/link'
import { useSettings } from '../../context/Settings'
import type { NoteGroup } from '../../lib/learn-book'
import { CopyLink } from './CopyLink'

/** The owner's notes by folder, with a filter that also matches folder names. */
export function NoteList({ groups }: { groups: NoteGroup[] }): ReactElement {
  const { lang, t } = useSettings()
  const [query, setQuery] = useState('')
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = groups.flatMap((group) => {
    const notes = group.notes.filter(({ title }) => words.every((w) => `${group.folders.join(' ')} ${title}`.toLowerCase().includes(w)))
    return notes.length > 0 ? [{ ...group, notes }] : []
  })
  const count = shown.reduce((sum, { notes }) => sum + notes.length, 0)
  return (
    <>
      <input type="search" className="learn-filter" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t({ en: 'Filter by title, course, or semester…', id: 'Saring judul, mata kuliah, atau semester…' })} aria-label={t({ en: 'Filter notes', id: 'Saring materi' })} />
      <p className="learn-info" role="status">{count} {t({ en: count === 1 ? 'note' : 'notes', id: 'materi' })}</p>
      {shown.map(({ folders, notes }, i) => {
        const [top = t({ en: 'Independent study', id: 'Belajar mandiri' }), ...rest] = folders
        const first = i === 0 || shown[i - 1]?.folders[0] !== folders[0]
        return (
          <section key={folders.join('/')} className="learn-group">
            {first && <h2>{top}</h2>}
            {rest.length > 0 && <h3>{rest.join(' › ')}</h3>}
            <ul className="learn-list">
              {notes.map(({ title, slug }) => (
                <li key={slug}>
                  <Link href={`/${lang}/belajar/${slug}`} prefetch={false}>{title}</Link>
                  <CopyLink path={`/${lang}/belajar/${slug}`} label={t({ en: 'Copy link', id: 'Salin link' })} done={t({ en: 'Copied', id: 'Tersalin' })} failed={t({ en: 'Copy failed', id: 'Gagal menyalin' })} />
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </>
  )
}
