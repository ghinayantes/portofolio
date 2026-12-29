'use client'

import { useEffect, useRef, useState, type PointerEvent, type ReactElement, type ReactNode } from 'react'
import Image from 'next/image'
import { CompactBar } from '../CompactBar'
import { LocLink as Link } from '../LocLink'
import { awards, education, organizations, projectSlug, projects, projectsByNewest as byNewest, skills, work } from '../../data/content'
import { localized, pair, type Localized, type Pair } from '../../data/nav'
import { SITE } from '../../data/site'
import { useSettings } from '../../context/Settings'
import { getAvailableProjectLinks } from '../../lib/project-links'
import { splitOrganization } from '../../lib/split-organization'

type SectionId = 'intro' | 'work' | 'skills' | 'projects' | 'organizations' | 'awards' | 'education'
/** What the sticky frame shows while a row is being read. */
type Scene = { id: string; section: SectionId; src: string; caption: Localized; project?: boolean }

const SECTIONS: { id: Exclude<SectionId, 'intro'>; title: Pair }[] = [
  { id: 'work', title: pair('Experience', 'Pengalaman') },
  { id: 'skills', title: pair('Skills', 'Keahlian') },
  { id: 'projects', title: pair('Projects', 'Proyek') },
  { id: 'organizations', title: pair('Organizations', 'Organisasi') },
  { id: 'awards', title: pair('Awards', 'Penghargaan') },
  { id: 'education', title: pair('Education', 'Pendidikan') },
]

