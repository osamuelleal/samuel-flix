import type { Movie } from '../types'
import { GENRES, KEYWORDS, WEIGHTS } from './taxonomy'

/** (valor - min) / (max - min), igual ao gabarito. Evita divisão por zero. */
export function normalize(value: number, min: number, max: number): number {
  return (value - min) / (max - min || 1)
}

export interface FeatureContext {
  genres: readonly string[]
  keywords: readonly string[]
  minYear: number
  maxYear: number
  minRating: number
  maxRating: number
  /** ano + nota + gêneros + palavras-chave */
  dimensions: number
}

export function makeContext(movies: Movie[]): FeatureContext {
  if (movies.length === 0) {
    throw new Error('Catálogo vazio.')
  }
  const years = movies.map((movie) => movie.year)
  const ratings = movies.map((movie) => movie.rating)
  return {
    genres: GENRES,
    keywords: KEYWORDS,
    minYear: Math.min(...years),
    maxYear: Math.max(...years),
    minRating: Math.min(...ratings),
    maxRating: Math.max(...ratings),
    dimensions: 2 + GENRES.length + KEYWORDS.length,
  }
}

function indexOf(list: readonly string[], value: string): number {
  return list.indexOf(value)
}

/**
 * Multi-hot ponderado: cada rótulo presente ocupa a sua coordenada
 * com o peso inteiro do grupo (a versão multi-label do oneHot * weight).
 */
function weightedMultiHot(
  values: string[],
  vocabulary: readonly string[],
  weight: number,
): number[] {
  const vector = Array.from({ length: vocabulary.length }, () => 0)
  for (const value of values) {
    const index = indexOf(vocabulary, value)
    if (index >= 0) vector[index] = weight
  }
  return vector
}

/** Vetor numérico de um filme. O modelo não vê título nem sinopse. */
export function encodeMovie(movie: Movie, context: FeatureContext): number[] {
  const year =
    normalize(movie.year, context.minYear, context.maxYear) * WEIGHTS.year
  const rating =
    normalize(movie.rating, context.minRating, context.maxRating) * WEIGHTS.rating
  const genres = weightedMultiHot(movie.genres, context.genres, WEIGHTS.genres)
  const keywords = weightedMultiHot(movie.keywords, context.keywords, WEIGHTS.keywords)
  return [year, rating, ...genres, ...keywords]
}

export function encodeMovies(
  movies: Movie[],
  context: FeatureContext,
): Map<string, number[]> {
  return new Map(movies.map((movie) => [movie.id, encodeMovie(movie, context)]))
}

/**
 * Vetor de preferência = média dos vetores dos filmes escolhidos.
 * É o mesmo papel de encodeUser quando há histórico no gabarito.
 */
export function encodePreference(
  selectedIds: string[],
  vectors: Map<string, number[]>,
): number[] {
  const rows = selectedIds.map((id) => {
    const vector = vectors.get(id)
    if (!vector) throw new Error(`Filme selecionado não está no catálogo: ${id}`)
    return vector
  })
  if (rows.length === 0) throw new Error('Selecione ao menos um filme.')
  const size = rows[0].length
  const mean = Array.from({ length: size }, () => 0)
  for (const row of rows) {
    for (let index = 0; index < size; index += 1) mean[index] += row[index]
  }
  for (let index = 0; index < size; index += 1) mean[index] /= rows.length
  return mean
}

export function topSliceLabels(
  vector: number[],
  offset: number,
  labels: readonly string[],
  limit: number,
): string[] {
  return labels
    .map((label, index) => ({ label, value: vector[offset + index] ?? 0 }))
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label, 'pt'))
    .slice(0, limit)
    .map((item) => item.label)
}

export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0
  let normA = 0
  let normB = 0
  for (let index = 0; index < a.length; index += 1) {
    dot += a[index] * b[index]
    normA += a[index] * a[index]
    normB += b[index] * b[index]
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB)
  if (denom === 0) return 0
  return dot / denom
}

/** RNG determinístico para a amostragem de negativos. */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function sampleItems<T>(items: T[], count: number, rng: () => number): T[] {
  const copy = items.slice()
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(rng() * (index + 1))
    const current = copy[index]
    copy[index] = copy[swap]
    copy[swap] = current
  }
  return copy.slice(0, Math.min(count, copy.length))
}
