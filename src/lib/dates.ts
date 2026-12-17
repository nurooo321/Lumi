import { format, isToday, isTomorrow, parseISO, startOfDay } from 'date-fns'
import { tr } from 'date-fns/locale'

export function todayIso() {
  return format(new Date(), 'yyyy-MM-dd')
}

export function formatLongDate(date = new Date()) {
  return format(date, 'd MMMM yyyy, EEEE', { locale: tr })
}

export function formatDayAndWeekday(date = new Date()) {
  return format(date, 'd MMMM, EEEE', { locale: tr })
}

export function formatWeekday(date = new Date()) {
  return format(date, 'EEEE', { locale: tr })
}

export function formatTimeNow(date = new Date()) {
  return format(date, 'HH:mm')
}

export function formatDayLabel(iso: string) {
  const date = parseISO(iso)
  if (isToday(date)) return 'Bugün'
  if (isTomorrow(date)) return 'Yarın'
  return format(date, 'd MMM', { locale: tr })
}

export function formatPrettyDate(iso: string) {
  return format(parseISO(iso), 'd MMMM yyyy', { locale: tr })
}

export function greetingForHour(hour: number) {
  if (hour < 5) return 'İyi geceler'
  if (hour < 12) return 'Günaydın'
  if (hour < 18) return 'İyi günler'
  if (hour < 22) return 'İyi akşamlar'
  return 'İyi geceler'
}

export function compareIsoDate(a: string, b: string) {
  return startOfDay(parseISO(a)).getTime() - startOfDay(parseISO(b)).getTime()
}