/** The strongest facts, right below the introduction; each leads to the section that explains it. */
const HIGHLIGHTS: { to: Exclude<SectionId, 'intro'>; text: Pair }[] = [
  { to: 'awards', text: pair('Top 7 semifinalist at the national LOGICODIX 2026 hackathon', 'Top 7 semifinal hackathon nasional LOGICODIX 2026') },
  { to: 'awards', text: pair('Paragon Scholarship grantee, top 1% of Indonesian students', 'Penerima beasiswa Paragon, top 1% mahasiswa Indonesia') },
  { to: 'awards', text: pair('Gold medal, Indonesia Mathematics Olympiad 2024', 'Medali emas Olimpiade Matematika Indonesia 2024') },
  { to: 'work', text: pair('Teaching assistant for Computational Thinking at ITB', 'Asisten praktikum Berpikir Komputasional di ITB') },
  { to: 'projects', text: pair(`${projects.length} projects, from a 32-bit operating system to an AI-assisted group-buying platform`, `${projects.length} proyek, dari sistem operasi 32-bit sampai platform patungan berbantuan AI`) },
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

const INTRO: Scene = { id: 'intro', section: 'intro', src: '/photo.jpg', caption: SITE.name }
const SCENES: Scene[] = [
  INTRO,
  ...work.map((w, i) => photoScene('work', w.company.en, i, '/photo2.jpg')),
  ...skills.map((s, i): Scene => ({ ...INTRO, id: `skills-${i}`, section: 'skills' })),
  ...byNewest.map((p, i): Scene => ({ id: `projects-${i}`, section: 'projects', src: p.image ?? '/photo.jpg', caption: p.title, project: true })),
  ...organizations.map((o, i) => photoScene('organizations', localized(o.title, 'en'), i, '/photo2.jpg')),
  ...awards.map((a, i) => photoScene('awards', localized(a.title, 'en'), i, '/selfparagon.jpg')),
  ...education.map((e, i) => photoScene('education', localized(e.title, 'en'), i, '/stei.jpg')),
]

/** One picture in the frame. A new one fades in on top once it has loaded, so an interrupted fade never jumps. */
type Layer = { key: number; scene: Scene; ready: boolean }
const FRAME_SIZES = '(max-width: 1023px) 1px, 32rem'
const MAX_LAYERS = 6

/** Compact home: one column to scroll, next to a frame whose picture follows the row being read. */
export function HomeCompact(): ReactElement {
  const { t, lang } = useSettings()
  const id = lang === 'id'
  const root = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(INTRO)
  const [shown, setShown] = useState(INTRO)
  const [layers, setLayers] = useState<Layer[]>([{ key: 0, scene: INTRO, ready: true }])

  const show = (sceneId: string | undefined): void => {
    const next = SCENES.find((s) => s.id === sceneId)
    if (next) setActive(next)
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

  // The picture follows once the row settles, so rows passed in a quick scroll do not flash by.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShown(active)
      setLayers((now) => {
        const top = now[now.length - 1]
        return top.scene.src === active.src ? now : [...now.slice(1 - MAX_LAYERS), { key: top.key + 1, scene: active, ready: false }]
      })
    }, 160)
    return () => window.clearTimeout(timer)
  }, [active])

  const reveal = (key: number): void => setLayers((now) => now.map((l) => (l.key === key ? { ...l, ready: true } : l)))
  const dropBelow = (key: number): void => setLayers((now) => (now.some((l) => l.key === key) ? now.filter((l) => l.key >= key) : now))

  // Pointing at a row previews it. Scrolling under a resting mouse has no movement, so it does not count.
  const onPointerMove = (e: PointerEvent<HTMLDivElement>): void => {
    if (e.pointerType !== 'mouse' || (e.movementX === 0 && e.movementY === 0) || !(e.target instanceof Element)) return
    show(e.target.closest<HTMLElement>('li[data-scene]')?.dataset.scene)
  }

  const at = SCENES.indexOf(active)
  const nearby = [...new Set(SCENES.slice(Math.max(0, at - 2), at + 3).map((s) => s.src))]

  const row = (section: SectionId, index: number, when: string, children: ReactNode) => {
    const sceneId = `${section}-${index}`
    return (
      <li key={sceneId} data-scene={sceneId} data-active={active.id === sceneId}>
        <span className="compact-when">{when}</span>
        <div>{children}</div>
      </li>
    )
  }
  const entry = (title: string, sub: string | undefined, body: ReactNode) => (
    <>
      <h3>{title}</h3>
      {sub && <p>{sub}</p>}
      <div className="compact-desc">{body}</div>
    </>
  )

  const lists: Record<Exclude<SectionId, 'intro'>, ReactNode> = {
    work: work.map((w, i) => row('work', i, t(w.when), entry(t(w.role), t(w.company), <><ul>{w.highlights.map((h) => <li key={h.en}>{t(h)}</li>)}</ul>{w.tech.length > 0 && <p>{w.tech.join(', ')}</p>}</>))),
    skills: skills.map((s, i) => row('skills', i, t(s.title), <p className="compact-skills">{s.items.map((item) => localized(item, lang)).join(', ')}</p>)),
    projects: byNewest.map((p, i) => {
      const sceneId = `projects-${i}`
      const to = `/project/${projectSlug(p)}`
      return (
        <li key={sceneId} id={`compact-project-${projectSlug(p)}`} data-scene={sceneId} data-active={active.id === sceneId} className="compact-project">
          {p.image && (
            <Link to={to} className="compact-thumb" tabIndex={-1} aria-hidden="true">
              <Image src={p.image} alt="" fill sizes="(max-width: 639px) 92vw, 220px" />
            </Link>
          )}
          <div>
            <Link to={to} className="compact-title">{localized(p.title, lang)}</Link>
            <p className="compact-desc">{t(p.desc)}</p>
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
    organizations: organizations.map((o, i) => {
      const { role, organization } = splitOrganization(localized(o.title, lang))
      return row('organizations', i, t(o.when), entry(role, organization, t(o.desc)))
    }),
    awards: awards.map((a, i) => row('awards', i, t(a.meta), entry(localized(a.title, lang), a.org && t(a.org), t(a.desc)))),
    education: education.map((e, i) => row('education', i, t(e.when), entry(localized(e.title, lang), undefined, <>{t(e.desc)}{e.gpa && <><p className="compact-gpa">{t(e.gpa)}</p><p className="compact-links"><Link to="/education#education-transcript-title">{id ? 'Lihat transkrip lengkap' : 'View full transcript'}</Link></p></>}</>))),
  }

  return (
    <div data-home className="compact" ref={root} onPointerMove={onPointerMove}>
      <aside className="compact-side">
        <figure>
          <div className="compact-frame" data-project={shown.project === true}>
            {layers.map(({ key, scene, ready }) => (
              <div key={key} className="compact-layer" data-project={scene.project === true} data-ready={ready} data-first={key === 0} onAnimationEnd={(e) => { if (e.target === e.currentTarget) dropBelow(key) }}>
                <Image src={scene.src} alt="" fill sizes={FRAME_SIZES} priority={key === 0} onLoad={key === 0 ? undefined : () => reveal(key)} />
              </div>
            ))}
            {/* Loads the neighbouring pictures ahead of time */}
            <div className="compact-preload" aria-hidden="true">
              {nearby.map((src) => <Image key={src} src={src} alt="" fill sizes={FRAME_SIZES} />)}
            </div>
          </div>
          <figcaption key={shown.src}>{localized(shown.caption, lang)}</figcaption>
        </figure>
        <nav aria-label={id ? 'Bagian halaman' : 'Page sections'}>
          {SECTIONS.map((s) => <a key={s.id} href={`#compact-${s.id}`} aria-current={active.section === s.id ? 'true' : undefined}>{t(s.title)}</a>)}
        </nav>
      </aside>

      <div className="compact-text">
        <CompactBar />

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
          <ul className="compact-highlights" aria-label={id ? 'Sorotan' : 'Highlights'}>
            {HIGHLIGHTS.map((h) => <li key={h.text.en}><a href={`#compact-${h.to}`}>{t(h.text)}</a></li>)}
          </ul>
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
