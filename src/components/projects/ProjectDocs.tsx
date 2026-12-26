import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { ReactElement } from 'react'
import { diagrams } from '../../data/diagrams'
import type { Lang } from '../../lib/i18n'
import { ProjectDiagram } from './ProjectDiagram'
import { ReadmePanel } from './ReadmePanel'

/** Snapshot of the repository's README; scripts/sync-readmes.mjs writes these files from GitHub's sanitised HTML. */
function readReadme(slug: string): string | null {
  const file = join(process.cwd(), 'src/content/readmes', `${slug}.html`)
  return existsSync(file) ? readFileSync(file, 'utf8') : null
}

/** Diagram and README below a project's introduction, in both layouts. */
export function ProjectDocs({ slug, title, lang }: { slug: string; title: string; lang: Lang }): ReactElement {
  const id = lang === 'id'
  const diagram = diagrams[slug]
  const readme = readReadme(slug)
  return (
    <div className="project-docs">
      {diagram && (
        <section aria-labelledby="project-diagram">
          <h2 id="project-diagram">{id ? 'Stack dan cara kerja' : 'Stack and how it works'}</h2>
          <ProjectDiagram diagram={diagram} title={title} lang={lang} />
        </section>
      )}
      {readme && (
        <section aria-labelledby="project-readme">
          <h2 id="project-readme">README</h2>
          {!id && <p className="readme-lang">From the project repository, in Indonesian.</p>}
          <ReadmePanel more={id ? 'Tampilkan semua' : 'Show all'} less={id ? 'Ringkas' : 'Show less'}>
            <article className="readme-content" lang="id" dangerouslySetInnerHTML={{ __html: readme }} />
          </ReadmePanel>
        </section>
      )}
    </div>
  )
}
