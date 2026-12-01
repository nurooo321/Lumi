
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
        <h1 className="text-2xl font-bold text-[#51443F]">
          Karakterini Giydir
        </h1>
        <p className="mt-1 text-sm text-[#9B8B83]">
          Lumi karakterini dilediğin gibi oluştur.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="h-fit rounded-3xl border border-[#F0E5DF] bg-[#FFF9F5] p-6">
          <div className="flex justify-center">
            <MascotStage mascot={mascot} size="lg" />
          </div>

          <div className="mt-6 text-center">
            <h2 className="font-semibold text-[#51443F]">Karakterim</h2>
            <p className="mt-1 text-xs text-[#A7978F]">
              Değişikliklerin otomatik kaydedilir.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => changeGender('girl')}
              className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                mascot.gender === 'girl'
                  ? 'border-[#E9AFC1] bg-[#FCEAF0] text-[#B86F89]'
                  : 'border-[#F0E5DF] bg-white text-[#8D7D75]'
              }`}
            >
              🎀 Kız
            </button>

            <button
              type="button"
              onClick={() => changeGender('boy')}
              className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                mascot.gender === 'boy'
                  ? 'border-[#A9C9E8] bg-[#EAF3FC] text-[#668DB6]'
                  : 'border-[#F0E5DF] bg-white text-[#8D7D75]'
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
    <section className="rounded-3xl border border-[#F0E5DF] bg-white p-5">
      <h2 className="mb-4 font-semibold text-[#51443F]">{title}</h2>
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
          ? 'border-[#DDA6B8] bg-[#FDF0F4] font-semibold text-[#A85F78]'
          : 'border-[#F0E5DF] bg-[#FFFCFA] text-[#76665F] hover:border-[#E5C4CF]'
      }`}
    >
      {item.id === '' ? 'Yok' : item.label}
      {selected && <span className="ml-2">✓</span>}
    </button>
  )
}
