import type { MascotSpecies } from '../../domain/types'

export interface WardrobeItem {
  id: string
  label: string
  slot: 'top' | 'hat' | 'hair' | 'glasses' | 'bag'
}

export const SPECIES: { id: MascotSpecies; label: string }[] = [
  { id: 'cat', label: 'Kedi' },
  { id: 'rabbit', label: 'Tavşan' },
  { id: 'bear', label: 'Ayıcık' },
]

export const TOPS: WardrobeItem[] = [
  { id: '', label: 'Sade', slot: 'top' },
  { id: 'hoodie-pink', label: 'Pembe hoodie', slot: 'top' },
  { id: 'tee-mint', label: 'Mint tişört', slot: 'top' },
  { id: 'overall-lilac', label: 'Lila salopet', slot: 'top' },
  { id: 'dress-rose', label: 'Gül elbise', slot: 'top' },
  { id: 'sweater-sky', label: 'Gökyüzü kazak', slot: 'top' },
]

export const HATS: WardrobeItem[] = [
  { id: '', label: 'Yok', slot: 'hat' },
  { id: 'beanie', label: 'Bere', slot: 'hat' },
  { id: 'sunhat', label: 'Güneş şapkası', slot: 'hat' },
  { id: 'crown', label: 'Taç', slot: 'hat' },
]

export const HAIR: WardrobeItem[] = [
  { id: '', label: 'Yok', slot: 'hair' },
  { id: 'bow', label: 'Fiyonk', slot: 'hair' },
  { id: 'flower', label: 'Çiçek', slot: 'hair' },
  { id: 'clips', label: 'Tokalar', slot: 'hair' },
]

export const GLASSES: WardrobeItem[] = [
  { id: '', label: 'Yok', slot: 'glasses' },
  { id: 'round', label: 'Yuvarlak gözlük', slot: 'glasses' },
  { id: 'cateye', label: 'Kedi gözü', slot: 'glasses' },
]

export const BAGS: WardrobeItem[] = [
  { id: '', label: 'Yok', slot: 'bag' },
  { id: 'tote', label: 'Çanta', slot: 'bag' },
  { id: 'backpack', label: 'Sırt çantası', slot: 'bag' },
]

export const BODY_COLORS: Record<MascotSpecies, string> = {
  cat: '#F4D4C4',
  rabbit: '#F7E6EE',
  bear: '#E8D4B8',
}

export const EAR_INNER: Record<MascotSpecies, string> = {
  cat: '#E8A0B4',
  rabbit: '#F4C4D0',
  bear: '#D9B48C',
}
