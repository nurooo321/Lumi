
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Plus, ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { Modal } from '../components/ui/Modal'
import { CategoryFormModal } from '../features/categories/CategoryFormModal'
import { CategoryTile } from '../features/categories/CategoryTile'
import { MascotStage } from '../features/mascot/MascotStage'
import { TaskFormModal } from '../features/tasks/TaskFormModal'
import { TaskRow } from '../features/tasks/TaskRow'
import { WeekPlanner } from '../features/tasks/WeekPlanner'
import type { Task } from '../domain/types'
import {
  formatDayAndWeekday,
  formatLongDate,
  formatTimeNow,
  greetingForHour,
  todayIso,
} from '../lib/dates'
import { getTaskDisplayStatus } from '../lib/taskStatus'
import { usePlanner } from '../store/PlannerContext'

export function DashboardPage() {
  const {
    state,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
    addNote,
    addCategory,
  } = usePlanner()

  const [now, setNow] = useState(() => new Date())
  const [taskOpen, setTaskOpen] = useState(false)
  const [editing, setEditing] = useState<Task | null>(null)
  const [categoryOpen, setCategoryOpen] = useState(false)
  const [statusList, setStatusList] = useState<'missed' | 'in_progress' | null>(null)
  const [showAllCategories, setShowAllCategories] = useState(false)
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

  // Aynı isimli kategorileri dashboard görünümünde tekilleştir.
  const uniqueCategories = useMemo(() => {
    const seen = new Set<string>()

    return state.categories.filter((category) => {
      const normalizedName = category.name.trim().toLocaleLowerCase('tr-TR')

      if (seen.has(normalizedName)) return false

      seen.add(normalizedName)
      return true
    })
  }, [state.categories])

  const displayedCategories = showAllCategories
    ? uniqueCategories
    : uniqueCategories.slice(0, 5)

  const today = todayIso()
  const visible = state.settings.visibleCards
  const name = state.settings.displayName.trim()
  const greeting = `${greetingForHour(now.getHours())}${name ? `, ${name}` : ''}`

  // Bugünün bitmemiş görevleri; devam edenler en üstte.
  const todayTasks = state.tasks
    .filter((task) => task.dueDate === today && task.status !== 'done')
    .sort((a, b) => {
      if ((a.status === 'in_progress') !== (b.status === 'in_progress')) {
        return a.status === 'in_progress' ? -1 : 1
      }
      return a.dueTime.localeCompare(b.dueTime)
    })

  const inProgressTasks = state.tasks
    .filter((task) => getTaskDisplayStatus(task, today) === 'in_progress')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.dueTime.localeCompare(b.dueTime))

  // En yakın tarihli tamamlanmayan görev en üstte.
  const missedTasks = state.tasks
    .filter((task) => getTaskDisplayStatus(task, today) === 'missed')
    .sort((a, b) => b.dueDate.localeCompare(a.dueDate) || a.dueTime.localeCompare(b.dueTime))

  const inProgressCount = inProgressTasks.length
  const missedCount = missedTasks.length
  const statusListTasks = statusList === 'missed' ? missedTasks : statusList === 'in_progress' ? inProgressTasks : []

  const completedToday = state.tasks.filter(
    (task) =>
      task.status === 'done' &&
      task.completedAt &&
      task.completedAt.slice(0, 10) === today,
  ).length

  const completedAll = state.tasks.filter(
    (task) => task.status === 'done',
  ).length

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
    <div className="space-y-5 sm:space-y-6">
      {/* Karşılama */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium capitalize text-muted sm:text-sm">
            {formatLongDate(now)}
          </p>

          <h1 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">
            {greeting}
          </h1>

          <p className="mt-1 font-display text-base text-rose sm:text-lg">
            {formatTimeNow(now)}
          </p>
        </div>

        <Button onClick={openNewTask} className="w-full sm:w-auto">
          <Plus size={16} />
          Görev ekle
        </Button>
      </header>

      <div className="grid min-w-0 gap-4 lg:grid-cols-12 lg:gap-5">
        {/* Sol alan */}
        <div className="min-w-0 space-y-4 sm:space-y-5 lg:col-span-8">

          {/* Bugün */}
          {visible.today ? (
            <Card>
              <SectionTitle
                title="Bugün"
                hint="Önceliğin burada"
                aside={
                  <span className="shrink-0 rounded-full bg-blush/40 px-3 py-1 text-xs font-semibold capitalize text-ink">
                    {formatDayAndWeekday(now)}
                  </span>
                }
              />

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
                        if (window.confirm('Bu görevi silmek istiyor musun?')) {
                          deleteTask(task.id)
                        }
                      }}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="Bugün boş duruyor"
                  hint="Küçük bir görev eklemek iyi gelebilir."
                  action={
                    <Button variant="soft" onClick={openNewTask}>
                      Görev ekle
                    </Button>
                  }
                />
              )}
            </Card>
          ) : null}

          {/* Haftalık çizelge */}
          {visible.upcoming ? (
            <Card>
              <WeekPlanner
                tasks={state.tasks}
                categoriesById={categoriesById}
                onOpenTask={(task) => {
                  setEditing(task)
                  setTaskOpen(true)
                }}
              />
            </Card>
          ) : null}

          {/* Kategoriler */}
          {visible.categories ? (
            <Card>
              <div className="mb-4 flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-semibold text-ink">
                    Kategoriler
                  </h2>
                  <p className="mt-0.5 text-xs text-muted">
                    İşlerini kolayca düzenle
                  </p>
                </div>

                <Button
                  variant="ghost"
                  onClick={() => setCategoryOpen(true)}
                >
                  <Plus size={16} />
                  Yeni
                </Button>
              </div>

              {displayedCategories.length ? (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
                  {displayedCategories.map((category) => (
                    <CategoryTile
                      key={category.id}
                      category={category}
                      count={
                        state.tasks.filter(
                          (task) =>
                            task.categoryId === category.id &&
                            task.status !== 'done',
                        ).length
                      }
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="Henüz kategorin yok"
                  hint="İlk kategorini oluşturarak başlayabilirsin."
                />
              )}

              {uniqueCategories.length > 5 ? (
                <button
                  type="button"
                  onClick={() => setShowAllCategories((value) => !value)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-cream py-2.5 text-xs font-semibold text-muted transition hover:bg-cream-deep"
                >
                  {showAllCategories ? (
                    <>
                      Daha az göster
                      <ChevronUp size={15} />
                    </>
                  ) : (
                    <>
                      Tüm kategorileri göster ({uniqueCategories.length})
                      <ChevronDown size={15} />
                    </>
                  )}
                </button>
              ) : null}
            </Card>
          ) : null}
        </div>

        {/* Sağ alan */}
        <div className="min-w-0 space-y-4 sm:space-y-5 lg:col-span-4">

          {/* Maskot */}
          {visible.mascot ? (
            <Card className="flex flex-col items-center text-center">
              <MascotStage mascot={state.mascot} size="md" />

              <p className="font-display text-lg font-semibold text-ink">
                Merhaba, ben Lumi
              </p>

              <p className="mt-1 text-sm text-muted">
                Gardıroptan görünüşümü değiştirebilirsin.
              </p>

              <Link
                to="/gardırop"
                className="mt-3 inline-flex items-center justify-center rounded-full bg-blush/60 px-4 py-2 text-sm font-semibold text-ink transition hover:bg-blush"
              >
                Gardıroba git
              </Link>
            </Card>
          ) : null}

          {/* Tamamlanan */}
          {visible.completed ? (
            <Card>
              <SectionTitle title="Görev durumu" />

              <div className="grid grid-cols-2 gap-3">
                <Stat label="Bugün tamamlanan" value={completedToday} />
                <Stat
                  label="Devam ediyor"
                  value={inProgressCount}
                  onClick={() => setStatusList('in_progress')}
                />
                <Stat
                  label="Tamamlanmadı"
                  value={missedCount}
                  onClick={() => setStatusList('missed')}
                />
                <Stat label="Toplam tamamlanan" value={completedAll} />
              </div>
            </Card>
          ) : null}

          {/* Hızlı not */}
          {visible.quickNote ? (
            <Card>
              <SectionTitle title="Hızlı not" />

              <input
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                placeholder="Başlık"
                className="mb-2 w-full rounded-xl border border-line bg-cream px-3 py-2.5 text-sm outline-none focus:border-rose"
              />

              <textarea
                value={quickBody}
                onChange={(e) => setQuickBody(e.target.value)}
                placeholder="Aklına gelen..."
                className="mb-3 min-h-24 w-full resize-y rounded-xl border border-line bg-cream px-3 py-2.5 text-sm outline-none focus:border-rose"
              />

              <Button onClick={saveQuickNote} className="w-full">
                {noteSaved ? 'Kaydedildi ✓' : 'Notu sakla'}
              </Button>
            </Card>
          ) : null}
        </div>
      </div>

      {/* Devam eden / tamamlanmayan görevler listesi */}
      <Modal
        open={statusList !== null}
        onClose={() => setStatusList(null)}
        title={statusList === 'missed' ? 'Tamamlanmayan görevler' : 'Devam eden görevler'}
      >
        {statusList === 'missed' ? (
          <p className="mb-3 text-xs text-muted">
            Tarihi geçmiş ama işaretlenmemiş görevler. Yaptıklarını tikle, gerekmeyenleri silebilirsin.
          </p>
        ) : null}
        {statusListTasks.length ? (
          <div className="divide-y divide-line/60">
            {statusListTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                category={categoriesById[task.categoryId]}
                onToggle={() => toggleTask(task.id)}
                onEdit={() => {
                  setStatusList(null)
                  setEditing(task)
                  setTaskOpen(true)
                }}
                onDelete={() => {
                  if (window.confirm('Bu görevi silmek istiyor musun?')) {
                    deleteTask(task.id)
                  }
                }}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title={statusList === 'missed' ? 'Hepsi tamam 🎉' : 'Devam eden görev yok'}
            hint={
              statusList === 'missed'
                ? 'Tarihi geçip yapılmamış görevin kalmadı.'
                : 'Bir görevin etiketine tıklayıp "Devam ediyor" yapabilirsin.'
            }
          />
        )}
      </Modal>

      {/* Görev modalı */}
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

      {/* Kategori modalı */}
      <CategoryFormModal
        open={categoryOpen}
        onClose={() => setCategoryOpen(false)}
        onSubmit={addCategory}
      />
    </div>
  )
}

function SectionTitle({
  title,
  hint,
  aside,
}: {
  title: string
  hint?: string
  aside?: ReactNode
}) {
  return (
    <div className="mb-3 flex items-start justify-between gap-3">
      <div>
        <h2 className="font-display text-lg font-semibold text-ink">
          {title}
        </h2>
        {hint ? (
          <p className="text-xs text-muted">{hint}</p>
        ) : null}
      </div>
      {aside}
    </div>
  )
}

function Stat({
  label,
  value,
  onClick,
}: {
  label: string
  value: number
  onClick?: () => void
}) {
  const content = (
    <>
      <p className="font-display text-2xl font-bold text-ink">
        {value}
      </p>
      <p className="text-xs text-muted">{label}</p>
    </>
  )

  if (!onClick) {
    return (
      <div className="rounded-2xl bg-cream px-3 py-4 text-center">
        {content}
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={onClick}
      title="Listeyi görmek için tıkla"
      className="rounded-2xl bg-cream px-3 py-4 text-center ring-1 ring-transparent transition hover:bg-cream-deep hover:ring-rose/40"
    >
      {content}
      <p className="mt-1 text-[10px] font-semibold text-accent">Listeyi gör →</p>
    </button>
  )
}
