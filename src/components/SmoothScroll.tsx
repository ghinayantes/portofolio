'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import Lenis from 'lenis'
import { SCROLL_TOP } from '../lib/view'

/** Lenis smooth scrolling for pointer devices. Touch devices keep native scrolling; add data-lenis-prevent to inner scroll areas. */
export default function SmoothScroll({ children }: { children: ReactNode }) {
  const lenis = useRef<Lenis | null>(null)
  const pathname = usePathname()
  const poppedTo = useRef<string | null>(null)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches) return
    const l = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 })
    lenis.current = l
    let raf = 0
    const loop = (t: number) => { l.raf(t); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); l.destroy(); lenis.current = null }
  }, [])

  // Switching layouts returns to the top; without this, a scroll still gliding would carry the new page back down.
  useEffect(() => {
    const toTop = (): void => { lenis.current?.scrollTo(0, { immediate: true, force: true }) }
    window.addEventListener(SCROLL_TOP, toTop)
    return () => window.removeEventListener(SCROLL_TOP, toTop)
  }, [])

  useEffect(() => {
    const onPop = (): void => { poppedTo.current = window.location.pathname }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useEffect(() => {
    const popped = poppedTo.current === pathname
    poppedTo.current = null
    // Compact pages: Back returns to where the list was left, and a #row link to its row, so leave those positions alone.
    if (document.documentElement.dataset.view === 'compact' && (popped || window.location.hash)) return
    lenis.current?.scrollTo(0, { immediate: true })
  }, [pathname])
  return <>{children}</>
}
