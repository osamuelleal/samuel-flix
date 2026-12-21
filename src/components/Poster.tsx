import { useState } from 'react'
import type { Movie } from '../types'
import { genreColor } from '../lib/taxonomy'

interface PosterProps {
  movie: Movie
  className?: string
  priority?: boolean
}

export function FallbackPoster({ movie, className = '' }: { movie: Movie; className?: string }) {
  const color = genreColor(movie.genres[0] ?? 'Ação')
  return (
    <div
      className={`relative h-full w-full overflow-hidden ${className}`}
      style={{
        background: `linear-gradient(165deg, ${color} 0%, #1a1a1a 58%, #0a0a0a 100%)`,
      }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_0%,rgba(255,255,255,0.28),transparent_42%)]" />
      <div className="absolute -right-6 top-8 h-24 w-24 rounded-full border border-white/20" />
      <div className="relative flex h-full flex-col justify-between p-3 text-left">
        <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/80">
          {movie.genres[0]}
        </span>
        <span className="text-lg font-extrabold leading-tight text-white drop-shadow">
          {movie.title}
        </span>
        <span className="text-xs font-medium text-white/75">{movie.year}</span>
      </div>
    </div>
  )
}

export function Poster({ movie, className = '', priority = false }: PosterProps) {
  const [failed, setFailed] = useState(movie.posterUrl.length === 0)

  return (
    <div className={`relative overflow-hidden bg-neutral-900 ${className}`}>
      {failed ? (
        <FallbackPoster movie={movie} />
      ) : (
        <img
          src={movie.posterUrl}
          alt={`Pôster de ${movie.title}`}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  )
}
