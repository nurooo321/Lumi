import { useMemo, useState } from 'react'
import type { Category, Task } from '../../domain/types'
import { cn } from '../../lib/cn'
import { formatDayLabel, todayIso } from '../../lib/dates'
import {
  TASK_STATUS_LABELS,
  TASK_STATUS_STYLES,
  getTaskDisplayStatus,
  nextTaskStatus,
} from '../../lib/taskStatus'
import { usePlanner } from '../../store/PlannerContext'

/** Ana sayfadaki kompakt "Tüm görevlerim" listesi. */
export function AllTasksList({
  tasks,
  categoriesById,
  onOpenTask,
}: {
  tasks: Task[]
  categoriesById: Record<string, Category>
  onOpenTask: (task: Task) => void
}) {
  const { setTaskStatus } = usePlanner()
  const [showDone, setShowDone] = useState(false)
  const today = todayIso()

  const list = useMemo(
    () =>
      tasks
        .filter((task) => showDone || task.status !== 'done')
        .sort((a, b) => {
          // Tamamlananlar en alta, tarihsizler tarihlilerin altına; sonra tarih ve saat.
          if ((a.status === 'done') !== (b.status === 'done')) return a.status === 'done' ? 1 : -1
          if (!a.dueDate !== !b.dueDate) return a.dueDate ? -1 : 1
          return a.dueDate.localeCompare(b.dueDate) || a.dueTime.localeCompare(b.dueTime)
        }),
    [tasks, showDone],
  )

  const openCount = tasks.filter((task) => task.status !== 'done').length

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">Tüm görevlerim</h2>
          <p className="text-xs text-muted">{openCount} bitmemiş görev</p>
        </div>
        <label className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-muted">
          <input
            type="checkbox"
            checked={showDone}
            onChange={(e) => setShowDone(e.target.checked)}
            className="h-3.5 w-3.5 accent-accent"
          />
          Tamamlananlar
        </label>
      </div>

      {list.length ? (
        <ul className="max-h-72 divide-y divide-line/50 overflow-y-auto pr-1">
          {list.map((task) => {
            const status = getTaskDisplayStatus(task, today)
            const category = categoriesById[task.categoryId]

            return (
              <li key={task.id} className="flex items-center gap-2 py-1.5">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ background: category?.color ?? 'var(--color-line)' }}
                  title={category?.name}
                />
                <button
                  type="button"
                  onClick={() => onOpenTask(task)}
                  className={cn(
                    'min-w-0 flex-1 truncate text-left text-sm text-ink hover:text-accent',
                    status === 'done' && 'text-muted line-through',
                  )}
                >
                  {task.title}
                </button>
                <span className="shrink-0 text-[11px] text-muted">
                  {task.dueDate ? formatDayLabel(task.dueDate) : 'Tarihsiz'}
                  {task.dueTime ? ` · ${task.dueTime.slice(0, 5)}` : ''}
                </span>
                <button
                  type="button"
                  onClick={() => setTaskStatus(task.id, nextTaskStatus(task.status))}
                  title="Durumu değiştirmek için tıkla"
                  className={cn(
                    'shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold',
                    TASK_STATUS_STYLES[status],
                  )}
                >
                  {TASK_STATUS_LABELS[status]}
                </button>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="rounded-2xl bg-cream/80 py-6 text-center text-sm text-muted">Görev yok</p>
      )}
    </div>
  )
}
