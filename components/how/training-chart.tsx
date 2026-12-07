'use client'

import { useState } from 'react'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { trainingLogs, type ModelKey } from '@/lib/training-logs'
import { modelVariants } from '@/lib/model-facts'
import { cn, formatPercent } from '@/lib/utils'

export function TrainingChart() {
  const [active, setActive] = useState<ModelKey>('model10')
  const data = trainingLogs[active]
  const last = data[data.length - 1]

  return (
    <div className="flex flex-col gap-5 rounded-xl border bg-card p-5 md:p-6">
      <div role="tablist" aria-label="Model variant" className="flex flex-wrap gap-2">
        {modelVariants.map((m) => (
          <button
            key={m.key}
            role="tab"
            type="button"
            aria-selected={active === m.key}
            onClick={() => setActive(m.key)}
            className={cn(
              'rounded-lg border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              active === m.key ? 'border-foreground bg-foreground text-background' : 'hover:bg-muted',
            )}
          >
            {m.name} · {m.backbone}
          </button>
        ))}
      </div>

      <div className="h-72 w-full" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis dataKey="epoch" tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
            <YAxis
              domain={[0.4, 1]}
              tickFormatter={(v) => `${Math.round(v * 100)}%`}
              tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
            />
            <Tooltip
              formatter={(value) => formatPercent(Number(value))}
              labelFormatter={(label) => `Epoch ${label}`}
              contentStyle={{ borderRadius: 8, border: '1px solid var(--border)', fontSize: 12 }}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line type="monotone" dataKey="valAccuracy" name="Validation accuracy" stroke="var(--chart-1)" strokeWidth={2.5} dot={false} />
            <Line type="monotone" dataKey="accuracy" name="Training accuracy" stroke="var(--chart-2)" strokeWidth={2} strokeDasharray="5 4" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="text-sm leading-relaxed text-muted-foreground">
        After {last.epoch} epochs: validation accuracy {formatPercent(last.valAccuracy)}, training accuracy{' '}
        {formatPercent(last.accuracy)} (training accuracy is measured on heavily augmented images, so it sits lower).
        Values come directly from the CSV logs in the original repository.
      </p>
    </div>
  )
}
