
import type { PlannerState, PlannerStore } from '../domain/types'
import { createSeedState } from './seed'

export const STORAGE_KEY = 'lumi.planner.v1'

function isPlannerState(value: unknown): value is PlannerState {
  if (!value || typeof value !== 'object') return false

  const data = value as Partial<PlannerState>

  return (
    data.version === 1 &&
    Array.isArray(data.categories) &&
    Array.isArray(data.tasks) &&
    Array.isArray(data.notes) &&
    !!data.mascot &&
    !!data.mascot.outfit &&
    !!data.settings
  )
}

export const localStorageStore: PlannerStore = {
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)

      if (!raw) return createSeedState()

      const parsed: unknown = JSON.parse(raw)

      if (!isPlannerState(parsed)) return createSeedState()

      return {
        ...parsed,
        habits: Array.isArray(parsed.habits) ? parsed.habits : [],
        habitCompletions: Array.isArray(parsed.habitCompletions) ? parsed.habitCompletions : [],
        mascot: {
          ...parsed.mascot,
          gender: parsed.mascot.gender === 'boy' ? 'boy' : 'girl',
          outfit: {
            top: parsed.mascot.outfit.top ?? '',
            hat: parsed.mascot.outfit.hat ?? '',
            hair: parsed.mascot.outfit.hair ?? '',
            glasses: parsed.mascot.outfit.glasses ?? '',
            bag: parsed.mascot.outfit.bag ?? '',
          },
        },
      }
    } catch {
      return createSeedState()
    }
  },

  save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch (error) {
      console.error('Lumi verisi kaydedilemedi:', error)
    }
  },
}
