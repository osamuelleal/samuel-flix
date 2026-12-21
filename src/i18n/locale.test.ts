import { describe, expect, it } from 'vitest'
import { movies } from '../data/movies'
import { GENRES, KEYWORDS } from '../lib/taxonomy'
import { genreLabel, keywordLabel } from './labels'
import { resolveLocale } from './locale'
import { formatReason, movieSynopsis, movieTitle } from './text'

describe('idioma', () => {
  it('prefere o idioma salvo e cai para pt-BR fora do inglês', () => {
    expect(resolveLocale('en', 'pt-BR')).toBe('en')
    expect(resolveLocale('pt-BR', 'en-US')).toBe('pt-BR')
    expect(resolveLocale(null, 'en-US')).toBe('en')
    expect(resolveLocale(null, 'en')).toBe('en')
    expect(resolveLocale(null, 'pt-BR')).toBe('pt-BR')
    expect(resolveLocale(null, 'pt')).toBe('pt-BR')
    expect(resolveLocale(null, 'es-ES')).toBe('pt-BR')
    expect(resolveLocale(null, undefined)).toBe('pt-BR')
    expect(resolveLocale('fr', 'en')).toBe('en')
  })

  it('traduz gêneros, climas e o título em inglês sem mudar o id do catálogo', () => {
    for (const genre of GENRES) {
      expect(genreLabel(genre, 'pt-BR')).toBe(genre)
      expect(genreLabel(genre, 'en').length).toBeGreaterThan(0)
    }
    for (const keyword of KEYWORDS) {
      expect(keywordLabel(keyword, 'pt-BR')).toBe(keyword)
      expect(keywordLabel(keyword, 'en').length).toBeGreaterThan(0)
    }
    const matrix = movies.find((movie) => movie.id === 'matrix')
    expect(matrix).toBeTruthy()
    expect(movieTitle(matrix!, 'pt-BR')).toBe('Matrix')
    expect(movieTitle(matrix!, 'en')).toBe('The Matrix')
    expect(movieSynopsis(matrix!, 'en').toLowerCase()).toContain('simulation')
    expect(genreLabel('Ficção Científica', 'en')).toBe('Science Fiction')
  })

  it('formata os motivos da recomendação nos dois idiomas', () => {
    const titleFor = (id: string) => (id === 'matrix' ? 'The Matrix' : id)
    const shared = formatReason({ kind: 'genres', values: ['Ficção Científica', 'Ação'] }, 'en', titleFor)
    expect(shared).toBe('Shared genres: Science Fiction, Action')
    expect(shared).not.toContain('Ficção')
    expect(formatReason({ kind: 'closest', id: 'matrix' }, 'pt-BR', () => 'Matrix')).toBe('Mais próximo de Matrix')
    expect(formatReason({ kind: 'nearEra', years: 3 }, 'en', titleFor)).toBe('Close in time (3 years)')
  })
})