import { createHmac, timingSafeEqual } from 'node:crypto'

/** Lowercase words joined by hyphens, in folders if wanted: `semester-1/matematika-diskrit/graf`. */
const NAME = /^[a-z0-9]+(?:[-/][a-z0-9]+)*$/
const CODE_LENGTH = 24

/** 96-bit code that only the holder of the secret can compute; `scope` keeps codes for notes, pictures, PDFs, and sessions apart. */
export const sign = (secret: string, scope: 'note' | 'file' | 'session', value: string): string =>
  createHmac('sha256', secret).update(`${scope}:${value}`).digest('hex').slice(0, CODE_LENGTH)

export function safeEqual(a: string, b: string): boolean {
  const hash = (s: string): Buffer => createHmac('sha256', 'compare').update(s).digest()
  return timingSafeEqual(hash(a), hash(b))
}

export const isNoteName = (name: string): boolean => NAME.test(name)

/** `aljabar-linear` -> `aljabar-linear-<code>` */
export const noteSlug = (secret: string, name: string): string => `${name}-${sign(secret, 'note', name)}`

/** The note a link opens, or null when its code does not match. */
export function noteFromSlug(secret: string, slug: string): string | null {
  const name = slug.slice(0, -(CODE_LENGTH + 1))
  return isNoteName(name) && safeEqual(slug, noteSlug(secret, name)) ? name : null
}
