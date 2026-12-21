import { useCallback, useEffect, useMemo, useState } from 'react'
import { Catalog } from './components/Catalog'
import { MovieModal } from './components/MovieModal'
import { Navbar } from './components/Navbar'
import { Results } from './components/Results'
import { SelectionBar } from './components/SelectionBar'
import { TrainingOverlay } from './components/TrainingOverlay'
import { movies } from './data/movies'
import { normalizeSearch } from './lib/format'
import { GENRES, DEFAULT_EPOCHS } from './lib/taxonomy'
import { cancelRecommendation, runInWorker, type WorkerProgress } from './lib/workerClient'
import type { RecommendationResult, ScoredMovie } from './types'

const MIN_PICKS = 3
const MAX_PICKS = 5

type Phase = 'browse' | 'training' | 'results'

function matchesQuery(movie: { title: string; originalTitle: string; director: string; keywords: string[] }, query: string) {
  if (!query) return true
  const haystack = normalizeSearch(
    [movie.title, movie.originalTitle, movie.director, ...movie.keywords].join(' '),
  )
  return haystack.includes(query)
}

export default function App() {
  const [phase, setPhase] = useState<Phase>('browse')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [query, setQuery] = useState('')
  const [genre, setGenre] = useState('Todos')
  const [progress, setProgress] = useState<WorkerProgress | null>(null)
  const [result, setResult] = useState<RecommendationResult | null>(null)
  const [active, setActive] = useState<ScoredMovie | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const normalizedQuery = normalizeSearch(query)
  const counts = useMemo(() => {
    const source =
      phase !== 'browse' && result ? result.recommendations.map((item) => item.movie) : movies
    const map = new Map<string, number>()
    for (const name of GENRES) {
      map.set(name, source.filter((movie) => movie.genres.includes(name)).length)
    }
    return map
  }, [phase, result])

  const selectedMovies = useMemo(
    () =>
      selectedIds
        .map((id) => movies.find((movie) => movie.id === id))
        .filter((movie): movie is (typeof movies)[number] => Boolean(movie)),
    [selectedIds],
  )

  const visibleCatalog = useMemo(
    () =>
      movies.filter((movie) => {
        const genreOk = genre === 'Todos' || movie.genres.includes(genre)
        return genreOk && matchesQuery(movie, normalizedQuery)
      }),
    [genre, normalizedQuery],
  )

  const visibleRecommendations = useMemo(() => {
    if (!result) return []
    return result.recommendations.filter((item) => {
      const genreOk = genre === 'Todos' || item.movie.genres.includes(genre)
      return genreOk && matchesQuery(item.movie, normalizedQuery)
    })
  }, [result, genre, normalizedQuery])

  const filtering = genre !== 'Todos' || normalizedQuery.length > 0

  const generate = useCallback(async (ids: string[]) => {
    setNotice(null)
    setActive(null)
    setProgress(null)
    setPhase('training')
    try {
      const next = await runInWorker({
        movies,
        selectedIds: ids,
        onEpoch: setProgress,
      })
      setResult(next)
      setPhase('results')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error) {
      if (error instanceof Error && error.message === 'cancelled') return
      setNotice('Não foi possível treinar o modelo neste navegador. Tente de novo.')
      setPhase('browse')
    }
  }, [])

  const toggle = (id: string) => {
    setNotice(null)
    setSelectedIds((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id)
      if (current.length >= MAX_PICKS) {
        setNotice('Você pode escolher no máximo 5 filmes.')
        return current
      }
      return [...current, id]
    })
  }

  const addFavorite = (id: string) => {
    if (selectedIds.includes(id) || selectedIds.length >= MAX_PICKS) return
    const next = [...selectedIds, id]
    setSelectedIds(next)
    setActive(null)
    void generate(next)
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || event.repeat) return
      if (phase !== 'browse') return
      const target = event.target
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return
      if (selectedIds.length < MIN_PICKS) return
      event.preventDefault()
      void generate(selectedIds)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [generate, phase, selectedIds])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 3200)
    return () => window.clearTimeout(timer)
  }, [notice])

  const resetLabel = phase === 'browse' ? 'Limpar' : 'Editar escolhas'
  const showReset = phase !== 'browse' || selectedIds.length > 0

  return (
    <div className="min-h-screen">
      <Navbar
        query={query}
        onQueryChange={setQuery}
        showReset={showReset}
        resetLabel={resetLabel}
        onReset={() => {
          if (phase === 'browse') {
            setSelectedIds([])
            setNotice(null)
            return
          }
          cancelRecommendation()
          setPhase('browse')
          setActive(null)
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
      />
      {phase !== 'browse' && result ? (
        <Results
          result={result}
          selected={selectedMovies}
          visible={visibleRecommendations}
          filtering={filtering}
          genres={[...GENRES]}
          counts={counts}
          activeGenre={genre}
          onGenreChange={setGenre}
          onOpen={setActive}
        />
      ) : (
        <Catalog
          movies={visibleCatalog}
          genres={[...GENRES]}
          counts={counts}
          activeGenre={genre}
          onGenreChange={setGenre}
          selectedIds={selectedIds}
          max={MAX_PICKS}
          onToggle={toggle}
        />
      )}
      {phase === 'browse' ? (
        <SelectionBar
          movies={selectedMovies}
          min={MIN_PICKS}
          max={MAX_PICKS}
          onRemove={(id) => setSelectedIds((current) => current.filter((item) => item !== id))}
          onClear={() => setSelectedIds([])}
          onGenerate={() => void generate(selectedIds)}
        />
      ) : null}
      {phase === 'training' ? (
        <TrainingOverlay
          progress={progress}
          totalEpochs={DEFAULT_EPOCHS}
          onCancel={() => {
            cancelRecommendation()
            setPhase(result ? 'results' : 'browse')
          }}
        />
      ) : null}
      {active ? (
        <MovieModal
          item={active}
          favoriteIds={selectedIds}
          maxFavorites={MAX_PICKS}
          onClose={() => setActive(null)}
          onAddFavorite={addFavorite}
        />
      ) : null}
      {notice ? (
        <div className="fixed bottom-28 left-1/2 z-50 -translate-x-1/2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black shadow-card">
          {notice}
        </div>
      ) : null}
      <footer className="px-4 py-8 text-center text-xs text-white/40 md:px-10">
        Samuel Flix · portfólio de Engenharia de IA Aplicada (UniPDS) · TensorFlow.js 100% no navegador
      </footer>
    </div>
  )
}
