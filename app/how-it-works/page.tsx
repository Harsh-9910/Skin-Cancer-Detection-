import type { Metadata } from 'next'
import { TrainingChart } from '@/components/how/training-chart'
import { ClassGrid } from '@/components/class-grid'
import { MedicalDisclaimer } from '@/components/medical-disclaimer'
import { modelVariants } from '@/lib/model-facts'

export const metadata: Metadata = {
  title: 'How it works',
  description: 'Preprocessing, EfficientNet architecture, training data and limitations of the SkinLens classifier.',
}

const pipeline = [
  { title: 'Validate', text: 'The server checks the file signature, format (JPG/PNG), size (10 MB max) and minimum dimensions.' },
  { title: 'Normalise orientation', text: 'EXIF rotation is applied and the image is converted to 3-channel RGB.' },
  { title: 'Resize', text: 'Bilinear resize to the model input size (448 × 448 for EfficientNet-B5).' },
  { title: 'Standardise', text: 'Pixels are scaled to 0–1 and normalised with ImageNet mean and standard deviation, as in training.' },
  { title: 'Infer', text: 'The network outputs a softmax distribution over nine classes. The highest probability is the top prediction.' },
]

const limitations = [
  'Trained on dermoscopic images; ordinary phone photos differ in lighting, scale and focus and may be classified poorly.',
  'The training data is imbalanced: melanocytic nevi dominate, so rare classes such as DF and VASC have fewer examples.',
  'The ISIC archive under-represents darker skin tones, so performance may be lower on those images.',
  'Validation accuracy is measured on the project’s own split, not on an independent clinical population.',
  'The model never sees patient history, lesion evolution or touch — information a clinician relies on.',
]

export default function HowItWorksPage() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-16 px-4 py-10 md:px-6">
      <header className="flex max-w-3xl flex-col gap-3">
        <h1 className="text-3xl font-bold md:text-4xl">How it works</h1>
        <p className="text-lg leading-relaxed text-muted-foreground">
          SkinLens wraps a deep learning project that fine-tuned EfficientNet networks on the ISIC 2019 and SIIM-ISIC
          2020 skin lesion datasets. This page describes exactly what happens to an uploaded image.
        </p>
      </header>

      <section aria-labelledby="pipeline" className="flex flex-col gap-6">
        <h2 id="pipeline" className="text-2xl font-bold">Inference pipeline</h2>
        <ol className="flex flex-col gap-3">
          {pipeline.map((step, i) => (
            <li key={step.title} className="flex gap-4 rounded-xl border bg-card p-5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground font-mono text-sm font-bold text-background">
                {i + 1}
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="font-semibold">{step.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="architecture" className="grid gap-8 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          <h2 id="architecture" className="text-2xl font-bold">Model architecture</h2>
          <p className="leading-relaxed text-muted-foreground">
            Each model uses an ImageNet-pretrained EfficientNet backbone without its top layer, followed by global
            average pooling, dropout (0.3) and a dense softmax layer with nine outputs. Models were trained with the
            Adam optimiser and categorical cross-entropy, with random flips, rotations, brightness/contrast changes,
            hue shifts and coarse dropout as augmentation.
          </p>
          <p className="leading-relaxed text-muted-foreground">
            The web service uses Model 10 by default because it reached the highest logged validation accuracy. Patient
            metadata (age, sex, site) was not used by these models.
          </p>
        </div>
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Trained model variants</caption>
            <thead className="border-b bg-muted text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3">Variant</th>
                <th scope="col" className="px-4 py-3">Backbone</th>
                <th scope="col" className="px-4 py-3">Input</th>
                <th scope="col" className="px-4 py-3">Batch</th>
                <th scope="col" className="px-4 py-3">LR</th>
              </tr>
            </thead>
            <tbody>
              {modelVariants.map((m) => (
                <tr key={m.key} className="border-b last:border-0">
                  <th scope="row" className="px-4 py-3 font-semibold">{m.name}</th>
                  <td className="px-4 py-3">{m.backbone}</td>
                  <td className="px-4 py-3 font-mono">{m.inputSize}px</td>
                  <td className="px-4 py-3 font-mono">{m.batchSize}</td>
                  <td className="px-4 py-3 font-mono">{m.learningRate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="training" className="flex flex-col gap-6">
        <div className="flex max-w-3xl flex-col gap-2">
          <h2 id="training" className="text-2xl font-bold">Training curves</h2>
          <p className="leading-relaxed text-muted-foreground">Accuracy per epoch over 15 epochs for each variant.</p>
        </div>
        <TrainingChart />
      </section>

      <section aria-labelledby="classes" className="flex flex-col gap-6">
        <h2 id="classes" className="text-2xl font-bold">Output classes</h2>
        <ClassGrid />
      </section>

      <section aria-labelledby="limits" className="flex flex-col gap-6">
        <h2 id="limits" className="text-2xl font-bold">Limitations</h2>
        <ul className="flex list-disc flex-col gap-2 pl-5 leading-relaxed text-foreground/85">
          {limitations.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <MedicalDisclaimer />
      </section>
    </div>
  )
}
