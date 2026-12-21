/**
 * Vocabulário fechado de features.
 * Gêneros e climas/palavras-chave viram multi-hot ponderado,
 * no mesmo espírito do one-hot de categoria e cor do gabarito UniPDS.
 */
export const GENRES = [
  'Ação',
  'Ficção Científica',
  'Drama',
  'Comédia',
  'Suspense',
  'Terror',
  'Animação',
  'Romance',
  'Crime',
  'Fantasia',
  'Aventura',
] as const

export const KEYWORDS = [
  'espaço',
  'viagem no tempo',
  'inteligência artificial',
  'distopia',
  'alienígenas',
  'apocalipse',
  'super-heróis',
  'magia',
  'aventura épica',
  'heist',
  'crime organizado',
  'investigação',
  'assassinato',
  'vingança',
  'terror psicológico',
  'sobrenatural',
  'sobrevivência',
  'guerra',
  'história real',
  'família',
  'amizade',
  'amor',
  'redenção',
  'injustiça',
  'poder',
  'identidade',
  'coming of age',
  'sátira',
  'música',
  'esportes',
  'nostalgia',
  'esperança',
  'tensão',
  'mundo fantástico',
  'animais',
  'escola',
  'sonhos',
  'futuro',
  'traição',
  'coragem',
] as const

export type Genre = (typeof GENRES)[number]
export type Keyword = (typeof KEYWORDS)[number]

/**
 * Pesos espelhando o gabarito (categoria 0.4, cor 0.3, preço 0.2, idade 0.1):
 * gênero é o sinal mais forte, clima/palavras-chave o segundo,
 * ano de lançamento e nota entram normalizados.
 */
export const WEIGHTS = {
  genres: 0.4,
  keywords: 0.3,
  year: 0.2,
  rating: 0.1,
} as const

export const GENRE_COLORS: Record<string, string> = {
  Ação: '#E50914',
  'Ficção Científica': '#2563eb',
  Drama: '#b45309',
  Comédia: '#f59e0b',
  Suspense: '#7c3aed',
  Terror: '#9f1239',
  Animação: '#059669',
  Romance: '#db2777',
  Crime: '#52525b',
  Fantasia: '#7c3aed',
  Aventura: '#0284c7',
}

export const ARCHITECTURE = '128 → 64 → 32 → 1 (sigmoid)'
export const OPTIMIZER = 'Adam (lr 0.01)'
export const LOSS_FN = 'binaryCrossentropy'
export const DEFAULT_EPOCHS = 40
export const DEFAULT_SEED = 42

export function genreColor(genre: string): string {
  return GENRE_COLORS[genre] ?? '#E50914'
}
