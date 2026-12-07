import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const readout = [
  { label: 'Input', value: 'JPG / PNG, any size' },
  { label: 'Resize', value: '448 × 448 px' },
  { label: 'Backbone', value: 'EfficientNet-B5' },
  { label: 'Output', value: '9 lesion classes' },
]

export function Hero() {
  return (
    <section className="border-b bg-card">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:grid-cols-2 md:px-6 md:py-24">
        <div className="flex flex-col gap-6">
          <p className="w-fit rounded-full bg-secondary px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            Educational research tool
          </p>
          <h1 className="text-balance text-4xl font-extrabold leading-tight md:text-5xl">
            Dermoscopic image analysis, explained step by step.
          </h1>
          <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
            Upload a close-up image of a skin lesion. A convolutional neural network trained on public ISIC 2019 and
            2020 data estimates how closely it resembles nine lesion categories, and shows every probability.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/analyze" className={buttonVariants({ size: 'lg' })}>
              Analyze an image
              <ArrowRight aria-hidden="true" />
            </Link>
            <Link href="/how-it-works" className={buttonVariants({ size: 'lg', variant: 'outline' })}>
              How the model works
            </Link>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Not a diagnosis. Always consult a dermatologist about a lesion that worries you.
          </p>
        </div>

        <figure className="flex flex-col items-center gap-6">
          <div className="relative aspect-square w-full max-w-sm overflow-hidden rounded-full border-8 border-foreground shadow-xl ring-1 ring-border [--scan-distance:24rem]">
            <Image
              src="/samples/ISIC_0052212.jpg"
              alt="Dermoscopic image of a pigmented skin lesion from the ISIC dataset"
              fill
              priority
              sizes="(min-width: 768px) 384px, 90vw"
              className="object-cover"
            />
            <div className="scan-line pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-primary-foreground/90 shadow-[0_0_12px_2px] shadow-primary" />
            <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-primary-foreground/30" />
          </div>
          <dl className={cn('grid w-full max-w-sm grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border text-sm')}>
            {readout.map((item) => (
              <div key={item.label} className="flex flex-col gap-0.5 bg-card px-4 py-3">
                <dt className="text-xs uppercase tracking-wider text-muted-foreground">{item.label}</dt>
                <dd className="font-mono font-semibold">{item.value}</dd>
              </div>
            ))}
          </dl>
          <figcaption className="sr-only">Sample dermoscopic image from the ISIC public dataset</figcaption>
        </figure>
      </div>
    </section>
  )
}
