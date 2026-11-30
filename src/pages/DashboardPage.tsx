import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { CategoryFormModal } from '../features/categories/CategoryFormModal'
import { CategoryTile } from '../features/categories/CategoryTile'
import { MascotStage } from '../features/mascot/MascotStage'
import { TaskFormModal } from '../features/tasks/TaskFormModal'
import { TaskRow } from '../features/tasks/TaskRow'
import type { Task } from '../domain/types'
import { compareIsoDate, formatLongDate, formatTimeNow, greetingForHour, todayIso } from '../lib/dates'
import { usePlanner } from '../store/PlannerContext'

export function DashboardPage() {
  const { state, addTask, updateTask, deleteTask, toggleTask, addNote, addCategory } = usePlanner()
  const [now, setNow] = useState(() => new Date())
  const [taskOpen, setTaskOpen] = useState(false)
  const [editing, setEditing] = useState<Task | null>(null)
  const [categoryOpen, setCategoryOpen] = useState(false)
  const [quickTitle, setQuickTitle] = useState('')
  const [quickBody, setQuickBody] = useState('')
  const [noteSaved, setNoteSaved] = useState(false)

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const categoriesById = useMemo(
    () => Object.fromEntries(state.categories.map((c) => [c.id, c])),
    [state.categories],
  )
  const today = todayIso()
  const visible = state.settings.visibleCards
  const name = state.settings.displayName.trim()
  const greeting = `${greetingForHour(now.getHours())}${name ? `, ${name}` : ''}`

  const todayTasks = state.tasks
    .filter((task) => task.dueDate === today && task.status === 'open')
    .sort((a, b) => a.dueTime.localeCompare(b.dueTime))

  const upcoming = state.tasks
    .filter((task) => task.status === 'open' && task.dueDate > today)
    .sort((a, b) => compareIsoDate(a.dueDate, b.dueDate) || a.dueTime.localeCompare(b.dueTime))
    .slice(0, 5)

  const completedToday = state.tasks.filter(
    (task) => task.status === 'done' && task.completedAt && task.completedAt.slice(0, 10) === today,
  ).length
  const completedAll = state.tasks.filter((task) => task.status === 'done').length

  function openNewTask() {
    setEditing(null)
    setTaskOpen(true)
  }

  function saveQuickNote() {
    if (!quickTitle.trim() && !quickBody.trim()) return
    addNote({
      title: quickTitle.trim() || 'Hızlı not',
      body: quickBody.trim(),
      categoryId: null,
      url: '',
    })
    setQuickTitle('')
    setQuickBody('')
    setNoteSaved(true)
    window.setTimeout(() => setNoteSaved(false), 1800)
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium capitalize text-muted">{formatLongDate(now)}</p>
          <h1 className="font-display text-3xl font-bold text-ink">{greeting}</h1>
          <p className="mt-1 font-display text-lg text-rose">{formatTimeNow(now)}</p>
        </div>
        <Button onClick={openNewTask}>
          <Plus size={16} />
          Görev ekle
        </Button>
      </header>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          {visible.today ? (
            <Card>
              <SectionTitle title="Bugün" hint="Önceliğin burada" />
              {todayTasks.length ? (
                <div className="divide-y divide-line/60">
                  {todayTasks.map((task) => (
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
                <EmptyState title="Bugün boş duruyor" hint="Küçük bir görev eklemek iyi gelebilir." action={
                  <Button variant="soft" onClick={openNewTask}>Görev ekle</Button>
                } />
              )}
            </Card>
          ) : null}

          {visible.upcoming ? (
            <Card>
              <SectionTitle title="Yaklaşan" hint="Sıradaki birkaç şey" />
              {upcoming.length ? (
                <div className="divide-y divide-line/60">
                  {upcoming.map((task) => (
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
                <EmptyState title="Yakın plan yok" hint="Takvimden bir güne görev bırakabilirsin." />
              )}
            </Card>
          ) : null}

          {visible.categories ? (
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold">Kategoriler</h2>
                <Button variant="ghost" onClick={() => setCategoryOpen(true)}>
                  <Plus size={16} />
                  Yeni
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {state.categories.map((category) => (
                  <CategoryTile
                    key={category.id}
                    category={category}
                    count={state.tasks.filter((t) => t.categoryId === category.id && t.status === 'open').length}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="space-y-5 lg:col-span-4">
          {visible.mascot ? (
            <Card className="flex flex-col items-center text-center">
              <MascotStage mascot={state.mascot} size="md" />
              <p className="font-display text-lg font-semibold">Merhaba, ben Lumi</p>
              <p className="mt-1 text-sm text-muted">Gardıroptan kıyafetlerimi değiştirebilirsin.</p>
              <Link
                to="/gardırop"
                className="mt-3 inline-flex items-center justify-center rounded-full bg-blush/60 px-4 py-2 text-sm font-semibold text-ink hover:bg-blush"
              >
                Gardıroba git
              </Link>
            </Card>
          ) : null}

          {visible.completed ? (
            <Card>
              <SectionTitle title="Tamamlanan" />
              <div className="grid grid-cols-2 gap-3">
                <Stat label="Bugün" value={completedToday} />
                <Stat label="Toplam" value={completedAll} />
              </div>
            </Card>
          ) : null}

          {visible.quickNote ? (
            <Card>
              <SectionTitle title="Hızlı not" />
              <input
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                placeholder="Başlık"
                className="mb-2 w-full rounded-2xl border border-line bg-cream px-3 py-2 text-sm outline-none focus:border-rose"
              />
              <textarea
                value={quickBody}
                onChange={(e) => setQuickBody(e.target.value)}
                placeholder="Aklına gelen..."
                className="mb-3 min-h-24 w-full resize-y rounded-2xl border border-line bg-cream px-3 py-2 text-sm outline-none focus:border-rose"
              />
              <Button onClick={saveQuickNote} className="w-full">
                {noteSaved ? 'Kaydedildi' : 'Notu sakla'}
              </Button>
            </Card>
          ) : null}
        </div>
      </div>

      <TaskFormModal
        open={taskOpen}
        onClose={() => {
          setTaskOpen(false)
          setEditing(null)
        }}
        categories={state.categories}
        initial={editing}
        onSubmit={(values) => {
          if (editing) updateTask(editing.id, values)
          else addTask(values)
        }}
      />
      <CategoryFormModal
        open={categoryOpen}
        onClose={() => setCategoryOpen(false)}
        onSubmit={addCategory}
      />
    </div>
  )
}

function SectionTitle({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="mb-3">
      <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
      {hint ? <p className="text-xs text-muted">{hint}</p> : null}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-cream px-3 py-4 text-center">
      <p className="font-display text-2xl font-bold text-ink">{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  )
}
