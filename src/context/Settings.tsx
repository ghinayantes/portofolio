'use client'

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { usePathname } from 'next/navigation'
import type { Pair } from '../data/nav'
import { switchLangPath } from '../lib/i18n'
import type { Lang } from '../lib/i18n'
import { hasCompactView } from '../lib/view'

type Theme = 'dark' | 'light'
export type View = 'full' | 'compact'
type ViewTransition = { ready: Promise<void>; finished: Promise<void>; updateCallbackDone: Promise<void>; skipTransition: () => void }
type DocumentWithViewTransition = Document & { startViewTransition?: (callback: () => void | Promise<void>) => ViewTransition }
type Ctx = { theme: Theme; lang: Lang; t: (p: Pair) => string; toggleTheme: (x?: number, y?: number) => void; toggleLang: () => void; view: View; setView: (next: View, from?: Element, navigate?: () => void) => void }
const pause = (ms: number): Promise<void> => new Promise((resolve) => { window.setTimeout(resolve, ms) })
const SettingsCtx = createContext<Ctx | null>(null)

/** Language comes from the URL (/en, /id). Theme is a data-theme attribute set before paint by the script in layout.tsx. */
export function SettingsProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('light')
  const [view, setViewState] = useState<View>('compact')
  const pathname = usePathname()
  // timer for the theme-animating window (see toggleTheme below)
  const animTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(animTimer.current), [])

  // sync React state with whatever the init script applied
  useEffect(() => {
    setThemeState(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')
    const root = document.documentElement
    // If React had to rebuild the page, <html> lost the attribute, and the full site's header would show above the compact page.
    root.dataset.view ??= hasCompactView(window.location.pathname) ? 'compact' : 'full'
    setViewState(root.dataset.view === 'full' ? 'full' : 'compact')
  }, [])

  // Reaching a page that only the full site has (Back button, 404 links) means the visitor is on the full site from there on.
  useEffect(() => {
    if (hasCompactView(pathname)) return
    document.documentElement.dataset.view = 'full'
    try { sessionStorage.setItem('view', 'full') } catch { /* ignore */ }
    setViewState('full')
  }, [pathname])

  useEffect(() => {
    // The tab in use notes its layout, so a link opened in a new tab starts in the same one (VIEW_INIT in lib/view.ts).
    const remember = (): void => {
      try { localStorage.setItem('view', document.documentElement.dataset.view === 'full' ? 'full' : 'compact') } catch { /* ignore */ }
    }
    // A page the browser kept alive for Back still shows the layout from when it was left.
    const restore = (e: PageTransitionEvent): void => {
      if (!e.persisted || !hasCompactView(window.location.pathname)) return
      let saved: string | null = null
      try { saved = sessionStorage.getItem('view') } catch { /* ignore */ }
      if (saved !== 'full' && saved !== 'compact') return
      document.documentElement.dataset.view = saved
      setViewState(saved)
    }
    remember()
    window.addEventListener('focus', remember)
    window.addEventListener('pageshow', restore)
    return () => {
      window.removeEventListener('focus', remember)
      window.removeEventListener('pageshow', restore)
    }
  }, [view])

  // keep the mobile browser chrome in sync with the actual theme (not the OS scheme)
  useEffect(() => {
    const color = theme === 'light' ? '#e8f5ff' : '#05060F'
    let meta = document.querySelector('meta[name="theme-color"]')
    if (!meta) {
      meta = document.createElement('meta')
      meta.setAttribute('name', 'theme-color')
      document.head.appendChild(meta)
    }
    meta.setAttribute('content', color)
    meta.removeAttribute('media')
  }, [theme])

  useEffect(() => {
    const icon = document.querySelector<HTMLLinkElement>("link[rel~='icon']")
    if (icon) icon.href = theme === 'light' ? '/favicon-light.svg' : '/favicon.svg'
  }, [theme])

  const value = useMemo<Ctx>(() => ({
    theme,
    lang,
    view,
    // Every visit opens compact; the choice lasts for the browser session.
    setView: (next, from, navigate) => {
      const root = document.documentElement
      const apply = (): void => {
        root.dataset.view = next
        try { sessionStorage.setItem('view', next) } catch { /* ignore */ }
        flushSync(() => setViewState(next))
        if (navigate) navigate()
        else window.scrollTo({ top: 0, behavior: 'instant' })
      }
      const doc = document as DocumentWithViewTransition
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!doc.startViewTransition || reduce) { apply(); return }

      // The page opens out of, or is drawn into, the button that was pressed.
      const box = from?.getBoundingClientRect()
      root.style.setProperty('--view-x', `${box ? box.left + box.width / 2 : window.innerWidth / 2}px`)
      root.style.setProperty('--view-y', `${box ? box.top + box.height / 2 : 0}px`)
      root.style.setProperty('--view-px', '0')
      root.style.setProperty('--view-py', '0')
      // Names the shared elements (photo, name, bio) while the pages morph; see "Switching views" in globals.css.
      root.dataset.viewSwitch = next

      const transition = doc.startViewTransition(async () => {
        apply()
        // Wait for the other page when navigating, then for its portrait, but never hold the screen for long.
        const target = next === 'full' ? '.home-full .blob img, .project-full img' : '.compact-frame img, .compact-shot img'
        for (let waited = 0; navigate && !document.querySelector(target) && waited < 1500; waited += 25) await pause(25)
        await Promise.race([document.querySelector<HTMLImageElement>(target)?.decode().catch(() => undefined), pause(350)])
      })
      // While it plays the photo leans toward the pointer (-1 to 1 on each axis); pressing, scrolling or Escape skips to the end.
      const lean = (e: PointerEvent): void => {
        root.style.setProperty('--view-px', ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3))
        root.style.setProperty('--view-py', ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3))
      }
      const skip = (): void => transition.skipTransition()
      const onKey = (e: KeyboardEvent): void => { if (e.key === 'Escape') skip() }
      window.addEventListener('pointermove', lean)
      window.addEventListener('pointerdown', skip)
      window.addEventListener('wheel', skip, { passive: true })
      window.addEventListener('keydown', onKey)
      const done = (): void => {
        delete root.dataset.viewSwitch
        window.removeEventListener('pointermove', lean)
        window.removeEventListener('pointerdown', skip)
        window.removeEventListener('wheel', skip)
        window.removeEventListener('keydown', onKey)
      }
      transition.ready.catch(() => undefined) // rejects when skipped early
      transition.finished.then(done, done)
    },
    t: (p) => p[lang],
    toggleTheme: (x?: number, y?: number) => {
      const next: Theme = theme === 'dark' ? 'light' : 'dark'
      const apply = (): void => {
        document.documentElement.dataset.theme = next
        // Sync every element's transition to the page crossfade while the theme flips,
        // so fast hover transitions (e.g. Explore rows: 0.2s) don't snap ahead of the
        // 650ms theme blend and flash. Matches the html.theme-animating rule in globals.css.
        const root = document.documentElement
        root.classList.add('theme-animating')
        window.clearTimeout(animTimer.current)
        animTimer.current = window.setTimeout(() => root.classList.remove('theme-animating'), 700)
        try { localStorage.setItem('theme', next) } catch { /* ignore */ }
        setThemeState(next)
      }
      try {
        const doc = document as DocumentWithViewTransition
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        if (!doc.startViewTransition || reduce || x === undefined || y === undefined) { apply(); return }
        const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
        const root = document.documentElement
        root.style.setProperty('--wipe-x', `${x}px`)
        root.style.setProperty('--wipe-y', `${y}px`)
        root.style.setProperty('--wipe-max', `${r}px`)
        doc.startViewTransition(() => { apply() })
      } catch { apply() }
    },
    toggleLang: () => {
      const next: Lang = lang === 'en' ? 'id' : 'en'
      document.cookie = `lang=${next}; path=/; max-age=31536000; samesite=lax`
      // full navigation: the root <html lang> changes, so let the browser reload instead of re-rendering <head> on the client.
      // The query string is preserved so page state such as project filters survives the switch.
      window.location.assign(switchLangPath(pathname, window.location.search, next))
    },
  }), [lang, theme, view, pathname])

  return <SettingsCtx.Provider value={value}>{children}</SettingsCtx.Provider>
}

export function useSettings() {
  const c = useContext(SettingsCtx)
  if (!c) throw new Error('useSettings must be used inside SettingsProvider')
  return c
}
