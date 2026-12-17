
import type { ReactNode } from 'react'
import type { MascotGender, MascotOutfit } from '../domain/types'
import { MascotStage } from '../features/mascot/MascotStage'
import {
  getWardrobe,
  type WardrobeItem,
} from '../features/mascot/catalog'
import { usePlanner } from '../store/PlannerContext'

export function WardrobePage() {
  const { state, updateMascot } = usePlanner()
  const mascot = state.mascot
  const wardrobe = getWardrobe(mascot.gender)

  const changeGender = (gender: MascotGender) => {
    updateMascot({
      ...mascot,
      gender,
      outfit: {
        top: '',
        hat: '',
        hair: '',
        glasses: '',
        bag: '',
      },
    })
  }

  const setOutfit = (patch: Partial<MascotOutfit>) => {
    updateMascot({
      ...mascot,
      outfit: {
        ...mascot.outfit,
        ...patch,
      },
    })
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-10">
      <div>
        <h1 className="text-2xl font-bold text-ink">
          Karakterini Giydir
        </h1>
        <p className="mt-1 text-sm text-muted">
          Lumi karakterini dilediğin gibi oluştur.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="h-fit rounded-3xl border border-line bg-card p-6">
          <div className="flex justify-center">
            <MascotStage mascot={mascot} size="lg" />
          </div>

          <div className="mt-6 text-center">
            <h2 className="font-semibold text-ink">Karakterim</h2>
            <p className="mt-1 text-xs text-muted">
              Değişikliklerin otomatik kaydedilir.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => changeGender('girl')}
              className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                mascot.gender === 'girl'
                  ? 'border-rose bg-blush/40 text-accent'
                  : 'border-line bg-card text-muted'
              }`}
            >
              🎀 Kız
            </button>

            <button
              type="button"
              onClick={() => changeGender('boy')}
              className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                mascot.gender === 'boy'
                  ? 'border-sky bg-sky/40 text-ink'
                  : 'border-line bg-card text-muted'
              }`}
            >
              💙 Erkek
            </button>
          </div>
        </div>

        <div className="space-y-5">
          <Section title="👕 Kıyafetler">
            <ItemGrid
              items={wardrobe.tops}
              selected={mascot.outfit.top}
              onSelect={(id) => setOutfit({ top: id })}
            />
          </Section>

          {mascot.gender === 'boy' && (
            <Section title="🎩 Şapkalar">
              <ItemGrid
                items={wardrobe.hats}
                selected={mascot.outfit.hat}
                onSelect={(id) => setOutfit({ hat: id })}
              />
            </Section>
          )}

          {mascot.gender === 'girl' && (
            <Section title="🎀 Saç Aksesuarları">
              <ItemGrid
                items={wardrobe.hair}
                selected={mascot.outfit.hair}
                onSelect={(id) => setOutfit({ hair: id })}
              />
            </Section>
          )}

          <Section title="👓 Gözlükler">
            <ItemGrid
              items={wardrobe.glasses}
              selected={mascot.outfit.glasses}
              onSelect={(id) => setOutfit({ glasses: id })}
            />
          </Section>

          <Section title="🎒 Çantalar">
            <ItemGrid
              items={wardrobe.bags}
              selected={mascot.outfit.bag}
              onSelect={(id) => setOutfit({ bag: id })}
            />
          </Section>
        </div>
      </div>
    </div>
  )
}

interface SectionProps {
  title: string
  children: ReactNode
}

function Section({ title, children }: SectionProps) {
  return (
    <section className="rounded-3xl border border-line bg-card p-5">
      <h2 className="mb-4 font-semibold text-ink">{title}</h2>
      {children}
    </section>
  )
}

interface ItemGridProps {
  items: WardrobeItem[]
  selected: string
  onSelect: (id: string) => void
}

function ItemGrid({ items, selected, onSelect }: ItemGridProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {items.map((item) => (
        <WardrobeOption
          key={`${item.slot}-${item.id || 'none'}`}
          item={item}
          selected={selected === item.id}
          onClick={() => onSelect(item.id)}
        />
      ))}
    </div>
  )
}

interface WardrobeOptionProps {
  item: WardrobeItem
  selected: boolean
  onClick: () => void
}

function WardrobeOption({
  item,
  selected,
  onClick,
}: WardrobeOptionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl border px-4 py-4 text-sm transition ${
        selected
          ? 'border-rose bg-blush/40 font-semibold text-accent'
          : 'border-line bg-cream text-muted hover:border-rose'
      }`}
    >
      {item.id === '' ? 'Yok' : item.label}
      {selected && <span className="ml-2">✓</span>}
    </button>
  )
}
