'use client'

import { memo, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactElement } from 'react'
import { FaArrowLeft, FaArrowRight, FaBars, FaChevronRight, FaFileLines, FaFilePdf, FaHouse, FaMagnifyingGlass, FaMoon, FaSun } from 'react-icons/fa6'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSettings } from '../../context/Settings'
import { allNotes, filterFolder, folderTrail, nestSections, saveRecent, type Chapter, type NoteFolder } from '../../lib/learn-book'
import { NoteTitle } from './NoteTitle'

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

/** A note laid out as a book: chapters in a sidebar, one chapter at a time, search, and links between chapters. The address hash holds the place. `library` adds the owner's other notes: those of the same course in the sidebar, all of them in the search. */
export function Book({ title, intro, chapters, pdf, library }: { title: string; intro: string; chapters: Chapter[]; pdf?: string; library?: { root: NoteFolder; current: string } }): ReactElement {
  const { lang, theme, toggleTheme, toggleLang, t } = useSettings()
  const [place, setPlace] = useState<Place>(START)
  const [section, setSection] = useState('')
  // Undefined: open on wide screens, closed on narrow ones.
  const [sidebar, setSidebar] = useState<boolean | undefined>(undefined)
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  // Branches of the contents opened or closed by hand; the others follow the reader.
  const [branches, setBranches] = useState<Record<string, boolean>>({})
  const [hits, setHits] = useState<Hit[]>([])
  const root = useRef<HTMLDivElement>(null)
  const nav = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const index = useRef<Entry[] | null>(null)
  const router = useRouter()

  const base = `/${lang}/belajar`
  const notes = library ? allNotes(library.root) : []
  const trail = library ? folderTrail(library.root, notes.find(({ note }) => note.slug === library.current)?.folder.path ?? '') : []
  // The outermost folder with notes of its own is the course; notes outside any folder share the top.
  const course = library && (trail.find((folder) => folder.notes.length > 0) ?? { ...library.root, name: t({ en: 'Independent study', id: 'Belajar mandiri' }), folders: [] })
  const folderHref = (path: string): string => (path ? `${base}?folder=${path}` : base)

  const pages = [{ id: '', title }, ...chapters]
  const previous = pages[place.chapter - 1]
  const next = pages[place.chapter + 1]

  useEffect(() => {
    let routerState: unknown = null
    const follow = (): void => {
      // The browser adds hash entries without the router's state, and the router ignores those when coming back from another note.
      if (window.history.state) routerState = window.history.state
      else if (routerState) window.history.replaceState(routerState, '')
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
      setSection(headings.findLast((h) => h.getBoundingClientRect().top < 160)?.id ?? '')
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
    if (item.top < box.top + 120 || item.bottom > box.bottom - 40) list.scrollTop += item.top - box.top - box.height / 3
  }, [place, section, sidebar])

  // Only the owner gets the library, so only the owner's reading is remembered.
  const current = library?.current
  useEffect(() => { if (current) saveRecent(current) }, [current])

  const previousId = previous?.id
  const nextId = next?.id
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') { setQuery(''); setHits([]); if (!window.matchMedia(WIDE).matches) setSidebar(undefined); return }
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target instanceof Element && e.target.closest('input, pre, .readme-table'))) return
      if (e.key === 'ArrowLeft' && previousId !== undefined) window.location.hash = previousId
      else if (e.key === 'ArrowRight' && nextId !== undefined) window.location.hash = nextId
      else if (e.key === '/' || e.key === 's') { e.preventDefault(); input.current?.focus() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [previousId, nextId])

  const search = (value: string): void => {
    setQuery(value)
    if (root.current) index.current ??= readIndex(root.current)
    setHits(find(index.current ?? [], value))
  }
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const asked = query.trim().length > 1
  const others = library && asked ? allNotes(filterFolder(library.root, words)).filter(({ note }) => note.slug !== library.current).slice(0, MAX_HITS) : []
  const closeSearch = (): void => { setSearching(false); setQuery(''); setHits([]) }
  const openFirst = (e: FormEvent): void => {
    e.preventDefault()
    const note = others[0]?.note
    if (hits[0]) window.location.hash = hits[0].id
    else if (note) router.push(`${base}/${note.slug}`)
    else return
    closeSearch()
    input.current?.blur()
  }

  const contents = t({ en: 'Contents', id: 'Daftar isi' })
  const toggle = (id: string, name: string, open: boolean): ReactElement => (
    <button type="button" className="book-toggle" aria-expanded={open} aria-label={`${t({ en: 'Subsections of', id: 'Subbab' })} ${name}`} onClick={() => setBranches((all) => ({ ...all, [id]: !open }))}><FaChevronRight aria-hidden="true" /></button>
  )

  /** The note being read, with its chapters under it. */
  const reading = (name: string): ReactElement => (
    <>
      <div className="hub-item" data-current><a href="#" aria-current={place.chapter === 0 ? 'page' : undefined} data-inside><FaFileLines aria-hidden="true" /><span>{name}</span></a></div>
      {chapters.length > 0 && (
        <ol aria-label={contents}>
          {chapters.map((page, i) => {
            const nodes = nestSections(page.sections)
            const here = i + 1 === place.chapter
            const open = nodes.length > 0 && (branches[page.id] ?? here)
            return (
              <li key={page.id}>
                <div className="book-entry"><a href={`#${page.id}`} aria-current={here ? 'page' : undefined}>{page.number && <strong>{page.number}. </strong>}{page.title}</a>{nodes.length > 0 && toggle(page.id, page.title, open)}</div>
                {open && (
                  <ol>
                    {nodes.map((node) => {
                      const inside = node.id === section || node.children.some(({ id }) => id === section)
                      const unfolded = node.children.length > 0 && (branches[node.id] ?? inside)
                      return (
                        <li key={node.id}>
                          <div className="book-entry"><a href={`#${node.id}`} data-inside={inside || undefined} aria-current={node.id === section ? 'location' : undefined}>{node.title}</a>{node.children.length > 0 && toggle(node.id, node.title, unfolded)}</div>
                          {unfolded && <ol>{node.children.map((child) => <li key={child.id}><a href={`#${child.id}`} aria-current={child.id === section ? 'location' : undefined}>{child.title}</a></li>)}</ol>}
                        </li>
                      )
                    })}
                  </ol>
                )}
              </li>
            )
          })}
        </ol>
      )}
    </>
  )
  const shelf = (folder: NoteFolder, inner: boolean): ReactElement => (
    <div key={folder.path}>
      {inner && folder.notes.length > 0 && <p>{folder.name}</p>}
      <ul>
        {folder.notes.map((note) => (
          <li key={note.slug}>{note.slug === library?.current ? reading(note.title) : <div className="hub-item"><Link href={`${base}/${note.slug}`} prefetch={false}><FaFileLines aria-hidden="true" /><NoteTitle>{note.title}</NoteTitle></Link></div>}</li>
        ))}
      </ul>
      {folder.folders.map((child) => shelf(child, true))}
    </div>
  )

  return (
    <div className="book hub" ref={root} data-sidebar={sidebar === undefined ? undefined : sidebar ? 'open' : 'closed'} data-lenis-prevent>
      <div className="book-bar book-reading">
        <button type="button" aria-label={contents} title={contents} aria-controls="book-sidebar" onClick={() => setSidebar((open) => !(open ?? window.matchMedia(WIDE).matches))}><FaBars aria-hidden="true" /></button>
        <Link href={`/${lang}`} className="book-home" aria-label={t({ en: 'Back to the portfolio', id: 'Kembali ke portofolio' })} title={t({ en: 'Back to the portfolio', id: 'Kembali ke portofolio' })}>G.</Link>
        <form role="search" className="hub-search" onSubmit={openFirst} onFocus={() => setSearching(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setSearching(false) }}>
          <FaMagnifyingGlass aria-hidden="true" />
          <input ref={input} type="search" value={query} onChange={(e) => search(e.target.value)} placeholder={library ? t({ en: 'Search notes…', id: 'Cari materi…' }) : t({ en: 'Search here…', id: 'Cari di sini…' })} aria-label={library ? t({ en: 'Search this note and all others', id: 'Cari di materi ini dan semua materi' }) : t({ en: 'Search this note', id: 'Cari di materi ini' })} />
          {searching && asked && (
            <div className="book-hits" tabIndex={-1}>
              <p role="status">{hits.length + others.length === 0 ? t({ en: 'No results', id: 'Tidak ada hasil' }) : `${hits.length}${hits.length === MAX_HITS ? '+' : ''} ${t({ en: 'in this note', id: 'di materi ini' })}${others.length > 0 ? ` · ${others.length}${others.length === MAX_HITS ? '+' : ''} ${t({ en: 'other notes', id: 'materi lain' })}` : ''}`}</p>
              <ul>{hits.map((hit) => <li key={hit.id}><a href={`#${hit.id}`} onClick={closeSearch}>{hit.place}<small>{hit.before}<mark>{hit.match}</mark>{hit.after}</small></a></li>)}</ul>
              {others.length > 0 && <><p>{t({ en: 'Other notes', id: 'Materi lain' })}</p><ul>{others.map(({ note, folder }) => <li key={note.slug}><Link href={`${base}/${note.slug}`} prefetch={false}><NoteTitle>{note.title}</NoteTitle>{folder.name && <small>{folder.name}</small>}</Link></li>)}</ul></>}
            </div>
          )}
        </form>
        {pdf && <a href={pdf} target="_blank" rel="noopener noreferrer" className="book-pdf" aria-label={t({ en: 'Open the full PDF', id: 'Buka PDF utuh' })}><FaFilePdf aria-hidden="true" /><span>{t({ en: 'Open the full PDF', id: 'Buka PDF utuh' })}</span></a>}
        <button type="button" aria-label={t({ en: 'Switch to Indonesian', id: 'Ganti ke bahasa Inggris' })} onClick={toggleLang}>{lang === 'id' ? 'EN' : 'ID'}</button>
        <button type="button" aria-label={t({ en: 'Change theme', id: 'Ganti tema' })} onClick={(e) => toggleTheme(e.clientX, e.clientY)}>{theme === 'dark' ? <FaSun aria-hidden="true" /> : <FaMoon aria-hidden="true" />}</button>
      </div>

      <div ref={nav} id="book-sidebar" className="book-sidebar">
        {course && (
          <nav className="book-back" aria-label={t({ en: 'Back', id: 'Kembali' })}>
            <div className="hub-item"><Link href={base}><FaHouse aria-hidden="true" /><span>{t({ en: 'Home', id: 'Beranda' })}</span></Link></div>
            <div className="hub-item"><Link href={folderHref(course.path)}><FaArrowLeft aria-hidden="true" /><span>{course.name}</span></Link></div>
          </nav>
        )}
        <nav aria-label={course ? course.name : contents}>{course ? shelf(course, false) : reading(title)}</nav>
        <div className="hub-foot"><div className="hub-item"><Link href={`/${lang}`}><FaArrowLeft aria-hidden="true" /><span>{t({ en: 'Back to the portfolio', id: 'Kembali ke portofolio' })}</span></Link></div></div>
      </div>

      <div className="book-content">
        <h1 className="sr-only">{title}</h1>
        {(library || place.chapter > 0) && (
          <nav className="hub-trail" aria-label={t({ en: 'Location', id: 'Lokasi' })}>
            {library && <Link href={base}>{t({ en: 'Home', id: 'Beranda' })}</Link>}
            {trail.map((folder) => <Link key={folder.path} href={folderHref(folder.path)}>{folder.name}</Link>)}
            {place.chapter > 0 && <a href="#">{title}</a>}
          </nav>
        )}
        <section data-chapter={0} data-title={title} hidden={place.chapter !== 0}>
          <p className="learn-title">{title}</p>
          <Content html={intro} />
        </section>
        {chapters.map((chapter, i) => <section key={chapter.id} data-chapter={i + 1} data-title={chapter.title} hidden={place.chapter !== i + 1}><Content html={chapter.html} /></section>)}
        <nav className="book-turn" aria-label={t({ en: 'Chapters', id: 'Pindah bab' })}>
          {previous && <a href={`#${previous.id}`} rel="prev"><span><FaArrowLeft aria-hidden="true" />{t({ en: 'Previous', id: 'Sebelumnya' })}</span>{previous.title}</a>}
          {next && <a href={`#${next.id}`} rel="next"><span>{t({ en: 'Next', id: 'Berikutnya' })}<FaArrowRight aria-hidden="true" /></span>{next.title}</a>}
        </nav>
      </div>
    </div>
  )
}
