
import { supabase } from './supabase'
import type { PlannerState } from '../domain/types'

export async function loadPlannerData(userId: string): Promise<PlannerState | null> {
  const [
    categoriesResult,
    tasksResult,
    notesResult,
    mascotResult,
    preferencesResult,
  ] = await Promise.all([
    supabase.from('categories').select('*').eq('user_id', userId),
    supabase.from('tasks').select('*').eq('user_id', userId),
    supabase.from('notes').select('*').eq('user_id', userId),
    supabase.from('mascot_settings').select('*').eq('user_id', userId).maybeSingle(),
    supabase.from('user_preferences').select('*').eq('user_id', userId).maybeSingle(),
  ])

  const results = [
    categoriesResult,
    tasksResult,
    notesResult,
    mascotResult,
    preferencesResult,
  ]

  const error = results.find((result) => result.error)?.error
  if (error) throw error

  const categories = categoriesResult.data ?? []
  const tasks = tasksResult.data ?? []
  const notes = notesResult.data ?? []

  if (
    categories.length === 0 &&
    tasks.length === 0 &&
    notes.length === 0 &&
    !mascotResult.data &&
    !preferencesResult.data
  ) {
    return null
  }

  const defaultState = (await import('../store/seed')).createSeedState()

  return {
    version: 1,
    categories: categories.map((item) => ({
      id: item.id,
      name: item.name,
      color: item.color,
      icon: item.icon,
      order: item.sort_order,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
    })),
    tasks: tasks.map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description ?? '',
      dueDate: item.due_date ?? '',
      dueTime: item.due_time ?? '',
      categoryId: item.category_id ?? '',
      url: item.url ?? '',
      status: item.status,
      completedAt: item.completed_at,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
    })),
    notes: notes.map((item) => ({
      id: item.id,
      title: item.title,
      body: item.body ?? '',
      categoryId: item.category_id,
      url: item.url ?? '',
      createdAt: item.created_at,
      updatedAt: item.updated_at,
    })),
    mascot: mascotResult.data
      ? {
          species: mascotResult.data.species,
          gender: mascotResult.data.gender === 'boy' ? 'boy' : 'girl',
          outfit: mascotResult.data.outfit,
        }
      : defaultState.mascot,
    settings: preferencesResult.data
      ? {
          displayName: preferencesResult.data.display_name ?? '',
          theme: preferencesResult.data.theme,
          visibleCards: {
            ...defaultState.settings.visibleCards,
            ...preferencesResult.data.visible_cards,
          },
        }
      : defaultState.settings,
  }
}

export async function savePlannerData(userId: string, state: PlannerState) {
  const results = await Promise.all([
    supabase.from('categories').upsert(
      state.categories.map((item) => ({
        id: item.id,
        user_id: userId,
        name: item.name,
        color: item.color,
        icon: item.icon,
        sort_order: item.order,
        created_at: item.createdAt,
        updated_at: item.updatedAt,
      })),
    ),
    supabase.from('tasks').upsert(
      state.tasks.map((item) => ({
        id: item.id,
        user_id: userId,
        title: item.title,
        description: item.description,
        due_date: item.dueDate || null,
        due_time: item.dueTime,
        category_id: item.categoryId || null,
        url: item.url,
        status: item.status,
        completed_at: item.completedAt,
        created_at: item.createdAt,
        updated_at: item.updatedAt,
      })),
    ),
    supabase.from('notes').upsert(
      state.notes.map((item) => ({
        id: item.id,
        user_id: userId,
        title: item.title,
        body: item.body,
        category_id: item.categoryId,
        url: item.url,
        created_at: item.createdAt,
        updated_at: item.updatedAt,
      })),
    ),
    supabase.from('mascot_settings').upsert({
      user_id: userId,
      species: state.mascot.species,
      gender: state.mascot.gender,
      outfit: state.mascot.outfit,
    }),
    supabase.from('user_preferences').upsert({
      user_id: userId,
      display_name: state.settings.displayName,
      theme: state.settings.theme,
      visible_cards: state.settings.visibleCards,
    }),
  ])

  const error = results.find((result) => result.error)?.error
  if (error) throw error

  // Supabase'de olup uygulama durumunda bulunmayan notları sil.
  const { data: existingNotes, error: fetchError } = await supabase
    .from('notes')
    .select('id')
    .eq('user_id', userId)

  if (fetchError) throw fetchError

  const currentNoteIds = new Set(state.notes.map((note) => note.id))
  const deletedNoteIds = (existingNotes ?? [])
    .filter((note) => !currentNoteIds.has(note.id))
    .map((note) => note.id)

  if (deletedNoteIds.length > 0) {
    const { error: deleteError } = await supabase
      .from('notes')
      .delete()
      .eq('user_id', userId)
      .in('id', deletedNoteIds)

    if (deleteError) throw deleteError
  }
}
