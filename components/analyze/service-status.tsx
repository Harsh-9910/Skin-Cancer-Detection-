'use client'

import { AlertTriangle, CheckCircle2, Loader2, ServerOff } from 'lucide-react'
import type { ModelInfo } from '@/lib/api'

type Props = { info?: ModelInfo; error?: Error; isLoading: boolean }

export function ServiceStatus({ info, error, isLoading }: Props) {
  if (isLoading) {
    return (
      <div role="status" className="flex items-center gap-3 rounded-xl border bg-card p-4 text-sm">
        <Loader2 className="size-5 animate-spin text-primary" aria-hidden="true" />
        Connecting to the prediction service…
      </div>
    )
  }

  if (error || !info) {
    return (
      <div role="alert" className="flex gap-3 rounded-xl border border-destructive/30 bg-card p-4 text-sm">
        <ServerOff className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
        <div className="flex flex-col gap-1 leading-relaxed">
          <p className="font-semibold">Prediction service unavailable</p>
          <p className="text-muted-foreground">
            The Python backend could not be reached. Start it with{' '}
            <code className="rounded bg-muted px-1 font-mono text-xs">uvicorn app:app --port 8000</code> from the{' '}
            <code className="rounded bg-muted px-1 font-mono text-xs">backend</code> folder.
          </p>
        </div>
      </div>
    )
  }

  if (!info.ready) {
    return (
      <div role="alert" className="flex gap-3 rounded-xl border border-warning/30 bg-warning-soft p-4 text-sm">
        <AlertTriangle className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden="true" />
        <div className="flex flex-col gap-1 leading-relaxed">
          <p className="font-semibold">Model weights not loaded</p>
          <p className="text-foreground/80">
            The service is running, but no trained weights were found, so no predictions can be made. Export the
            trained {info.backbone} model and place it in{' '}
            <code className="rounded bg-card px-1 font-mono text-xs">backend/model/weights/</code> as{' '}
            <code className="rounded bg-card px-1 font-mono text-xs">{info.expected_weights[0]}</code>, then restart
            the backend.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div role="status" className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border bg-card p-4 text-sm">
      <span className="flex items-center gap-2 font-semibold">
        <CheckCircle2 className="size-5 text-accent" aria-hidden="true" />
        Model ready
      </span>
      <span className="text-muted-foreground">{info.name}</span>
      <span className="font-mono text-xs text-muted-foreground">
        {info.input_size}px · {info.runtime}
      </span>
    </div>
  )
}
