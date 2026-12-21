/**
 * Resolve e verifica pôsteres reais para o catálogo.
 * Wikipedia → Wikidata (id TMDB) → página pública do filme → CDN da imagem.
 * Se a imagem falhar, cai para o pôster/thumbnail da Wikipedia.
 * Rode: node scripts/resolve-posters.mjs
 */
import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { movies as seedMovies } from './seed-movies.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dataPath = path.join(root, 'src/data/movies.json')
const UA = 'SamuelFlixCatalog/1.0 (educational portfolio; movie poster verification)'

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function mapPool(items, limit, worker) {
  const results = new Array(items.length)
  let cursor = 0
  async function run() {
    while (cursor < items.length) {
      const index = cursor
      cursor += 1
      results[index] = await worker(items[index], index)
      await sleep(120)
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => run()))
  return results
}

async function getJson(url, attempt = 0) {
  const response = await fetch(url, {
    headers: { 'User-Agent': UA, 'Api-User-Agent': UA, Accept: 'application/json' },
  })
  if ((response.status === 429 || response.status >= 500) && attempt < 5) {
    const wait = Number(response.headers.get('retry-after') || 0) * 1000
    await sleep(Math.max(wait, 700 * (attempt + 1)))
    return getJson(url, attempt + 1)
  }
  if (!response.ok) return null
  return response.json()
}

function candidates(movie) {
  const bases = [movie.wiki, movie.originalTitle, movie.title].filter(Boolean)
  const slugs = []
  for (const base of bases) {
    const slug = String(base).replace(/ /g, '_')
    slugs.push(slug, `${slug}_(film)`, `${slug}_(${movie.year}_film)`)
  }
  return [...new Set(slugs)]
}

async function wikiSummary(movie) {
  for (const slug of candidates(movie)) {
    const summary = await getJson(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(slug)}`,
    )
    if (!summary || summary.type === 'disambiguation' || summary.type === 'https://mediawiki.org/wiki/HyperSwitch/errors/not_found') {
      continue
    }
    if (!summary.wikibase_item && !summary.thumbnail) continue
    const thumb = summary.thumbnail?.source || summary.originalimage?.source || ''
    return {
      wikibase: summary.wikibase_item || '',
      fallback: thumb.split('?')[0],
      page: summary.title,
    }
  }
  return { wikibase: '', fallback: '', page: '' }
}

async function tmdbIds(wikibaseIds) {
  const map = new Map()
  const chunks = []
  for (let index = 0; index < wikibaseIds.length; index += 40) {
    chunks.push(wikibaseIds.slice(index, index + 40))
  }
  for (const chunk of chunks) {
    const url = `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${chunk.join('|')}&props=claims&format=json`
    const payload = await getJson(url)
    const entities = payload?.entities ?? {}
    for (const [id, entity] of Object.entries(entities)) {
      const claim = entity?.claims?.P4947?.[0]?.mainsnak?.datavalue?.value
      if (typeof claim === 'string' && claim.trim()) map.set(id, claim.trim())
    }
  }
  return map
}

async function tmdbPoster(tmdbId) {
  const response = await fetch(`https://www.themoviedb.org/movie/${tmdbId}`, {
    headers: { 'User-Agent': UA, Accept: 'text/html' },
    redirect: 'follow',
  })
  if (!response.ok) return ''
  const html = await response.text()
  const og = html.match(/property="og:image" content="([^"]+)"/)
  const raw = og?.[1] || ''
  const file = raw.match(/\/t\/p\/[^/]+\/([^"?]+)/)
  if (!file) return ''
  return `https://image.tmdb.org/t/p/w500/${file[1]}`
}

async function imageOk(url, attempt = 0) {
  if (!url) return false
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Range: 'bytes=0-2048', 'User-Agent': UA },
    })
    if ((response.status === 429 || response.status >= 500) && attempt < 4) {
      await sleep(600 * (attempt + 1))
      return imageOk(url, attempt + 1)
    }
    if (!(response.status === 200 || response.status === 206)) return false
    const type = response.headers.get('content-type') || ''
    return type.startsWith('image/')
  } catch {
    if (attempt < 3) {
      await sleep(500 * (attempt + 1))
      return imageOk(url, attempt + 1)
    }
    return false
  }
}

