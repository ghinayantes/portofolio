'use client'

import { useEffect, useRef, useState, type MouseEvent, type ReactElement, type ReactNode } from 'react'

/** Shows the start of a README and opens the rest on request; links inside it open it too. */
export function ReadmePanel({ more, less, children }: { more: string; less: string; children: ReactNode }): ReactElement {
  const [open, setOpen] = useState(false)
  const [short, setShort] = useState(false)
  const body = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = body.current
    if (el) setShort(el.scrollHeight <= el.clientHeight + 40)
  }, [])

  const onClick = (e: MouseEvent<HTMLDivElement>): void => {
    const href = e.target instanceof Element ? e.target.closest('a[href^="#"]')?.getAttribute('href') : null
    if (!href) return
    e.preventDefault()
    setOpen(true)
    requestAnimationFrame(() => document.getElementById(decodeURIComponent(href.slice(1)))?.scrollIntoView({ block: 'start' }))
  }
  const toggle = (): void => {
    if (open) panel.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    setOpen(!open)
  }

  return (
    <div className="readme" ref={panel} data-open={open || short}>
      <div className="readme-body" ref={body} onClick={onClick} onFocus={(e) => { if (e.target !== e.currentTarget && !open && !short) setOpen(true) }}>{children}</div>
      {!short && <button type="button" className="readme-toggle" aria-expanded={open} onClick={toggle}>{open ? less : more}</button>}
    </div>
  )
}
