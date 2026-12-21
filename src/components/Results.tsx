import type { Movie, RecommendationResult, ScoredMovie } from '../types'
import { useI18n } from '../i18n/LanguageContext'
import { genreLabel } from '../i18n/labels'
import { movieTitle, vibeLabel } from '../i18n/text'
import { Carousel } from './Carousel'
import { GenreChips } from './GenreChips'
import { Hero } from './Hero'
import { ModelDetails } from './ModelDetails'
import { MovieCard } from './MovieCard'
import { Poster } from './Poster'

interface ResultsProps {
  result: RecommendationResult
  selected: Movie[]
  visible: ScoredMovie[]
  filtering: boolean
  genres: string[]
  counts: Map<string, number>
  activeGenre: string
  onGenreChange: (genre: string) => void
  onOpen: (item: ScoredMovie) => void
}

export function Results({
  result,
  selected,
  visible,
  filtering,
  genres,
  counts,
  activeGenre,
  onGenreChange,
  onOpen,
}: ResultsProps) {
  const { locale, t } = useI18n()
  const hero = filtering ? visible[0] : result.recommendations[0]
  if (!hero) {
    return <p className="px-4 pt-28 text-white/70 md:px-10">{t.emptyFilter}</p>
  }

  const rest = (filtering ? visible.slice(1) : result.recommendations.slice(1)).filter(
    (item) => item.movie.id !== hero.movie.id,
  )
  const genreRows = result.topGenres
    .map((genre) => ({
      genre,
      items: result.recommendations
        .filter((item) => item.movie.id !== hero.movie.id && item.movie.genres.includes(genre))
        .slice(0, 16),
    }))
    .filter((row) => row.items.length >= 4)
    .slice(0, 2)
  const vibe = result.topKeywords[0]
  const vibeItems = vibe
    ? result.recommendations
        .filter((item) => item.movie.id !== hero.movie.id && item.movie.keywords.includes(vibe))
        .slice(0, 16)
    : []

  return (
    <div>
      <Hero
        pick={hero}
        eyebrow={filtering ? t.bestFilter : t.topPick}
        onOpen={() => onOpen(hero)}
      />
      <div className="mx-4 mb-6 md:mx-10">
        <GenreChips genres={genres} counts={counts} active={activeGenre} onChange={onGenreChange} />
      </div>
      <div className="mx-4 mb-8 md:mx-10">
        <h2 className="mb-3 text-lg font-bold">{t.becauseYouPicked}</h2>
        <div className="flex gap-3 overflow-x-auto">
          {selected.map((movie) => (
            <div key={movie.id} className="w-16 shrink-0">
              <Poster movie={movie} className="aspect-[2/3] w-full rounded" />
              <p className="mt-1 line-clamp-2 text-[11px] text-white/70">{movieTitle(movie, locale)}</p>
            </div>
          ))}
        </div>
      </div>
      {filtering ? (
        <section className="px-4 pb-10 md:px-10">
          <h2 className="mb-4 text-xl font-bold">{t.filtering}</h2>
          {visible.length === 0 ? (
            <p className="text-white/60">{t.emptyFilter}</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {visible
                .filter((item) => item.movie.id !== hero.movie.id)
                .map((item) => (
                <MovieCard
                  key={item.movie.id}
                  movie={item.movie}
                  matchPercent={item.explanation.matchPercent}
                  onClick={() => onOpen(item)}
                />
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          <Carousel
            title={t.topRow}
            items={rest.slice(0, 15).map((item) => ({
              movie: item.movie,
              matchPercent: item.explanation.matchPercent,
            }))}
            onOpen={(movie) => {
              const item = result.recommendations.find((entry) => entry.movie.id === movie.id)
              if (item) onOpen(item)
            }}
          />
          {genreRows.map((row) => (
            <Carousel
              key={row.genre}
              title={t.becauseGenre(genreLabel(row.genre, locale))}
              items={row.items.map((item) => ({
                movie: item.movie,
                matchPercent: item.explanation.matchPercent,
              }))}
              onOpen={(movie) => {
                const item = result.recommendations.find((entry) => entry.movie.id === movie.id)
                if (item) onOpen(item)
              }}
            />
          ))}
          {vibe && vibeItems.length >= 4 ? (
            <Carousel
              title={t.vibeRow(vibeLabel(vibe, locale))}
              items={vibeItems.map((item) => ({
                movie: item.movie,
                matchPercent: item.explanation.matchPercent,
              }))}
              onOpen={(movie) => {
                const item = result.recommendations.find((entry) => entry.movie.id === movie.id)
                if (item) onOpen(item)
              }}
            />
          ) : null}
        </>
      )}
      <ModelDetails metrics={result.metrics} />
    </div>
  )
}
