'use client'

import Link from 'next/link'
import { useState } from 'react'
import useSWR from 'swr'
import { Loader2, Search, Trash2 } from 'lucide-react'
import { clearHistory, deleteAnalysis, fetcher, type AnalysisRecord } from '@/lib/api'
import { lesionClasses } from '@/lib/model-facts'
import { Button, buttonVariants } from '@/components/ui/button'
import { formatDateTime, formatPercent } from '@/lib/utils'

type HistoryResponse = { items: AnalysisRecord[]; count: number }

export function HistoryBrowser() {
  const [search, setSearch] = useState('')
  const [classCode, setClassCode] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const params = new URLSearchParams()
  if (search.trim()) params.set('search', search.trim())
  if (classCode) params.set('class', classCode)
  const key = `/api/history${params.size ? `?${params}` : ''}`
  const { data, error, isLoading, mutate } = useSWR<HistoryResponse>(key, fetcher, { keepPreviousData: true })

  async function remove(id: string) {
    setBusyId(id)
    setActionError(null)
    try {
      await deleteAnalysis(id)
      await mutate()
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Delete failed.')
    } finally {
      setBusyId(null)
    }
  }

  async function removeAll() {
    if (!window.confirm('Delete every saved analysis? This cannot be undone.')) return
    setBusyId('all')
    setActionError(null)
    try {
      await clearHistory()
      await mutate()
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Clear failed.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 md:flex-row md:items-end">
        <label className="flex flex-1 flex-col gap-1.5 text-sm font-medium">
          Search by file name or class code
          <span className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="e.g. ISIC_0052 or MEL"
              maxLength={100}
              className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </span>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium md:w-64">
          Predicted class
          <select
            value={classCode}
            onChange={(e) => setClassCode(e.target.value)}
            className="h-10 rounded-lg border border-input bg-background px-3 font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">All classes</option>
            {lesionClasses.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} — {c.name}
              </option>
            ))}
          </select>
        </label>
        <Button variant="outline" onClick={removeAll} disabled={!data?.count || busyId !== null}>
          <Trash2 aria-hidden="true" />
          Clear all
        </Button>
      </div>

      {actionError && (
        <p role="alert" className="text-sm text-destructive">
          {actionError}
        </p>
      )}

      {error ? (
        <div role="alert" className="rounded-xl border border-destructive/30 bg-card p-6 text-sm">
          <p className="font-semibold">History could not be loaded</p>
          <p className="text-muted-foreground">{error.message}</p>
        </div>
      ) : isLoading && !data ? (
        <div role="status" className="flex items-center gap-2 p-6 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Loading history…
        </div>
      ) : !data?.items.length ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-card p-10 text-center">
          <p className="font-semibold">{search || classCode ? 'No analyses match your filters' : 'No saved analyses yet'}</p>
          <p className="text-sm text-muted-foreground">Analyses you choose to save appear here.</p>
          <Link href="/analyze" className={buttonVariants()}>
            Analyze an image
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {data.items.map((item) => (
            <li key={item.id} className="flex items-center gap-4 rounded-xl border bg-card p-3">
              <div className="size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                {item.thumbnail && (
                  // eslint-disable-next-line @next/next/no-img-element -- data URL thumbnail
                  <img src={item.thumbnail} alt="" className="size-full object-cover" />
                )}
              </div>
              <Link href={`/history/${item.id}`} className="flex min-w-0 flex-1 flex-col gap-0.5 hover:underline">
                <span className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-primary">{item.prediction.code}</span>
                  <span className="truncate font-semibold">{item.prediction.name}</span>
                </span>
                <span className="truncate text-sm text-muted-foreground">
                  {item.image.filename} · {formatDateTime(item.created_at)}
                </span>
              </Link>
              <span className="hidden font-mono text-sm tabular-nums sm:block">{formatPercent(item.prediction.confidence)}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => remove(item.id)}
                disabled={busyId !== null}
                aria-label={`Delete analysis of ${item.image.filename}`}
              >
                {busyId === item.id ? <Loader2 className="animate-spin" /> : <Trash2 />}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
