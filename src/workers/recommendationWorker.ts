import type { WorkerInbound, WorkerOutbound } from '../types'
import { runRecommendation } from '../lib/engine'

interface WorkerScope {
  onmessage: ((event: MessageEvent<WorkerInbound>) => void) | null
  postMessage: (message: WorkerOutbound) => void
}

const scope = self as unknown as WorkerScope

scope.onmessage = (event: MessageEvent<WorkerInbound>) => {
  const message = event.data
  if (message.action !== 'run') return

  void runRecommendation({
    movies: message.movies,
    selectedIds: message.selectedIds,
    epochs: message.epochs,
    seed: message.seed,
    onEpoch: (log, totalEpochs) => {
      scope.postMessage({
        type: 'epoch',
        epoch: log.epoch,
        totalEpochs,
        loss: log.loss,
        accuracy: log.accuracy,
      })
    },
  })
    .then((result) => {
      scope.postMessage({ type: 'done', result })
    })
    .catch((error: unknown) => {
      const messageText = error instanceof Error ? error.message : 'Falha ao treinar o modelo.'
      scope.postMessage({ type: 'error', message: messageText })
    })
}
