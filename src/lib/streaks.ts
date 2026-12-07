import type { Habit, HabitCompletion, IsoWeekday } from '../domain/types'
import { todayIso } from './dates'

export interface HabitStats {
  current: number
  longest: number
  total: number
  doneToday: boolean
}

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/

function parseKey(key: string) {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function formatKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function addDaysKey(key: string, amount: number) {
  const date = parseKey(key)
  date.setDate(date.getDate() + amount)
  return formatKey(date)
}

export function isoWeekday(key: string): IsoWeekday {
  const day = parseKey(key).getDay()
  return (day === 0 ? 7 : day) as IsoWeekday
}

export function isScheduled(habit: Habit, dateKey: string) {
  if (!DATE_KEY.test(dateKey) || !DATE_KEY.test(habit.startDate)) return false
  if (dateKey < habit.startDate) return false
  if (habit.frequency === 'daily') return true
  return habit.weekdays.includes(isoWeekday(dateKey))
}

export type HabitDayMark = 'completed' | 'missed' | 'today' | 'upcoming' | 'off'

export function habitDayMark(habit: Habit, dateKey: string, done: Set<string>, today = todayIso()): HabitDayMark {
  if (dateKey > today || dateKey < habit.startDate) return dateKey > today ? 'upcoming' : 'off'
  if (!isScheduled(habit, dateKey)) return 'off'
  if (done.has(dateKey)) return 'completed'
  if (dateKey === today) return 'today'
  return 'missed'
}

export function habitStats(
  habit: Habit,
  completions: HabitCompletion[],
  today = todayIso(),
): HabitStats {
  const done = new Set(
    completions.filter((item) => item.habitId === habit.id).map((item) => item.date),
  )

  let longest = 0
  let run = 0

  if (DATE_KEY.test(habit.startDate) && habit.startDate <= today) {
    let cursor = habit.startDate
    for (let i = 0; i < 20000 && cursor <= today; i += 1) {
      if (isScheduled(habit, cursor)) {
        if (done.has(cursor)) {
          run += 1
          if (run > longest) longest = run
        } else if (cursor !== today) {
          run = 0
        }
      }
      cursor = addDaysKey(cursor, 1)
    }
  }

  let current = 0
  let back = today
  if (!isScheduled(habit, today) || !done.has(today)) {
    back = addDaysKey(today, -1)
  }

  for (let i = 0; i < 20000 && back >= habit.startDate; i += 1) {
    if (!isScheduled(habit, back)) {
      back = addDaysKey(back, -1)
      continue
    }
    if (!done.has(back)) break
    current += 1
    back = addDaysKey(back, -1)
  }

  if (current > longest) longest = current

  let total = 0
  for (const date of done) {
    if (date <= today && isScheduled(habit, date)) total += 1
  }

  return {
    current,
    longest,
    total,
    doneToday: isScheduled(habit, today) && done.has(today),
  }
}

const WEEKDAY_NAMES = ['', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']

export function frequencyLabel(habit: Habit) {
  if (habit.frequency === 'daily') return 'Her gün'
  const days = [...habit.weekdays].sort((a, b) => a - b)
  if (!days.length) return 'Gün seçilmedi'
  return days.map((day) => WEEKDAY_NAMES[day]).join(', ')
}
