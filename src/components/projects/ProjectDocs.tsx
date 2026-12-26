import type { ReactElement } from 'react'
import { diagrams } from '../../data/diagrams'
import type { Lang } from '../../lib/i18n'
import { ProjectDiagram } from './ProjectDiagram'

/** Diagram below a project's introduction, in both layouts. */
export function ProjectDocs({ slug, title, lang }: { slug: string; title: string; lang: Lang }): ReactElement {
  const id = lang === 'id'
  const diagram = diagrams[slug]
  return (
    <div className="project-docs">
      {diagram && (
        <section aria-labelledby="project-diagram">
          <h2 id="project-diagram">{id ? 'Stack dan cara kerja' : 'Stack and how it works'}</h2>
          <ProjectDiagram diagram={diagram} title={title} lang={lang} />
        </section>
      )}
    </div>
  )
}
