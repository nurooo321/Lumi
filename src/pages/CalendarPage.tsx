import { useMemo, useState } from 'react'
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import { tr } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { TaskFormModal } from '../features/tasks/TaskFormModal'
import { TaskRow } from '../features/tasks/TaskRow'
import type { Task } from '../domain/types'
import { todayIso } from '../lib/dates'
import { cn } from '../lib/cn'
import { usePlanner } from '../store/PlannerContext'

const WEEKDAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']

export function CalendarPage() {
  const { state, addTask, updateTask, deleteTask, toggleTask } = usePlanner()
  const [cursor, setCursor] = useState(() => new Date())
  const [selected, setSelected] = useState(todayIso())
  const [taskOpen, setTaskOpen] = useState(false)
  const [editing, setEditing] = useState<Task | null>(null)

  const categoriesById = useMemo(
    () => Object.fromEntries(state.categories.map((c) => [c.id, c])),
    [state.categories],
  )

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(cursor), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(cursor), { weekStartsOn: 1 }),
  })

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>()
    for (const task of state.tasks) {
      const list = map.get(task.dueDate) ?? []
      list.push(task)
      map.set(task.dueDate, list)
    }
    return map
  }, [state.tasks])

  const selectedTasks = (tasksByDate.get(selected) ?? []).slice().sort((a, b) => {
    // Tamamlananlar en alta.
    if ((a.status === 'done') !== (b.status === 'done')) return a.status === 'done' ? 1 : -1
    return a.dueTime.localeCompare(b.dueTime)
  })

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted">Aylık bakış</p>
          <h1 className="font-display text-3xl font-bold capitalize">
            {format(cursor, 'LLLL yyyy', { locale: tr })}
          </h1>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => setCursor(addMonths(cursor, -1))} aria-label="Önceki ay">
            <ChevronLeft size={18} />
          </Button>
          <Button variant="ghost" onClick={() => setCursor(new Date())}>
            Bugün
          </Button>
          <Button variant="ghost" onClick={() => setCursor(addMonths(cursor, 1))} aria-label="Sonraki ay">
            <ChevronRight size={18} />
          </Button>
        </div>
      </header>

      <Card className="overflow-hidden p-3 sm:p-5">
        <div className="mb-2 grid grid-cols-7 text-center text-xs font-semibold text-muted">
          {WEEKDAYS.map((day) => (
            <div key={day} className="py-2">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {days.map((day) => {
            const iso = format(day, 'yyyy-MM-dd')
            const items = tasksByDate.get(iso) ?? []
            const isSelected = iso === selected
            const isToday = iso === todayIso()
            const dots = items.slice(0, 3)
            return (
              <button
                key={iso}
                type="button"
                onClick={() => setSelected(iso)}
                className={cn(
                  'min-h-16 rounded-2xl p-1.5 text-left transition sm:min-h-20',
                  isSameMonth(day, cursor) ? 'bg-cream/50' : 'opacity-40',
                  isSelected && 'bg-blush/80 ring-1 ring-rose/40',
                  isToday && !isSelected && 'ring-1 ring-lilac',
                )}
              >
                <span className="text-sm font-semibold">{format(day, 'd')}</span>
                <div className="mt-1 flex flex-wrap gap-1">
                  {dots.map((task) => (
                    <span
                      key={task.id}
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ background: categoriesById[task.categoryId]?.color ?? '#E8A0B4' }}
                    />
                  ))}
                </div>
              </button>
            )
          })}
        </div>
      </Card>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">
            {format(new Date(`${selected}T00:00:00`), 'd MMMM', { locale: tr })}
          </h2>
          <Button
            onClick={() => {
              setEditing({
                id: '',
                title: '',
                description: '',
                dueDate: selected,
                dueTime: '',
                categoryId: state.categories[0]?.id ?? '',
                url: '',
                status: 'open',
                completedAt: null,
                createdAt: '',
                updatedAt: '',
              })
              setTaskOpen(true)
            }}
          >
            <Plus size={16} />
            Bu güne ekle
          </Button>
        </div>
        {selectedTasks.length ? (
          <div className="divide-y divide-line/60">
            {selectedTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                category={categoriesById[task.categoryId]}
                onToggle={() => toggleTask(task.id)}
                onEdit={() => {
                  setEditing(task)
                  setTaskOpen(true)
                }}
                onDelete={() => {
                  if (window.confirm('Bu görevi silmek istiyor musun?')) deleteTask(task.id)
                }}
              />
            ))}
          </div>
        ) : (
          <EmptyState title="Bu günde görev yok" hint="İstersen hemen bir tane ekle." />
        )}
      </Card>

      <TaskFormModal
        open={taskOpen}
        onClose={() => {
          setTaskOpen(false)
          setEditing(null)
        }}
        categories={state.categories}
        initial={editing}
        onSubmit={(values) => {
          if (editing?.id) updateTask(editing.id, values)
          else addTask(values)
        }}
      />
    </div>
  )
}
