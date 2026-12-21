import type { ModelMetrics } from '../types'
import { formatLoss, formatPercent } from '../lib/format'

function LossSparkline({ losses }: { losses: number[] }) {
  if (losses.length < 2) return null
  const min = Math.min(...losses)
  const max = Math.max(...losses)
  const width = 280
  const height = 72
  const points = losses
    .map((loss, index) => {
      const x = (index / (losses.length - 1)) * width
      const y = height - ((loss - min) / (max - min || 1)) * (height - 8) - 4
      return `${x},${y}`
    })
    .join(' ')
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-20 w-full" role="img" aria-label="Curva de loss por época">
      <polyline fill="none" stroke="#E50914" strokeWidth="2.5" points={points} />
    </svg>
  )
}

export function ModelDetails({ metrics }: { metrics: ModelMetrics }) {
  const cards = [
    ['Épocas', String(metrics.epochs)],
    ['Loss final', formatLoss(metrics.finalLoss)],
    ['Acurácia final', formatPercent(metrics.finalAccuracy)],
    ['Vetor de features', String(metrics.featureVectorSize)],
    ['Inferência', `${metrics.inferenceMs.toLocaleString('pt-BR')} ms`],
    ['Amostras', String(metrics.sampleCount)],
    ['Backend', metrics.backend],
    ['Perda', metrics.lossFn],
  ]
  return (
    <details className="group mx-4 mb-8 rounded-xl border border-white/10 bg-white/[0.04] md:mx-10">
      <summary className="cursor-pointer list-none px-5 py-4 font-semibold marker:content-none">
        <span className="mr-2 text-flix transition group-open:rotate-90 inline-block">▸</span>
        Detalhes do Modelo (TensorFlow.js)
      </summary>
      <div className="space-y-4 px-5 pb-5">
        <p className="max-w-3xl text-sm leading-relaxed text-white/70">
          Arquitetura {metrics.architecture}, otimizador {metrics.optimizer}, perda {metrics.lossFn}.
          Cada exemplo é a concatenação do vetor de gosto com o vetor do filme. A saída sigmoid é a
          chance de aquele filme combinar com a seleção — calculada aqui no navegador, sem servidor.
        </p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {cards.map(([label, value]) => (
            <div key={label} className="rounded-lg bg-black/40 px-3 py-3">
              <p className="text-[11px] uppercase tracking-wider text-white/45">{label}</p>
              <p className="mt-1 text-lg font-semibold">{value}</p>
            </div>
          ))}
        </div>
        <div>
          <p className="mb-1 text-xs uppercase tracking-wider text-white/45">Loss por época</p>
          <LossSparkline losses={metrics.logs.map((log) => log.loss)} />
        </div>
      </div>
    </details>
  )
}
