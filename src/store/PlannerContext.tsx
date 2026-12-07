
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react'

import { useAuth } from '../auth/AuthContext'
import { createId, nowIso } from '../domain/ids'
import type {
  Category,
  Mascot,
  Note,
  PlannerState,
  Settings,
  Task,
} from '../domain/types'
import { localStorageStore } from './localStorageStore'
import { loadPlannerData, savePlannerData } from '../lib/plannerService'
import { createSeedState } from './seed'

type Action =
  | { type: 'hydrate'; state: PlannerState }
  | { type: 'add-category'; category: Category }
  | { type: 'update-category'; id: string; patch: Partial<Category> }
  | { type: 'delete-category'; id: string; fallbackId: string }
  | { type: 'add-task'; task: Task }
  | { type: 'update-task'; id: string; patch: Partial<Task> }
  | { type: 'delete-task'; id: string }
  | { type: 'toggle-task'; id: string }
  | { type: 'add-note'; note: Note }
  | { type: 'update-note'; id: string; patch: Partial<Note> }
  | { type: 'delete-note'; id: string }
  | { type: 'update-mascot'; mascot: Mascot }
  | { type: 'update-settings'; patch: Partial<Settings> }

function reducer(state: PlannerState, action: Action): PlannerState {
  const stamp = nowIso()

  switch (action.type) {
    case 'hydrate':
      return action.state

    case 'add-category':
      return { ...state, categories: [...state.categories, action.category] }

    case 'update-category':
      return {
        ...state,
        categories: state.categories.map((item) =>
          item.id === action.id
            ? { ...item, ...action.patch, updatedAt: stamp }
            : item,
        ),
      }

    case 'delete-category':
      return {
        ...state,
        categories: state.categories.filter((item) => item.id !== action.id),
        tasks: state.tasks.map((task) =>
          task.categoryId === action.id
            ? { ...task, categoryId: action.fallbackId, updatedAt: stamp }
            : task,
        ),
        notes: state.notes.map((note) =>
          note.categoryId === action.id
            ? { ...note, categoryId: action.fallbackId, updatedAt: stamp }
            : note,
        ),
      }

    case 'add-task':
      return { ...state, tasks: [...state.tasks, action.task] }

    case 'update-task':
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.id
            ? { ...task, ...action.patch, updatedAt: stamp }
            : task,
        ),
      }

    case 'delete-task':
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.id),
      }

    case 'toggle-task':
      return {
        ...state,
        tasks: state.tasks.map((task) => {
          if (task.id !== action.id) return task

          const done = task.status === 'open'

          return {
            ...task,
            status: done ? 'done' : 'open',
            completedAt: done ? stamp : null,
            updatedAt: stamp,
          }
        }),
      }

    case 'add-note':
      return { ...state, notes: [...state.notes, action.note] }

    case 'update-note':
      return {
        ...state,
        notes: state.notes.map((note) =>
          note.id === action.id
            ? { ...note, ...action.patch, updatedAt: stamp }
            : note,
        ),
      }

    case 'delete-note':
      return {
        ...state,
        notes: state.notes.filter((note) => note.id !== action.id),
      }

    case 'update-mascot':
      return { ...state, mascot: action.mascot }

    case 'update-settings':
      return {
        ...state,
        settings: { ...state.settings, ...action.patch },
      }

    default:
      return state
  }
}

interface PlannerContextValue {
  state: PlannerState
  addCategory: (input: Pick<Category, 'name' | 'color' | 'icon'>) => void
  updateCategory: (id: string, patch: Partial<Category>) => void
  deleteCategory: (id: string) => void
  addTask: (
    input: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'completedAt' | 'status'> & {
      status?: Task['status']
    },
  ) => void
  updateTask: (id: string, patch: Partial<Task>) => void
  deleteTask: (id: string) => void
  toggleTask: (id: string) => void
  addNote: (input: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateNote: (id: string, patch: Partial<Note>) => void
  deleteNote: (id: string) => void
  updateMascot: (mascot: Mascot) => void
  updateSettings: (patch: Partial<Settings>) => void
}

const PlannerContext = createContext<PlannerContextValue | null>(null)

export function PlannerProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth()

