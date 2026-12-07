import type { IsoWeekday } from '../../domain/types'

export const HABIT_EMOJIS = [
  '📚',
  '🇬🇧',
  '🚶‍♀️',
  '💧',
  '✨',
  '💪',
  '🧘',
  '🌙',
  '🍎',
  '📝',
  '🎯',
  '💤',
  '🧹',
  '🌿',
  '🎹',
]

export const WEEKDAY_OPTIONS: { value: IsoWeekday; label: string }[] = [
  { value: 1, label: 'Pzt' },
  { value: 2, label: 'Sal' },
  { value: 3, label: 'Çar' },
  { value: 4, label: 'Per' },
  { value: 5, label: 'Cum' },
  { value: 6, label: 'Cmt' },
  { value: 7, label: 'Paz' },
]
