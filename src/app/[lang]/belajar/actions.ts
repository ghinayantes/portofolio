'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { DEFAULT_LANG, isLang } from '../../../lib/i18n'
import { endSession, learnConfig, startSession } from '../../../lib/learn'
import { safeEqual } from '../../../lib/learn-links'

const WINDOW_MS = 10 * 60_000
const MAX_TRIES = 8
const tries = new Map<string, number[]>()

/** Slows password guessing down. Counts per server instance, so the password itself still has to be long. */
function throttled(ip: string): boolean {
  const now = Date.now()
  if (tries.size > 1000) tries.clear()
  const recent = (tries.get(ip) ?? []).filter((at) => now - at < WINDOW_MS)
  tries.set(ip, [...recent, now].slice(-MAX_TRIES - 1))
  return recent.length >= MAX_TRIES
}

const home = (form: FormData): string => {
  const lang = form.get('lang')
  return `/${typeof lang === 'string' && isLang(lang) ? lang : DEFAULT_LANG}/belajar`
}

export async function signIn(form: FormData): Promise<void> {
  const config = learnConfig()
  const password = form.get('password')
  const h = await headers()
  const ip = h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  if (throttled(ip)) redirect(`${home(form)}?error=limit`)
  if (!config || typeof password !== 'string' || !safeEqual(password, config.password)) redirect(`${home(form)}?error=password`)
  tries.delete(ip)
  await startSession(config)
  redirect(home(form))
}

export async function signOut(form: FormData): Promise<void> {
  await endSession()
  redirect(home(form))
}
