import type { Metadata } from 'next'
import { NoteHub } from '../../../components/learn/NoteHub'
import { isOwner, learnConfig, listNotes } from '../../../lib/learn'
import { noteTree } from '../../../lib/learn-book'
import { signIn, signOut } from './actions'

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ error?: string | string[] }> }

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await params).lang === 'id' ? 'Materi belajar' : 'Study notes', robots: { index: false, follow: false } }
}

export default async function LearnIndex({ params, searchParams }: Props) {
  const { lang } = await params
  const { error } = await searchParams
  const id = lang === 'id'
  const config = learnConfig()
  const title = <h1 className="learn-title">{id ? 'Materi belajar' : 'Study notes'}</h1>

  if (!config || !(await isOwner(config))) {
    return (
      <div className="learn">
        {title}
        {config ? (
          <form action={signIn} className="learn-form">
            <input type="hidden" name="lang" value={lang} />
            <label htmlFor="learn-password">{id ? 'Kata sandi' : 'Password'}</label>
            <input id="learn-password" name="password" type="password" autoComplete="current-password" required aria-describedby={error ? 'learn-error' : undefined} />
            {error && <p id="learn-error" role="alert">{error === 'limit' ? (id ? 'Terlalu banyak percobaan. Coba lagi 10 menit lagi.' : 'Too many attempts. Try again in 10 minutes.') : (id ? 'Kata sandi salah.' : 'Wrong password.')}</p>}
            <button type="submit">{id ? 'Masuk' : 'Sign in'}</button>
          </form>
        ) : <p className="learn-info">{id ? 'Halaman ini belum diatur.' : 'This page is not set up yet.'}</p>}
      </div>
    )
  }

  const list = await listNotes(config.secret).catch(() => null)
  const leave = (
    <form action={signOut}>
      <input type="hidden" name="lang" value={lang} />
      <button type="submit" className="learn-out">{id ? 'Keluar' : 'Sign out'}</button>
    </form>
  )
  if (list && list.notes.length + list.folders.length > 0) return <NoteHub root={noteTree(list)} signOut={leave} />

  return (
    <div className="learn">
      {title}
      {list === null && <p role="alert">{id ? 'Materi tidak bisa diambil dari GitHub. Periksa apakah token masih berlaku.' : 'Could not load the notes from GitHub. Check that the token is still valid.'}</p>}
      {list?.notes.length === 0 && <p>{id ? 'Belum ada materi. Tambahkan file .md di repo belajar.' : 'No notes yet. Add a .md file to the belajar repository.'}</p>}
      {leave}
    </div>
  )
}
