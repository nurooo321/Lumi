import { useMemo, useState } from 'react'
import { addDays, addWeeks, format, startOfWeek } from 'date-fns'
import { tr } from 'date-fns/locale'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Category, Task } from '../../domain/types'
import { cn } from '../../lib/cn'
import { todayIso } from '../../lib/dates'
import {
  TASK_STATUS_LABELS,
  TASK_STATUS_STYLES,
  getTaskDisplayStatus,
} from '../../lib/taskStatus'

/** Ana sayfadaki haftalık çizelge: Pazartesi–Pazar, her günün altında o günün görevleri. */
export function WeekPlanner({
  tasks,
  categoriesById,
  onOpenTask,
}: {
  tasks: Task[]
  categoriesById: Record<string, Category>
  onOpenTask: (task: Task) => void
}) {
  const [weekOffset, setWeekOffset] = useState(0)
  const today = todayIso()

  const days = useMemo(() => {
    const start = startOfWeek(addWeeks(new Date(), weekOffset), { weekStartsOn: 1 })
    return Array.from({ length: 7 }, (_, index) => addDays(start, index))
  }, [weekOffset])

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>()
    for (const task of tasks) {
      if (!task.dueDate) continue
      const list = map.get(task.dueDate) ?? []
      list.push(task)
      map.set(task.dueDate, list)
    }
    for (const list of map.values()) {
      list.sort((a, b) => {
        // Tamamlananlar en alta, diğerleri saate göre.
        if ((a.status === 'done') !== (b.status === 'done')) return a.status === 'done' ? 1 : -1
        return a.dueTime.localeCompare(b.dueTime)
      })
    }
    return map
  }, [tasks])

  const rangeLabel = `${format(days[0], 'd MMM', { locale: tr })} – ${format(days[6], 'd MMM', { locale: tr })}`

  return (
    <div>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">
            {weekOffset === 0 ? 'Bu hafta' : weekOffset === 1 ? 'Gelecek hafta' : weekOffset === -1 ? 'Geçen hafta' : 'Hafta'}
          </h2>
          <p className="text-xs text-muted">{rangeLabel}</p>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setWeekOffset((value) => value - 1)}
            aria-label="Önceki hafta"
            className="rounded-full p-1.5 text-muted transition hover:bg-cream-deep"
          >
            <ChevronLeft size={17} />
          </button>
          {weekOffset !== 0 ? (
            <button
              type="button"
              onClick={() => setWeekOffset(0)}
              className="rounded-full px-2.5 py-1 text-xs font-semibold text-muted transition hover:bg-cream-deep"
            >
              Bu hafta
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => setWeekOffset((value) => value + 1)}
            aria-label="Sonraki hafta"
            className="rounded-full p-1.5 text-muted transition hover:bg-cream-deep"
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>

      {/* Mobilde yana kaydırılır, geniş ekranda 7 sütun */}
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:grid sm:grid-cols-7 sm:gap-1.5 sm:overflow-visible sm:px-0">
        {days.map((day) => {
          const iso = format(day, 'yyyy-MM-dd')
          const isToday = iso === today
          const items = tasksByDate.get(iso) ?? []

          return (
            <div
              key={iso}
              className={cn(
                'flex w-32 shrink-0 flex-col rounded-2xl p-1.5 sm:w-auto sm:min-w-0',
                isToday ? 'bg-blush/30 ring-1 ring-rose/50' : 'bg-cream/70',
              )}
            >
              <div className="mb-1.5 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                  {format(day, 'EEE', { locale: tr })}
                </p>
                <p className={cn('font-display text-base font-bold', isToday ? 'text-accent' : 'text-ink')}>
                  {format(day, 'd')}
                </p>
              </div>

              <div className="flex min-h-16 flex-col gap-1">
                {items.length ? (
                  items.map((task) => {
                    const status = getTaskDisplayStatus(task, today)
                    const category = categoriesById[task.categoryId]

                    return (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => onOpenTask(task)}
                        title={`${task.title} · ${TASK_STATUS_LABELS[status]}`}
                        className={cn(
                          'w-full rounded-xl px-1.5 py-1 text-left text-[11px] leading-tight transition hover:brightness-95',
                          TASK_STATUS_STYLES[status],
                        )}
                        style={
                          category
                            ? { boxShadow: `inset 3px 0 0 ${category.color}` }
                            : undefined
                        }
                      >
                        <span
                          className={cn(
                            'line-clamp-2 font-semibold',
                            status === 'done' && 'line-through opacity-70',
                          )}
                        >
                          {task.title}
                        </span>
                        {task.dueTime ? (
                          <span className="mt-0.5 block opacity-70">{task.dueTime}</span>
                        ) : null}
                      </button>
                    )
                  })
                ) : (
                  <p className="pt-3 text-center text-[11px] text-muted/60">—</p>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted">
        {(['not_started', 'in_progress', 'done', 'missed'] as const).map((status) => (
          <span key={status} className="inline-flex items-center gap-1">
            <span className={cn('h-2.5 w-2.5 rounded-full', TASK_STATUS_STYLES[status])} />
            {TASK_STATUS_LABELS[status]}
          </span>
        ))}
      </div>
    </div>
  )
}
