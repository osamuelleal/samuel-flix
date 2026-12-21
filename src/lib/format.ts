export function formatRating(rating: number, locale: string = 'pt-BR'): string {
  return rating.toLocaleString(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })
}

export function formatRuntime(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours <= 0) return `${rest} min`
  if (rest === 0) return `${hours}h`
  return `${hours}h ${rest}min`
}

export function formatLoss(loss: number): string {
  if (!Number.isFinite(loss)) return '—'
  return loss.toFixed(4)
}

export function formatPercent(value: number): string {
  return `${Math.round(value * 100)}%`
}

export function normalizeSearch(value: string): string {
  return value
    .toLocaleLowerCase('pt-BR')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
}
