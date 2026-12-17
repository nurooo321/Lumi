import type { Task, TaskStatus } from '../domain/types'
import { todayIso } from './dates'

/** Ekranda gösterilen durum. "missed" kaydedilmez, tarihten hesaplanır. */
export type TaskDisplayStatus = 'not_started' | 'in_progress' | 'done' | 'missed'

export const TASK_STATUS_LABELS: Record<TaskDisplayStatus, string> = {
  not_started: 'Başlanmadı',
  in_progress: 'Devam ediyor',
  done: 'Tamamlandı',
  missed: 'Tamamlanmadı',
}

export const TASK_STATUS_STYLES: Record<TaskDisplayStatus, string> = {
  not_started: 'bg-cream-deep text-muted',
  in_progress: 'bg-sun text-ink',
  done: 'bg-mint/70 text-ink',
  missed: 'bg-danger text-ink',
}

export function getTaskDisplayStatus(task: Task, today = todayIso()): TaskDisplayStatus {
  if (task.status === 'done') return 'done'
  // Tarihi geçmiş ve bitmemiş görev "Tamamlanmadı" sayılır.
  if (task.dueDate && task.dueDate < today) return 'missed'
  if (task.status === 'in_progress') return 'in_progress'
  return 'not_started'
}

/** Durum etiketine tıklayınca sıradaki durum: Başlanmadı → Devam ediyor → Tamamlandı → Başlanmadı */
export function nextTaskStatus(status: TaskStatus): TaskStatus {
  if (status === 'open') return 'in_progress'
  if (status === 'in_progress') return 'done'
  return 'open'
}

/** Veritabanından gelen bilinmeyen bir değeri güvenli bir duruma çevirir. */
export function normalizeTaskStatus(value: unknown): TaskStatus {
  return value === 'done' || value === 'in_progress' ? value : 'open'
}
