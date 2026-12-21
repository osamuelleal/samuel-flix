import * as tf from '@tensorflow/tfjs'
import type { Movie, RecommendationResult, ScoredMovie, TrainingLog } from '../types'
import { explainRecommendation } from './explain'
import {
  encodeMovies,
  encodePreference,
  makeContext,
  mulberry32,
  sampleItems,
  topSliceLabels,
} from './features'
import {
  ARCHITECTURE,
  DEFAULT_EPOCHS,
  DEFAULT_SEED,
  GENRES,
  LOSS_FN,
  OPTIMIZER,
} from './taxonomy'

export interface RunOptions {
  movies: Movie[]
  selectedIds: string[]
  epochs?: number
  seed?: number
  onEpoch?: (log: TrainingLog, totalEpochs: number) => void
}

interface TasteProfile {
  id: string
  positiveIds: string[]
}

interface Example {
  input: number[]
  label: number
}

const COHORT_SIZE = 6
const NEGATIVE_RATIO = 2
const POSITIVE_REPEATS = 2
const USER_POSITIVE_REPEATS = 4

function byRatingThenId(a: Movie, b: Movie): number {
  return b.rating - a.rating || a.id.localeCompare(b.id)
}

/**
 * Perfis sintéticos por gênero substituem o users.json do gabarito.
 * Sem backend não há histórico de outras pessoas; cada perfil "assistiu"
 * os filmes mais bem avaliados daquele gênero, e o rótulo continua
 * 1 = combinou / 0 = não combinou.
 */
function buildCohort(movies: Movie[]): TasteProfile[] {
  const profiles: TasteProfile[] = []
  for (const genre of GENRES) {
    const picked = movies
      .filter((movie) => movie.genres.includes(genre))
      .sort(byRatingThenId)
      .slice(0, COHORT_SIZE)
    if (picked.length >= 4) {
      profiles.push({ id: `cohort:${genre}`, positiveIds: picked.map((movie) => movie.id) })
    }
  }
  return profiles
}

function negativesFor(
  movies: Movie[],
  positiveIds: string[],
  rng: () => number,
  count: number,
): Movie[] {
  const positives = movies.filter((movie) => positiveIds.includes(movie.id))
  const blocked = new Set(positiveIds)
  const genres = new Set(positives.flatMap((movie) => movie.genres))
  const disjoint = movies.filter(
    (movie) => !blocked.has(movie.id) && !movie.genres.some((genre) => genres.has(genre)),
  )
  const pool =
    disjoint.length >= count
      ? disjoint
      : movies.filter((movie) => !blocked.has(movie.id))
  return sampleItems(pool, count, rng)
}

function buildExamples(
  movies: Movie[],
  vectors: Map<string, number[]>,
  profiles: TasteProfile[],
  seed: number,
): Example[] {
  const examples: Example[] = []
  profiles.forEach((profile, profileIndex) => {
    const preference = encodePreference(profile.positiveIds, vectors)
    const repeats = profile.id === 'you' ? USER_POSITIVE_REPEATS : POSITIVE_REPEATS
    const rng = mulberry32(seed + profileIndex * 997 + profile.positiveIds.length * 13)
    const positives = movies.filter((movie) => profile.positiveIds.includes(movie.id))
    const negatives = negativesFor(
      movies,
      profile.positiveIds,
      rng,
      Math.max(positives.length * NEGATIVE_RATIO, 8),
    )

    for (let repeat = 0; repeat < repeats; repeat += 1) {
      for (const movie of positives) {
        const vector = vectors.get(movie.id)
        if (!vector) continue
        examples.push({ input: [...preference, ...vector], label: 1 })
      }
    }
    for (const movie of negatives) {
      const vector = vectors.get(movie.id)
      if (!vector) continue
      examples.push({ input: [...preference, ...vector], label: 0 })
    }
  })

  const shuffle = mulberry32(seed + 17)
  for (let index = examples.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(shuffle() * (index + 1))
    const current = examples[index]
    examples[index] = examples[swap]
    examples[swap] = current
  }
  return examples
}

async function ensureBackend(): Promise<string> {
  tf.enableProdMode()
  await tf.setBackend('cpu')
  await tf.ready()
  return tf.getBackend()
}

/**
 * Treina o tf.sequential do gabarito (128 → 64 → 32 → 1 sigmoid,
 * Adam 0.01, binaryCrossentropy) e pontua o catálogo.
 * A entrada de cada exemplo é [vetor do gosto | vetor do filme].
 */
