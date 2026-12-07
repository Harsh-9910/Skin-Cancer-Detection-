'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import { ImageUp, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn, formatBytes } from '@/lib/utils'
import { sampleImages } from '@/lib/model-facts'

export const MAX_BYTES = 10 * 1024 * 1024
const ACCEPTED = ['image/jpeg', 'image/jpg', 'image/png']

type Props = {
  file: File | null
  previewUrl: string | null
  disabled: boolean
  onSelect: (file: File) => void
  onClear: () => void
  onError: (message: string) => void
}

export function validateFile(file: File): string | null {
  if (!ACCEPTED.includes(file.type)) return 'Only JPG, JPEG and PNG images are supported.'
  if (file.size > MAX_BYTES) return `The image is ${formatBytes(file.size)}. The limit is 10 MB.`
  if (file.size === 0) return 'The selected file is empty.'
  return null
}

export function UploadDropzone({ file, previewUrl, disabled, onSelect, onClear, onError }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [loadingSample, setLoadingSample] = useState<string | null>(null)

  function handleFiles(files: FileList | null) {
    const selected = files?.[0]
    if (!selected) return
    const problem = validateFile(selected)
    if (problem) onError(problem)
    else onSelect(selected)
  }

  async function useSample(name: string) {
    setLoadingSample(name)
    try {
      const res = await fetch(`/samples/${name}`)
      const blob = await res.blob()
      onSelect(new File([blob], name, { type: 'image/jpeg' }))
    } catch {
      onError('The sample image could not be loaded.')
    } finally {
      setLoadingSample(null)
    }
  }

  if (file && previewUrl) {
    return (
      <div className="flex flex-col gap-4">
        <div className="relative aspect-square w-full overflow-hidden rounded-xl border bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
          <img src={previewUrl} alt={`Preview of ${file.name}`} className="size-full object-contain" />
        </div>
        <div className="flex items-center justify-between gap-3 text-sm">
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-medium">{file.name}</span>
            <span className="text-muted-foreground">{formatBytes(file.size)}</span>
          </div>
          <Button variant="outline" size="sm" onClick={onClear} disabled={disabled}>
            <X aria-hidden="true" />
            Remove
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div
        onDragOver={(e) => {
          e.preventDefault()
          if (!disabled) setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          if (!disabled) handleFiles(e.dataTransfer.files)
        }}
        className={cn(
          'flex aspect-square w-full flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed border-input bg-card p-6 text-center transition-colors',
          dragging && 'border-primary bg-secondary',
        )}
      >
        <span className="flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
          <ImageUp className="size-6" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-1">
          <p className="font-semibold">Drag and drop an image here</p>
          <p className="text-sm text-muted-foreground">JPG, JPEG or PNG · up to 10 MB</p>
        </div>
        <Button onClick={() => inputRef.current?.click()} disabled={disabled}>
          Choose file
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png"
          className="sr-only"
          aria-label="Upload a skin lesion image"
          onChange={(e) => {
            handleFiles(e.target.files)
            e.target.value = ''
          }}
        />
      </div>

      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium">Or use a public ISIC sample</p>
        <div className="grid grid-cols-6 gap-2">
          {sampleImages.map((name) => (
            <button
              key={name}
              type="button"
              disabled={disabled || loadingSample !== null}
              onClick={() => useSample(name)}
              className="relative aspect-square overflow-hidden rounded-md border transition hover:ring-2 hover:ring-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
              aria-label={`Use sample image ${name}`}
            >
              <Image src={`/samples/${name}`} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
