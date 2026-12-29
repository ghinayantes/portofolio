import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import 'katex/dist/katex.min.css'
import { learnConfig, readNote, type Note } from '../../../../lib/learn'
import { noteFromSlug } from '../../../../lib/learn-links'

type Props = { params: Promise<{ lang: string; slug: string }> }

export const dynamic = 'force-dynamic'

async function load({ params }: Props): Promise<Note | null> {
  const secret = learnConfig()?.secret
  const name = secret ? noteFromSlug(secret, (await params).slug) : null
  return secret && name ? readNote(name, secret) : null
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const note = await load(props)
  return { ...(note ? { title: note.title } : {}), robots: { index: false, follow: false } }
}

export default async function NotePage(props: Props) {
  const note = await load(props)
  if (!note) notFound()
  return (
    <div className="learn">
      <h1 className="learn-title">{note.title}</h1>
      <article className="readme-content" lang="id" dangerouslySetInnerHTML={{ __html: note.html }} />
    </div>
  )
}
