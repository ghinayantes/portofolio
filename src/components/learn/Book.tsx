'use client'

import { memo, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactElement } from 'react'
import { FaBars, FaChevronLeft, FaChevronRight, FaFilePdf, FaMagnifyingGlass, FaMoon, FaSun } from 'react-icons/fa6'
import { useSettings } from '../../context/Settings'
import type { Chapter } from '../../lib/learn-book'

type Entry = { id: string; place: string; text: string }
type Hit = { id: string; place: string; before: string; match: string; after: string }
type Place = { chapter: number; id: string }

const START: Place = { chapter: 0, id: '' }
const WIDE = '(min-width: 1080px)'
const MAX_HITS = 30
const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** The text under each heading, formulas left out. */
function readIndex(root: HTMLElement): Entry[] {
  const entries: Entry[] = []
  for (const page of root.querySelectorAll<HTMLElement>('[data-chapter]')) {
    const chapter = page.dataset.title ?? ''
    let entry: Entry = { id: '', place: chapter, text: '' }
    entries.push(entry)
    for (const block of page.querySelectorAll('.readme-content > *')) {
      if (/^H[2-6]$/.test(block.tagName) && block.id) {
        const title = block.textContent?.trim() ?? ''
        entry = { id: block.id, place: block.tagName === 'H2' ? chapter : `${chapter} › ${title}`, text: title }
        entries.push(entry)
        continue
      }
      if (block.tagName === 'DETAILS') continue
      const copy = block.cloneNode(true) as Element
      copy.querySelectorAll('.katex').forEach((formula) => formula.remove())
      entry.text += ` ${copy.textContent ?? ''}`
    }
  }
  return entries.map((e) => ({ ...e, text: e.text.replace(/\s+/g, ' ').trim() }))
}

function find(entries: Entry[], query: string): Hit[] {
  const q = query.trim().toLowerCase()
  if (q.length < 2) return []
  return entries.flatMap(({ id, place, text }) => {
    const at = text.toLowerCase().indexOf(q)
    return at < 0 ? [] : [{ id, place, before: `${at > 50 ? '…' : ''}${text.slice(Math.max(0, at - 50), at)}`, match: text.slice(at, at + q.length), after: `${text.slice(at + q.length, at + q.length + 90)}…` }]
  }).slice(0, MAX_HITS)
}

/** Long chapters stay untouched while the reader's state changes. */
const Content = memo(function Content({ html }: { html: string }) {
  return <article className="readme-content" lang="id" dangerouslySetInnerHTML={{ __html: html }} />
})

