/** One layout turns into the other: the button stretches into the header, the photo changes shape, and the texts travel to their new places. Motion is in "Switching views" in globals.css. */

type Layout = 'full' | 'compact'

/** Components both layouts have, by the name they share during the change. */
const PAIRS: { name: string; compact: string; full: string }[] = [
  { name: 'view-island', compact: '.compact-open', full: '.site-header > *' },
  { name: 'view-photo', compact: '.compact-frame, .compact-photo, .compact-shot', full: '.home-full .blob, .project-full img' },
  { name: 'view-name', compact: '.compact h1, .compact-detail h1', full: '.home-full h1, .project-full h1' },
  { name: 'view-role', compact: '.compact-role', full: '.home-full h1 + p' },
  { name: 'view-lead', compact: '.compact-lead', full: '.home-lead, .project-lead' },
]
const MOST = 14

const onScreen = (el: Element): boolean => {
  const { width, height, top, bottom } = el.getBoundingClientRect()
  return width > 0 && height > 0 && bottom > 0 && top < window.innerHeight
}
const find = (selector: string): HTMLElement[] => [...document.querySelectorAll<HTMLElement>(selector)].filter(onScreen)

/** The largest picture in view, for pages and sections without the portrait: it then turns into the picture of the next layout. */
const mainPicture = (): HTMLElement | undefined =>
  find('#main-content img')
    .map((el) => ({ el, box: el.getBoundingClientRect() }))
    .filter(({ el, box }) => {
      // Its middle has to be in view and not lie under something else.
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
      return Math.min(box.width, box.height) >= 120 && (hit === el || (hit !== null && el.parentElement?.parentElement?.contains(hit) === true))
    })
    .sort((a, b) => b.box.width * b.box.height - a.box.width * a.box.height)[0]?.el

/** The visible blocks of the page, whatever page it is: containers are opened until a block is small enough to move as one piece. */
function blocks(taken: HTMLElement[]): HTMLElement[] {
  const found: HTMLElement[] = []
  const visit = (el: Element): void => {
    if (!(el instanceof HTMLElement) || taken.includes(el)) return
    const style = getComputedStyle(el)
    if (style.display === 'none') return
    const kids = [...el.children]
    const open = style.display === 'contents' || taken.some((t) => el.contains(t)) || (kids.length > 0 && el.getBoundingClientRect().height > window.innerHeight * 0.4)
    if (open) { kids.forEach(visit); return }
    if (style.display !== 'inline' && onScreen(el)) found.push(el)
  }
  document.querySelectorAll('#main-content').forEach(visit)
  return found
}

/** Corner radius as the picture shows it, so its clip starts and ends exactly in its own shape. */
function cornerOf(el: Element): string {
  const { width, height } = el.getBoundingClientRect()
  const radius = getComputedStyle(el).borderTopLeftRadius
  return radius.endsWith('%') || parseFloat(radius) < Math.min(width, height) / 2 ? radius : '50%'
}

/** How many lines the name takes up, or 0 when it is out of view. */
function nameLines(layout: Layout): number {
  const el = find(PAIRS.find((pair) => pair.name === 'view-name')?.[layout] ?? '')[0]
  return el ? Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)) : 0
}

/** Names what is visible in `layout` and returns a function that takes the names off again. */
function label(layout: Layout, leaving: boolean): () => void {
  const named: HTMLElement[] = []
  const name = (el: HTMLElement | undefined, value: string, group?: string): void => {
    if (!el || named.includes(el)) return
    el.style.setProperty('view-transition-name', value)
    if (group) el.style.setProperty('view-transition-class', group)
    named.push(el)
  }
  PAIRS.forEach((pair) => name(find(pair[layout])[0] ?? (leaving && pair.name === 'view-photo' ? mainPicture() : undefined), pair.name))
  const photo = named.find((el) => el.style.getPropertyValue('view-transition-name') === 'view-photo')
  if (photo) document.documentElement.style.setProperty(leaving ? '--photo-from' : '--photo-to', cornerOf(photo))
  blocks([...named]).slice(0, MOST).forEach((el, i) => name(el, `view-${layout}-${i}`, `view-single view-step-${Math.min(i, 7)}`))
  return () => named.forEach((el) => { el.style.removeProperty('view-transition-name'); el.style.removeProperty('view-transition-class') })
}

/** Changes the page with `swap` and resolves when it is at rest. Pressing or Escape skips to the end, scrolling does not: a trackpad keeps sending it after the fingers have stopped; browsers without view transitions just change the page. */
export async function playMorph(to: Layout, swap: () => Promise<void>): Promise<void> {
  if (!('startViewTransition' in document)) { await swap(); return }
  // Leaving from further down, the old page sinks away while the top of the new one comes in from above.
  document.documentElement.dataset.viewFrom = window.scrollY > window.innerHeight * 0.4 ? 'below' : 'top'
  const linesBefore = nameLines(to === 'full' ? 'compact' : 'full')
  let clear = label(to === 'full' ? 'compact' : 'full', true)
  const change = document.startViewTransition(async () => {
    clear()
    await swap()
    clear = label(to, false)
    // A name that wraps differently cannot simply grow or shrink; it then hands over like the other texts.
    if (linesBefore !== nameLines(to)) document.documentElement.dataset.viewWrap = ''
  })
  const skip = (): void => change.skipTransition()
  const onKey = (e: KeyboardEvent): void => { if (e.key === 'Escape') skip() }
  window.addEventListener('pointerdown', skip)
  window.addEventListener('keydown', onKey)
  // Rejects when the motion is skipped; the page has changed all the same.
  change.ready.catch(() => undefined)
  try { await change.finished } finally {
    clear()
    delete document.documentElement.dataset.viewFrom
    delete document.documentElement.dataset.viewWrap
    document.documentElement.style.removeProperty('--photo-from')
    document.documentElement.style.removeProperty('--photo-to')
    window.removeEventListener('pointerdown', skip)
    window.removeEventListener('keydown', onKey)
  }
}
