import Link from 'next/link'
import { Hero } from '@/components/home/hero'
import { ClassGrid } from '@/components/class-grid'
import { MedicalDisclaimer } from '@/components/medical-disclaimer'
import { buttonVariants } from '@/components/ui/button'

const steps = [
  { title: 'Upload', text: 'Choose a clear, well-lit dermoscopic or close-up JPG or PNG image. It is validated on the server.' },
  { title: 'Preprocess', text: 'The image is converted to RGB, resized to the model input size and normalised exactly as in training.' },
  { title: 'Classify', text: 'An EfficientNet-B5 network outputs a probability for each of nine ISIC lesion categories.' },
  { title: 'Review', text: 'You see the top class, its confidence and the full distribution, alongside clear guidance.' },
]

export default function HomePage() {
  return (
    <>
      <Hero />

      <section className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-16 md:px-6">
        <div className="flex max-w-2xl flex-col gap-3">
          <h2 className="text-3xl font-bold">What happens to your image</h2>
          <p className="leading-relaxed text-muted-foreground">
            The same four stages run for every analysis. Nothing is guessed in the browser — all processing happens in
            the Python inference service.
          </p>
        </div>
        <ol className="grid gap-4 md:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step.title} className="flex flex-col gap-3 rounded-xl border bg-card p-5">
              <span className="flex size-8 items-center justify-center rounded-full bg-foreground font-mono text-sm font-bold text-background">
                {index + 1}
              </span>
              <h3 className="font-semibold">{step.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y bg-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-16 md:px-6">
          <div className="flex max-w-2xl flex-col gap-3">
            <h2 className="text-3xl font-bold">Nine lesion categories</h2>
            <p className="leading-relaxed text-muted-foreground">
              The labels come from the ISIC 2019 challenge taxonomy. ISIC 2020 diagnoses were mapped onto them, with
              unmatched diagnoses grouped as UNK.
            </p>
          </div>
          <ClassGrid />
        </div>
      </section>

      <section className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-16 md:px-6">
        <MedicalDisclaimer />
        <div className="flex flex-col items-start justify-between gap-4 rounded-xl bg-foreground p-8 text-background md:flex-row md:items-center">
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl font-bold">Try it with a sample image</h2>
            <p className="leading-relaxed text-background/75">
              No image of your own? The analysis page includes public ISIC sample images.
            </p>
          </div>
          <Link href="/analyze" className={buttonVariants({ size: 'lg' })}>
            Open the analyzer
          </Link>
        </div>
      </section>
    </>
  )
}
