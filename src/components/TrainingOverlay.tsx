import { formatLoss, formatPercent } from '../lib/format'
import type { WorkerProgress } from '../lib/workerClient'

interface TrainingOverlayProps {
  progress: WorkerProgress | null
  totalEpochs: number
  onCancel: () => void
}

export function TrainingOverlay({ progress, totalEpochs, onCancel }: TrainingOverlayProps) {
  const epoch = progress?.epoch ?? 0
  const ratio = totalEpochs === 0 ? 0 : Math.min(1, epoch / totalEpochs)
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm">
      <div
        role="status"
        aria-live="polite"
        className="w-full max-w-md rounded-2xl border border-white/10 bg-panel p-6 shadow-card"
      >
        <p className="font-display text-4xl tracking-[0.14em] text-flix">SAMUEL FLIX</p>
        <h2 className="mt-3 text-2xl font-bold">Aprendendo o seu gosto</h2>
        <p className="mt-2 text-sm leading-relaxed text-white/70">
          A rede neural TensorFlow.js treina dentro de um Web Worker. A interface continua livre
          enquanto as épocas avançam.
        </p>
        <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-flix transition-all" style={{ width: `${ratio * 100}%` }} />
        </div>
        <div className="mt-3 flex items-end justify-between text-sm">
          <p className="font-semibold">
            Época {epoch} de {totalEpochs}
          </p>
          <p className="text-white/70">
            loss {formatLoss(progress?.loss ?? 0)}
            {progress ? ` · acurácia ${formatPercent(progress.accuracy)}` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="mt-6 text-sm text-white/60 underline-offset-2 hover:text-white hover:underline"
        >
          Cancelar
        </button>
      </div>
    </div>
  )
}
