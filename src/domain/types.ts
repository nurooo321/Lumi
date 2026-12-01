
export type TaskStatus = 'open' | 'done'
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
  'completed',
  'categories',
  'quickNote',
] as const

export type DashboardCardId = (typeof DASHBOARD_CARDS)[number]

export const DASHBOARD_CARD_LABELS: Record<DashboardCardId, string> = {
  mascot: 'Karakter',
  today: 'Bugünün görevleri',
  upcoming: 'Yaklaşan görevler',
  completed: 'Tamamlanan özeti',
  categories: 'Kategoriler',
  quickNote: 'Hızlı not',
}

export interface Settings {
  displayName: string
  theme: ThemeId
  visibleCards: Record<DashboardCardId, boolean>
}

export interface PlannerState {
  version: 1
  categories: Category[]
  tasks: Task[]
  notes: Note[]
  mascot: Mascot
  settings: Settings
}

export interface PlannerStore {
  load(): PlannerState
  save(state: PlannerState): void
}
