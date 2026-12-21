import { describe, expect, it } from 'vitest'
import { movies } from '../data/movies'
import { GENRES, KEYWORDS } from './taxonomy'

describe('catálogo', () => {
  it('tem entre 180 e 200 filmes reais, únicos e bem formados', () => {
    expect(movies.length).toBeGreaterThanOrEqual(180)
    expect(movies.length).toBeLessThanOrEqual(200)
    const ids = new Set(movies.map((movie) => movie.id))
    expect(ids.size).toBe(movies.length)

    for (const movie of movies) {
      expect(movie.title.length).toBeGreaterThan(0)
      expect(movie.originalTitle.length).toBeGreaterThan(0)
      expect(movie.synopsis.length).toBeGreaterThan(40)
      expect(movie.synopsisEn.length).toBeGreaterThan(40)
      expect(movie.synopsisEn).not.toBe(movie.synopsis)
      expect(movie.director.length).toBeGreaterThan(0)
      expect(movie.year).toBeGreaterThan(1920)
      expect(movie.year).toBeLessThanOrEqual(2026)
      expect(movie.rating).toBeGreaterThanOrEqual(5)
      expect(movie.rating).toBeLessThanOrEqual(10)
      expect(movie.runtime).toBeGreaterThanOrEqual(70)
      expect(movie.genres.length).toBeGreaterThan(0)
      expect(movie.keywords.length).toBeGreaterThanOrEqual(2)
      for (const genre of movie.genres) expect(GENRES).toContain(genre)
      for (const keyword of movie.keywords) expect(KEYWORDS).toContain(keyword)
      expect(movie.posterUrl.startsWith('https://')).toBe(true)
    }
  })
})