import { DASHBOARD_CARDS, DASHBOARD_CARD_LABELS } from '../domain/types'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Field } from '../components/ui/Field'
import { STORAGE_KEY } from '../store/localStorageStore'
import { usePlanner } from '../store/PlannerContext'

export function SettingsPage() {
  const { state, updateSettings } = usePlanner()

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <header>
        <p className="text-sm text-muted">Kişiselleştirme</p>
        <h1 className="font-display text-3xl font-bold">Ayarlar</h1>
      </header>

      <Card>
        <h2 className="mb-3 font-display text-lg font-semibold">Sana nasıl hitap edeyim?</h2>
        <Field
          label="Adın"
          value={state.settings.displayName}
          onChange={(e) => updateSettings({ displayName: e.target.value })}
          placeholder="İsteğe bağlı"
        />
      </Card>

      <Card>
        <h2 className="mb-2 font-display text-lg font-semibold">Tema</h2>
        <p className="mb-3 text-sm text-muted">Lumi açık krem pastel paletle yaşıyor.</p>
        <div className="flex items-center gap-3 rounded-2xl bg-cream p-3">
          <span className="h-10 w-10 rounded-2xl bg-cream-deep ring-1 ring-line" />
          <div>
            <p className="text-sm font-semibold">Açık krem</p>
            <p className="text-xs text-muted">%60 zemin · %30 kart · %10 gül vurgu</p>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="mb-3 font-display text-lg font-semibold">Dashboard kartları</h2>
        <div className="space-y-2">
          {DASHBOARD_CARDS.map((id) => (
            <label key={id} className="flex items-center justify-between rounded-2xl bg-cream px-3 py-3">
              <span className="text-sm font-semibold">{DASHBOARD_CARD_LABELS[id]}</span>
              <input
                type="checkbox"
                checked={state.settings.visibleCards[id]}
                onChange={(e) =>
                  updateSettings({
                    visibleCards: {
                      ...state.settings.visibleCards,
                      [id]: e.target.checked,
                    },
                  })
                }
                className="h-4 w-4 accent-accent"
              />
            </label>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="mb-2 font-display text-lg font-semibold">Veri</h2>
        <p className="mb-3 text-sm text-muted">
          Görevler, notlar, kategoriler ve karakter seçimleri bu tarayıcıda saklanır.
        </p>
        <Button
          variant="ghost"
          onClick={() => {
            if (!window.confirm('Tüm Lumi verisi silinsin ve başlangıca dönülsün mü?')) return
            localStorage.removeItem(STORAGE_KEY)
            window.location.reload()
          }}
        >
          Veriyi sıfırla
        </Button>
      </Card>
    </div>
  )
}
