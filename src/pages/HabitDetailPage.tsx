import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, Pencil, Trash2 } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { HabitCalendar } from '../features/habits/HabitCalendar'
import { HabitFormModal } from '../features/habits/HabitFormModal'
import { todayIso } from '../lib/dates'
import { frequencyLabel, habitStats, isScheduled } from '../lib/streaks'
import { usePlanner } from '../store/PlannerContext'

export function HabitDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { state, updateHabit, deleteHabit, completeHabitToday, undoHabitToday } = usePlanner()
  const [open, setOpen] = useState(false)

  const habit = state.habits.find((item) => item.id === id)

  if (!habit) {
    return (
      <EmptyState
        title="Alışkanlık bulunamadı"
        action={
          <Link to="/aliskanliklar" className="text-sm font-semibold text-accent">
            Listeye dön
          </Link>
        }
      />
    )
  }

  const today = todayIso()
  const stats = habitStats(habit, state.habitCompletions, today)
  const scheduled = isScheduled(habit, today)

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            to="/aliskanliklar"
            className="mb-2 inline-flex items-center gap-1 text-sm font-semibold text-muted"
          >
            <ChevronLeft size={16} />
            Alışkanlıklar
          </Link>
          <div className="flex items-center gap-3">
            <span
              className="flex h-14 w-14 items-center justify-center rounded-2xl text-3xl"
              style={{ background: `${habit.color}66` }}
            >
              {habit.emoji}
            </span>
            <div className="min-w-0">
              <h1 className="truncate font-display text-3xl font-bold">{habit.name}</h1>
              <p className="text-sm text-muted">{frequencyLabel(habit)}</p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => setOpen(true)} aria-label="Düzenle">
            <Pencil size={16} />
          </Button>
          <Button
            variant="ghost"
            aria-label="Sil"
            onClick={() => {
              if (window.confirm('Bu alışkanlığı ve kayıtlarını silmek istiyor musun?')) {
                deleteHabit(habit.id)
                navigate('/aliskanliklar')
              }
            }}
          >
            <Trash2 size={16} />
          </Button>
        </div>
      </header>

      {habit.description ? <p className="text-sm text-muted">{habit.description}</p> : null}

      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Mevcut seri</p>
          <p className="mt-1 font-display text-2xl font-bold">🔥 {stats.current}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">En uzun seri</p>
          <p className="mt-1 font-display text-2xl font-bold">{stats.longest}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Toplam gün</p>
          <p className="mt-1 font-display text-2xl font-bold">{stats.total}</p>
        </Card>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button disabled={!scheduled || stats.doneToday} onClick={() => completeHabitToday(habit.id)}>
          {stats.doneToday ? 'Bugün tamam' : scheduled ? 'Bugün tamamla' : 'Bugün hedef günü değil'}
        </Button>
        {stats.doneToday ? (
          <Button variant="ghost" onClick={() => undoHabitToday(habit.id)}>
            Geri al
          </Button>
        ) : null}
      </div>

      <HabitCalendar habit={habit} completions={state.habitCompletions} />

      <HabitFormModal
        open={open}
        onClose={() => setOpen(false)}
        initial={habit}
        onSubmit={(values) => updateHabit(habit.id, values)}
      />
    </div>
  )
}
