import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Plus, Trash2 } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { CategoryFormModal } from '../features/categories/CategoryFormModal'
import { CATEGORY_ICON_MAP } from '../features/categories/icons'
import { TaskFormModal } from '../features/tasks/TaskFormModal'
import { TaskRow } from '../features/tasks/TaskRow'
import type { Task } from '../domain/types'
import { compareIsoDate } from '../lib/dates'
import { usePlanner } from '../store/PlannerContext'

export function CategoryDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { state, addTask, updateTask, deleteTask, toggleTask, updateCategory, deleteCategory } =
    usePlanner()
  const [tab, setTab] = useState<'open' | 'done'>('open')
  const [taskOpen, setTaskOpen] = useState(false)
  const [editing, setEditing] = useState<Task | null>(null)
  const [editCategory, setEditCategory] = useState(false)

  const category = state.categories.find((item) => item.id === id)
  const Icon = CATEGORY_ICON_MAP[category?.icon ?? 'more'] ?? CATEGORY_ICON_MAP.more

  const tasks = useMemo(() => {
    return state.tasks
      .filter(
        (task) =>
          task.categoryId === id &&
          (tab === 'done' ? task.status === 'done' : task.status !== 'done'),
      )
      .sort((a, b) => compareIsoDate(a.dueDate, b.dueDate) || a.dueTime.localeCompare(b.dueTime))
  }, [state.tasks, id, tab])

  const notes = state.notes.filter((note) => note.categoryId === id)

  if (!category) {
    return (
      <EmptyState
        title="Kategori bulunamadı"
        action={
          <Link to="/">
            <Button>Ana sayfaya dön</Button>
          </Link>
        }
      />
    )
  }

  return (
    <div className="space-y-5">
      <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ArrowLeft size={16} /> Ana sayfa
      </Link>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className="grid h-12 w-12 place-items-center rounded-2xl"
            style={{ background: `${category.color}66` }}
          >
            <Icon />
          </span>
          <div>
            <h1 className="font-display text-3xl font-bold">{category.name}</h1>
            <p className="text-sm text-muted">{notes.length} not · bu kategoride</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => setEditCategory(true)}>
            <Pencil size={16} /> Düzenle
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              if (state.categories.length <= 1) {
                window.alert('Son kategoriyi silemezsin.')
                return
              }
              if (window.confirm('Kategori silinsin mi? Görevler Diğer’e taşınır.')) {
                deleteCategory(category.id)
                navigate('/')
              }
            }}
          >
            <Trash2 size={16} />
          </Button>
          <Button
            onClick={() => {
              setEditing({
                id: '',
                title: '',
                description: '',
                dueDate: new Date().toISOString().slice(0, 10),
                dueTime: '',
                categoryId: category.id,
                url: '',
                status: 'open',
                completedAt: null,
                createdAt: '',
                updatedAt: '',
              })
              setTaskOpen(true)
            }}
          >
            <Plus size={16} /> Görev
          </Button>
        </div>
      </header>

      <div className="flex gap-2">
        <Button variant={tab === 'open' ? 'soft' : 'ghost'} onClick={() => setTab('open')}>
          Açık
        </Button>
        <Button variant={tab === 'done' ? 'soft' : 'ghost'} onClick={() => setTab('done')}>
          Tamamlanan
        </Button>
      </div>

      <Card>
        {tasks.length ? (
          <div className="divide-y divide-line/60">
            {tasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                category={category}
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
          <EmptyState
            title={tab === 'open' ? 'Açık görev yok' : 'Tamamlanan görev yok'}
            hint="Geçmiş görevler burada durur, kaybolmaz."
          />
        )}
      </Card>

      {notes.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {notes.map((note) => (
            <Card key={note.id}>
              <h3 className="font-display font-semibold">{note.title}</h3>
              <p className="mt-1 text-sm text-muted">{note.body}</p>
            </Card>
          ))}
        </div>
      ) : null}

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
          else addTask({ ...values, categoryId: values.categoryId || category.id })
        }}
      />
      <CategoryFormModal
        open={editCategory}
        onClose={() => setEditCategory(false)}
        initial={category}
        onSubmit={(values) => updateCategory(category.id, values)}
      />
    </div>
  )
}
