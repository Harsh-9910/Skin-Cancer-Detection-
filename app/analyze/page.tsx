import type { Metadata } from 'next'
import { AnalyzeWorkspace } from '@/components/analyze/analyze-workspace'

export const metadata: Metadata = {
  title: 'Analyze an image',
  description: 'Upload a dermoscopic skin lesion image for an educational 9-class AI prediction.',
}

export default function AnalyzePage() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 md:px-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">Analyze an image</h1>
        <p className="max-w-2xl leading-relaxed text-muted-foreground">
          For the best result use a sharp, evenly lit, close-up image with the lesion centred and filling most of the
          frame. Dermoscopic images match the training data most closely.
        </p>
      </header>
      <AnalyzeWorkspace />
    </div>
  )
}
