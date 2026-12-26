'use client'

import type { ReactElement } from 'react'
import { useSettings } from '../context/Settings'

/** Language, theme and the way to the full site: the only chrome the compact pages have. */
export function CompactBar(): ReactElement {
  const { lang, theme, toggleLang, toggleTheme, setView } = useSettings()
  const id = lang === 'id'
  return (
    <div className="compact-bar">
      <button type="button" onClick={toggleLang} aria-label={id ? 'Ganti ke bahasa Inggris' : 'Switch to Indonesian'}>{id ? 'EN' : 'ID'}</button>
      <button type="button" onClick={(e) => toggleTheme(e.clientX, e.clientY)}>{theme === 'dark' ? (id ? 'Terang' : 'Light') : (id ? 'Gelap' : 'Dark')}</button>
      <button type="button" className="compact-open" onClick={(e) => setView('full', e.currentTarget)}>{id ? 'Buka web lengkap' : 'Open full site'}<span aria-hidden="true">→</span></button>
    </div>
  )
}
