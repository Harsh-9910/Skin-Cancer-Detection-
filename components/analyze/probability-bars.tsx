import type { ClassProbability } from '@/lib/api'
import { cn, formatPercent } from '@/lib/utils'

export function ProbabilityBars({ probabilities, topCode }: { probabilities: ClassProbability[]; topCode: string }) {
  return (
    <ul className="flex flex-col gap-3" aria-label="Probability for each class">
      {probabilities.map((item) => {
        const isTop = item.code === topCode
        return (
          <li key={item.code} className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="flex items-baseline gap-2">
                <span className={cn('w-10 font-mono text-xs font-bold', isTop ? 'text-primary' : 'text-muted-foreground')}>
                  {item.code}
                </span>
                <span className={cn(isTop && 'font-semibold')}>{item.name}</span>
              </span>
              <span className="font-mono tabular-nums">{formatPercent(item.probability, 2)}</span>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-label={`${item.name} probability`}
              aria-valuenow={Math.round(item.probability * 100)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className={cn('h-full rounded-full', isTop ? 'bg-primary' : 'bg-foreground/30')}
                style={{ width: `${Math.max(item.probability * 100, 0.5)}%` }}
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
