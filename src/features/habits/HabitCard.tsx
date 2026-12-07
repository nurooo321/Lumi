import { Link } from 'react-router-dom'
import type { Habit, HabitCompletion } from '../../domain/types'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { todayIso } from '../../lib/dates'
import { frequencyLabel, habitStats, isScheduled } from '../../lib/streaks'

export function HabitCard({
  habit,
  completions,
  onComplete,
  onUndo,
}: {
  habit: Habit
  completions: HabitCompletion[]
  onComplete: () => void
  onUndo: () => void
}) {
  const today = todayIso()
  const stats = habitStats(habit, completions, today)
  const started = today >= habit.startDate
  const scheduled = isScheduled(habit, today)

  let actionLabel = 'Bugün tamamla'
  if (!started) actionLabel = 'Henüz başlamadı'
  else if (!scheduled) actionLabel = 'Bugün hedef günü değil'
  else if (stats.doneToday) actionLabel = 'Bugün tamam'

  return (
    <Card className="flex flex-col gap-4">
      <Link to={`/aliskanliklar/${habit.id}`} className="flex items-start gap-3">
        <span
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl"
          style={{ background: `${habit.color}66` }}
        >
          {habit.emoji}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-display text-lg font-semibold text-ink">{habit.name}</span>
          <span className="mt-0.5 block text-sm text-muted">🔥 {stats.current} gün seri</span>
        </span>
      </Link>
      <div className="flex items-center justify-between text-xs text-muted">
        <span>En uzun {stats.longest}</span>
        <span>{frequencyLabel(habit)}</span>
      </div>
      <div className="flex gap-2">
        <Button
          className="flex-1"
          variant={stats.doneToday ? 'soft' : 'primary'}
          disabled={!scheduled || stats.doneToday}
          onClick={onComplete}
        >
          {actionLabel}
        </Button>
        {stats.doneToday ? (
          <Button variant="ghost" onClick={onUndo}>
            Geri al
          </Button>
        ) : null}
      </div>
    </Card>
  )
}
