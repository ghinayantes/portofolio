'use client'

import { useEffect, useRef, useState, type PointerEvent, type ReactElement, type ReactNode } from 'react'
import Image from 'next/image'
import { LocLink as Link } from '../LocLink'
import { awards, education, organizations, projectSlug, projects, work } from '../../data/content'
import { localized, pair, type Localized, type Pair } from '../../data/nav'
import { SITE } from '../../data/site'
import { useSettings } from '../../context/Settings'
import { getAvailableProjectLinks } from '../../lib/project-links'

type SectionId = 'intro' | 'work' | 'projects' | 'organizations' | 'awards' | 'education'
/** What the sticky frame shows while a row is being read. */
type Scene = { id: string; section: SectionId; src: string; caption: Localized; project?: boolean }

const SECTIONS: { id: Exclude<SectionId, 'intro'>; title: Pair }[] = [
  { id: 'work', title: pair('Experience', 'Pengalaman') },
  { id: 'projects', title: pair('Projects', 'Proyek') },
  { id: 'organizations', title: pair('Organizations', 'Organisasi') },
  { id: 'awards', title: pair('Awards', 'Penghargaan') },
  { id: 'education', title: pair('Education', 'Pendidikan') },
]

/** Row photo by keyword in its English title; rows without a match use the section's fallback. */
const PHOTOS: [keyword: string, src: string][] = [
  ['OSKM', '/oskm2026.jpg'], ['IMPACT', '/impactdiv.jpg'], ['Minangkabau', '/ukmlantik.jpg'], ['STEI-K', '/steik.jpg'],
  ['LOGICODIX', '/group.jpg'], ['Paragon', '/selfparagon.jpg'], ['OMI', '/omi.jpg'], ['SMAN', '/sma.jpg'], ['Institut Teknologi Bandung', '/stei.jpg'],
]
const CAPTIONS = new Map<string, Localized>([
  ...SITE.histories.flatMap((h) => h.chapters.flatMap((c) => (c.photo ? [[c.photo.src, c.photo.caption] as const] : []))),
  ...SITE.gallery.map((g) => [g.src, g.caption] as const),
  ['/group.jpg', 'GroUp'],
])
const photoScene = (section: SectionId, title: string, index: number, fallback: string): Scene => {
  const src = PHOTOS.find(([keyword]) => title.includes(keyword))?.[1] ?? fallback
  return { id: `${section}-${index}`, section, src, caption: CAPTIONS.get(src) ?? title, project: projects.some((p) => p.image === src) }
}

const byNewest = [...projects].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))
const INTRO: Scene = { id: 'intro', section: 'intro', src: '/photo.jpg', caption: SITE.name }
const SCENES: Scene[] = [
  INTRO,
  ...work.map((w, i) => photoScene('work', w.company.en, i, '/photo2.jpg')),
  ...byNewest.map((p, i): Scene => ({ id: `projects-${i}`, section: 'projects', src: p.image ?? '/photo.jpg', caption: p.title, project: true })),
  ...organizations.map((o, i) => photoScene('organizations', localized(o.title, 'en'), i, '/photo2.jpg')),
  ...awards.map((a, i) => photoScene('awards', localized(a.title, 'en'), i, '/selfparagon.jpg')),
  ...education.map((e, i) => photoScene('education', localized(e.title, 'en'), i, '/stei.jpg')),
]

