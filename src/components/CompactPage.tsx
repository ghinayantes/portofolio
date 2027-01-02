'use client'

import type { ReactElement, ReactNode } from 'react'
import { useSettings } from '../context/Settings'
import { CompactBar } from './CompactBar'
import { LocLink as Link } from './LocLink'

/** A page of the full site inside the compact layout: same content, compact bar, and a way back to its section (`back`) of the compact home. */
export function CompactPage({ title, back, children }: { title: string; back: string; children: ReactNode }): ReactElement {
  const { t } = useSettings()
  return (
    <div className="compact-page">
      <div className="compact-top">
        <Link to={`#${back}`} className="compact-back" aria-label={t({ en: 'Back to the compact home', id: 'Kembali ke beranda ringkas' })}>
          <span aria-hidden="true">←</span><span className="compact-back__label">{t({ en: 'Back', id: 'Kembali' })}</span>
        </Link>
        <CompactBar />
      </div>
      <h1>{title}</h1>
      {children}
    </div>
  )
}
