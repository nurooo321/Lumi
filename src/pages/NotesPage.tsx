import { useMemo, useState } from 'react'
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { NoteFormModal } from '../features/notes/NoteFormModal'
import type { Note } from '../domain/types'
import { groupCategoriesByName } from '../lib/categories'
import { formatPrettyDate } from '../lib/dates'
import { usePlanner } from '../store/PlannerContext'

export function NotesPage() {
  const { state, addNote, updateNote, deleteNote } = usePlanner()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Note | null>(null)
  const [filter, setFilter] = useState('all')

  const categoriesById = useMemo(
    () => Object.fromEntries(state.categories.map((c) => [c.id, c])),
    [state.categories],
  )

  // Aynı isimli kategorileri tek filtrede topla, sadece notu olanları göster.
  const filterGroups = useMemo(() => {
    const usedIds = new Set(state.notes.map((note) => note.categoryId))
    return groupCategoriesByName(state.categories).filter((group) =>
      group.ids.some((id) => usedIds.has(id)),
    )
  }, [state.categories, state.notes])

  const activeGroup = filterGroups.find((group) => group.key === filter)

  const notes = state.notes
    .filter((note) =>
      filter === 'all' || !activeGroup
        ? true
        : note.categoryId !== null && activeGroup.ids.includes(note.categoryId),
    )
    .slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted">Aklına gelenler</p>
          <h1 className="font-display text-3xl font-bold">Notlar</h1>
        </div>
        <Button
          onClick={() => {
            setEditing(null)
            setOpen(true)
          }}
        >
          <Plus size={16} />
          Yeni not
        </Button>
      </header>

      <div className="flex gap-2 overflow-x-auto pb-1">
        <FilterChip
          active={filter === 'all' || !activeGroup}
          onClick={() => setFilter('all')}
          label="Tümü"
        />
        {filterGroups.map((group) => (
          <FilterChip
            key={group.key}
            active={filter === group.key}
            onClick={() => setFilter(group.key)}
            label={group.name}
          />
        ))}
      </div>

      {notes.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => {
            const category = note.categoryId ? categoriesById[note.categoryId] : undefined
            return (
              <Card key={note.id} className="flex flex-col">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold">{note.title}</h2>
                  <div className="flex">
                    <button
                      type="button"
                      className="rounded-full p-1.5 text-muted hover:bg-cream"
                      onClick={() => {
                        setEditing(note)
                        setOpen(true)
                      }}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className="rounded-full p-1.5 text-muted hover:bg-cream"
                      onClick={() => {
                        if (window.confirm('Bu notu silmek istiyor musun?')) deleteNote(note.id)
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <p className="flex-1 whitespace-pre-wrap text-sm text-muted">{note.body}</p>
                <div className="mt-4 flex items-center justify-between text-xs text-muted">
                  <span>{formatPrettyDate(note.createdAt.slice(0, 10))}</span>
                  {category ? (
                    <span className="rounded-full px-2 py-0.5" style={{ background: `${category.color}66` }}>
                      {category.name}
                    </span>
                  ) : null}
                </div>
                {note.url ? (
                  <a
                    href={note.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-accent"
                  >
                    Bağlantı <ExternalLink size={12} />
                  </a>
                ) : null}
              </Card>
            )
          })}
        </div>
      ) : (
        <EmptyState title="Henüz not yok" hint="Küçük bir cümle bile yeter." />
      )}

      <NoteFormModal
        open={open}
        onClose={() => {
          setOpen(false)
          setEditing(null)
        }}
        categories={state.categories}
        initial={editing}
        onSubmit={(values) => {
          if (editing) updateNote(editing.id, values)
          else addNote(values)
        }}
      />
    </div>
  )
}

function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold ${
        active ? 'bg-blush text-ink' : 'bg-card text-muted ring-1 ring-line'
      }`}
    >
      {label}
    </button>
  )
}
