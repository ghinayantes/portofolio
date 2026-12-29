import 'server-only'
import { cache } from 'react'
import { cookies } from 'next/headers'
import katex from 'katex'
import { isNoteName, noteSlug, safeEqual, sign } from './learn-links'

/**
 * Study notes: Markdown files in a private GitHub repository, so nothing about them is stored in this public one.
 * Environment: LEARN_TOKEN (GitHub token, read-only, that repository only), LEARN_SECRET (signs links; changing it
 * revokes every link), LEARN_PASSWORD (opens the owner's list).
 */
const API = 'https://api.github.com/repos/ghinayantes/belajar'
const COOKIE = 'learn-session'
const SESSION_DAYS = 30
const FILE_TYPES: Record<string, string> = { pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp' }

type Config = { token: string; secret: string; password: string }
/** `pdf` is the address of the complete document: a PDF in the repository with the same name as the note. */
export type Note = { title: string; html: string; pdf?: string }

export function learnConfig(): Config | null {
  const { LEARN_TOKEN: token, LEARN_SECRET: secret, LEARN_PASSWORD: password } = process.env
  return token && secret && password ? { token, secret, password } : null
}

/** Never cached, so an edited, renamed, or deleted note takes effect at once. Null when the file does not exist. */
async function github(path: string, accept: string, method: 'GET' | 'HEAD' = 'GET'): Promise<Response | null> {
  const config = learnConfig()
  if (!config) return null
  const res = await fetch(`${API}${path}`, { method, cache: 'no-store', headers: { Accept: accept, Authorization: `Bearer ${config.token}`, 'User-Agent': 'portfolio-notes' } })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Notes repository answered ${res.status}`)
  return res
}

/** Every note and folder in the repository, empty folders included; names are paths such as `kuliah/semester-1/matematika-i/turunan`. */
export async function listNotes(secret: string): Promise<{ notes: { name: string; slug: string }[]; folders: string[] }> {
  const res = await github('/git/trees/HEAD?recursive=1', 'application/vnd.github+json')
  const body: unknown = res ? await res.json() : null
  // GitHub answers 404 for a private repository the token cannot read.
  if (typeof body !== 'object' || body === null || !('tree' in body) || !Array.isArray(body.tree)) throw new Error('Notes repository is not readable')
  const notes: { name: string; slug: string }[] = []
  const folders: string[] = []
  for (const file of body.tree as unknown[]) {
    if (typeof file !== 'object' || file === null || !('path' in file) || typeof file.path !== 'string' || !('type' in file)) continue
    const name = file.path.replace(/\.md$/, '')
    if (!isNoteName(name)) continue
    if (name !== file.path) notes.push({ name, slug: noteSlug(secret, name) })
    else if (file.type === 'tree' && !name.split('/').includes('gambar')) folders.push(name)
  }
  return { notes, folders }
}

const RAW = 'application/vnd.github.raw+json'
const decode = (s: string): string => s.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&')
const encodePath = (path: string): string => path.split('/').map(encodeURIComponent).join('/')
const contents = (path: string): string => `/contents/${encodePath(path)}`
const fileUrl = (secret: string, path: string): string => `/api/belajar/${sign(secret, 'file', path)}/${encodePath(path)}`

/** GitHub's sanitised HTML, adapted to this site: readable headings, formulas, signed pictures, and working links. */
function adapt(source: string, name: string, secret: string): Note {
  const folder = name.slice(0, name.lastIndexOf('/') + 1)
  let title = name.slice(folder.length).replaceAll('-', ' ')
  let html = source.replace(/^[\s\S]*?<article[^>]*>/, '').replace(/<\/article>[\s\S]*$/, '')
  html = html.replace(/<div class="markdown-heading"[^>]*><h(\d)[^>]*>([\s\S]*?)<\/h\1><a id="([^"]*)"[^>]*>[\s\S]*?<\/a><\/div>/g, (_, level: string, text: string, id: string) => `<h${level} id="${id}" data-level="${level}">${text}</h${level}>`)
  // The first top-level heading is the page title.
  html = html.replace(/<h1 [^>]*>([\s\S]*?)<\/h1>/, (_, text: string) => {
    title = decode(text.replace(/<[^>]+>/g, '')).trim() || title
    return ''
  })
  html = html.replace(/<\/?markdown-accessiblity-table>/g, '').replace(/<table>[\s\S]*?<\/table>/g, (table) => `<div class="readme-table" tabindex="0">${table}</div>`)
  html = html.replace(/<a [^>]*>(\s*<img [^>]*>\s*)<\/a>/g, '$1')
  html = html.replace(/<img ([^>]*?)src="([^"]*)"/g, (tag, before: string, src: string) => {
    const file = src.match(/^(?:\.\/)?gambar\/([^/?#]+)$/)?.[1]
    return file ? `<img loading="lazy" ${before}src="${fileUrl(secret, `${folder}gambar/${decodeURIComponent(decode(file))}`)}"` : tag
  })
  html = html.replace(/<a ([^>]*?)href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (_, _before: string, href: string, text: string) => {
    if (href.startsWith('#')) return `<a href="#user-content-${href.slice(1)}">${text}</a>`
    // A link to another file in the repository would hand its reader a second note, so only its text stays.
    return /^(?:https?|mailto):/i.test(href) ? `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>` : text
  })
  html = html.replace(/<math-renderer class="js-(display|inline)-math"[^>]*>([\s\S]*?)<\/math-renderer>/g, (_, mode: string, body: string) => {
    // GitHub escapes "<" twice inside formulas.
    const tex = decode(decode(body)).trim().replace(/^\${1,2}|\${1,2}$/g, '')
    return katex.renderToString(tex, { displayMode: mode === 'display', throwOnError: false })
  })
  return { title, html }
}

export const readNote = cache(async (name: string, secret: string): Promise<Note | null> => {
  const file = `${name}.pdf`
  const [res, pdf] = await Promise.all([github(contents(`${name}.md`), 'application/vnd.github.html'), github(contents(file), RAW, 'HEAD')])
  if (!res) return null
  const note = adapt(await res.text(), name, secret)
  return pdf ? { ...note, pdf: fileUrl(secret, file) } : note
})

/** A picture from a `gambar` folder or the PDF of a note, for a link made by `adapt` or `readNote`. */
export async function readFile(code: string, path: string): Promise<Response | null> {
  const config = learnConfig()
  if (!config || !safeEqual(code, sign(config.secret, 'file', path)) || path.split('/').some((part) => part === '' || part === '.' || part === '..')) return null
  const type = FILE_TYPES[path.split('.').pop()?.toLowerCase() ?? '']
  if (!type) return null
  const res = await github(contents(path), RAW)
  return res && new Response(res.body, { headers: { 'Content-Type': type, 'Cache-Control': 'private, max-age=300', 'X-Robots-Tag': 'noindex' } })
}

/** Sessions depend on the password too, so changing it signs every device out. */
const sessionCode = ({ secret, password }: Config, expires: string): string => sign(secret, 'session', `${expires}:${password}`)

export async function isOwner(config: Config): Promise<boolean> {
  const [expires = '', code = ''] = ((await cookies()).get(COOKIE)?.value ?? '').split('.')
  return Number(expires) > Date.now() && safeEqual(code, sessionCode(config, expires))
}

export async function startSession(config: Config): Promise<void> {
  const maxAge = SESSION_DAYS * 86_400
  const expires = String(Date.now() + maxAge * 1000)
  ;(await cookies()).set(COOKIE, `${expires}.${sessionCode(config, expires)}`, { httpOnly: true, secure: true, sameSite: 'strict', path: '/', maxAge })
}

export const endSession = async (): Promise<void> => { (await cookies()).delete(COOKIE) }
