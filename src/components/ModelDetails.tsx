import type { ModelMetrics } from '../types'
import { useI18n } from '../i18n/LanguageContext'
import { formatLoss, formatPercent } from '../lib/format'

function LossSparkline({ losses, label }: { losses: number[]; label: string }) {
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
    <svg viewBox={`0 0 ${width} ${height}`} className="h-20 w-full" role="img" aria-label={label}>
      <polyline fill="none" stroke="#E50914" strokeWidth="2.5" points={points} />
    </svg>
  )
}

export function ModelDetails({ metrics }: { metrics: ModelMetrics }) {
  const { locale, t } = useI18n()
  const cards = [
    [t.epochs, String(metrics.epochs)],
    [t.finalLoss, formatLoss(metrics.finalLoss)],
    [t.finalAccuracy, formatPercent(metrics.finalAccuracy)],
    [t.featureVector, String(metrics.featureVectorSize)],
    [t.inference, `${metrics.inferenceMs.toLocaleString(locale)} ms`],
    [t.samples, String(metrics.sampleCount)],
    [t.backend, metrics.backend],
    [t.loss, metrics.lossFn],
  ]
  return (
    <details className="group mx-4 mb-8 rounded-xl border border-white/10 bg-white/[0.04] md:mx-10">
      <summary className="cursor-pointer list-none px-5 py-4 font-semibold marker:content-none">
        <span className="mr-2 inline-block text-flix transition group-open:rotate-90">▸</span>
        {t.modelDetails}
      </summary>
      <div className="space-y-4 px-5 pb-5">
        <p className="max-w-3xl text-sm leading-relaxed text-white/70">
          {t.modelBlurb(metrics.architecture, metrics.optimizer, metrics.lossFn)}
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
          <p className="mb-1 text-xs uppercase tracking-wider text-white/45">{t.lossByEpoch}</p>
          <LossSparkline losses={metrics.logs.map((log) => log.loss)} label={t.lossCurve} />
        </div>
      </div>
    </details>
  )
}
