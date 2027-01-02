'use client'

import { useEffect, useRef, useState, type MouseEvent, type ReactElement, type ReactNode } from 'react'
import type { IconType } from 'react-icons'
import { FaArrowLeft, FaArrowRight, FaBars, FaBookOpen, FaBrain, FaChartColumn, FaChevronRight, FaCode, FaCubes, FaDatabase, FaDiagramProject, FaFileLines, FaFolder, FaGlobe, FaGraduationCap, FaHouse, FaLayerGroup, FaMagnifyingGlass, FaMicrochip, FaMoon, FaPenRuler, FaSquareRootVariable, FaSun, FaTerminal } from 'react-icons/fa6'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useSettings } from '../../context/Settings'
import { SITE } from '../../data/site'
import { allNotes, countNotes, filterFolder, folderTrail, noteKey, readRecent, type NoteFolder } from '../../lib/learn-book'
import { CopyLink } from './CopyLink'
import { NoteTitle } from './NoteTitle'

type Note = NoteFolder['notes'][number]
type Group = { folder: NoteFolder; cards: NoteFolder[] }

const WIDE = '(min-width: 1080px)'

const ICONS: [RegExp, IconType][] = [
  [/literasi-data|inteligensi|data-ai/, FaBrain],
  [/probabilitas|statistika/, FaChartColumn],
  [/basis-data/, FaDatabase],
  [/aljabar|matematika|kalkulus/, FaSquareRootVariable],
  [/algoritma|pemrograman-\d|objek/, FaCode],
  [/organisasi|arsitektur/, FaMicrochip],
  [/sistem-operasi/, FaTerminal],
  [/logika|diskrit/, FaDiagramProject],
  [/perangkat-lunak/, FaCubes],
  [/desain/, FaPenRuler],
  [/web/, FaGlobe],
  [/semester/, FaLayerGroup],
  [/^kuliah$/, FaGraduationCap],
]
const iconOf = (path: string): IconType => ICONS.find(([name]) => name.test(path.split('/').at(-1) ?? ''))?.[1] ?? FaFolder

/** Semesters whose remaining courses are left out of the archive on purpose. */
const INCOMPLETE = ['kuliah/semester-1']

/** A folder that only holds folders of folders, such as the one with all semesters. */
const isShelf = (folder: NoteFolder): boolean => folder.notes.length === 0 && folder.folders.some((child) => child.folders.length > 0 && child.notes.length === 0)

