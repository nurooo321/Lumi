import { createId, nowIso } from '../domain/ids'
import type { PlannerState } from '../domain/types'
import { todayIso } from '../lib/dates'

export function createSeedState(): PlannerState {
  const stamp = nowIso()
  const ids = {
    egitim: createId(),
    is: createId(),
    kisisel: createId(),
    projeler: createId(),
    hedefler: createId(),
    finans: createId(),
    aliskanlik: createId(),
    diger: createId(),
  }

  return {
    version: 1,
    categories: [
      { id: ids.egitim, name: 'Eğitim', color: '#D5C6EA', icon: 'book-open', order: 0, createdAt: stamp, updatedAt: stamp },
      { id: ids.is, name: 'İş ve Kariyer', color: '#C5DDF0', icon: 'briefcase', order: 1, createdAt: stamp, updatedAt: stamp },
      { id: ids.kisisel, name: 'Kişisel Hayat', color: '#F4C4D0', icon: 'heart', order: 2, createdAt: stamp, updatedAt: stamp },
      { id: ids.projeler, name: 'Projeler', color: '#C8E6D4', icon: 'folders', order: 3, createdAt: stamp, updatedAt: stamp },
      { id: ids.hedefler, name: 'Hedefler', color: '#E8A0B4', icon: 'target', order: 4, createdAt: stamp, updatedAt: stamp },
      { id: ids.finans, name: 'Finans', color: '#F3D9A4', icon: 'wallet', order: 5, createdAt: stamp, updatedAt: stamp },
      { id: ids.aliskanlik, name: 'Alışkanlıklar', color: '#B8D4E8', icon: 'sparkles', order: 6, createdAt: stamp, updatedAt: stamp },
      { id: ids.diger, name: 'Diğer', color: '#E8C4B8', icon: 'more', order: 7, createdAt: stamp, updatedAt: stamp },
    ],
    tasks: [
      {
        id: createId(),
        title: 'Lumi’yi biraz keşfet',
        description: 'Kategorilere bak, bir görev ekle ve karakterini giydir.',
        dueDate: todayIso(),
        dueTime: '',
        categoryId: ids.kisisel,
        url: '',
        status: 'open',
        completedAt: null,
        createdAt: stamp,
        updatedAt: stamp,
      },
    ],
    notes: [
      {
        id: createId(),
        title: 'Lumi’ye hoş geldin',
        body: 'Burası senin yumuşak köşen. Görevlerini, notlarını ve küçük karakterini burada topla. Bu notu silebilir veya kendi cümlelerinle değiştirebilirsin.',
        categoryId: ids.kisisel,
        url: '',
        createdAt: stamp,
        updatedAt: stamp,
      },
    ],
    mascot: {
      species: 'cat',
      outfit: {
        top: 'hoodie-pink',
        hat: '',
        hair: 'bow',
        glasses: '',
        bag: '',
      },
    },
    settings: {
      displayName: '',
      theme: 'cream',
      visibleCards: {
        mascot: true,
        today: true,
        upcoming: true,
        completed: true,
        categories: true,
        quickNote: true,
      },
    },
  }
}
