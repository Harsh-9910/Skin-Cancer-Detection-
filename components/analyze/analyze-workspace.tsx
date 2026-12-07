'use client'

import { useEffect, useState } from 'react'
import useSWR, { useSWRConfig } from 'swr'
import { AlertCircle, Loader2, RotateCcw, Sparkles } from 'lucide-react'
import { fetcher, predictImage, type AnalysisRecord, type ModelInfo } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { ServiceStatus } from './service-status'
import { UploadDropzone } from './upload-dropzone'
import { ResultPanel } from './result-panel'

export function AnalyzeWorkspace() {
  const { mutate } = useSWRConfig()
  const { data: info, error: infoError, isLoading } = useSWR<ModelInfo>('/api/model-info', fetcher, {
    refreshInterval: (latest) => (latest?.ready ? 0 : 15000),
    shouldRetryOnError: false,
  })

  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [saveToHistory, setSaveToHistory] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<AnalysisRecord | null>(null)

  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  function selectFile(next: File) {
    setError(null)
    setResult(null)
    setFile(next)
  }

  function reset() {
    setFile(null)
    setPreviewUrl(null)
    setResult(null)
    setError(null)
  }

  async function analyze() {
    if (!file) return
    setSubmitting(true)
    setError(null)
    try {
      const record = await predictImage(file, saveToHistory)
      setResult(record)
      if (saveToHistory) mutate((key) => typeof key === 'string' && key.startsWith('/api/history'))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed.')
      mutate('/api/model-info')
    } finally {
      setSubmitting(false)
    }
  }

  const modelReady = Boolean(info?.ready) && !infoError

  return (
    <div className="flex flex-col gap-6">
      <ServiceStatus info={info} error={infoError} isLoading={isLoading} />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <section aria-label="Image upload" className="flex flex-col gap-5">
          <UploadDropzone
            file={file}
            previewUrl={previewUrl}
            disabled={submitting}
            onSelect={selectFile}
            onClear={reset}
            onError={setError}
          />

          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={saveToHistory}
              onChange={(e) => setSaveToHistory(e.target.checked)}
              className="mt-0.5 size-4 accent-primary"
            />
            <span className="leading-relaxed">
              Save this analysis to history
              <span className="block text-muted-foreground">
                Stores the result and a small thumbnail on the server. The full image is never stored.
              </span>
            </span>
          </label>

          {error && (
            <div role="alert" className="flex gap-2 rounded-lg border border-destructive/30 bg-card p-3 text-sm text-destructive">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <Button size="lg" onClick={analyze} disabled={!file || submitting || !modelReady} className="flex-1">
              {submitting ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden="true" />
                  Analyzing…
                </>
              ) : (
                <>
                  <Sparkles aria-hidden="true" />
                  Analyze image
                </>
              )}
            </Button>
            {result && (
              <Button size="lg" variant="outline" onClick={reset}>
                <RotateCcw aria-hidden="true" />
                New analysis
              </Button>
            )}
          </div>
        </section>

        <section aria-label="Analysis result" aria-live="polite" aria-busy={submitting}>
          {result ? (
            <ResultPanel record={result} />
          ) : (
            <div className="flex h-full min-h-80 flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-card p-8 text-center">
              {submitting ? (
                <>
                  <Loader2 className="size-8 animate-spin text-primary" aria-hidden="true" />
                  <p className="font-semibold">Running the model</p>
                  <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                    Resizing, normalising and passing the image through {info?.backbone ?? 'the network'}.
                  </p>
                </>
              ) : (
                <>
                  <p className="font-semibold">Results appear here</p>
                  <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                    Upload an image and choose Analyze to see the predicted category and every class probability.
                  </p>
                </>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
