
import type { MascotSpecies, MascotGender } from '../../domain/types'

export interface WardrobeItem {
  id: string
  label: string
  slot: 'top' | 'hat' | 'hair' | 'glasses' | 'bag'
}

export const GIRL_TOPS: WardrobeItem[] = [
  { id: '', label: 'Yok', slot: 'top' },
  { id: 'hoodie-pink', label: 'Pembe Hoodie', slot: 'top' },
  { id: 'tee-mint', label: 'Mint Tişört', slot: 'top' },
  { id: 'overall-lilac', label: 'Lila Salopet', slot: 'top' },
  { id: 'dress-rose', label: 'Pembe Elbise', slot: 'top' },
  { id: 'sweater-sky', label: 'Mavi Kazak', slot: 'top' },
]

export const BOY_TOPS: WardrobeItem[] = [
  { id: '', label: 'Yok', slot: 'top' },
  { id: 'hoodie-blue', label: 'Mavi Hoodie', slot: 'top' },
  { id: 'tee-mint', label: 'Mint Tişört', slot: 'top' },
  { id: 'overall-lilac', label: 'Lila Salopet', slot: 'top' },
  { id: 'sweater-sky', label: 'Mavi Kazak', slot: 'top' },
]

export const HATS: WardrobeItem[] = [
  { id: '', label: 'Yok', slot: 'hat' },
  { id: 'beanie', label: 'Bere', slot: 'hat' },
  { id: 'sunhat', label: 'Güneş Şapkası', slot: 'hat' },
  { id: 'crown', label: 'Taç', slot: 'hat' },
]

export const GIRL_HAIR: WardrobeItem[] = [
  { id: '', label: 'Yok', slot: 'hair' },
  { id: 'bow', label: 'Fiyonk', slot: 'hair' },
  { id: 'flower', label: 'Çiçek', slot: 'hair' },
  { id: 'clips', label: 'Tokalar', slot: 'hair' },
]

export const BOY_HAIR: WardrobeItem[] = [
  { id: '', label: 'Yok', slot: 'hair' },
]

export const GLASSES: WardrobeItem[] = [
  { id: '', label: 'Yok', slot: 'glasses' },
  { id: 'round', label: 'Yuvarlak Gözlük', slot: 'glasses' },
  { id: 'cateye', label: 'Kedi Gözü Gözlük', slot: 'glasses' },
]

export const BAGS: WardrobeItem[] = [
  { id: '', label: 'Yok', slot: 'bag' },
  { id: 'tote', label: 'El Çantası', slot: 'bag' },
  { id: 'backpack', label: 'Sırt Çantası', slot: 'bag' },
]

export function getWardrobe(gender: MascotGender) {
  const isBoy = gender === 'boy'

  return {
    tops: isBoy ? BOY_TOPS : GIRL_TOPS,
    hats: isBoy ? HATS : [],
    hair: isBoy ? BOY_HAIR : GIRL_HAIR,
    glasses: GLASSES,
    bags: BAGS,
  }
}

export const TOPS = GIRL_TOPS
export const HAIR = GIRL_HAIR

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