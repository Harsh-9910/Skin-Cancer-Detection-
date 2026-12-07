'use client'

import Link from 'next/link'
import useSWR from 'swr'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { fetcher, type AnalysisRecord } from '@/lib/api'
import { ResultPanel } from '@/components/analyze/result-panel'

export function HistoryDetail({ id }: { id: string }) {
  const { data, error, isLoading } = useSWR<AnalysisRecord>(`/api/history/${encodeURIComponent(id)}`, fetcher)

  return (
    <div className="flex flex-col gap-6">
      <Link href="/history" className="no-print flex w-fit items-center gap-2 text-sm font-medium text-primary hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to history
      </Link>
      {isLoading ? (
        <div role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Loading analysis…
        </div>
      ) : error || !data ? (
        <div role="alert" className="rounded-xl border bg-card p-6 text-sm">
          <p className="font-semibold">Analysis not found</p>
          <p className="text-muted-foreground">{error?.message ?? 'It may have been deleted.'}</p>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <div className="flex flex-col gap-2">
            <div className="aspect-square overflow-hidden rounded-xl border bg-muted">
              {data.thumbnail ? (
                // eslint-disable-next-line @next/next/no-img-element -- data URL thumbnail
                <img src={data.thumbnail} alt={`Thumbnail of ${data.image.filename}`} className="size-full object-cover" />
              ) : (
                <p className="flex size-full items-center justify-center p-4 text-center text-sm text-muted-foreground">
                  No thumbnail stored
                </p>
              )}
            </div>
            <p className="truncate text-sm text-muted-foreground">{data.image.filename}</p>
          </div>
          <ResultPanel record={data} />
        </div>
      )}
    </div>
  )
}
