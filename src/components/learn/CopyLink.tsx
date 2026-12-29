'use client'

import { useState, type ReactElement } from 'react'

export function CopyLink({ path, label, done, failed }: { path: string; label: string; done: string; failed: string }): ReactElement {
  const [text, setText] = useState(label)
  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`)
      setText(done)
    } catch {
      setText(failed)
    }
    window.setTimeout(() => setText(label), 2000)
  }
  return <button type="button" onClick={copy} aria-live="polite">{text}</button>
}
