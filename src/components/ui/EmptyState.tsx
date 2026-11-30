import type { ReactNode } from 'react'

export function EmptyState({
  title,
  hint,
  action,
}: {
  title: string
  hint?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl bg-cream/80 px-4 py-10 text-center">
      <p className="font-display text-base font-semibold text-ink">{title}</p>
      {hint ? <p className="mt-1 max-w-xs text-sm text-muted">{hint}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}
