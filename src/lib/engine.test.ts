import { describe, expect, it } from 'vitest'
import { movies as catalog } from '../data/movies'
import type { Movie } from '../types'
import { runRecommendation } from './engine'

function movie(
  id: string,
  genres: string[],
  keywords: string[],
  year: number,
  rating: number,
): Movie {
  return {
    id,
    title: id,
    originalTitle: id,
    year,
    genres,
    rating,
    runtime: 120,
    director: 'Direção',
    synopsis: 'Sinopse usada apenas no teste do motor.',
    synopsisEn: 'Synopsis used only by the engine test.',
    posterUrl: '',
    keywords,
  }
}

function fixture(): Movie[] {
  const sciFi: Movie[] = [
    movie('matrix', ['Ação', 'Ficção Científica'], ['inteligência artificial', 'distopia', 'futuro'], 1999, 8.7),
    movie('inception', ['Ação', 'Ficção Científica'], ['sonhos', 'tensão', 'identidade'], 2010, 8.8),
    movie('interstellar', ['Ficção Científica', 'Drama'], ['espaço', 'família', 'futuro'], 2014, 8.7),
    movie('arrival', ['Ficção Científica', 'Drama'], ['espaço', 'alienígenas', 'identidade'], 2016, 7.9),
    movie('blade-runner', ['Ficção Científica', 'Suspense'], ['inteligência artificial', 'distopia', 'identidade'], 1982, 8.1),
    movie('dune', ['Ficção Científica', 'Aventura'], ['espaço', 'aventura épica', 'poder'], 2021, 8.0),
    movie('alien', ['Terror', 'Ficção Científica'], ['espaço', 'alienígenas', 'sobrevivência'], 1979, 8.5),
    movie('ex-machina', ['Ficção Científica', 'Suspense'], ['inteligência artificial', 'identidade', 'tensão'], 2014, 7.7),
    movie('martian', ['Ficção Científica', 'Aventura'], ['espaço', 'sobrevivência', 'esperança'], 2015, 8.0),
    movie('children-of-men', ['Drama', 'Ficção Científica'], ['distopia', 'futuro', 'esperança'], 2006, 7.9),
    movie('moon', ['Ficção Científica', 'Drama'], ['espaço', 'identidade', 'solidão'], 2009, 7.8),
    movie('gattaca', ['Ficção Científica', 'Drama'], ['futuro', 'identidade', 'injustiça'], 1997, 7.8),
  ]
  const comedy: Movie[] = Array.from({ length: 10 }, (_, index) =>
    movie(
      `comedy-${index}`,
      ['Comédia'],
      ['sátira', 'amizade', 'escola'],
      1995 + index,
      7.2 + (index % 4) * 0.2,
    ),
  )
  const horror: Movie[] = Array.from({ length: 10 }, (_, index) =>
    movie(
      `horror-${index}`,
      ['Terror'],
      ['terror psicológico', 'sobrenatural', 'tensão'],
      1985 + index * 2,
      6.8 + (index % 5) * 0.2,
    ),
  )
  const drama: Movie[] = Array.from({ length: 8 }, (_, index) =>
    movie(
      `drama-${index}`,
      ['Drama'],
      ['família', 'redenção', 'história real'],
      1990 + index,
      7.4 + (index % 3) * 0.3,
    ),
  )
  return [...sciFi, ...comedy, ...horror, ...drama]
}

