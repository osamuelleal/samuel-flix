import type { Movie } from '../types'
import { useI18n } from '../i18n/LanguageContext'
import { genreLabels } from '../i18n/labels'
import { movieTitle } from '../i18n/text'
import { formatRating } from '../lib/format'
import { Poster } from './Poster'

interface MovieCardProps {
  movie: Movie
  selected?: boolean
  disabled?: boolean
  matchPercent?: number
  onClick: () => void
}

export function MovieCard({
  movie,
  selected = false,
  disabled = false,
  matchPercent,
  onClick,
}: MovieCardProps) {
  const { locale } = useI18n()
  const title = movieTitle(movie, locale)
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={`movie-card group relative w-full text-left transition duration-300 ease-out hover:z-20 hover:scale-[1.06] focus-visible:z-20 focus-visible:scale-[1.04] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
        selected ? 'z-10 scale-[1.02]' : ''
      }`}
    >
      <div
        className={`overflow-hidden rounded-md bg-neutral-900 shadow-card ring-offset-2 ring-offset-ink ${
          selected ? 'ring-2 ring-flix' : 'ring-0'
        }`}
      >
        <Poster movie={movie} className="aspect-[2/3] w-full" />
        <div className="pointer-events-none absolute inset-0 rounded-md bg-gradient-to-t from-black via-black/20 to-transparent opacity-0 transition duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />
        <div className="absolute inset-x-0 bottom-0 translate-y-2 p-3 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
          <p className="line-clamp-2 text-sm font-bold leading-tight">{title}</p>
          <p className="mt-1 text-[11px] text-white/75">
            {movie.year} · {genreLabels(movie.genres.slice(0, 2), locale).join(' · ')}
          </p>
        </div>
        {selected ? (
          <span className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-flix text-sm font-bold shadow">
            ✓
          </span>
        ) : null}
        {matchPercent != null ? (
          <span className="absolute right-2 top-2 rounded bg-black/75 px-1.5 py-0.5 text-xs font-bold text-match">
            {matchPercent}%
          </span>
        ) : (
          <span className="absolute right-2 top-2 rounded bg-black/70 px-1.5 py-0.5 text-[11px] font-semibold text-amber-300">
            {formatRating(movie.rating, locale)}
          </span>
        )}
      </div>
      <p className="mt-2 line-clamp-1 px-0.5 text-sm font-medium text-white/90 md:hidden">{title}</p>
    </button>
  )
}
