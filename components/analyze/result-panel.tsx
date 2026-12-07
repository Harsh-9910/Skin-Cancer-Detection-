'use client'

import { Download, Printer } from 'lucide-react'
import type { AnalysisRecord } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { MedicalDisclaimer } from '@/components/medical-disclaimer'
import { ProbabilityBars } from './probability-bars'
import { formatBytes, formatDateTime, formatPercent } from '@/lib/utils'

function confidenceLabel(value: number) {
  if (value >= 0.8) return 'High model confidence'
  if (value >= 0.5) return 'Moderate model confidence'
  return 'Low model confidence — the image may be ambiguous'
}

function downloadReport(record: AnalysisRecord) {
  const { thumbnail: _thumbnail, ...report } = record
  const blob = new Blob(
    [JSON.stringify({ ...report, disclaimer: 'Educational use only. Not a medical diagnosis.' }, null, 2)],
    { type: 'application/json' },
  )
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `skinlens-report-${record.id.slice(0, 8)}.json`
  link.click()
  URL.revokeObjectURL(url)
}

export function ResultPanel({ record }: { record: AnalysisRecord }) {
  const { prediction } = record
  const malignantCategory = ['MEL', 'BCC', 'SCC', 'AK'].includes(prediction.code)

  return (
    <article aria-labelledby="result-heading" className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 rounded-xl border bg-card p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Top prediction</p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 id="result-heading" className="text-2xl font-bold">
              {prediction.name}
            </h2>
            <span className="font-mono text-sm text-primary">{prediction.code}</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="font-heading text-4xl font-extrabold tabular-nums">
              {formatPercent(prediction.confidence)}
            </span>
            <span className="text-xs text-muted-foreground">{confidenceLabel(prediction.confidence)}</span>
          </div>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">{prediction.description}</p>
      </div>

      <div className="flex flex-col gap-4 rounded-xl border bg-card p-6">
        <h3 className="font-semibold">All class probabilities</h3>
        <ProbabilityBars probabilities={record.probabilities} topCode={prediction.code} />
      </div>

      <div className="flex flex-col gap-3 rounded-xl border bg-card p-6">
        <h3 className="font-semibold">Recommended next steps</h3>
        <ul className="flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed text-foreground/85">
          {malignantCategory && (
            <li>
              The top category is one the ISIC dataset groups with skin cancers or pre-cancerous lesions. Book an
              appointment with a dermatologist to have the lesion examined.
            </li>
          )}
          <li>Treat this output as a learning aid. A clinician uses history, touch and dermoscopy together.</li>
          <li>Monitor the lesion with the ABCDE rule: asymmetry, border, colour, diameter and evolution.</li>
          <li>Seek prompt care if the lesion bleeds, itches, grows or changes, whatever this model reports.</li>
        </ul>
      </div>

      <dl className="grid grid-cols-2 gap-4 rounded-xl border bg-card p-6 text-sm md:grid-cols-4">
        <div className="flex flex-col gap-0.5">
          <dt className="text-xs text-muted-foreground">Model</dt>
          <dd className="font-medium">{record.model.backbone}</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-xs text-muted-foreground">Inference time</dt>
          <dd className="font-mono">{record.processing_ms} ms</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-xs text-muted-foreground">Image</dt>
          <dd className="font-mono">
            {record.image.width}×{record.image.height} · {formatBytes(record.image.size_bytes)}
          </dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-xs text-muted-foreground">Analysed</dt>
          <dd>{formatDateTime(record.created_at)}</dd>
        </div>
      </dl>

      <MedicalDisclaimer compact />

      <div className="no-print flex flex-wrap gap-3">
        <Button variant="outline" onClick={() => downloadReport(record)}>
          <Download aria-hidden="true" />
          Download report
        </Button>
        <Button variant="outline" onClick={() => window.print()}>
          <Printer aria-hidden="true" />
          Print
        </Button>
      </div>
    </article>
  )
}
