import type { Metadata } from 'next'
import { HistoryDetail } from '@/components/history/history-detail'

export const metadata: Metadata = { title: 'Saved analysis' }

export default async function HistoryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-6">
      <HistoryDetail id={id} />
    </div>
  )
}
