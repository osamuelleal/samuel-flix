import type { Movie } from '../types'
import { useI18n } from '../i18n/LanguageContext'
import { GenreChips } from './GenreChips'
import { MovieCard } from './MovieCard'

interface CatalogProps {
  movies: Movie[]
  genres: string[]
  counts: Map<string, number>
  activeGenre: string
  onGenreChange: (genre: string) => void
  selectedIds: string[]
  max: number
  onToggle: (id: string) => void
}

export function Catalog({
  movies,
  genres,
  counts,
  activeGenre,
  onGenreChange,
  selectedIds,
  max,
  onToggle,
}: CatalogProps) {
  const { t } = useI18n()
  return (
    <main id="inicio" className="mx-auto max-w-[1600px] px-4 pb-36 pt-24 md:px-10">
      <p className="text-xs font-semibold uppercase tracking-[0.28em] text-flix">{t.step}</p>
      <h1 className="mt-2 max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">
        {t.catalogHeading}
      </h1>
      <p className="mt-3 max-w-2xl text-base text-white/70 md:text-lg">{t.catalogIntro}</p>
      <div className="mt-6">
        <GenreChips genres={genres} counts={counts} active={activeGenre} onChange={onGenreChange} />
      </div>
      {movies.length === 0 ? (
        <p className="mt-10 text-white/60">{t.emptySearch}</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 md:gap-4">
          {movies.map((movie) => {
            const selected = selectedIds.includes(movie.id)
            const blocked = !selected && selectedIds.length >= max
            return (
              <MovieCard
                key={movie.id}
                movie={movie}
                selected={selected}
                disabled={blocked}
                onClick={() => onToggle(movie.id)}
              />
            )
          })}
        </div>
      )}
    </main>
  )
}
