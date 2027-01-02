import assert from 'node:assert/strict'
import { test } from 'node:test'

const modUrl = new URL('./view.ts', import.meta.url).href
const mod = await import(modUrl) as { hasCompactView: (pathname: string) => boolean; VIEW_INIT: string }

test('home, project and education pages have a compact layout', () => {
  for (const path of ['/en', '/id', '/en/', '/en/project/savebite', '/id/project/sos/', '/en/education']) assert.equal(mod.hasCompactView(path), true, path)
})

test('every other page belongs to the full site', () => {
  for (const path of ['/en/project', '/id/about', '/en/hire', '/en/project/a/b', '/en/education/a', '/']) assert.equal(mod.hasCompactView(path), false, path)
})

/** Runs the pre-paint script against stand-ins for the browser globals and returns the layout it picked. */
function init(o: { path: string; tab?: string; last?: string; referrer?: string }): string | undefined {
  const document = { referrer: o.referrer ?? '', documentElement: { dataset: {} as Record<string, string> } }
  const store = (value?: string) => ({ getItem: () => value ?? null, setItem: () => undefined })
  new Function('document', 'location', 'sessionStorage', 'localStorage', mod.VIEW_INIT)(document, { origin: 'https://x.dev', pathname: o.path }, store(o.tab), store(o.last))
  return document.documentElement.dataset.view
}

test('a fresh visit opens compact, whatever was used last time', () => {
  assert.equal(init({ path: '/en/project/sos', last: 'full' }), 'compact')
  assert.equal(init({ path: '/en/project/sos', last: 'full', referrer: 'https://x.dev.evil.com/' }), 'compact')
})

test('a tab keeps its own layout on reload', () => {
  assert.equal(init({ path: '/en/project/sos', tab: 'full', last: 'compact' }), 'full')
  assert.equal(init({ path: '/en/project/sos', tab: 'compact', last: 'full', referrer: 'https://x.dev/en' }), 'compact')
})

test('a link opened in a new tab takes over the layout it came from', () => {
  assert.equal(init({ path: '/en/project/sos', last: 'full', referrer: 'https://x.dev/en/project' }), 'full')
  assert.equal(init({ path: '/en/project/sos', last: 'compact', referrer: 'https://x.dev/en' }), 'compact')
})

test('pages without a compact layout are always full', () => {
  assert.equal(init({ path: '/en/about', tab: 'compact' }), 'full')
})
