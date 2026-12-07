import { useEffect, useState, type FormEvent } from 'react'
import type { Habit, HabitFrequency, IsoWeekday } from '../../domain/types'
import { CATEGORY_COLORS } from '../categories/icons'
import { todayIso } from '../../lib/dates'
import { Button } from '../../components/ui/Button'
import { Field, TextAreaField } from '../../components/ui/Field'
import { Modal } from '../../components/ui/Modal'
import { cn } from '../../lib/cn'
import { HABIT_EMOJIS, WEEKDAY_OPTIONS } from './palette'

export interface HabitDraft {
  name: string
  emoji: string
  color: string
  description: string
  frequency: HabitFrequency
  weekdays: IsoWeekday[]
  startDate: string
}

export function HabitFormModal({
  open,
  onClose,
  initial,
  onSubmit,
}: {
  open: boolean
  onClose: () => void
  initial?: Habit | null
  onSubmit: (values: HabitDraft) => void
}) {
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState(HABIT_EMOJIS[0])
  const [color, setColor] = useState(CATEGORY_COLORS[0])
  const [description, setDescription] = useState('')
  const [frequency, setFrequency] = useState<HabitFrequency>('daily')
  const [weekdays, setWeekdays] = useState<IsoWeekday[]>([1, 2, 3, 4, 5, 6, 7])
  const [startDate, setStartDate] = useState(todayIso())
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setName(initial?.name ?? '')
    setEmoji(initial?.emoji ?? HABIT_EMOJIS[0])
    setColor(initial?.color ?? CATEGORY_COLORS[0])
    setDescription(initial?.description ?? '')
    setFrequency(initial?.frequency ?? 'daily')
    setWeekdays(initial?.weekdays.length ? initial.weekdays : [1, 2, 3, 4, 5, 6, 7])
    setStartDate(initial?.startDate ?? todayIso())
    setError('')
  }, [open, initial])

  function toggleDay(day: IsoWeekday) {
    setWeekdays((current) =>
      current.includes(day) ? current.filter((item) => item !== day) : [...current, day].sort((a, b) => a - b),
    )
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!name.trim()) {
      setError('Alışkanlık adı gerekli')
      return
    }
    if (frequency === 'weekly' && weekdays.length === 0) {
      setError('En az bir gün seç')
      return
    }
    if (!startDate) {
      setError('Başlangıç tarihi gerekli')
      return
    }
    onSubmit({
      name: name.trim(),
      emoji,
      color,
      description: description.trim(),
      frequency,
      weekdays: frequency === 'daily' ? [] : weekdays,
      startDate,
    })
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Alışkanlığı düzenle' : 'Yeni alışkanlık'}>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Field
          label="Ad"
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={error === 'Alışkanlık adı gerekli' ? error : undefined}
        />
        <div className="space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">Emoji</span>
          <div className="flex flex-wrap gap-2">
            {HABIT_EMOJIS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setEmoji(item)}
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-2xl text-lg transition',
                  emoji === item ? 'bg-blush ring-2 ring-rose' : 'bg-cream hover:bg-cream-deep',
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">Renk</span>
          <div className="flex flex-wrap gap-2">
            {CATEGORY_COLORS.map((item) => (
              <button
                key={item}
                type="button"
                aria-label={item}
                onClick={() => setColor(item)}
                className={cn(
                  'h-8 w-8 rounded-full ring-offset-2',
                  color === item && 'ring-2 ring-ink/40',
                )}
                style={{ background: item }}
              />
            ))}
          </div>
        </div>
        <TextAreaField
          label="Açıklama (isteğe bağlı)"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className="min-h-20"
        />
        <div className="space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">Sıklık</span>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ['daily', 'Her gün'],
                ['weekly', 'Belirli günler'],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setFrequency(value)}
                className={cn(
                  'rounded-2xl px-3 py-2 text-sm font-semibold',
                  frequency === value ? 'bg-blush text-ink' : 'bg-cream text-muted',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {frequency === 'weekly' ? (
          <div className="flex flex-wrap gap-2">
            {WEEKDAY_OPTIONS.map((day) => (
              <button
                key={day.value}
                type="button"
                onClick={() => toggleDay(day.value)}
                className={cn(
                  'rounded-full px-3 py-1.5 text-xs font-semibold',
                  weekdays.includes(day.value) ? 'bg-lilac text-ink' : 'bg-cream text-muted',
                )}
              >
                {day.label}
              </button>
            ))}
          </div>
        ) : null}
        <Field
          label="Başlangıç tarihi"
          type="date"
          value={startDate}
          onChange={(event) => setStartDate(event.target.value)}
        />
        {error && error !== 'Alışkanlık adı gerekli' ? (
          <p className="text-xs text-accent">{error}</p>
        ) : null}
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Vazgeç
          </Button>
          <Button type="submit">Kaydet</Button>
        </div>
      </form>
    </Modal>
  )
}
