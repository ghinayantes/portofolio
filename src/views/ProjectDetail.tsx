'use client'

import Image from 'next/image'
import type { ReactElement, ReactNode } from 'react'
import { CompactBar } from '../components/CompactBar'
import { LocLink as Link } from '../components/LocLink'
import { useSettings } from '../context/Settings'
import { projectSlug, projectsByNewest, type Project } from '../data/content'
import { localized } from '../data/nav'
import { getAvailableProjectLinks } from '../lib/project-links'

type ImageSize = readonly [width: number, height: number]

/** A project page in the layout the visitor is using; `children` is the full-site version and `docs` closes both. */
export function ProjectDetail({ slug, imageSize, docs, children }: { slug: string; imageSize?: ImageSize; docs: ReactNode; children: ReactNode }): ReactElement {
  const { view } = useSettings()
  const project = projectsByNewest.find((p) => projectSlug(p) === slug)
  return view === 'compact' && project ? <ProjectCompact project={project} imageSize={imageSize} docs={docs} /> : <><div className="project-full">{children}</div>{docs}</>
}

/** Compact project page: the picture stays beside the text, as on the compact home. */
function ProjectCompact({ project, imageSize = [1600, 1000], docs }: { project: Project; imageSize?: ImageSize; docs: ReactNode }): ReactElement {
  const { lang } = useSettings()
  const id = lang === 'id'
  const slug = projectSlug(project)
  const index = projectsByNewest.indexOf(project)
  const neighbours = [
    { label: id ? 'Sebelumnya' : 'Previous', project: projectsByNewest[index - 1] },
    { label: id ? 'Berikutnya' : 'Next', project: projectsByNewest[index + 1] },
  ]
  const links = getAvailableProjectLinks(project.links.map((l) => localized(l, lang)), project.linkHrefs)
  return (
    <div className="compact compact-detail">
      <div className="compact-top">
        {/* Lands on this project's row in the list, not at the top of the page */}
        <Link to={`#compact-project-${slug}`} className="compact-back" aria-label={id ? 'Kembali ke daftar proyek' : 'Back to the project list'}>
          <span aria-hidden="true">←</span><span className="compact-back__label">{id ? 'Semua proyek' : 'All projects'}</span>
        </Link>
        <CompactBar />
      </div>
      {project.image && (
        <div className="compact-shot">
          <Image src={project.image} alt={id ? `Tampilan proyek ${localized(project.title, lang)}` : `${localized(project.title, lang)} project preview`} width={imageSize[0]} height={imageSize[1]} sizes="(max-width: 1023px) 92vw, 48rem" priority />
        </div>
      )}
      <article>
        <h1>{localized(project.title, lang)}</h1>
        {project.date && <p className="compact-role">{project.date.slice(0, 4)}</p>}
        <p className="compact-lead">{localized(project.desc, lang)}</p>
        <p className="compact-tags">{project.tags.map((tag) => localized(tag, lang)).join(', ')}</p>
        {links.length > 0 && (
          <p className="compact-links">
            {links.map(({ label, href }) => <a key={label} href={href} target="_blank" rel="noopener noreferrer">{label}</a>)}
          </p>
        )}
        <nav className="compact-next" aria-label={id ? 'Proyek lain' : 'Other projects'}>
          {neighbours.map(({ label, project: other }) => other && (
            <Link key={label} to={`/project/${projectSlug(other)}`}><small>{label}</small><span className="compact-title">{localized(other.title, lang)}</span></Link>
          ))}
        </nav>
      </article>
      {docs}
    </div>
  )
}
