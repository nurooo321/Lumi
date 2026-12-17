import { supabase } from './supabase'

export interface Book {
  id: string
  title: string
  /** yyyy-MM-dd veya boş */
  startedOn: string
  /** yyyy-MM-dd veya boş (boşsa hâlâ okunuyor) */
  finishedOn: string
  createdAt: string
  updatedAt: string
}

export type BookInput = Pick<Book, 'title' | 'startedOn' | 'finishedOn'>

interface BookRow {
  id: string
  title: string
  started_on: string | null
  finished_on: string | null
  created_at: string
  updated_at: string
}

function fromRow(row: BookRow): Book {
  return {
    id: row.id,
    title: row.title,
    startedOn: row.started_on ?? '',
    finishedOn: row.finished_on ?? '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function toRow(input: BookInput) {
  return {
    title: input.title.trim(),
    started_on: input.startedOn || null,
    finished_on: input.finishedOn || null,
  }
}

export async function listBooks(userId: string): Promise<Book[]> {
  const { data, error } = await supabase
    .from('books')
    .select('*')
    .eq('user_id', userId)
  if (error) throw error
  return (data ?? []).map((row) => fromRow(row as BookRow))
}

export async function createBook(userId: string, input: BookInput): Promise<Book> {
  const stamp = new Date().toISOString()
  const { data, error } = await supabase
    .from('books')
    .insert({
      id: crypto.randomUUID(),
      user_id: userId,
      ...toRow(input),
      created_at: stamp,
      updated_at: stamp,
    })
    .select()
    .single()
  if (error) throw error
  return fromRow(data as BookRow)
}

export async function updateBook(userId: string, id: string, input: BookInput): Promise<Book> {
  const { data, error } = await supabase
    .from('books')
    .update({ ...toRow(input), updated_at: new Date().toISOString() })
    .eq('user_id', userId)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return fromRow(data as BookRow)
}

export async function deleteBook(userId: string, id: string): Promise<void> {
  const { error } = await supabase.from('books').delete().eq('user_id', userId).eq('id', id)
  if (error) throw error
}

export const DEFAULT_MONTHLY_GOAL = 2

export async function loadMonthlyGoal(userId: string): Promise<number | null> {
  const { data, error } = await supabase
    .from('reading_goals')
    .select('monthly_goal')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw error
  return data ? Number(data.monthly_goal) : null
}

export async function saveMonthlyGoal(userId: string, goal: number): Promise<void> {
  const { error } = await supabase.from('reading_goals').upsert({
    user_id: userId,
    monthly_goal: goal,
    updated_at: new Date().toISOString(),
  })
  if (error) throw error
}
