import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import {
  DEFAULT_MONTHLY_GOAL,
  createBook,
  loadMonthlyGoal,
  saveMonthlyGoal,
  deleteBook,
  listBooks,
  updateBook,
  type Book,
  type BookInput,
} from '../../lib/booksService'

/**
 * Kitaplık verisi. Diğer Lumi verilerinden ayrı yüklenir ve kaydedilir;
 * kitaplar tablosunda bir sorun olsa bile görevler ve notlar etkilenmez.
 */
export function useBooks() {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [monthlyGoal, setMonthlyGoalState] = useState(DEFAULT_MONTHLY_GOAL)

  // Hedef veritabanında saklanır; tablo yoksa bu cihazda (tarayıcıda) tutulur.
  const goalKey = userId ? `lumi.readingGoal.${userId}` : null

  useEffect(() => {
    if (!userId || !goalKey) return
    let cancelled = false

    const local = Number(window.localStorage.getItem(goalKey))
    if (local > 0) setMonthlyGoalState(local)

    loadMonthlyGoal(userId)
      .then((goal) => {
        if (!cancelled && goal) setMonthlyGoalState(goal)
      })
      .catch((error: unknown) => console.warn('Okuma hedefi yüklenemedi:', error))

    return () => {
      cancelled = true
    }
  }, [userId, goalKey])

  const setMonthlyGoal = useCallback(
    (goal: number) => {
      const next = Math.min(50, Math.max(1, Math.round(goal)))
      setMonthlyGoalState(next)
      if (!userId || !goalKey) return
      try {
        window.localStorage.setItem(goalKey, String(next))
      } catch {
        // kaydedilemezse sorun değil
      }
      saveMonthlyGoal(userId, next).catch((error: unknown) =>
        console.warn('Okuma hedefi kaydedilemedi:', error),
      )
    },
    [userId, goalKey],
  )

  useEffect(() => {
    if (!userId) return
    let cancelled = false

    setLoading(true)
    listBooks(userId)
      .then((items) => {
        if (cancelled) return
        setBooks(items)
        setLoadError(null)
      })
      .catch((error: unknown) => {
        console.error('Kitaplar yüklenemedi:', error)
        if (!cancelled) setLoadError(error instanceof Error ? error.message : 'Kitaplar yüklenemedi')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [userId])

  const run = useCallback(async (action: () => Promise<void>) => {
    setActionError(null)
    try {
      await action()
    } catch (error) {
      console.error('Kitaplık işlemi başarısız:', error)
      setActionError('Kaydedilemedi. İnternet bağlantını kontrol edip tekrar dene.')
    }
  }, [])

  const addBook = useCallback(
    (input: BookInput) =>
      run(async () => {
        if (!userId) return
        const book = await createBook(userId, input)
        setBooks((items) => [...items, book])
      }),
    [run, userId],
  )

  const editBook = useCallback(
    (id: string, input: BookInput) =>
      run(async () => {
        if (!userId) return
        const book = await updateBook(userId, id, input)
        setBooks((items) => items.map((item) => (item.id === id ? book : item)))
      }),
    [run, userId],
  )

  const removeBook = useCallback(
    (id: string) =>
      run(async () => {
        if (!userId) return
        await deleteBook(userId, id)
        setBooks((items) => items.filter((item) => item.id !== id))
      }),
    [run, userId],
  )

  return {
    books,
    loading,
    loadError,
    actionError,
    addBook,
    editBook,
    removeBook,
    monthlyGoal,
    setMonthlyGoal,
  }
}
