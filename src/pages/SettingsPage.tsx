
import { useState } from 'react'
import { ChevronRight, LogOut, Palette, LayoutDashboard, Shirt, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DASHBOARD_CARDS, DASHBOARD_CARD_LABELS } from '../domain/types'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Field } from '../components/ui/Field'
import { useAuth } from '../auth/AuthContext'
import { useAppTheme, type AppTheme } from '../lib/theme'
import { NotificationSettingsCard } from '../features/notifications/NotificationSettingsCard'
import { usePlanner } from '../store/PlannerContext'

const THEME_OPTIONS: {
  id: AppTheme
  label: string
  hint: string
  swatches: string[]
}[] = [
  {
    id: 'cream',
    label: 'Krem ve pastel',
    hint: 'Lumi\'nin varsayılan sıcak teması',
    swatches: ['#FBF7F2', '#F0E6E2', '#D9AEBB'],
  },
  {
    id: 'light',
    label: 'Açık',
    hint: 'Beyaz arka plan',
    swatches: ['#FFFFFF', '#F3F2F4', '#E891A8'],
  },
  {
    id: 'dark',
    label: 'Koyu',
    hint: 'Siyah arka plan, göz yormaz',
    swatches: ['#121113', '#242226', '#E27F9C'],
  },
]

export function SettingsPage() {
  const { state, updateSettings } = usePlanner()
  const { theme, setTheme } = useAppTheme()
  const { signOut } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)
  const [error, setError] = useState('')

  async function handleSignOut() {
    const confirmed = window.confirm('Lumi hesabından çıkış yapmak istiyor musun?')
    if (!confirmed) return

    setLoggingOut(true)
    setError('')

    try {
      await signOut()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Çıkış yapılırken bir hata oluştu.')
      setLoggingOut(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5 pb-6">
      <header>
        <p className="text-sm text-muted">Lumi'yi kendine göre düzenle</p>
        <h1 className="font-display text-3xl font-bold text-ink">Ayarlar</h1>
      </header>

      <Card>
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-xl bg-blush/50 p-2 text-ink">
            <UserRound size={19} />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold">Profilim</h2>
            <p className="text-xs text-muted">Lumi sana nasıl hitap etsin?</p>
          </div>
        </div>

        <Field
          label="Adın"
          value={state.settings.displayName}
          onChange={(e) => updateSettings({ displayName: e.target.value })}
          placeholder="Adını yaz..."
        />
      </Card>

      <Card>
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-xl bg-blush/50 p-2 text-ink">
            <Palette size={19} />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold">Görünüm</h2>
            <p className="text-xs text-muted">Lumi'nin renklerini kişiselleştir.</p>
          </div>
        </div>

        <div className="space-y-2">
          {THEME_OPTIONS.map((option) => {
            const active = theme === option.id

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setTheme(option.id)}
                aria-pressed={active}
                className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition ${
                  active
                    ? 'border-rose bg-blush/30'
                    : 'border-line bg-cream hover:bg-cream-deep'
                }`}
              >
                <div className="flex gap-1">
                  {option.swatches.map((color) => (
                    <span
                      key={color}
                      className="h-8 w-8 rounded-xl ring-1 ring-black/10"
                      style={{ background: color }}
                    />
                  ))}
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">{option.label}</p>
                  <p className="text-xs text-muted">{option.hint}</p>
                </div>
                {active ? (
                  <span className="ml-auto rounded-full bg-card px-3 py-1 text-xs font-semibold text-accent">
                    Aktif
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>
      </Card>

      <Card>
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-xl bg-blush/50 p-2 text-ink">
            <LayoutDashboard size={19} />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold">Ana sayfa düzeni</h2>
            <p className="text-xs text-muted">Dashboard'da görmek istediklerini seç.</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {DASHBOARD_CARDS.map((id) => {
            const visible = state.settings.visibleCards[id] !== false

            return (
              <label
                key={id}
                className={`flex min-h-12 cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 transition ${
                  visible
                    ? 'border-blush bg-blush/30 text-ink'
                    : 'border-line bg-cream text-muted'
                }`}
              >
                <span className="text-xs font-semibold">
                  {DASHBOARD_CARD_LABELS[id]}
                </span>
                <input
                  type="checkbox"
                  checked={visible}
                  onChange={(e) =>
                    updateSettings({
                      visibleCards: {
                        ...state.settings.visibleCards,
                        [id]: e.target.checked,
                      },
                    })
                  }
                  className="h-4 w-4 shrink-0 accent-accent"
                />
              </label>
            )
          })}
        </div>
      </Card>

      <NotificationSettingsCard />

      <Link to="/gardırop" className="block">
        <Card className="flex items-center gap-3 transition hover:bg-cream-deep">
          <div className="rounded-xl bg-blush/50 p-2 text-ink">
            <Shirt size={19} />
          </div>
          <div className="flex-1">
            <h2 className="font-display text-lg font-semibold">Gardırop</h2>
            <p className="text-xs text-muted">Lumi'nin görünüşünü değiştir.</p>
          </div>
          <ChevronRight size={18} className="text-muted" />
        </Card>
      </Link>

      <Card>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold">Hesap</h2>
            <p className="mt-1 text-xs text-muted">
              Lumi hesabından güvenli şekilde çıkış yapabilirsin.
              Verilerin hesabında kalır.
            </p>
          </div>

          <Button
            variant="ghost"
            onClick={handleSignOut}
            disabled={loggingOut}
          >
            <span className="flex items-center gap-2">
              <LogOut size={16} />
              {loggingOut ? 'Çıkış yapılıyor...' : 'Çıkış yap'}
            </span>
          </Button>
        </div>

        {error && (
          <p className="mt-3 text-sm text-red-600">{error}</p>
        )}
      </Card>
    </div>
  )
}
