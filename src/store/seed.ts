
import type { PlannerState } from '../domain/types'

function nowIso() {
  return new Date().toISOString()
}

function createId() {
  return crypto.randomUUID()
}

export function createSeedState(): PlannerState {
  const stamp = nowIso()

  return {
    version: 1,

    categories: [
      {
        id: 'egitim',
        name: 'Eğitim',
        color: '#D9C7F2',
        icon: 'graduation-cap',
        order: 0,
        createdAt: stamp,
        updatedAt: stamp,
      },
      {
        id: 'is',
        name: 'İş ve Kariyer',
        color: '#BFD9F2',
        icon: 'briefcase',
        order: 1,
        createdAt: stamp,
        updatedAt: stamp,
      },
      {
        id: 'kisisel',
        name: 'Kişisel Hayat',
        color: '#F4C8D7',
        icon: 'heart',
        order: 2,
        createdAt: stamp,
        updatedAt: stamp,
      },
      {
        id: 'projeler',
        name: 'Projeler',
        color: '#C5E5D5',
        icon: 'folder',
        order: 3,
        createdAt: stamp,
        updatedAt: stamp,
      },
      {
        id: 'hedefler',
        name: 'Hedefler',
        color: '#F5D9A8',
        icon: 'target',
        order: 4,
        createdAt: stamp,
        updatedAt: stamp,
      },
      {
        id: 'finans',
        name: 'Finans',
        color: '#C8DED0',
        icon: 'wallet',
        order: 5,
        createdAt: stamp,
        updatedAt: stamp,
      },
      {
        id: 'aliskanlik',
        name: 'Alışkanlıklar',
        color: '#E8D0BD',
        icon: 'repeat',
        order: 6,
        createdAt: stamp,
        updatedAt: stamp,
      },
      {
        id: 'diger',
        name: 'Diğer',
        color: '#D9D9E8',
        icon: 'shapes',
        order: 7,
        createdAt: stamp,
        updatedAt: stamp,
      },
    ],

    tasks: [
      {
        id: createId(),
        title: 'Lumi’ye hoş geldin! ✨',
        description: 'İlk görevini buradan oluşturabilirsin.',
        dueDate: '',
        dueTime: '',
        categoryId: 'kisisel',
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
        title: 'İlk notum',
        body: 'Aklındaki fikirleri buraya yazabilirsin. 💗',
        categoryId: null,
        url: '',
        createdAt: stamp,
        updatedAt: stamp,
      },
    ],

    habits: [],
    habitCompletions: [],

    mascot: {
      species: 'cat',
      gender: 'girl',
      outfit: {
        top: '',
        hat: '',
        hair: '',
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
        allTasks: true,
        completed: true,
        categories: true,
        quickNote: true,
      },
    },
  }
}