/** The owner's start page: folders in a sidebar, search on top, and cards for each course. `?folder=` holds the open folder. */
export function NoteHub({ root, signOut }: { root: NoteFolder; signOut: ReactNode }): ReactElement {
  const { lang, theme, toggleTheme, toggleLang, t } = useSettings()
  const trail = folderTrail(root, useSearchParams().get('folder') ?? '')
  const folder = trail.at(-1)
  const [query, setQuery] = useState('')
  // Undefined: open on wide screens, closed on narrow ones.
  const [sidebar, setSidebar] = useState<boolean | undefined>(undefined)
  const [branches, setBranches] = useState<Record<string, boolean>>({})
  const [recent, setRecent] = useState<string[]>([])
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => setRecent(readRecent()), [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') { setQuery(''); if (!window.matchMedia(WIDE).matches) setSidebar(undefined) }
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || (e.target instanceof Element && e.target.closest('input'))) return
      e.preventDefault()
      input.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const base = `/${lang}/belajar`
  const hrefOf = (path: string): string => (path ? `${base}?folder=${path}` : base)
  // The whole tree is already here, so a folder opens without asking the server again.
  const go = (path: string) => (e: MouseEvent): void => {
    if (!window.matchMedia(WIDE).matches) setSidebar(undefined)
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    setQuery('')
    if (path) setBranches((all) => ({ ...all, [path]: true }))
    if (path !== (folder?.path ?? '')) window.history.pushState(null, '', hrefOf(path))
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const notes = allNotes(root)
  const opened = recent.flatMap((key) => notes.filter(({ note }) => noteKey(note.slug) === key))
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const found = words.length > 0 ? filterFolder(root, words) : null
  const amount = (n: number): string => (n === 0 ? t({ en: 'No notes yet', id: 'Belum ada materi' }) : `${n} ${t({ en: n === 1 ? 'note' : 'notes', id: 'materi' })}`)
  const studies = root.folders.filter((top) => !isShelf(top))
  const groups: Group[] = root.folders.filter(isShelf).flatMap((top) => top.folders).filter((group) => countNotes(group) > 0).map((group) => ({ folder: group, cards: group.folders.filter((card) => countNotes(card) > 0) }))
  const own = t({ en: 'Independent study', id: 'Belajar mandiri' })
  const courses = groups.reduce((sum, { cards }) => sum + cards.length, 0)
  const lectures = groups.reduce((sum, group) => sum + countNotes(group.folder), 0)
  const total = countNotes(root)

  const rows = (list: Note[]): ReactElement => (
    <ul className="hub-rows">
      {list.map(({ title, slug }) => (
        <li key={slug} className="note-row">
          <Link href={`${base}/${slug}`} prefetch={false}><FaFileLines aria-hidden="true" /><NoteTitle>{title}</NoteTitle></Link>
          <CopyLink path={`${base}/${slug}`} label={t({ en: 'Copy link', id: 'Salin link' })} done={t({ en: 'Copied', id: 'Tersalin' })} failed={t({ en: 'Copy failed', id: 'Gagal menyalin' })} />
        </li>
      ))}
    </ul>
  )
  const cards = (list: NoteFolder[]): ReactElement => (
    <ul className="hub-cards">
      {list.map((item) => {
        const Icon = iconOf(item.path)
        return (
          <li key={item.path}>
            <a href={hrefOf(item.path)} onClick={go(item.path)} className="hub-card">
              <span className="hub-cover"><Icon aria-hidden="true" /></span>
              <strong>{item.name}</strong>
              <small>{amount(countNotes(item))}<FaArrowRight aria-hidden="true" /></small>
            </a>
          </li>
        )
      })}
    </ul>
  )
  /** The notes of a folder, then those of the folders inside it, each under its name. */
  const shelf = (item: NoteFolder, name: string): ReactElement => (
    <div key={item.path || 'top'}>
      {item.notes.length > 0 && <section className="hub-section">{name && <h2>{name}</h2>}{rows(item.notes)}</section>}
      {item.folders.map((child) => shelf(child, name ? `${name} › ${child.name}` : child.name))}
    </div>
  )
  const branch = (item: NoteFolder, depth: number): ReactElement => {
    const Icon = iconOf(item.path)
    const children = item.notes.length > 0 ? [] : item.folders
    const open = children.length > 0 && (branches[item.path] ?? (depth === 0 || trail.includes(item)))
    return (
      <li key={item.path}>
        <div className="hub-item" data-current={(item === folder && !found) || undefined}>
          <a href={hrefOf(item.path)} onClick={go(item.path)} aria-current={item === folder && !found ? 'page' : undefined}>{depth < 2 && <Icon aria-hidden="true" />}<span>{item.name}</span></a>
          {children.length > 0 && <button type="button" className="book-toggle" aria-expanded={open} aria-label={`${t({ en: 'Folders in', id: 'Isi folder' })} ${item.name}`} onClick={() => setBranches((all) => ({ ...all, [item.path]: !open }))}><FaChevronRight aria-hidden="true" /></button>}
        </div>
        {open && <ul>{children.map((child) => branch(child, depth + 1))}</ul>}
      </li>
    )
  }
  const stat = (Icon: IconType, label: string, value: number, caption: string): ReactElement => (
    <div><dt><Icon aria-hidden="true" />{label}</dt><dd><strong>{value}</strong>{caption}</dd></div>
  )

  return (
    <div className="book hub" data-sidebar={sidebar === undefined ? undefined : sidebar ? 'open' : 'closed'} data-lenis-prevent>
      <div className="book-bar">
        <button type="button" aria-label={t({ en: 'Menu', id: 'Menu' })} aria-controls="hub-sidebar" onClick={() => setSidebar((open) => !(open ?? window.matchMedia(WIDE).matches))}><FaBars aria-hidden="true" /></button>
        <Link href={`/${lang}`} className="book-home" aria-label={t({ en: 'Back to the portfolio', id: 'Kembali ke portofolio' })} title={t({ en: 'Back to the portfolio', id: 'Kembali ke portofolio' })}>G.</Link>
        <form role="search" className="hub-search" onSubmit={(e) => { e.preventDefault(); input.current?.blur() }}>
          <FaMagnifyingGlass aria-hidden="true" />
          <input ref={input} type="search" value={query} onChange={(e) => { setQuery(e.target.value); window.scrollTo({ top: 0, behavior: 'instant' }) }} placeholder={t({ en: 'Search notes…', id: 'Cari materi…' })} aria-label={t({ en: 'Find a note', id: 'Cari materi' })} />
        </form>
        <button type="button" aria-label={t({ en: 'Switch to Indonesian', id: 'Ganti ke bahasa Inggris' })} onClick={toggleLang}>{lang === 'id' ? 'EN' : 'ID'}</button>
        <button type="button" aria-label={t({ en: 'Change theme', id: 'Ganti tema' })} onClick={(e) => toggleTheme(e.clientX, e.clientY)}>{theme === 'dark' ? <FaSun aria-hidden="true" /> : <FaMoon aria-hidden="true" />}</button>
      </div>

      <div id="hub-sidebar" className="book-sidebar">
        <nav aria-label={t({ en: 'Folders', id: 'Folder materi' })}>
          <ul>
            <li><div className="hub-item" data-current={(!folder && !found) || undefined}><a href={base} onClick={go('')} aria-current={!folder && !found ? 'page' : undefined}><FaHouse aria-hidden="true" /><span>{t({ en: 'Home', id: 'Beranda' })}</span></a></div></li>
            {root.folders.map((top) => branch(top, 0))}
          </ul>
        </nav>
        {opened.length > 0 && (
          <nav aria-labelledby="hub-recent">
            <p id="hub-recent">{t({ en: 'Last opened', id: 'Terakhir dibuka' })}</p>
            <ul>{opened.map(({ note }) => <li key={note.slug}><div className="hub-item"><Link href={`${base}/${note.slug}`} prefetch={false} title={note.title}><FaFileLines aria-hidden="true" /><NoteTitle>{note.title}</NoteTitle></Link></div></li>)}</ul>
          </nav>
        )}
        <div className="hub-foot">
          <div className="hub-item"><Link href={`/${lang}`}><FaArrowLeft aria-hidden="true" /><span>{t({ en: 'Back to the portfolio', id: 'Kembali ke portofolio' })}</span></Link></div>
          {signOut}
        </div>
      </div>

      <div className="hub-main">
        <p className="sr-only" role="status">{found ? amount(countNotes(found)) : ''}</p>
        {found ? (
          <>
            <h1 className="learn-title">{t({ en: 'Search results', id: 'Hasil pencarian' })}</h1>
            <p className="learn-info">{countNotes(found) > 0 ? `${amount(countNotes(found))} · “${query.trim()}”` : t({ en: 'No notes match. Try another word.', id: 'Tidak ada materi yang cocok. Coba kata lain.' })}</p>
            {shelf(found, '')}
          </>
        ) : folder ? (
          <>
            <nav className="hub-trail" aria-label={t({ en: 'Location', id: 'Lokasi' })}><a href={base} onClick={go('')}>{t({ en: 'Home', id: 'Beranda' })}</a>{trail.slice(0, -1).map((step) => <a key={step.path} href={hrefOf(step.path)} onClick={go(step.path)}>{step.name}</a>)}</nav>
            <h1 className="learn-title">{folder.name}</h1>
            <p className="learn-info">{amount(countNotes(folder))}</p>
            {INCOMPLETE.includes(folder.path) && <p className="learn-info">{t({ en: 'The other courses from this semester are not in the archive because they are less relevant and not essential to keep.', id: 'Mata kuliah lain di semester ini tidak dimasukkan ke arsip karena kurang relevan dan tidak terlalu penting untuk disimpan.' })}</p>}
            {folder.notes.length > 0 ? shelf(folder, '') : <section className="hub-section">{cards(folder.folders)}</section>}
          </>
        ) : (
          <>
            <header className="hub-hello">
              <h1 className="learn-title">{t({ en: 'Hello', id: 'Halo' })}, {SITE.name.split(' ')[0]}!</h1>
              <p className="learn-info">{opened.length > 0 ? t({ en: 'Pick up where you left off, or choose a course.', id: 'Lanjutkan materi terakhir, atau pilih mata kuliah.' }) : t({ en: 'Choose a course to start.', id: 'Pilih mata kuliah untuk mulai.' })}</p>
            </header>
            <dl className="hub-stats">
              {stat(FaBookOpen, t({ en: 'All notes', id: 'Semua materi' }), total, t({ en: 'ready to read', id: 'siap dibaca' }))}
              {stat(FaGraduationCap, t({ en: 'Courses', id: 'Mata kuliah' }), courses, t({ en: 'with notes', id: 'sudah terisi' }))}
              {stat(FaLayerGroup, t({ en: 'Lectures', id: 'Kuliah' }), lectures, t({ en: 'notes', id: 'materi' }))}
              {stat(FaBrain, own, total - lectures, t({ en: 'notes', id: 'materi' }))}
            </dl>
            {opened.length > 0 && (
              <section className="hub-section">
                <h2>{t({ en: 'Continue reading', id: 'Lanjutkan membaca' })}</h2>
                <ul className="hub-resume">{opened.slice(0, 3).map(({ note, folder: place }) => <li key={note.slug}><Link href={`${base}/${note.slug}`} prefetch={false}><small>{place.name || own}</small><strong>{note.title}</strong><FaArrowRight aria-hidden="true" /></Link></li>)}</ul>
              </section>
            )}
            {groups.map((group) => <section key={group.folder.path} className="hub-section"><h2><a href={hrefOf(group.folder.path)} onClick={go(group.folder.path)}>{group.folder.name}</a></h2>{cards(group.cards)}</section>)}
            {(studies.length > 0 || root.notes.length > 0) && <section className="hub-section"><h2>{own}</h2>{studies.length > 0 && cards(studies)}{root.notes.length > 0 && rows(root.notes)}</section>}
          </>
        )}
        <p className="hub-hint">{t({ en: 'Anyone with the link to a note can read it. Only you can see this page.', id: 'Siapa pun yang punya link sebuah materi bisa membacanya. Halaman ini hanya terlihat olehmu.' })}</p>
      </div>
    </div>
  )
}
