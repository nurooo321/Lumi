import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { HabitCard } from '../features/habits/HabitCard'
import { HabitFormModal } from '../features/habits/HabitFormModal'
import { usePlanner } from '../store/PlannerContext'

export function HabitsPage() {
  const { state, addHabit, completeHabitToday, undoHabitToday, habitError } = usePlanner()
  const [open, setOpen] = useState(false)

  const habits = state.habits.slice().sort((a, b) => a.createdAt.localeCompare(b.createdAt))

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted">Küçük adımlar, uzun seriler</p>
          <h1 className="font-display text-3xl font-bold">Alışkanlıklar</h1>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus size={16} />
          Yeni alışkanlık
        </Button>
      </header>

      {habitError ? (
        <p className="rounded-2xl bg-blush/40 px-4 py-3 text-sm text-ink">
          Alışkanlıklar yüklenemedi. Supabase’de <span className="font-semibold">supabase/habits.sql</span> dosyasını
          çalıştırıp sayfayı yenile. Görevlerin ve notların duruyor.
        </p>
      ) : null}

      {habits.length ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              completions={state.habitCompletions}
              onComplete={() => completeHabitToday(habit.id)}
              onUndo={() => undoHabitToday(habit.id)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="Henüz alışkanlık yok"
          hint="Kitap, yürüyüş ya da su. Bugün bir tane seçmek yeter."
        />
      )}

      <HabitFormModal
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={(values) => addHabit(values)}
      />
    </div>
  )
}
