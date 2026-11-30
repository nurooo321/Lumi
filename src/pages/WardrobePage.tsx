import type { ReactNode } from 'react'
import { Card } from '../components/ui/Card'
import { MascotStage } from '../features/mascot/MascotStage'
import { BAGS, GLASSES, HAIR, HATS, SPECIES, TOPS, type WardrobeItem } from '../features/mascot/catalog'
import type { MascotOutfit } from '../domain/types'
import { cn } from '../lib/cn'
import { usePlanner } from '../store/PlannerContext'

export function WardrobePage() {
  const { state, updateMascot } = usePlanner()
  const { mascot } = state

  function setOutfit(patch: Partial<MascotOutfit>) {
    updateMascot({ ...mascot, outfit: { ...mascot.outfit, ...patch } })
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm text-muted">Kişisel karakter</p>
        <h1 className="font-display text-3xl font-bold">Gardırop</h1>
      </header>

      <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
        <Card className="flex flex-col items-center lg:sticky lg:top-8">
          <MascotStage mascot={mascot} size="lg" />
          <p className="font-display text-lg font-semibold">Lumi</p>
          <p className="text-sm text-muted">Seçtiklerin kaydedilir.</p>
        </Card>

        <div className="space-y-5">
          <Section title="Karakter">
            <div className="grid grid-cols-3 gap-3">
              {SPECIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => updateMascot({ ...mascot, species: item.id })}
                  className={cn(
                    'rounded-2xl bg-cream px-3 py-4 text-sm font-semibold',
                    mascot.species === item.id && 'ring-2 ring-rose bg-blush/50',
                  )}
                >
                  <MascotStage
                    mascot={{ species: item.id, outfit: mascot.outfit }}
                    size="sm"
                    className="mx-auto"
                  />
                  {item.label}
                </button>
              ))}
            </div>
          </Section>

          <ItemGrid
            title="Kıyafet"
            items={TOPS}
            selected={mascot.outfit.top}
            slot="top"
            onSelect={(id) => setOutfit({ top: id })}
          />
          <ItemGrid
            title="Şapka"
            items={HATS}
            selected={mascot.outfit.hat}
            slot="hat"
            onSelect={(id) => setOutfit({ hat: id })}
          />
          <ItemGrid
            title="Toka ve saç"
            items={HAIR}
            selected={mascot.outfit.hair}
            slot="hair"
            onSelect={(id) => setOutfit({ hair: id })}
          />
          <ItemGrid
            title="Gözlük"
            items={GLASSES}
            selected={mascot.outfit.glasses}
            slot="glasses"
            onSelect={(id) => setOutfit({ glasses: id })}
          />
          <ItemGrid
            title="Çanta"
            items={BAGS}
            selected={mascot.outfit.bag}
            slot="bag"
            onSelect={(id) => setOutfit({ bag: id })}
          />
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <h2 className="mb-3 font-display text-lg font-semibold">{title}</h2>
      {children}
    </Card>
  )
}

function ItemGrid({
  title,
  items,
  selected,
  slot,
  onSelect,
}: {
  title: string
  items: WardrobeItem[]
  selected: string
  slot: keyof MascotOutfit
  onSelect: (id: string) => void
}) {
  const { state } = usePlanner()
  return (
    <Section title={title}>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {items.map((item) => (
          <button
            key={item.slot + (item.id || 'none')}
            type="button"
            onClick={() => onSelect(item.id)}
            className={cn(
              'flex flex-col items-center rounded-2xl bg-cream px-2 py-3 text-sm font-semibold text-ink',
              selected === item.id && 'bg-blush/70 ring-2 ring-rose',
            )}
          >
            <MascotStage
              mascot={{
                ...state.mascot,
                outfit: { ...state.mascot.outfit, [slot]: item.id },
              }}
              size="sm"
            />
            {item.label}
          </button>
        ))}
      </div>
    </Section>
  )
}
