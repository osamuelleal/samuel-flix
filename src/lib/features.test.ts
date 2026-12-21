import { describe, expect, it } from 'vitest'
import type { Movie } from '../types'
import { encodeMovie, encodePreference, makeContext, normalize } from './features'
import { GENRES, KEYWORDS, WEIGHTS } from './taxonomy'

function movie(overrides: Partial<Movie> & Pick<Movie, 'id' | 'genres' | 'keywords'>): Movie {
  return {
    title: overrides.id,
    originalTitle: overrides.id,
    year: 2000,
    rating: 8,
    runtime: 120,
    director: 'Direção',
    synopsis: 'Sinopse de teste.',
    synopsisEn: 'Test synopsis.',
    posterUrl: '',
    ...overrides,
  }
}

const catalog: Movie[] = [
  movie({
    id: 'old',
    year: 1980,
    rating: 6,
    genres: ['Drama'],
    keywords: ['família'],
  }),
  movie({
    id: 'new',
    year: 2020,
    rating: 9,
    genres: ['Ficção Científica', 'Ação'],
    keywords: ['espaço', 'futuro'],
  }),
]

describe('codificação de features', () => {
  it('normaliza os extremos e evita divisão por zero', () => {
    expect(normalize(10, 0, 10)).toBe(1)
    expect(normalize(0, 0, 10)).toBe(0)
    expect(normalize(5, 3, 3)).toBe(2)
  })

  it('monta o vetor no layout do gabarito: contínuos + multi-hot ponderado', () => {
    const context = makeContext(catalog)
    expect(context.dimensions).toBe(2 + GENRES.length + KEYWORDS.length)

    const vector = encodeMovie(catalog[1], context)
    expect(vector).toHaveLength(context.dimensions)
    expect(vector[0]).toBeCloseTo(WEIGHTS.year, 5)
    expect(vector[1]).toBeCloseTo(WEIGHTS.rating, 5)

    const genreOffset = 2
    expect(vector[genreOffset + GENRES.indexOf('Ficção Científica')]).toBe(WEIGHTS.genres)
    expect(vector[genreOffset + GENRES.indexOf('Ação')]).toBe(WEIGHTS.genres)
    expect(vector[genreOffset + GENRES.indexOf('Terror')]).toBe(0)

    const keywordOffset = 2 + GENRES.length
    expect(vector[keywordOffset + KEYWORDS.indexOf('espaço')]).toBe(WEIGHTS.keywords)
    expect(vector[keywordOffset + KEYWORDS.indexOf('escola')]).toBe(0)
  })

  it('o vetor de preferência é a média dos filmes escolhidos', () => {
    const context = makeContext(catalog)
    const vectors = new Map(catalog.map((item) => [item.id, encodeMovie(item, context)]))
    const preference = encodePreference(['old', 'new'], vectors)
    const left = vectors.get('old')!
    const right = vectors.get('new')!
    preference.forEach((value, index) => {
      expect(value).toBeCloseTo((left[index] + right[index]) / 2, 5)
    })
  })
})