describe('motor de recomendação TensorFlow.js', () => {
  it('3 filmes de ficção científica puxam ficção científica e excluem os escolhidos', async () => {
    const movies = fixture()
    const selectedIds = ['matrix', 'inception', 'interstellar']
    const result = await runRecommendation({
      movies,
      selectedIds,
      epochs: 36,
      seed: 42,
    })

    const ranked = result.recommendations
    expect(ranked.length).toBe(movies.length - selectedIds.length)
    for (const item of ranked) {
      expect(selectedIds).not.toContain(item.movie.id)
    }

    const top = ranked.slice(0, 8)
    const sciFiHits = top.filter((item) => item.movie.genres.includes('Ficção Científica'))
    if (sciFiHits.length < 6) {
      console.log(
        top
          .map(
            (item) =>
              `${item.score.toFixed(3)} ${item.movie.id} [${item.movie.genres.join(', ')}]`,
          )
          .join('\n'),
      )
    }
    expect(sciFiHits.length).toBeGreaterThanOrEqual(6)

    const mean = (ids: (item: (typeof ranked)[number]) => boolean) => {
      const group = ranked.filter(ids)
      return group.reduce((sum, item) => sum + item.score, 0) / group.length
    }
    const sciFiScore = mean((item) => item.movie.genres.includes('Ficção Científica'))
    const comedyScore = mean((item) => item.movie.genres[0] === 'Comédia')
    expect(sciFiScore).toBeGreaterThan(comedyScore)

    expect(result.metrics.featureVectorSize).toBeGreaterThan(10)
    expect(result.metrics.logs).toHaveLength(36)
    expect(result.metrics.finalLoss).toBeLessThan(result.metrics.logs[0].loss)
    expect(result.topGenres[0]).toBe('Ficção Científica')
    expect(result.recommendations[0].explanation.primaryInfluence.title.length).toBeGreaterThan(0)
  })

  it('3 filmes de terror puxam terror e também excluem a seleção', async () => {
    const movies = fixture()
    const selectedIds = ['horror-0', 'horror-1', 'horror-2']
    const result = await runRecommendation({
      movies,
      selectedIds,
      epochs: 30,
      seed: 7,
    })

    for (const item of result.recommendations) {
      expect(selectedIds).not.toContain(item.movie.id)
    }
    const top = result.recommendations.slice(0, 8)
    const horrorHits = top.filter((item) => item.movie.genres.includes('Terror') && item.movie.genres[0] === 'Terror')
    expect(horrorHits.length).toBeGreaterThanOrEqual(5)
    expect(result.topGenres).toContain('Terror')
  })

  it('no catálogo real, três ficções científicas sobem ao topo e saem da lista', async () => {
    const selectedIds = ['matrix', 'inception', 'interstellar']
    for (const id of selectedIds) {
      expect(catalog.some((movie) => movie.id === id)).toBe(true)
    }
    const selected = catalog.filter((movie) => selectedIds.includes(movie.id))
    const taste = new Set(selected.flatMap((movie) => [...movie.genres, ...movie.keywords]))
    const result = await runRecommendation({
      movies: catalog,
      selectedIds,
      epochs: 16,
      seed: 42,
    })

    expect(result.recommendations).toHaveLength(catalog.length - selectedIds.length)
    for (const item of result.recommendations) {
      expect(selectedIds).not.toContain(item.movie.id)
    }

    const related = (movie: Movie) =>
      movie.genres.some((genre) => taste.has(genre)) ||
      movie.keywords.some((keyword) => taste.has(keyword))
    const top = result.recommendations.slice(0, 10)
    const relatedHits = top.filter((item) => related(item.movie)).length
    const sciFiHits = top.filter((item) => item.movie.genres.includes('Ficção Científica')).length
    if (sciFiHits < 6 || relatedHits < 8) {
      console.log(
        top
          .map(
            (item) =>
              `${item.score.toFixed(3)} ${item.movie.title} [${item.movie.genres.join(', ')}]`,
          )
          .join('\n'),
      )
    }
    expect(sciFiHits).toBeGreaterThanOrEqual(6)
    expect(relatedHits).toBeGreaterThanOrEqual(8)
    expect(result.topGenres[0]).toBe('Ficção Científica')

    const topPercents = result.recommendations.slice(0, 8).map((item) => item.explanation.matchPercent)
    const last = result.recommendations.at(-1)
    expect(new Set(topPercents).size).toBeGreaterThan(1)
    expect(topPercents[0]).toBeGreaterThan(last?.explanation.matchPercent ?? 100)
  })
})
