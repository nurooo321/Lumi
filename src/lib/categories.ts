import type { Category } from '../domain/types'

export interface CategoryGroup {
  /** Küçük harfe çevrilmiş isim; aynı isimli kategoriler tek grupta toplanır. */
  key: string
  name: string
  color: string
  /** Bu isme sahip tüm kategori id'leri (tekrar eden kayıtlar dahil). */
  ids: string[]
  /** Formlarda kullanılacak ilk kategori. */
  primaryId: string
}

export function categoryKey(name: string) {
  return name.trim().toLocaleLowerCase('tr-TR')
}

/** Aynı isimli kategorileri tek bir grupta birleştirir (sıra korunur). */
export function groupCategoriesByName(categories: Category[]): CategoryGroup[] {
  const groups = new Map<string, CategoryGroup>()

  for (const category of categories) {
    const key = categoryKey(category.name)
    const existing = groups.get(key)

    if (existing) {
      existing.ids.push(category.id)
    } else {
      groups.set(key, {
        key,
        name: category.name.trim(),
        color: category.color,
        ids: [category.id],
        primaryId: category.id,
      })
    }
  }

  return [...groups.values()]
}
