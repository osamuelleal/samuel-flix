import type { Movie } from '../types'
import { useI18n } from '../i18n/LanguageContext'
import { movieTitle } from '../i18n/text'
import { Poster } from './Poster'

interface SelectionBarProps {
  movies: Movie[]
  max: number
  min: number
  onRemove: (id: string) => void
  onGenerate: () => void
  onClear: () => void
}

export function SelectionBar({ movies, max, min, onRemove, onGenerate, onClear }: SelectionBarProps) {
  const { locale, t } = useI18n()
  const ready = movies.length >= min
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-black/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:px-10">
        <div className="flex items-center justify-between gap-3 md:block md:w-44">
          <p className="text-sm font-semibold">{t.selectedCount(movies.length, max)}</p>
          <button
            type="button"
            onClick={onClear}
            className="text-xs text-white/60 underline-offset-2 hover:text-white hover:underline md:mt-1"
          >
            {t.clearSelection}
          </button>
        </div>
        <div className="row-scroll flex min-w-0 flex-1 gap-2 overflow-x-auto">
          {movies.length === 0 ? (
            <p className="self-center text-sm text-white/50">{t.pickHint(min, max)}</p>
          ) : (
            movies.map((movie) => {
              const title = movieTitle(movie, locale)
              return (
                <button
                  key={movie.id}
                  type="button"
                  onClick={() => onRemove(movie.id)}
                  className="group relative h-14 w-10 shrink-0 overflow-hidden rounded"
                  aria-label={t.removeMovie(title)}
                  title={t.removeMovie(title)}
                >
                  <Poster movie={movie} className="h-full w-full" />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/60 text-xs font-bold opacity-0 transition group-hover:opacity-100">
                    ✕
                  </span>
                </button>
              )
            })
          )}
        </div>
        <div className="flex items-center gap-3">
          {ready ? (
            <p className="hidden text-xs text-white/50 lg:block">{t.enterAlso}</p>
          ) : (
            <p className="hidden text-xs text-white/50 lg:block">{t.remaining(min - movies.length)}</p>
          )}
          <button
            type="button"
            onClick={onGenerate}
            disabled={!ready}
            className="w-full rounded bg-flix px-5 py-3 text-sm font-bold uppercase tracking-wide text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-white/15 disabled:text-white/40 md:w-auto"
          >
            {t.generate}
          </button>
        </div>
      </div>
    </div>
  )
}
