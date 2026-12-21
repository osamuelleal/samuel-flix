export interface Movie {
  id: string
  title: string
  originalTitle: string
  year: number
  genres: string[]
  rating: number
  runtime: number
  director: string
  keywords: string[]
  synopsis: string
  synopsisEn: string
  posterUrl: string
}

export type Reason =
  | { kind: 'genres'; values: string[] }
  | { kind: 'keywords'; values: string[] }
  | { kind: 'closest'; id: string }
  | { kind: 'sameEra' }
  | { kind: 'nearEra'; years: number }
  | { kind: 'similarRating' }
  | { kind: 'learned' }

export interface TrainingLog {
  epoch: number
  loss: number
  accuracy: number
}

export interface Influence {
  id: string
  title: string
  similarity: number
}

export interface Explanation {
  matchPercent: number
  primaryInfluence: Influence
  influences: Influence[]
  matchedGenres: string[]
  matchedKeywords: string[]
  reasons: Reason[]
}

export interface ScoredMovie {
  movie: Movie
  score: number
  explanation: Explanation
}

export interface ModelMetrics {
  epochs: number
  finalLoss: number
  finalAccuracy: number
  featureVectorSize: number
  inferenceMs: number
  backend: string
  architecture: string
  optimizer: string
  lossFn: string
  sampleCount: number
  logs: TrainingLog[]
}

export interface RecommendationResult {
  recommendations: ScoredMovie[]
  metrics: ModelMetrics
  topGenres: string[]
  topKeywords: string[]
}

export interface EpochMessage {
  type: 'epoch'
  epoch: number
  totalEpochs: number
  loss: number
  accuracy: number
}

export interface DoneMessage {
  type: 'done'
  result: RecommendationResult
}

export interface ErrorMessage {
  type: 'error'
  message: string
}

export type WorkerOutbound = EpochMessage | DoneMessage | ErrorMessage

export interface WorkerInbound {
  action: 'run'
  movies: Movie[]
  selectedIds: string[]
  epochs?: number
  seed?: number
}
