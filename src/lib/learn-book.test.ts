import assert from 'node:assert/strict'
import { test } from 'node:test'

const modUrl = new URL('./learn-book.ts', import.meta.url).href
const { allNotes, countNotes, filterFolder, folderTrail, noteKey, nestSections, noteTree, splitChapters } = await import(modUrl) as typeof import('./learn-book')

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

test('arranges notes in folders, in counting order, and filters by folder and title', () => {
  const names = ['semester-10/ai/a', 'semester-2/kalkulus/bab-10', 'semester-2/kalkulus/bab-2', 'semester-2/umum', 'ioai-modul-1']
  const root = noteTree({ notes: names.map((name) => ({ name, slug: name })), folders: [] })
  assert.deepEqual(root.notes, [{ title: 'IOAI modul 1', slug: 'ioai-modul-1' }])
  assert.deepEqual(root.folders.map(({ name }) => name), ['Semester 2', 'Semester 10'])
  assert.deepEqual(root.folders[0]?.folders[0]?.notes.map(({ title }) => title), ['Bab 2', 'Bab 10'])
  assert.equal(countNotes(root), 5)
  assert.equal(countNotes(filterFolder(root, ['semester', 'kalkulus', '10'])), 1)
  assert.equal(countNotes(filterFolder(root, ['kalkulus'])), 2)
  assert.equal(countNotes(filterFolder(root, ['x'])), 0)
})

test('keeps empty folders and finds them by name', () => {
  const root = noteTree({ notes: [{ name: 'data-ai/a', slug: 'a' }], folders: ['kuliah', 'kuliah/semester-10', 'kuliah/semester-2', 'kuliah/semester-2/logika-dan-matematika-i', 'data-ai'] })
  assert.deepEqual(root.folders.map(({ name }) => name), ['Data & AI', 'Kuliah'])
  assert.deepEqual(root.folders[1]?.folders.map(({ name }) => name), ['Semester 2', 'Semester 10'])
  assert.equal(filterFolder(root, []), root)
  const found = filterFolder(root, ['kuliah', 'matematika'])
  assert.deepEqual(found.folders.map(({ name }) => name), ['Kuliah'])
  assert.deepEqual(found.folders[0]?.folders[0]?.folders.map(({ name }) => name), ['Logika dan Matematika I'])
  assert.equal(filterFolder(root, ['x']).folders.length, 0)
})

test('reads numbers and abbreviations in file names', () => {
  const names = ['uts', '10-java', '2-matriks-dan-spl', '3-spl', 'kuis-1']
  assert.deepEqual(noteTree({ notes: names.map((name) => ({ name, slug: name })), folders: [] }).notes.map(({ title }) => title), ['2. Matriks dan SPL', '3. SPL', '10. Java', 'Kuis 1', 'UTS'])
})

test('nests subsections under their section', () => {
  const at = (id: string, level: number) => ({ id, title: id, level })
  assert.deepEqual(nestSections([at('a', 4), at('b', 3), at('c', 4), at('d', 3)]).map(({ id, children }) => [id, children.map((c) => c.id)]), [['a', []], ['b', ['c']], ['d', []]])
})

test('finds a folder by its path, lists every note, and drops the code from a slug', () => {
  const root = noteTree({ notes: [{ name: 'kuliah/semester-2/a', slug: 'x' }, { name: 'b', slug: 'y' }], folders: ['kuliah/semester-20'] })
  assert.deepEqual(folderTrail(root, 'kuliah/semester-20').map(({ name }) => name), ['Kuliah', 'Semester 20'])
  assert.deepEqual([folderTrail(root, ''), folderTrail(root, 'kuliah/x'), folderTrail(root, 'kul')], [[], [], []])
  assert.deepEqual(allNotes(root).map(({ note, folder }) => [note.slug, folder.name]), [['y', ''], ['x', 'Semester 2']])
  assert.equal(noteKey('kuliah/a-0123456789abcdef01234567'), 'kuliah/a')
})
