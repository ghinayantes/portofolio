import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import 'katex/dist/katex.min.css'
import { Book } from '../../../../components/learn/Book'
import { noteTree, splitChapters } from '../../../../lib/learn-book'
import { isOwner, learnConfig, listNotes, readNote, type Note } from '../../../../lib/learn'
import { noteFromSlug } from '../../../../lib/learn-links'

type Props = { params: Promise<{ lang: string; slug: string[] }> }

export const dynamic = 'force-dynamic'

async function load({ params }: Props): Promise<Note | null> {
  const secret = learnConfig()?.secret
  const name = secret ? noteFromSlug(secret, (await params).slug.join('/')) : null
  return secret && name ? readNote(name, secret) : null
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const note = await load(props)
  return { ...(note ? { title: note.title } : {}), robots: { index: false, follow: false } }
}

export default async function NotePage(props: Props) {
  const config = learnConfig()
  // Only the owner sees the other notes; whoever has a link sees that note alone.
  const [note, notes] = await Promise.all([load(props), config && isOwner(config).then((owner) => (owner ? listNotes(config.secret) : null)).catch(() => null)])
  if (!note) notFound()
  const slug = (await props.params).slug.join('/')
  return <Book key={slug} title={note.title} pdf={note.pdf} {...splitChapters(note.html)} {...(notes ? { library: { root: noteTree(notes), current: slug } } : {})} />
}
