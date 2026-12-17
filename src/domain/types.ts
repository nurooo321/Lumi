
export type TaskStatus = 'open' | 'in_progress' | 'done'
export type MascotSpecies = 'cat' | 'rabbit' | 'bear'
export type MascotGender = 'girl' | 'boy'
export type ThemeId = 'cream'

export interface Category {
  id: string
  name: string
  color: string
  icon: string
  order: number
  createdAt: string
  updatedAt: string
}

export interface Task {
  id: string
  title: string
  description: string
  dueDate: string
  dueTime: string
  categoryId: string
  url: string
  status: TaskStatus
  completedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface Note {
  id: string
  title: string
  body: string
  categoryId: string | null
  url: string
  createdAt: string
  updatedAt: string
}

export interface MascotOutfit {
  top: string
  hat: string
  hair: string
  glasses: string
  bag: string
}

export interface Mascot {
  species: MascotSpecies
  gender: MascotGender
  outfit: MascotOutfit
}

export const DASHBOARD_CARDS = [
  'mascot',
  'today',
  'upcoming',
  'allTasks',
  'completed',
  'categories',
  'quickNote',
] as const

export type DashboardCardId = (typeof DASHBOARD_CARDS)[number]

export const DASHBOARD_CARD_LABELS: Record<DashboardCardId, string> = {
  mascot: 'Karakter',
  today: 'Bugünün görevleri',
  upcoming: 'Haftalık çizelge',
  allTasks: 'Tüm görevler',
  completed: 'Görev durumu özeti',
  categories: 'Kategoriler',
  quickNote: 'Hızlı not',
}

export interface Settings {
  displayName: string
  theme: ThemeId
  visibleCards: Record<DashboardCardId, boolean>
}

export type HabitFrequency = 'daily' | 'weekly'

/** ISO haftanın günü: 1 = Pazartesi … 7 = Pazar */
export type IsoWeekday = 1 | 2 | 3 | 4 | 5 | 6 | 7

export interface Habit {
  id: string
  name: string
  emoji: string
  color: string
  description: string
  frequency: HabitFrequency
  weekdays: IsoWeekday[]
  startDate: string
  createdAt: string
  updatedAt: string
}

export interface HabitCompletion {
  id: string
  habitId: string
  date: string
  createdAt: string
}

export interface PlannerState {
  version: 1
  categories: Category[]
  tasks: Task[]
  notes: Note[]
  habits: Habit[]
  habitCompletions: HabitCompletion[]
  mascot: Mascot
  settings: Settings
}

export interface PlannerStore {
  load(): PlannerState
  save(state: PlannerState): void
}
