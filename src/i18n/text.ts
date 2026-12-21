import type { Movie, Reason } from '../types'
import { genreLabels, keywordLabel, keywordLabels } from './labels'
import type { Locale } from './locale'
import { messages } from './messages'

export function movieTitle(movie: Pick<Movie, 'title' | 'originalTitle'>, locale: Locale): string {
  return locale === 'en' ? movie.originalTitle : movie.title
}

export function movieSubtitle(movie: Pick<Movie, 'title' | 'originalTitle'>, locale: Locale): string {
  if (locale === 'en') return ''
  return movie.originalTitle !== movie.title ? movie.originalTitle : ''
}

export function movieSynopsis(movie: Pick<Movie, 'synopsis' | 'synopsisEn'>, locale: Locale): string {
  return locale === 'en' ? movie.synopsisEn : movie.synopsis
}

export function searchBlob(movie: Movie): string {
  return [
    movie.title,
    movie.originalTitle,
    movie.director,
    movie.synopsis,
    movie.synopsisEn,
    ...movie.genres,
    ...genreLabels(movie.genres, 'en'),
    ...movie.keywords,
    ...keywordLabels(movie.keywords, 'en'),
  ].join(' ')
}

export function reasonKey(reason: Reason): string {
  switch (reason.kind) {
    case 'genres':
      return `genres:${reason.values.join('|')}`
    case 'keywords':
      return `keywords:${reason.values.join('|')}`
    case 'closest':
      return `closest:${reason.id}`
    case 'nearEra':
      return `near:${reason.years}`
    default:
      return reason.kind
  }
}

export function formatReason(reason: Reason, locale: Locale, titleFor: (id: string) => string): string {
  const copy = messages[locale]
  switch (reason.kind) {
    case 'genres':
      return copy.sharedGenres(genreLabels(reason.values, locale).join(', '))
    case 'keywords':
      return copy.similarMood(keywordLabels(reason.values, locale).join(', '))
    case 'closest':
      return copy.closestTo(titleFor(reason.id))
    case 'sameEra':
      return copy.sameEra
    case 'nearEra':
      return copy.nearEra(reason.years)
    case 'similarRating':
      return copy.similarRating
    case 'learned':
      return copy.learnedTaste
  }
}

export function capitalizeLabel(label: string): string {
  if (!label) return label
  return label.charAt(0).toLocaleUpperCase('en') + label.slice(1)
}

export function vibeLabel(keyword: string, locale: Locale): string {
  return capitalizeLabel(keywordLabel(keyword, locale))
}