const GENRES = [
  'Ação',
  'Ficção Científica',
  'Drama',
  'Comédia',
  'Suspense',
  'Terror',
  'Animação',
  'Romance',
  'Crime',
  'Fantasia',
  'Aventura',
]
const KEYWORDS = [
  'espaço',
  'viagem no tempo',
  'inteligência artificial',
  'distopia',
  'alienígenas',
  'apocalipse',
  'super-heróis',
  'magia',
  'aventura épica',
  'heist',
  'crime organizado',
  'investigação',
  'assassinato',
  'vingança',
  'terror psicológico',
  'sobrenatural',
  'sobrevivência',
  'guerra',
  'história real',
  'família',
  'amizade',
  'amor',
  'redenção',
  'injustiça',
  'poder',
  'identidade',
  'coming of age',
  'sátira',
  'música',
  'esportes',
  'nostalgia',
  'esperança',
  'tensão',
  'mundo fantástico',
  'animais',
  'escola',
  'sonhos',
  'futuro',
  'traição',
  'coragem',
]

const movies = seedMovies
const ids = new Set()
for (const movie of movies) {
  if (ids.has(movie.id)) throw new Error(`id repetido: ${movie.id}`)
  ids.add(movie.id)
  if (!movie.title || !movie.originalTitle || !movie.synopsis || movie.synopsis.length < 40) {
    throw new Error(`metadados curtos: ${movie.id}`)
  }
  if (movie.year < 1920 || movie.year > 2026) throw new Error(`ano: ${movie.id}`)
  if (movie.rating < 5 || movie.rating > 10) throw new Error(`nota: ${movie.id}`)
  if (movie.runtime < 70 || movie.runtime > 220) throw new Error(`duração: ${movie.id}`)
  if (movie.genres.length < 1 || movie.genres.length > 3) throw new Error(`gêneros: ${movie.id}`)
  if (movie.keywords.length < 2 || movie.keywords.length > 4) throw new Error(`keywords: ${movie.id}`)
  for (const genre of movie.genres) {
    if (!GENRES.includes(genre)) throw new Error(`gênero inválido em ${movie.id}: ${genre}`)
  }
  for (const keyword of movie.keywords) {
    if (!KEYWORDS.includes(keyword)) throw new Error(`keyword inválida em ${movie.id}: ${keyword}`)
  }
}
if (movies.length < 180 || movies.length > 200) {
  throw new Error(`catálogo fora da faixa 180–200: ${movies.length}`)
}
console.log(`Resolvendo pôsteres de ${movies.length} filmes...`)

const summaries = await mapPool(movies, 3, (movie) => wikiSummary(movie))
const wikibaseIds = [...new Set(summaries.map((item) => item.wikibase).filter(Boolean))]
console.log(`Páginas Wikipedia com Wikidata: ${wikibaseIds.length}`)
const tmdb = await tmdbIds(wikibaseIds)
console.log(`Wikidata devolveu ${tmdb.size} ids de filme.`)

let fromTmdb = 0
let fromWiki = 0
let missing = 0

const posters = await mapPool(movies, 2, async (movie, index) => {
  const summary = summaries[index]
  const tmdbId = summary.wikibase ? tmdb.get(summary.wikibase) : ''
  let poster = ''
  if (tmdbId) {
    const candidate = await tmdbPoster(tmdbId)
    if (await imageOk(candidate)) poster = candidate
  }
  if (!poster && summary.fallback && (await imageOk(summary.fallback))) {
    poster = summary.fallback
    fromWiki += 1
  } else if (poster) {
    fromTmdb += 1
  } else {
    missing += 1
    console.warn(`sem pôster: ${movie.id} (${summary.page || 'sem página'})`)
  }
  return poster
})

const overrides = {
  // A página pública desses dois devolveu logo ou capa do livro, não o pôster do filme.
  httyd: 'https://image.tmdb.org/t/p/w500/5MfK01Jpx6at2Q0bIxtwE6Cigmh.jpg',
  pride: 'https://image.tmdb.org/t/p/w500/o8UhmEbWPHmTUxP0lMuCoqNkbB3.jpg',
}

const next = movies.map((movie, index) => {
  const { wiki, ...rest } = movie
  void wiki
  return { ...rest, posterUrl: overrides[movie.id] || posters[index] || '' }
})

await writeFile(dataPath, `${JSON.stringify(next, null, 2)}\n`)
console.log(`TMDB ${fromTmdb} · Wikipedia ${fromWiki} · sem imagem ${missing}`)
