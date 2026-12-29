import assert from 'node:assert/strict'
import { test } from 'node:test'

const modUrl = new URL('./learn-links.ts', import.meta.url).href
const { isNoteName, noteFromSlug, noteSlug, sign } = await import(modUrl) as typeof import('./learn-links')

test('a note link opens only the note it was made for', () => {
  const slug = noteSlug('secret', 'aljabar-linear')
  assert.equal(noteFromSlug('secret', slug), 'aljabar-linear')
  assert.equal(noteFromSlug('other', slug), null)
  assert.equal(noteFromSlug('secret', slug.replace('aljabar', 'kalkulus')), null)
  assert.equal(noteFromSlug('secret', 'aljabar-linear'), null)
  assert.equal(noteFromSlug('secret', ''), null)
  const nested = noteSlug('secret', 'semester-1/kalkulus')
  assert.equal(noteFromSlug('secret', nested), 'semester-1/kalkulus')
  assert.equal(noteFromSlug('secret', nested.replace('semester-1', 'semester-2')), null)
})

test('codes differ per use', () => {
  assert.notEqual(sign('secret', 'note', 'a'), sign('secret', 'file', 'a'))
  assert.notEqual(sign('secret', 'note', 'a'), sign('secret', 'session', 'a'))
})

test('note names cannot leave the folder', () => {
  for (const name of ['bab-1', 'semester-1/kalkulus/turunan']) assert.equal(isNoteName(name), true)
  for (const name of ['../x', 'a/../b', '/a', 'a/', 'a//b', 'README', 'a.b', '']) assert.equal(isNoteName(name), false)
})