/** Compact home: one column to scroll, next to a frame whose picture follows the row being read. */
export function HomeCompact(): ReactElement {
  const { t, lang, theme, toggleLang, toggleTheme, setView } = useSettings()
  const id = lang === 'id'
  const root = useRef<HTMLDivElement>(null)
  const [{ active, previous }, setShown] = useState({ active: INTRO, previous: INTRO })

  const show = (sceneId: string | undefined): void => {
    const next = SCENES.find((s) => s.id === sceneId)
    if (!next) return
    setShown((now) => (now.active.id === next.id ? now : { active: next, previous: now.active.src === next.src ? now.previous : now.active }))
  }

  useEffect(() => {
    // A thin band across the middle of the screen decides which row is being read.
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting && e.target instanceof HTMLElement) show(e.target.dataset.scene) }),
      { rootMargin: '-45% 0px -54% 0px' },
    )
    root.current?.querySelectorAll('[data-scene]').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  // Pointing at a row previews it. Scrolling under a resting mouse has no movement, so it does not count.
  const onPointerMove = (e: PointerEvent<HTMLDivElement>): void => {
    if (e.pointerType !== 'mouse' || (e.movementX === 0 && e.movementY === 0) || !(e.target instanceof Element)) return
    show(e.target.closest<HTMLElement>('li[data-scene]')?.dataset.scene)
  }

  const next = SCENES[SCENES.indexOf(active) + 1]
  const layers = [previous, active, ...(next ? [next] : [])].filter((s, i, all) => all.findIndex((o) => o.src === s.src) === i)

  const row = (section: SectionId, index: number, when: string, children: ReactNode) => {
    const sceneId = `${section}-${index}`
    return (
      <li key={sceneId} data-scene={sceneId} data-active={active.id === sceneId}>
        <span className="compact-when">{when}</span>
        <div>{children}</div>
      </li>
    )
  }
  const more = (title: string, sub: string | null, body: ReactNode) => (
    <details>
      <summary><span><b>{title}</b>{sub && <small>{sub}</small>}</span></summary>
      <div className="compact-more">{body}</div>
    </details>
  )

  const lists: Record<Exclude<SectionId, 'intro'>, ReactNode> = {
    work: work.map((w, i) => row('work', i, t(w.when), more(t(w.role), t(w.company), <ul>{w.highlights.map((h) => <li key={h.en}>{t(h)}</li>)}</ul>))),
    projects: byNewest.map((p, i) => {
      const sceneId = `projects-${i}`
      const to = `/project/${projectSlug(p)}`
      return (
        <li key={sceneId} data-scene={sceneId} data-active={active.id === sceneId} className="compact-project">
          {p.image && (
            <Link to={to} className="compact-thumb" tabIndex={-1} aria-hidden="true">
              <Image src={p.image} alt="" fill sizes="(max-width: 639px) 92vw, 220px" />
            </Link>
          )}
          <div>
            <Link to={to} className="compact-title">{localized(p.title, lang)}</Link>
            <p>{p.date?.slice(0, 4)}{p.date && ', '}{p.tags.map((tag) => localized(tag, lang)).join(', ')}</p>
            <p className="compact-links">
              {getAvailableProjectLinks(p.links.map((l) => localized(l, lang)), p.linkHrefs).map(({ label, href }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer">{label}</a>
              ))}
            </p>
          </div>
        </li>
      )
    }),
    organizations: organizations.map((o, i) => row('organizations', i, t(o.when), more(localized(o.title, lang), null, t(o.desc)))),
    awards: awards.map((a, i) => row('awards', i, t(a.meta), <><b>{localized(a.title, lang)}</b>{a.org && <p>{t(a.org)}</p>}</>)),
    education: education.map((e, i) => row('education', i, t(e.when), <b>{localized(e.title, lang)}</b>)),
  }

  return (
    <div data-home className="compact" ref={root} onPointerMove={onPointerMove}>
      <aside className="compact-side">
        <figure>
          <div className="compact-frame" data-project={active.project === true}>
            {layers.map((s) => (
              <Image key={s.src} src={s.src} alt="" fill sizes="(max-width: 1023px) 1px, 32rem" priority={s === INTRO} data-layer={s.src === active.src ? 'active' : s.src === previous.src ? 'previous' : 'next'} />
            ))}
          </div>
          <figcaption>{localized(active.caption, lang)}</figcaption>
        </figure>
        <nav aria-label={id ? 'Bagian halaman' : 'Page sections'}>
          {SECTIONS.map((s) => <a key={s.id} href={`#compact-${s.id}`} aria-current={active.section === s.id ? 'true' : undefined}>{t(s.title)}</a>)}
        </nav>
      </aside>

      <div className="compact-text">
        <div className="compact-bar">
          <button type="button" onClick={toggleLang} aria-label={id ? 'Ganti ke bahasa Inggris' : 'Switch to Indonesian'}>{id ? 'EN' : 'ID'}</button>
          <button type="button" onClick={(e) => toggleTheme(e.clientX, e.clientY)}>{theme === 'dark' ? (id ? 'Terang' : 'Light') : (id ? 'Gelap' : 'Dark')}</button>
          <button type="button" className="compact-open" onClick={(e) => setView('full', e.currentTarget)}>{id ? 'Buka web lengkap' : 'Open full site'}<span aria-hidden="true">→</span></button>
        </div>

        <header data-scene="intro">
          <Image src="/photo.jpg" alt={id ? 'Potret Ghina Emelia Yantes' : 'Portrait of Ghina Emelia Yantes'} width={900} height={1260} sizes="(max-width: 639px) 18rem, (max-width: 767px) 20rem, 32rem" className="compact-photo" />
          <h1>{SITE.name}</h1>
          <p className="compact-role">{t(SITE.role)}</p>
          <p className="compact-lead">{t(SITE.lead)}</p>
          <p className="compact-links">
            {SITE.contacts.map((c) => (
              <a key={c.key} href={c.href} {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{t(c.label)}</a>
            ))}
            <a href={SITE.cv} download>CV</a>
          </p>
        </header>

        {SECTIONS.map((s) => (
          <section key={s.id} id={`compact-${s.id}`} data-scene={`${s.id}-0`} aria-labelledby={`compact-${s.id}-title`}>
            <h2 id={`compact-${s.id}-title`}>{t(s.title)}</h2>
            <ul>{lists[s.id]}</ul>
          </section>
        ))}
      </div>
    </div>
  )
}
