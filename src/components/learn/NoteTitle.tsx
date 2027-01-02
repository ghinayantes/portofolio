'use client'

import type { ReactElement } from 'react'
import { useLinkStatus } from 'next/link'

/** A title inside a link that fades while its note loads. */
export function NoteTitle({ children }: { children: string }): ReactElement {
  const { pending } = useLinkStatus()
  return <span data-pending={pending || undefined}>{children}</span>
}