export async function runRecommendation(options: RunOptions): Promise<RecommendationResult> {
  const epochs = options.epochs ?? DEFAULT_EPOCHS
  const seed = options.seed ?? DEFAULT_SEED
  const selectedIds = [...new Set(options.selectedIds)]
  if (selectedIds.length === 0) throw new Error('Nenhum filme selecionado.')

  const backend = await ensureBackend()

  const context = makeContext(options.movies)
  const vectors = encodeMovies(options.movies, context)
  const profiles: TasteProfile[] = [
    ...buildCohort(options.movies),
    { id: 'you', positiveIds: selectedIds },
  ]
  const examples = buildExamples(options.movies, vectors, profiles, seed)
  if (examples.length < 8) throw new Error('Dados insuficientes para treinar.')

  const inputSize = examples[0].input.length
  const xs = tf.tensor2d(examples.map((example) => example.input))
  const ys = tf.tensor2d(
    examples.map((example) => [example.label]),
    [examples.length, 1],
  )

  const model = tf.sequential()
  // Pesos iniciais com semente para o demo e os testes repetirem o mesmo treino.
  // O embaralhamento dos exemplos acontece antes, com RNG próprio.
  const kernel = (offset: number) => tf.initializers.glorotUniform({ seed: seed + offset })
  model.add(
    tf.layers.dense({
      inputShape: [inputSize],
      units: 128,
      activation: 'relu',
      kernelInitializer: kernel(1),
    }),
  )
  model.add(
    tf.layers.dense({ units: 64, activation: 'relu', kernelInitializer: kernel(2) }),
  )
  model.add(
    tf.layers.dense({ units: 32, activation: 'relu', kernelInitializer: kernel(3) }),
  )
  model.add(
    tf.layers.dense({ units: 1, activation: 'sigmoid', kernelInitializer: kernel(4) }),
  )
  model.compile({
    optimizer: tf.train.adam(0.01),
    loss: 'binaryCrossentropy',
    metrics: ['accuracy'],
  })

  const logs: TrainingLog[] = []
  try {
    await model.fit(xs, ys, {
      epochs,
      batchSize: Math.min(32, examples.length),
      shuffle: false,
      verbose: 0,
      callbacks: {
        onEpochEnd: (epoch, log) => {
          const metrics = log as { loss?: number; acc?: number; accuracy?: number } | undefined
          const entry: TrainingLog = {
            epoch: epoch + 1,
            loss: Number(metrics?.loss ?? 0),
            accuracy: Number(metrics?.acc ?? metrics?.accuracy ?? 0),
          }
          logs.push(entry)
          options.onEpoch?.(entry, epochs)
        },
      },
    })

    const preference = encodePreference(selectedIds, vectors)
    const candidates = options.movies.filter((movie) => !selectedIds.includes(movie.id))
    const inputs = candidates.map((movie) => {
      const vector = vectors.get(movie.id)
      if (!vector) throw new Error(`Sem vetor para ${movie.id}`)
      return [...preference, ...vector]
    })

    const started = performance.now()
    const inputTensor = tf.tensor2d(inputs)
    const prediction = model.predict(inputTensor) as tf.Tensor
    const scores = await prediction.data()
    const inferenceMs = performance.now() - started
    inputTensor.dispose()
    prediction.dispose()

    const selectedMovies = selectedIds.map((id) => {
      const movie = options.movies.find((item) => item.id === id)
      if (!movie) throw new Error(`Filme selecionado não está no catálogo: ${id}`)
      return movie
    })

    const recommendations: ScoredMovie[] = candidates
      .map((movie, index) => {
        const score = Number(scores[index] ?? 0)
        return {
          movie,
          score,
          explanation: explainRecommendation(movie, score, selectedMovies, vectors, preference),
        }
      })
      .sort(
        (a, b) =>
          b.score - a.score ||
          b.movie.rating - a.movie.rating ||
          a.movie.title.localeCompare(b.movie.title, 'pt'),
      )

    const last = logs[logs.length - 1]
    const genreOffset = 2
    const keywordOffset = 2 + GENRES.length
    return {
      recommendations,
      topGenres: topSliceLabels(preference, genreOffset, GENRES, 3),
      topKeywords: topSliceLabels(preference, keywordOffset, context.keywords, 3),
      metrics: {
        epochs,
        finalLoss: last?.loss ?? 0,
        finalAccuracy: last?.accuracy ?? 0,
        featureVectorSize: context.dimensions,
        inferenceMs: Math.round(inferenceMs * 10) / 10,
        backend,
        architecture: ARCHITECTURE,
        optimizer: OPTIMIZER,
        lossFn: LOSS_FN,
        sampleCount: examples.length,
        logs,
      },
    }
  } finally {
    xs.dispose()
    ys.dispose()
    model.dispose()
  }
}
