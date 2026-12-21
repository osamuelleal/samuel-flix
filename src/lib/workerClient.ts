import type { Movie, RecommendationResult, TrainingLog, WorkerInbound, WorkerOutbound } from '../types'
import { DEFAULT_EPOCHS, DEFAULT_SEED } from './taxonomy'

export interface WorkerProgress {
  epoch: number
  totalEpochs: number
  loss: number
  accuracy: number
}

export interface RunInWorkerOptions {
  movies: Movie[]
  selectedIds: string[]
  epochs?: number
  seed?: number
  onEpoch?: (progress: WorkerProgress) => void
  signal?: { cancelled: boolean }
}

let activeWorker: Worker | null = null
let rejectActive: ((error: Error) => void) | null = null

export function cancelRecommendation(): void {
  activeWorker?.terminate()
  activeWorker = null
  const reject = rejectActive
  rejectActive = null
  reject?.(new Error('cancelled'))
}

/**
 * Ponte da thread principal com o Web Worker.
 * O TensorFlow.js só é importado dentro do worker, então a UI não trava
 * e o bundle da página não carrega o runtime até a hora de treinar.
 */
export function runInWorker(options: RunInWorkerOptions): Promise<RecommendationResult> {
  cancelRecommendation()
  const worker = new Worker(new URL('../workers/recommendationWorker.ts', import.meta.url), {
    type: 'module',
  })
  activeWorker = worker

  const payload: WorkerInbound = {
    action: 'run',
    movies: options.movies,
    selectedIds: options.selectedIds,
    epochs: options.epochs ?? DEFAULT_EPOCHS,
    seed: options.seed ?? DEFAULT_SEED,
  }

  return new Promise((resolve, reject) => {
    let settled = false
    const settle = (callback: () => void) => {
      if (settled) return
      settled = true
      if (activeWorker === worker) activeWorker = null
      if (rejectActive === reject) rejectActive = null
      callback()
    }
    rejectActive = (error) => settle(() => reject(error))

    worker.onmessage = (event: MessageEvent<WorkerOutbound>) => {
      const message = event.data
      if (message.type === 'epoch') {
        const log: TrainingLog = {
          epoch: message.epoch,
          loss: message.loss,
          accuracy: message.accuracy,
        }
        options.onEpoch?.({ ...log, totalEpochs: message.totalEpochs })
        return
      }
      if (message.type === 'done') {
        worker.terminate()
        settle(() => {
          if (options.signal?.cancelled) reject(new Error('cancelled'))
          else resolve(message.result)
        })
        return
      }
      worker.terminate()
      settle(() => reject(new Error(message.message)))
    }
    worker.onerror = (event) => {
      worker.terminate()
      settle(() => reject(new Error(event.message || 'O Web Worker do modelo falhou.')))
    }
    worker.postMessage(payload)
  })
}
