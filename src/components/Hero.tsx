import type { ScoredMovie } from '../types'
import { formatRating, formatRuntime } from '../lib/format'
import { Poster } from './Poster'

interface HeroProps {
  pick: ScoredMovie
  eyebrow?: string
  onOpen: () => void
}

export function Hero({ pick, eyebrow = 'Recomendação nº 1', onOpen }: HeroProps) {
  const { movie, explanation } = pick
  return (
    <section className="relative min-h-[78vh] overflow-hidden">
      <div className="absolute inset-0">
        <Poster movie={movie} priority className="h-full w-full scale-105 blur-[2px]" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/50" />
      </div>
      <div className="relative z-10 mx-auto flex min-h-[78vh] max-w-[1600px] flex-col justify-end gap-6 px-4 pb-12 pt-28 md:flex-row md:items-end md:px-10 md:pb-16">
        <Poster movie={movie} priority className="hidden aspect-[2/3] w-44 shrink-0 rounded-md shadow-card md:block lg:w-56" />
        <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-white/70">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight md:text-6xl">{movie.title}</h1>
        <p className="mt-2 text-sm text-white/60">{movie.originalTitle}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="text-lg font-bold text-match">{explanation.matchPercent}% relevante</span>
          <span>{movie.year}</span>
          <span className="text-white/40">•</span>
          <span>{formatRuntime(movie.runtime)}</span>
          <span className="text-white/40">•</span>
          <span className="text-amber-300">{formatRating(movie.rating)}</span>
          <span className="text-white/40">•</span>
          <span>{movie.genres.join(' · ')}</span>
        </div>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85 md:text-lg">{movie.synopsis}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {explanation.reasons.map((reason) => (
            <span key={reason} className="rounded-full border border-white/15 bg-black/40 px-3 py-1 text-xs text-white/85">
              {reason}
            </span>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onOpen}
            className="rounded bg-white px-6 py-3 text-sm font-bold text-black transition hover:bg-white/85"
          >
            Ver detalhes
          </button>
          <p className="self-center text-sm text-white/70">
            Direção de {movie.director}
          </p>
        </div>
        </div>
      </div>
    </section>
  )
}
