import { ShieldAlert } from 'lucide-react'
import { cn } from '@/lib/utils'

export function MedicalDisclaimer({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <div
      role="note"
      aria-label="Medical disclaimer"
      className={cn('flex gap-3 rounded-xl border border-warning/30 bg-warning-soft p-4 text-sm', className)}
    >
      <ShieldAlert className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden="true" />
      <div className="flex flex-col gap-1 leading-relaxed">
        <p className="font-semibold">Not a medical diagnosis</p>
        <p className="text-foreground/80">
          This tool is for educational and research use only. Predictions can be wrong and must not replace an
          examination by a qualified dermatologist.
          {!compact && ' If a lesion changes in size, shape or colour, bleeds, itches or does not heal, see a doctor.'}
        </p>
      </div>
    </div>
  )
}
