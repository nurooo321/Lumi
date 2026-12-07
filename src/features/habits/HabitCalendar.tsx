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
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Habit, HabitCompletion } from '../../domain/types'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { todayIso } from '../../lib/dates'
import { cn } from '../../lib/cn'
import { habitDayMark } from '../../lib/streaks'

const WEEKDAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']

export function HabitCalendar({ habit, completions }: { habit: Habit; completions: HabitCompletion[] }) {
  const [cursor, setCursor] = useState(() => new Date())
  const today = todayIso()
  const done = useMemo(
    () => new Set(completions.filter((item) => item.habitId === habit.id).map((item) => item.date)),
    [completions, habit.id],
  )

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(cursor), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(cursor), { weekStartsOn: 1 }),
  })

  return (
    <Card className="overflow-hidden p-3 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="font-display text-lg font-semibold capitalize">
          {format(cursor, 'LLLL yyyy', { locale: tr })}
        </h2>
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
      </div>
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
          const mark = habitDayMark(habit, iso, done, today)
          const inMonth = isSameMonth(day, cursor)
          return (
            <div
              key={iso}
              className={cn(
                'flex min-h-12 flex-col items-center justify-center rounded-2xl text-sm sm:min-h-14',
                !inMonth && 'opacity-35',
                mark === 'missed' && 'bg-cream-deep text-muted',
                mark === 'today' && 'ring-1 ring-lilac',
                (mark === 'off' || mark === 'upcoming') && 'text-muted/70',
              )}
              style={mark === 'completed' ? { background: `${habit.color}99` } : undefined}
              title={
                mark === 'completed'
                  ? 'Tamamlandı'
                  : mark === 'missed'
                    ? 'Kaçırıldı'
                    : mark === 'today'
                      ? 'Bugün'
                      : undefined
              }
            >
              <span className="font-semibold">{format(day, 'd')}</span>
              {mark === 'missed' ? <span className="text-[10px] leading-none">·</span> : null}
            </div>
          )
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full" style={{ background: habit.color }} />
          Tamamlandı
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-cream-deep" />
          Kaçırıldı
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full ring-1 ring-lilac" />
          Bugün
        </span>
      </div>
    </Card>
  )
}
