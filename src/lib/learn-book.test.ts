import assert from 'node:assert/strict'
import { test } from 'node:test'

const modUrl = new URL('./learn-book.ts', import.meta.url).href
const { groupNotes, splitChapters } = await import(modUrl) as typeof import('./learn-book')

test('splits a note at its ## headings and lists the sections of each chapter', () => {
  const { intro, chapters } = splitChapters('<p>a</p><h2 id="x" data-level="2">Bab 1. Satu &amp; dua</h2><h3 id="y" data-level="3">1.1 <em>Isi</em></h3><h5 id="z" data-level="5">Kecil</h5><h2 id="b" data-level="2">Bibliografi</h2><p>c</p>')
  assert.equal(intro, '<p>a</p>')
  assert.deepEqual(chapters.map(({ id, title, number }) => [id, title, number]), [['x', 'Satu & dua', '1'], ['b', 'Bibliografi', undefined]])
  assert.deepEqual(chapters[0]?.sections, [{ id: 'y', title: '1.1 Isi', level: 3 }])
  assert.match(chapters[1]?.html ?? '', /^<h2 id="b".*<p>c<\/p>$/)
})

test('keeps a note without ## headings on one page', () => {
  assert.deepEqual(splitChapters('<p>a</p>'), { intro: '<p>a</p>', chapters: [] })
})

test('groups notes by folder in counting order, top-level notes first', () => {
  const names = ['semester-10/ai/a', 'semester-2/kalkulus/bab-10', 'semester-2/kalkulus/bab-2', 'semester-2/umum', 'ioai-modul-1']
  assert.deepEqual(groupNotes(names.map((name) => ({ name, slug: name }))).map(({ folders, notes }) => [folders, notes.map(({ title }) => title)]), [
    [[], ['Ioai modul 1']],
    [['Semester 2'], ['Umum']],
    [['Semester 2', 'Kalkulus'], ['Bab 2', 'Bab 10']],
    [['Semester 10', 'Ai'], ['A']],
  ])
})
