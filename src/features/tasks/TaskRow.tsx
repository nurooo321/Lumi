import { ExternalLink, Pencil, Trash2 } from 'lucide-react'
import type { Category, Task } from '../../domain/types'
import { formatDayLabel } from '../../lib/dates'
import { cn } from '../../lib/cn'
import {
  TASK_STATUS_LABELS,
  TASK_STATUS_STYLES,
  getTaskDisplayStatus,
  nextTaskStatus,
} from '../../lib/taskStatus'
import { usePlanner } from '../../store/PlannerContext'

export function TaskRow({
  task,
  category,
  onToggle,
  onEdit,
  onDelete,
}: {
  task: Task
  category?: Category
  onToggle: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  const { setTaskStatus } = usePlanner()
  const done = task.status === 'done'
  const displayStatus = getTaskDisplayStatus(task)

  return (
    <div
      className={cn(
        'group flex items-start gap-3 rounded-2xl px-2 py-2.5 transition hover:bg-cream',
        done && 'opacity-70',
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-label={done ? 'Açık olarak işaretle' : 'Tamamlandı olarak işaretle'}
        className={cn(
          'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition',
          done ? 'border-mint bg-mint' : 'border-rose bg-card',
        )}
      >
        {done ? <span className="h-2 w-2 rounded-full bg-white" /> : null}
      </button>
      <div className="min-w-0 flex-1">
        <p className={cn('truncate text-sm font-semibold text-ink', done && 'line-through text-muted')}>
          {task.title}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
          <button
            type="button"
            onClick={() => setTaskStatus(task.id, nextTaskStatus(task.status))}
            title="Durumu değiştirmek için tıkla"
            className={cn(
              'rounded-full px-2 py-0.5 font-semibold transition hover:brightness-95',
              TASK_STATUS_STYLES[displayStatus],
            )}
          >
            {TASK_STATUS_LABELS[displayStatus]}
          </button>
          <span>
            {formatDayLabel(task.dueDate)}
            {task.dueTime ? ` · ${task.dueTime}` : ''}
          </span>
          {category ? (
            <span
              className="rounded-full px-2 py-0.5 font-medium"
              style={{ background: `${category.color}55`, color: 'var(--color-ink)' }}
            >
              {category.name}
            </span>
          ) : null}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
        {task.url ? (
          <a
            href={task.url}
            target="_blank"
            rel="noreferrer"
            className="rounded-full p-1.5 text-muted hover:bg-cream-deep"
          >
            <ExternalLink size={14} />
          </a>
        ) : null}
        <button type="button" onClick={onEdit} className="rounded-full p-1.5 text-muted hover:bg-cream-deep">
          <Pencil size={14} />
        </button>
        <button type="button" onClick={onDelete} className="rounded-full p-1.5 text-muted hover:bg-cream-deep">
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  )
}
