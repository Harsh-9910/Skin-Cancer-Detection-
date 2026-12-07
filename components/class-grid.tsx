import { lesionClasses } from '@/lib/model-facts'

export function ClassGrid() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {lesionClasses.map((item) => (
        <li key={item.code} className="flex flex-col gap-2 rounded-xl border bg-card p-5">
          <div className="flex items-center gap-3">
            <span className="rounded-md bg-secondary px-2 py-1 font-mono text-xs font-bold text-primary">{item.code}</span>
            <h3 className="font-semibold">{item.name}</h3>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
        </li>
      ))}
    </ul>
  )
}