/** A note laid out as a book: chapters in a sidebar, one chapter at a time, search, and arrows between chapters. The address hash holds the place. */
export function Book({ title, intro, chapters, pdf }: { title: string; intro: string; chapters: Chapter[]; pdf?: string }): ReactElement {
  const { theme, toggleTheme, t } = useSettings()
  const [place, setPlace] = useState<Place>(START)
  const [section, setSection] = useState('')
  // Undefined: open on wide screens, closed on narrow ones.
  const [sidebar, setSidebar] = useState<boolean | undefined>(undefined)
  const [searching, setSearching] = useState(false)
  const [query, setQuery] = useState('')
  const [hits, setHits] = useState<Hit[]>([])
  const root = useRef<HTMLDivElement>(null)
  const nav = useRef<HTMLElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const index = useRef<Entry[] | null>(null)

  const pages = [{ id: '', title }, ...chapters]
  const previous = pages[place.chapter - 1]
  const next = pages[place.chapter + 1]
  const label = (page: { title: string; number?: string }): ReactElement => <>{page.number && <strong>{page.number}. </strong>}{page.title}</>

  useEffect(() => {
    const follow = (): void => {
      let id = ''
      try { id = decodeURIComponent(window.location.hash.slice(1)) } catch { return }
      const page = id ? document.getElementById(id)?.closest<HTMLElement>('[data-chapter]') : null
      if (id && !page) return
      const chapter = Number(page?.dataset.chapter ?? 0)
      // Within one chapter the browser scrolls by itself.
      setPlace((now) => (now.chapter === chapter ? now : { chapter, id }))
      if (!window.matchMedia(WIDE).matches) setSidebar(undefined)
    }
    follow()
    window.addEventListener('hashchange', follow)
    return () => window.removeEventListener('hashchange', follow)
  }, [])

  useBrowserLayoutEffect(() => {
    if (place === START) return
    const target = place.id ? document.getElementById(place.id) : null
    if (target && target.tagName !== 'H2') target.scrollIntoView({ behavior: 'instant' })
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [place])

  useEffect(() => {
    const headings = [...(root.current?.querySelectorAll<HTMLElement>(`[data-chapter="${place.chapter}"] :is(h3, h4)[id]`) ?? [])]
    let frame = 0
    const read = (): void => {
      frame = 0
      setSection(headings.findLast((h) => h.getBoundingClientRect().top < 140)?.id ?? '')
    }
    const onScroll = (): void => { frame ||= requestAnimationFrame(read) }
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', onScroll) }
  }, [place])

  // Keep the current entry visible in a long sidebar.
  useEffect(() => {
    const list = nav.current
    const current = list && [...list.querySelectorAll<HTMLElement>('[aria-current]')].at(-1)
    if (!list || !current) return
    const box = list.getBoundingClientRect()
    const item = current.getBoundingClientRect()
    if (item.top < box.top + 40 || item.bottom > box.bottom - 40) list.scrollTop += item.top - box.top - box.height / 3
  }, [place, section, sidebar])

  useEffect(() => { if (searching) input.current?.focus() }, [searching])

  const previousId = previous?.id
  const nextId = next?.id
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') { setSearching(false); if (!window.matchMedia(WIDE).matches) setSidebar(undefined); return }
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target instanceof Element && e.target.closest('input, pre, .readme-table'))) return
      if (e.key === 'ArrowLeft' && previousId !== undefined) window.location.hash = previousId
      else if (e.key === 'ArrowRight' && nextId !== undefined) window.location.hash = nextId
      else if (e.key === '/' || e.key === 's') { e.preventDefault(); setSearching(true) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [previousId, nextId])

  const search = (value: string): void => {
    setQuery(value)
    if (root.current) index.current ??= readIndex(root.current)
    setHits(find(index.current ?? [], value))
  }
  const openFirst = (e: FormEvent): void => {
    e.preventDefault()
    if (!hits[0]) return
    window.location.hash = hits[0].id
    setSearching(false)
  }
  const searchLabel = t({ en: 'Search', id: 'Cari' })

  return (
    <div className="book" ref={root} data-sidebar={sidebar === undefined ? undefined : sidebar ? 'open' : 'closed'} data-lenis-prevent>
      <nav ref={nav} id="book-sidebar" className="book-sidebar" aria-label={t({ en: 'Contents', id: 'Daftar isi' })}>
        <ol>
          {pages.map((page, i) => (
            <li key={page.id}>
              <a href={`#${page.id}`} aria-current={i === place.chapter ? 'page' : undefined}>{label(page)}</a>
              {i === place.chapter && 'sections' in page && page.sections.length > 0 && (
                <ol>{page.sections.map((s) => <li key={s.id} data-level={s.level}><a href={`#${s.id}`} aria-current={s.id === section ? 'location' : undefined}>{s.title}</a></li>)}</ol>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <button type="button" className="book-shade" tabIndex={-1} aria-hidden="true" onClick={() => setSidebar(undefined)} />

      <div className="book-page">
        <div className="book-bar">
          <button type="button" aria-label={t({ en: 'Contents', id: 'Daftar isi' })} aria-controls="book-sidebar" onClick={() => setSidebar((open) => !(open ?? window.matchMedia(WIDE).matches))}><FaBars aria-hidden="true" /></button>
          <button type="button" aria-label={t({ en: 'Change theme', id: 'Ganti tema' })} onClick={(e) => toggleTheme(e.clientX, e.clientY)}>{theme === 'dark' ? <FaSun aria-hidden="true" /> : <FaMoon aria-hidden="true" />}</button>
          <button type="button" aria-label={searchLabel} aria-expanded={searching} onClick={() => setSearching((open) => !open)}><FaMagnifyingGlass aria-hidden="true" /></button>
          <h1>{title}</h1>
          {pdf && <a href={pdf} target="_blank" rel="noopener noreferrer" aria-label={t({ en: 'Open the full PDF', id: 'Buka PDF utuh' })} title={t({ en: 'Open the full PDF', id: 'Buka PDF utuh' })}><FaFilePdf aria-hidden="true" /></a>}
        </div>

        {searching && (
          <form className="book-search" role="search" onSubmit={openFirst}>
            <input ref={input} type="search" value={query} onChange={(e) => search(e.target.value)} placeholder={t({ en: 'Search this note…', id: 'Cari di materi ini…' })} aria-label={searchLabel} />
            {query.trim().length > 1 && <p role="status">{hits.length === 0 ? t({ en: 'No results', id: 'Tidak ada hasil' }) : `${hits.length}${hits.length === MAX_HITS ? '+' : ''} ${t({ en: 'results', id: 'hasil' })}`}</p>}
            {hits.length > 0 && <ul>{hits.map((hit) => <li key={hit.id}><a href={`#${hit.id}`} onClick={() => setSearching(false)}>{hit.place}</a><p>{hit.before}<mark>{hit.match}</mark>{hit.after}</p></li>)}</ul>}
          </form>
        )}

        <div className="book-content">
          <section data-chapter={0} data-title={title} hidden={place.chapter !== 0}>
            <p className="book-title">{title}</p>
            {pdf && <p className="book-pdf"><a href={pdf} target="_blank" rel="noopener noreferrer">{t({ en: 'Open the full PDF', id: 'Buka PDF utuh' })}</a></p>}
            <Content html={intro} />
          </section>
          {chapters.map((chapter, i) => <section key={chapter.id} data-chapter={i + 1} data-title={chapter.title} hidden={place.chapter !== i + 1}><Content html={chapter.html} /></section>)}
        </div>

        <nav className="book-arrows" aria-label={t({ en: 'Chapters', id: 'Pindah bab' })}>
          {previous && <a href={`#${previous.id}`} rel="prev" title={previous.title} aria-label={`${t({ en: 'Previous', id: 'Sebelumnya' })}: ${previous.title}`}><FaChevronLeft aria-hidden="true" /></a>}
          {next && <a href={`#${next.id}`} rel="next" title={next.title} aria-label={`${t({ en: 'Next', id: 'Berikutnya' })}: ${next.title}`}><FaChevronRight aria-hidden="true" /></a>}
        </nav>
      </div>
    </div>
  )
}
