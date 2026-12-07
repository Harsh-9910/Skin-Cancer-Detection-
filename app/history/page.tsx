import type { Metadata } from 'next'
import { HistoryBrowser } from '@/components/history/history-browser'

export const metadata: Metadata = { title: 'Analysis history' }

export default function HistoryPage() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-10 md:px-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">Analysis history</h1>
        <p className="leading-relaxed text-muted-foreground">
          Saved results with small thumbnails. Delete any entry at any time.
        </p>
      </header>
      <HistoryBrowser />
    </div>
  )
}
