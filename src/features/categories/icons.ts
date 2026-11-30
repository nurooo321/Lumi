import type { LucideIcon } from 'lucide-react'
import {
  BookOpen,
  Briefcase,
  FolderKanban,
  Heart,
  Landmark,
  MoreHorizontal,
  Sparkles,
  Target,
  Home,
  Leaf,
  Music,
  Palette,
  Plane,
  Star,
  Utensils,
} from 'lucide-react'

export const CATEGORY_ICON_MAP: Record<string, LucideIcon> = {
  'book-open': BookOpen,
  briefcase: Briefcase,
  heart: Heart,
  folders: FolderKanban,
  target: Target,
  wallet: Landmark,
  sparkles: Sparkles,
  more: MoreHorizontal,
  home: Home,
  leaf: Leaf,
  music: Music,
  palette: Palette,
  plane: Plane,
  star: Star,
  utensils: Utensils,
}

export const CATEGORY_ICON_OPTIONS = Object.keys(CATEGORY_ICON_MAP)

export const CATEGORY_COLORS = [
  '#E8A0B4',
  '#F4C4D0',
  '#D5C6EA',
  '#C5DDF0',
  '#C8E6D4',
  '#F3D9A4',
  '#E8C4B8',
  '#B8D4E8',
]
