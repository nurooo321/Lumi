import { Link } from 'react-router-dom'
import type { Category } from '../../domain/types'
import { CATEGORY_ICON_MAP } from './icons'

export function CategoryTile({
  category,
  count,
}: {
  category: Category
  count: number
}) {
  const Icon = CATEGORY_ICON_MAP[category.icon] ?? CATEGORY_ICON_MAP.more

  return (
    <Link
      to={`/kategori/${category.id}`}
      className="flex flex-col gap-3 rounded-3xl bg-card p-4 shadow-[var(--shadow-card)] ring-1 ring-line/70 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-soft)]"
    >
      <span
        className="grid h-10 w-10 place-items-center rounded-2xl"
        style={{ background: `${category.color}66` }}
      >
        <Icon size={18} className="text-ink" />
      </span>
      <div>
        <p className="font-display text-sm font-semibold text-ink">{category.name}</p>
        <p className="text-xs text-muted">{count} açık görev</p>
      </div>
    </Link>
  )
}
