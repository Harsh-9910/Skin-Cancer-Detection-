import Link from 'next/link'

export function SiteFooter() {
  return (
    <footer className="no-print border-t bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 md:flex-row md:items-start md:justify-between md:px-6">
        <div className="flex max-w-md flex-col gap-2">
          <p className="font-heading font-bold">SkinLens</p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            An educational interface for an EfficientNet skin lesion classifier trained on public ISIC data. It does
            not provide medical advice, diagnosis or treatment.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link href="/analyze" className="text-muted-foreground hover:text-foreground">Analyze</Link>
          <Link href="/history" className="text-muted-foreground hover:text-foreground">History</Link>
          <Link href="/how-it-works" className="text-muted-foreground hover:text-foreground">How it works</Link>
          <Link href="/about" className="text-muted-foreground hover:text-foreground">About</Link>
          <Link href="/about#contact" className="text-muted-foreground hover:text-foreground">Contact</Link>
        </nav>
      </div>
    </footer>
  )
}
