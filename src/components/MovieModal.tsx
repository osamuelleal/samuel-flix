import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import type { ScoredMovie } from '../types'
import { movies } from '../data/movies'
import { useI18n } from '../i18n/LanguageContext'
import { genreLabels, keywordLabels } from '../i18n/labels'
import { formatReason, movieSubtitle, movieSynopsis, movieTitle, reasonKey } from '../i18n/text'
import { formatRating, formatRuntime } from '../lib/format'
import { Poster } from './Poster'

interface MovieModalProps {
  item: ScoredMovie
  favoriteIds: string[]
  maxFavorites: number
  onClose: () => void
  onAddFavorite: (id: string) => void
}

export function MovieModal({ item, favoriteIds, maxFavorites, onClose, onAddFavorite }: MovieModalProps) {
  const { locale, t } = useI18n()
  const { movie, explanation } = item
  const already = favoriteIds.includes(movie.id)
  const full = favoriteIds.length >= maxFavorites
  const title = movieTitle(movie, locale)
  const subtitle = movieSubtitle(movie, locale)
  const titleFor = (id: string) => {
    const found = movies.find((entry) => entry.id === id)
    return found ? movieTitle(found, locale) : id
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const primary = explanation.primaryInfluence
  const primaryTitle = titleFor(primary.id)

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="movie-dialog-title"
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-2xl bg-[#181818] shadow-card sm:rounded-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative h-56 sm:h-72">
          <Poster movie={movie} priority className="h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-transparent to-black/30" />
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-lg"
          >
            ×
          </button>
        </div>
        <div className="space-y-4 px-5 pb-6 pt-2 md:px-8">
          <div>
            <p className="text-sm font-bold text-match">
              {t.match(explanation.matchPercent)}
              <span className="ml-2 font-medium text-white/50">score {item.score.toFixed(2)}</span>
            </p>
            <h2 id="movie-dialog-title" className="text-3xl font-extrabold">{title}</h2>
            {subtitle ? <p className="text-sm text-white/55">{subtitle}</p> : null}
          </div>
          <p className="text-sm text-white/75">
            {movie.year} · {formatRuntime(movie.runtime)} · {t.rating} {formatRating(movie.rating, locale)} ·{' '}
            {genreLabels(movie.genres, locale).join(', ')}
          </p>
          <p className="leading-relaxed text-white/90">{movieSynopsis(movie, locale)}</p>
          <p className="text-sm text-white/70">
            <span className="text-white/45">{t.direction} · </span>
            {movie.director}
          </p>
          <div>
            <p className="text-xs uppercase tracking-wider text-white/45">{t.keywords}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {movie.keywords.map((keyword) => (
                <span key={keyword} className="rounded-full bg-white/10 px-3 py-1 text-xs">
                  {keywordLabels([keyword], locale)[0]}
                </span>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/30 p-4">
            <h3 className="font-semibold">{t.why}</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/80">
              {t.primaryInfluence(primaryTitle, Math.round(primary.similarity * 100))}
            </p>
            <ul className="mt-3 space-y-1 text-sm text-white/75">
              {explanation.influences.map((influence) => (
                <li key={influence.id}>
                  {titleFor(influence.id)} · {t.overlap(Math.round(influence.similarity * 100))}
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap gap-2">
              {explanation.reasons.map((reason) => (
                <span key={reasonKey(reason)} className="rounded-full bg-flix/20 px-3 py-1 text-xs text-red-100">
                  {formatReason(reason, locale, titleFor)}
                </span>
              ))}
            </div>
            {explanation.matchedGenres.length > 0 ? (
              <p className="mt-3 text-sm text-white/70">
                {t.matchedGenres(genreLabels(explanation.matchedGenres, locale).join(', '))}
              </p>
            ) : null}
            {explanation.matchedKeywords.length > 0 ? (
              <p className="text-sm text-white/70">
                {t.matchedKeywords(keywordLabels(explanation.matchedKeywords, locale).join(', '))}
              </p>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={already || full}
              onClick={() => onAddFavorite(movie.id)}
              className="rounded bg-flix px-4 py-3 text-sm font-bold disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40"
            >
              {already ? t.alreadyFavorite : full ? t.favoriteLimit : t.addFavorite}
            </button>
            <button type="button" onClick={onClose} className="rounded bg-white/10 px-4 py-3 text-sm font-semibold">
              {t.close}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