  const initial = useRef(localStorageStore.load()).current
  const [state, dispatch] = useReducer(reducer, initial)
  const [ready, setReady] = useState(false)
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null)

  const activeUserId = useRef<string | null>(null)

  useEffect(() => {
    if (authLoading) return

    let cancelled = false

    async function loadData() {
      setReady(false)
      setLoadedUserId(null)

      if (!user) {
        activeUserId.current = null
        dispatch({
          type: 'hydrate',
          state: localStorageStore.load(),
        })
        setLoadedUserId(null)
        setReady(true)
        return
      }

      activeUserId.current = user.id

      try {
        const cloudState = await loadPlannerData(user.id)

        if (cancelled) return

        if (cloudState) {
          dispatch({ type: 'hydrate', state: cloudState })
        } else {
          const migrationKey = `lumi.migrated.${user.id}`
          const alreadyMigrated = localStorage.getItem(migrationKey)

          if (alreadyMigrated) {
            const emptyCloudState = createSeedState()
            emptyCloudState.tasks = []
            emptyCloudState.notes = []
            dispatch({ type: 'hydrate', state: emptyCloudState })
            await savePlannerData(user.id, emptyCloudState)
          } else {
            const firstState = localStorageStore.load()
            dispatch({ type: 'hydrate', state: firstState })
            await savePlannerData(user.id, firstState)
            localStorage.setItem(migrationKey, 'true')
          }
        }

        if (cancelled) return
        setLoadedUserId(user.id)
        setReady(true)
      } catch (error) {
        console.error('Lumi verileri yüklenemedi:', error)
        if (!cancelled) {
          setReady(false)
        }
      }
    }

    void loadData()

    return () => {
      cancelled = true
    }
  }, [user?.id, authLoading])

  useEffect(() => {
    if (!ready) return

    if (user) {
      if (activeUserId.current !== user.id || loadedUserId !== user.id) return

      void savePlannerData(user.id, state).catch((error) => {
        console.error('Lumi buluta kaydedilemedi:', error)
      })
    } else {
      localStorageStore.save(state)
    }
  }, [state, user?.id, ready, loadedUserId])

  const addCategory = useCallback(
    (input: Pick<Category, 'name' | 'color' | 'icon'>) => {
      const stamp = nowIso()
      dispatch({
        type: 'add-category',
        category: {
          ...input,
          id: createId(),
          order: Date.now(),
          createdAt: stamp,
          updatedAt: stamp,
        },
      })
    },
    [],
  )

  const updateCategory = useCallback((id: string, patch: Partial<Category>) => {
    dispatch({ type: 'update-category', id, patch })
  }, [])

  const deleteCategory = useCallback(
    (id: string) => {
      const fallbackId = state.categories.find((item) => item.id !== id)?.id ?? id
      dispatch({ type: 'delete-category', id, fallbackId })
    },
    [state.categories],
  )

  const addTask = useCallback(
    (
      input: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'completedAt' | 'status'> & {
        status?: Task['status']
      },
    ) => {
      const stamp = nowIso()
      dispatch({
        type: 'add-task',
        task: {
          ...input,
          id: createId(),
          status: input.status ?? 'open',
          completedAt: null,
          createdAt: stamp,
          updatedAt: stamp,
        },
      })
    },
    [],
  )

  const updateTask = useCallback((id: string, patch: Partial<Task>) => {
    dispatch({ type: 'update-task', id, patch })
  }, [])

  const deleteTask = useCallback((id: string) => {
    dispatch({ type: 'delete-task', id })
  }, [])

  const toggleTask = useCallback((id: string) => {
    dispatch({ type: 'toggle-task', id })
  }, [])

  const addNote = useCallback(
    (input: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => {
      const stamp = nowIso()
      dispatch({
        type: 'add-note',
        note: {
          ...input,
          id: createId(),
          createdAt: stamp,
          updatedAt: stamp,
        },
      })
    },
    [],
  )

  const updateNote = useCallback((id: string, patch: Partial<Note>) => {
    dispatch({ type: 'update-note', id, patch })
  }, [])

  const deleteNote = useCallback((id: string) => {
    dispatch({ type: 'delete-note', id })
  }, [])

  const updateMascot = useCallback((mascot: Mascot) => {
    dispatch({ type: 'update-mascot', mascot })
  }, [])

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    dispatch({ type: 'update-settings', patch })
  }, [])

  const value = useMemo(
    () => ({
      state,
      addCategory,
      updateCategory,
      deleteCategory,
      addTask,
      updateTask,
      deleteTask,
      toggleTask,
      addNote,
      updateNote,
      deleteNote,
      updateMascot,
      updateSettings,
    }),
    [
      state,
      addCategory,
      updateCategory,
      deleteCategory,
      addTask,
      updateTask,
      deleteTask,
      toggleTask,
      addNote,
      updateNote,
      deleteNote,
      updateMascot,
      updateSettings,
    ],
  )

  if (authLoading || !ready) {
    return null
  }

  return (
    <PlannerContext.Provider value={value}>
      {children}
    </PlannerContext.Provider>
  )
}

export function usePlanner() {
  const ctx = useContext(PlannerContext)

  if (!ctx) {
    throw new Error('usePlanner PlannerProvider içinde kullanılmalı')
  }

  return ctx
}
