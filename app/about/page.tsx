import type { Metadata } from 'next'
import { ExternalLink } from 'lucide-react'
import { MedicalDisclaimer } from '@/components/medical-disclaimer'

export const metadata: Metadata = { title: 'About' }

const sources = [
  { label: 'SIIM-ISIC Melanoma Classification (2020)', href: 'https://www.kaggle.com/c/siim-isic-melanoma-classification' },
  { label: 'ISIC 2019 Challenge', href: 'https://challenge2019.isic-archive.com/' },
  { label: 'ISIC 2018 Challenge', href: 'https://challenge2018.isic-archive.com/' },
  { label: 'EfficientNet (Tan & Le, 2019)', href: 'https://arxiv.org/abs/1905.11946' },
]

export default function AboutPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-12 px-4 py-10 md:px-6">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold md:text-4xl">About this project</h1>
        <p className="text-lg leading-relaxed text-muted-foreground">
          SkinLens is a web interface for an academic deep learning project on skin cancer classification. Melanoma is
          the least common skin cancer but causes most skin cancer deaths, and early detection greatly improves
          outcomes. The project explores how well convolutional networks can recognise lesion types from dermoscopic
          images.
        </p>
      </header>

      <section aria-labelledby="data" className="flex flex-col gap-3">
        <h2 id="data" className="text-2xl font-bold">Data</h2>
        <p className="leading-relaxed text-muted-foreground">
          The 2020 SIIM-ISIC dataset contains about 33,000 training images, of which only around 1.8% are malignant. To
          reduce this imbalance the project combined it with the ISIC 2019 challenge data, which has a much higher
          share of positive samples, and mapped all diagnoses onto the nine ISIC 2019 categories.
        </p>
      </section>

      <section aria-labelledby="sources" className="flex flex-col gap-3">
        <h2 id="sources" className="text-2xl font-bold">Sources</h2>
        <ul className="flex flex-col gap-2">
          {sources.map((s) => (
            <li key={s.href}>
              <a href={s.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-primary hover:underline">
                {s.label}
                <ExternalLink className="size-3.5" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="privacy" className="flex flex-col gap-3">
        <h2 id="privacy" className="text-2xl font-bold">Privacy</h2>
        <p className="leading-relaxed text-muted-foreground">
          Uploaded images are processed in memory and never written to disk at full resolution. If you choose to save
          an analysis, only the prediction and a 160-pixel thumbnail are stored, and you can delete them from the
          History page. Avoid uploading images that show your face or other identifying features.
        </p>
      </section>

      <section id="contact" aria-labelledby="contact-heading" className="flex scroll-mt-24 flex-col gap-3 rounded-xl border bg-card p-6">
        <h2 id="contact-heading" className="text-2xl font-bold">Contact</h2>
        <p className="leading-relaxed text-muted-foreground">
          Questions about the model, the data or this interface? Open an issue in the project repository, or contact
          the project maintainers through the repository profile. For questions about a specific lesion, please
          contact a dermatologist or your doctor instead.
        </p>
      </section>

      <MedicalDisclaimer />
    </div>
  )
}
