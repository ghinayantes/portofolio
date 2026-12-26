// Copies each project's GitHub README into the site: node scripts/sync-readmes.mjs
// GitHub renders and sanitises the Markdown; images are stored in public/readme because the site's CSP only allows its own.
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

/** slug -> repository, plus the folder when the project's README is not at the root. */
const REPOS = {
  savebite: ['ghinayantes/SaveBite', 'src'],
  'linear-algebra-calculator': ['ghinayantes/algeo26-tb1-Padang'],
  sos: ['ghinayantes/sOS'],
  alproshell: ['ghinayantes/if1210-tubes-2026-k01-l-aLproShell'],
  'uni-uno-card-game': ['ghinayantes/IF1221_G08_InfokanMabarEpEp'],
  'digital-canteen': ['ghinayantes/Tubes-Berkom-2'],
  'elevator-simulation': ['ghinayantes/Tubes-Berkom-1'],
  rotorvision: ['ghinayantes/RotorVision'],
  notiown: ['ghinayantes/if2110-Notiown'],
  'eigentsar-ini-muka-siapa': ['ghinayantes/algeo26-tb2-IniMukaSiapa'],
  group: ['ghinayantes/GroUp'],
}

const get = async (url, accept) => {
  const res = await fetch(url, { headers: { 'User-Agent': 'readme-sync', ...(accept ? { Accept: accept } : {}) } })
  if (!res.ok) throw new Error(`${res.status} ${url}`)
  return res
}
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1]
const unescape = (s) => s.replaceAll('&amp;', '&')

/** Student numbers stay on GitHub: drops the NIM column from member tables. */
function dropStudentNumbers(html) {
  return html.replace(/<table>[\s\S]*?<\/table>/g, (table) => {
    const heads = [...table.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').trim())
    const column = heads.indexOf('NIM')
    if (column < 0) return table
    return table.replace(/<tr>[\s\S]*?<\/tr>/g, (row) => {
      let i = -1
      return row.replace(/\s*<(t[hd])[^>]*>[\s\S]*?<\/\1>/g, (cell) => (++i === column ? '' : cell))
    })
  })
}

async function storeImage(tag, slug, base, index) {
  const src = unescape(attr(tag, 'data-canonical-src') ?? attr(tag, 'src') ?? '')
  const url = /^https?:/.test(src) ? src : new URL(src, base).href
  const res = await get(url)
  const data = Buffer.from(await res.arrayBuffer())
  const svg = (res.headers.get('content-type') ?? '').includes('svg') || /\.svg$/.test(url)
  const name = `${index}.${svg ? 'svg' : 'webp'}`
  let size = ''
  if (svg) await writeFile(`public/readme/${slug}/${name}`, data)
  else {
    const out = await sharp(data, { animated: true }).resize({ width: 1400, withoutEnlargement: true }).webp({ quality: 80 }).toFile(`public/readme/${slug}/${name}`)
    if (!attr(tag, 'width')) size = ` width="${out.width}" height="${out.pageHeight ?? out.height}"`
  }
  const width = attr(tag, 'width')
  return `<img src="/readme/${slug}/${name}" alt="${attr(tag, 'alt') ?? ''}"${width ? ` width="${width}"` : size} loading="lazy">`
}

async function sync(slug, [repo, folder = '']) {
  let html = await (await get(`https://api.github.com/repos/${repo}/readme/${folder}`, 'application/vnd.github.html')).text()
  const path = folder ? `${folder}/` : ''
  const raw = `https://raw.githubusercontent.com/${repo}/HEAD/${path}`
  const blob = `https://github.com/${repo}/blob/HEAD/${path}`
  await rm(`public/readme/${slug}`, { recursive: true, force: true })

  html = html.replace(/^[\s\S]*?<article[^>]*>/, '').replace(/<\/article>[\s\S]*$/, '')
  // Mermaid only renders on GitHub; the page has its own diagram.
  html = html.replace(/<section class="[^"]*js-render-needs-enrichment[\s\S]*?<\/section>/g, `<p><a href="https://github.com/${repo}#readme">Mermaid diagram on GitHub</a></p>`)
  // Headings sit under the page's own h1 and h2.
  html = html.replace(/<div class="markdown-heading"[^>]*><h(\d)[^>]*>([\s\S]*?)<\/h\1><a id="([^"]*)"[^>]*>[\s\S]*?<\/a><\/div>/g, (_, n, text, id) => {
    const level = Math.min(Number(n) + 2, 6)
    return `<h${level} id="${id}" data-level="${n}">${text}</h${level}>`
  })
  html = html.replace(/<\/?markdown-accessiblity-table>/g, '').replace(/<svg[\s\S]*?<\/svg>/g, '')
  html = html.replace(/<table>[\s\S]*?<\/table>/g, (t) => `<div class="readme-table" tabindex="0">${t}</div>`)
  html = dropStudentNumbers(html)

  // GitHub wraps every image in a link to itself; keep only links the author wrote.
  html = html.replace(/<a [^>]*href="([^"]*)"[^>]*>(\s*<img [^>]*>\s*)<\/a>/g, (all, href, img) => (href === attr(img, 'src') ? img : all))
  const images = [...new Set(html.match(/<img [^>]*>/g) ?? [])]
  if (images.length) await mkdir(`public/readme/${slug}`, { recursive: true })
  const stored = new Map(await Promise.all(images.map(async (tag, i) => [tag, await storeImage(tag, slug, raw, i + 1)])))
  html = html.replace(/<img [^>]*>/g, (tag) => stored.get(tag))

  html = html.replace(/<a ([^>]*?)href="([^"]*)"([^>]*)>/g, (_, _before, href) => {
    if (href.startsWith('#')) return `<a href="#user-content-${href.slice(1)}">`
    const url = /^[a-z]+:/i.test(href) ? href : new URL(href, blob).href
    return `<a href="${url}" target="_blank" rel="noopener noreferrer">`
  })
  html = html.replace(/ dir="auto"/g, '').replace(/ data-snippet-clipboard-copy-content="[^"]*"/g, '').replace(/ class="(snippet-clipboard-content|highlight|notranslate)[^"]*"/g, '')
  await writeFile(`src/content/readmes/${slug}.html`, html.trim() + '\n')
  console.log(slug, `${Math.round(html.length / 1024)} KB`, `${images.length} images`)
}

await mkdir('src/content/readmes', { recursive: true })
const results = await Promise.allSettled(Object.entries(REPOS).map(([slug, repo]) => sync(slug, repo)))
for (const r of results) if (r.status === 'rejected') { console.error(r.reason); process.exitCode = 1 }
console.log((await readdir('src/content/readmes')).length, 'READMEs')
