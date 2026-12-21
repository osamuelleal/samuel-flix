import type { Explanation, Movie } from '../types'
import { cosineSimilarity } from './features'
import { GENRES } from './taxonomy'

function shared(left: string[], right: string[]): string[] {
  const set = new Set(right)
  return left.filter((item) => set.has(item))
}

function unique(values: string[]): string[] {
  return [...new Set(values)]
}

/**
 * Explica a nota comparando o filme recomendado com os escolhidos.
 * A influência principal é o favorito de maior cosseno no mesmo espaço de features.
 *
 * A sigmoid satura em 0 ou 1 quando o gênero separa bem os exemplos.
 * A porcentagem mostrada mistura o score da rede com o cosseno entre o filme
 * e o vetor de gosto, para dois matches certos não aparecerem todos como 99%.
 * O score cru continua disponível no modal.
 */
export function matchPercent(score: number, similarity: number): number {
  const aligned = Math.min(1, Math.max(0, similarity))
  const mixed = score * 0.65 + aligned * 0.35
  return Math.round(Math.min(0.99, Math.max(0, mixed)) * 100)
}

export function explainRecommendation(
  movie: Movie,
  score: number,
  selected: Movie[],
  vectors: Map<string, number[]>,
  preference: number[],
): Explanation {
  const movieVector = vectors.get(movie.id)
  if (!movieVector) throw new Error(`Sem vetor para ${movie.id}`)

  const influences = selected
    .map((pick) => {
      const pickVector = vectors.get(pick.id)
      if (!pickVector) throw new Error(`Sem vetor para ${pick.id}`)
      return {
        id: pick.id,
        title: pick.title,
        similarity: cosineSimilarity(movieVector, pickVector),
      }
    })
    .sort((a, b) => b.similarity - a.similarity || a.title.localeCompare(b.title, 'pt'))

  const primary = influences[0]
  const matchedGenres = unique(selected.flatMap((pick) => shared(movie.genres, pick.genres)))
  const matchedKeywords = unique(
    selected.flatMap((pick) => shared(movie.keywords, pick.keywords)),
  )

  const yearGap = Math.min(...selected.map((pick) => Math.abs(pick.year - movie.year)))
  const ratingGap = Math.min(
    ...selected.map((pick) => Math.abs(pick.rating - movie.rating)),
  )

  const reasons: string[] = []
  if (matchedGenres.length > 0) {
    reasons.push(`Gêneros em comum: ${matchedGenres.join(', ')}`)
  }
  if (matchedKeywords.length > 0) {
    reasons.push(`Clima parecido: ${matchedKeywords.slice(0, 3).join(', ')}`)
  }
  if (primary) {
    reasons.push(`Mais próximo de ${primary.title}`)
  }
  if (yearGap <= 8) {
    reasons.push(yearGap === 0 ? 'Mesma época de lançamento' : `Época próxima (${yearGap} anos)`)
  }
  if (ratingGap <= 0.6) {
    reasons.push('Nota parecida com a dos seus favoritos')
  }

  const knownGenres = matchedGenres.filter((genre) => GENRES.includes(genre as (typeof GENRES)[number]))
  if (reasons.length === 0) {
    reasons.push('Compatível com o vetor de gosto aprendido pela rede')
  }

  const preferenceSimilarity = cosineSimilarity(movieVector, preference)

  return {
    matchPercent: matchPercent(score, preferenceSimilarity),
    primaryInfluence: primary,
    influences,
    matchedGenres: knownGenres,
    matchedKeywords: matchedKeywords.slice(0, 4),
    reasons: reasons.slice(0, 4),
  }
}
