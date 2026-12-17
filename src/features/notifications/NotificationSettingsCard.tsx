import { useEffect, useState } from 'react'
import { Bell, BellOff, Send, Share } from 'lucide-react'
import { useAuth } from '../../auth/AuthContext'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import {
  DEFAULT_NOTIFICATION_SETTINGS,
  disablePush,
  enablePush,
  getCurrentSubscription,
  isIos,
  isStandalone,
  loadNotificationSettings,
  pushSupported,
  saveNotificationSettings,
  sendTestNotification,
  type NotificationSettings,
} from '../../lib/notifications'

type Status = 'checking' | 'needs-install' | 'unsupported' | 'denied' | 'off' | 'on'

export function NotificationSettingsCard() {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const [status, setStatus] = useState<Status>('checking')
  const [settings, setSettings] = useState<NotificationSettings>(DEFAULT_NOTIFICATION_SETTINGS)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)

  useEffect(() => {
    let cancelled = false

    async function check() {
      if (!pushSupported()) {
        setStatus(isIos() && !isStandalone() ? 'needs-install' : 'unsupported')
        return
      }
      if (Notification.permission === 'denied') {
        setStatus('denied')
        return
      }
      const subscription = await getCurrentSubscription()
      if (!cancelled) setStatus(subscription && Notification.permission === 'granted' ? 'on' : 'off')
    }

    void check()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!userId || status !== 'on') return
    loadNotificationSettings(userId)
      .then(setSettings)
      .catch((error: unknown) => console.warn('Bildirim ayarları yüklenemedi:', error))
  }, [userId, status])

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setMessage(null)
    try {
      await action()
    } catch (error) {
      console.error(error)
      setMessage({
        kind: 'error',
        text: error instanceof Error ? error.message : 'Bir sorun oluştu, tekrar dene.',
      })
    } finally {
      setBusy(false)
    }
  }

  function turnOn() {
    void run(async () => {
      if (!userId) return
      await enablePush(userId)
      await saveNotificationSettings(userId, settings)
      setStatus('on')
      setMessage({ kind: 'ok', text: 'Bildirimler açıldı.' })
    })
  }

  function turnOff() {
    void run(async () => {
      await disablePush()
      setStatus('off')
      setMessage({ kind: 'ok', text: 'Bu cihazda bildirimler kapatıldı.' })
    })
  }

  function update(patch: Partial<NotificationSettings>) {
    const next = { ...settings, ...patch }
    setSettings(next)
    if (!userId) return
    saveNotificationSettings(userId, next).catch((error: unknown) => {
      console.error(error)
      setMessage({ kind: 'error', text: 'Ayar kaydedilemedi.' })
    })
  }

  function test() {
    void run(async () => {
      const sent = await sendTestNotification()
      setMessage(
        sent > 0
          ? { kind: 'ok', text: 'Deneme bildirimi gönderildi. Birkaç saniye içinde gelmeli.' }
          : { kind: 'error', text: 'Kayıtlı cihaz bulunamadı. Bildirimleri kapatıp tekrar aç.' },
      )
    })
  }

  return (
    <Card>
      <div className="mb-4 flex items-center gap-3">
        <div className="rounded-xl bg-blush/50 p-2 text-ink">
          <Bell size={19} />
        </div>
        <div>
          <h2 className="font-display text-lg font-semibold">Bildirimler</h2>
          <p className="text-xs text-muted">Sabah özeti ve görev hatırlatmaları</p>
        </div>
      </div>

      {status === 'checking' ? <p className="text-sm text-muted">Kontrol ediliyor...</p> : null}

      {status === 'needs-install' ? (
        <div className="space-y-2 rounded-2xl bg-cream p-4 text-sm text-ink">
          <p className="font-semibold">iPhone'da bildirim almak için Lumi'yi ana ekrana ekle:</p>
          <ol className="list-decimal space-y-1 pl-5 text-muted">
            <li>
              Bu sayfayı <span className="font-semibold text-ink">Safari</span>'de aç.
            </li>
            <li>
              Alttaki <Share size={13} className="inline align-[-2px]" />{' '}
              <span className="font-semibold text-ink">Paylaş</span> butonuna dokun.
            </li>
            <li>
              <span className="font-semibold text-ink">Ana Ekrana Ekle</span>'yi seç ve{' '}
              <span className="font-semibold text-ink">Ekle</span>'ye dokun.
            </li>
            <li>Ana ekrandaki Lumi simgesinden aç ve buraya tekrar gel.</li>
          </ol>
        </div>
      ) : null}

      {status === 'unsupported' ? (
        <p className="rounded-2xl bg-cream p-4 text-sm text-muted">
          Bu tarayıcı bildirimleri desteklemiyor. iPhone'da Safari'den ana ekrana ekleyerek, bilgisayarda ise
          Chrome veya Safari ile deneyebilirsin.
        </p>
      ) : null}

      {status === 'denied' ? (
        <p className="rounded-2xl bg-cream p-4 text-sm text-muted">
          Bildirim izni kapalı. iPhone'da <span className="font-semibold text-ink">Ayarlar → Bildirimler → Lumi</span>{' '}
          bölümünden izin verip sayfayı yeniden aç.
        </p>
      ) : null}

      {status === 'off' ? (
        <div className="space-y-3">
          <p className="text-sm text-muted">
            Her sabah o günkü görevlerini ve görevlerinden 1 saat önce hatırlatma almak için bildirimleri aç.
          </p>
          <Button onClick={turnOn} disabled={busy}>
            <Bell size={16} />
            {busy ? 'Açılıyor...' : 'Bildirimleri aç'}
          </Button>
        </div>
      ) : null}

      {status === 'on' ? (
        <div className="space-y-2">
          <label className="flex items-center justify-between gap-3 rounded-xl border border-line bg-cream px-3 py-2.5">
            <span>
              <span className="block text-sm font-semibold text-ink">Sabah özeti</span>
              <span className="block text-xs text-muted">“Bugün 3 görevin var”</span>
            </span>
            <span className="flex items-center gap-2">
              <input
                type="time"
                value={settings.summaryTime}
                disabled={!settings.morningSummary}
                onChange={(e) => e.target.value && update({ summaryTime: e.target.value })}
                className="rounded-lg border border-line bg-card px-2 py-1 text-sm text-ink disabled:opacity-50"
              />
              <input
                type="checkbox"
                checked={settings.morningSummary}
                onChange={(e) => update({ morningSummary: e.target.checked })}
                className="h-4 w-4 accent-accent"
              />
            </span>
          </label>

          <label className="flex items-center justify-between gap-3 rounded-xl border border-line bg-cream px-3 py-2.5">
            <span>
              <span className="block text-sm font-semibold text-ink">Görevden 1 saat önce</span>
              <span className="block text-xs text-muted">Saati olan görevler için hatırlatma</span>
            </span>
            <input
              type="checkbox"
              checked={settings.taskReminders}
              onChange={(e) => update({ taskReminders: e.target.checked })}
              className="h-4 w-4 accent-accent"
            />
          </label>

          <div className="flex flex-wrap gap-2 pt-1">
            <Button variant="soft" onClick={test} disabled={busy}>
              <Send size={15} />
              Deneme bildirimi gönder
            </Button>
            <Button variant="ghost" onClick={turnOff} disabled={busy}>
              <BellOff size={15} />
              Bu cihazda kapat
            </Button>
          </div>
        </div>
      ) : null}

      {message ? (
        <p className={`mt-3 text-sm ${message.kind === 'ok' ? 'text-muted' : 'text-accent'}`}>{message.text}</p>
      ) : null}
    </Card>
  )
}
