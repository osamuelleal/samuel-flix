import raw from './movies.json'
import type { Movie } from '../types'
import { synopsisEn } from './synopsis.en'

type CatalogMovie = Omit<Movie, 'synopsisEn'>

export const movies: Movie[] = (raw as CatalogMovie[]).map((movie) => ({
  ...movie,
  synopsisEn: synopsisEn[movie.id] ?? '',
}))
