import type { Locale } from './locale'

const GENRE_EN: Record<string, string> = {
  Ação: 'Action',
  'Ficção Científica': 'Science Fiction',
  Drama: 'Drama',
  Comédia: 'Comedy',
  Suspense: 'Thriller',
  Terror: 'Horror',
  Animação: 'Animation',
  Romance: 'Romance',
  Crime: 'Crime',
  Fantasia: 'Fantasy',
  Aventura: 'Adventure',
}

const KEYWORD_EN: Record<string, string> = {
  espaço: 'space',
  'viagem no tempo': 'time travel',
  'inteligência artificial': 'artificial intelligence',
  distopia: 'dystopia',
  alienígenas: 'aliens',
  apocalipse: 'apocalypse',
  'super-heróis': 'superheroes',
  magia: 'magic',
  'aventura épica': 'epic adventure',
  heist: 'heist',
  'crime organizado': 'organized crime',
  investigação: 'investigation',
  assassinato: 'murder',
  vingança: 'revenge',
  'terror psicológico': 'psychological horror',
  sobrenatural: 'supernatural',
  sobrevivência: 'survival',
  guerra: 'war',
  'história real': 'true story',
  família: 'family',
  amizade: 'friendship',
  amor: 'love',
  redenção: 'redemption',
  injustiça: 'injustice',
  poder: 'power',
  identidade: 'identity',
  'coming of age': 'coming of age',
  sátira: 'satire',
  música: 'music',
  esportes: 'sports',
  nostalgia: 'nostalgia',
  esperança: 'hope',
  tensão: 'tension',
  'mundo fantástico': 'fantasy world',
  animais: 'animals',
  escola: 'school',
  sonhos: 'dreams',
  futuro: 'future',
  traição: 'betrayal',
  coragem: 'courage',
}

export function genreLabel(genre: string, locale: Locale): string {
  if (locale === 'en') return GENRE_EN[genre] ?? genre
  return genre
}

export function keywordLabel(keyword: string, locale: Locale): string {
  if (locale === 'en') return KEYWORD_EN[keyword] ?? keyword
  return keyword
}

export function genreLabels(genres: string[], locale: Locale): string[] {
  return genres.map((genre) => genreLabel(genre, locale))
}

export function keywordLabels(keywords: string[], locale: Locale): string[] {
  return keywords.map((keyword) => keywordLabel(keyword, locale))
}
