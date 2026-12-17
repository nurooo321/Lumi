import { supabase } from './supabase'

/** Supabase'deki gönderici fonksiyonun adı. */
export const NOTIFY_FUNCTION = 'send-notifications'

export interface NotificationSettings {
  morningSummary: boolean
  summaryTime: string // "08:30"
  taskReminders: boolean
}

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  morningSummary: true,
  summaryTime: '08:30',
  taskReminders: true,
}

export function isIos() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

/** Ana ekrandan (uygulama gibi) açıldı mı? */
export function isStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

export function pushSupported() {
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
}

export function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return
  const base = import.meta.env.BASE_URL
  navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).catch((error) => {
    console.warn('Bildirim servisi kaydedilemedi:', error)
  })
}

function base64UrlToUint8Array(value: string) {
  const padding = '='.repeat((4 - (value.length % 4)) % 4)
  const base64 = (value + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw = atob(base64)
  return Uint8Array.from(raw, (char) => char.charCodeAt(0))
}

async function getPublicKey(): Promise<string> {
  const { data, error } = await supabase.functions.invoke(NOTIFY_FUNCTION, {
    body: { action: 'public-key' },
  })
  if (error || !data?.publicKey) {
    throw new Error('Bildirim sunucusuna ulaşılamadı. Kurulum tamamlanmamış olabilir.')
  }
  return data.publicKey as string
}

async function getRegistration() {
  registerServiceWorker()
  return navigator.serviceWorker.ready
}

/** Bu cihazda bildirim aboneliği var mı? */
export async function getCurrentSubscription() {
  if (!pushSupported()) return null
  const registration = await navigator.serviceWorker.getRegistration(import.meta.env.BASE_URL)
  return registration ? registration.pushManager.getSubscription() : null
}

export async function enablePush(userId: string) {
  const permission = await Notification.requestPermission()
  if (permission !== 'granted') {
    throw new Error('Bildirim izni verilmedi.')
  }

  const publicKey = await getPublicKey()
  const registration = await getRegistration()
  const subscription =
    (await registration.pushManager.getSubscription()) ??
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: base64UrlToUint8Array(publicKey),
    }))

  const json = subscription.toJSON()
  const { error } = await supabase.from('push_subscriptions').upsert({
    endpoint: subscription.endpoint,
    user_id: userId,
    p256dh: json.keys?.p256dh ?? '',
    auth: json.keys?.auth ?? '',
    user_agent: navigator.userAgent.slice(0, 300),
  })
  if (error) throw error

  // Saat dilimini kaydet ki sabah özeti doğru saatte gelsin.
  await supabase.from('notification_settings').upsert(
    {
      user_id: userId,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Istanbul',
    },
    { onConflict: 'user_id' },
  )
}

export async function disablePush() {
  const subscription = await getCurrentSubscription()
  if (!subscription) return
  await supabase.from('push_subscriptions').delete().eq('endpoint', subscription.endpoint)
  await subscription.unsubscribe()
}

export async function loadNotificationSettings(userId: string): Promise<NotificationSettings> {
  const { data, error } = await supabase
    .from('notification_settings')
    .select('morning_summary, summary_time, task_reminders')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw error
  if (!data) return DEFAULT_NOTIFICATION_SETTINGS
  return {
    morningSummary: data.morning_summary,
    summaryTime: String(data.summary_time).slice(0, 5),
    taskReminders: data.task_reminders,
  }
}

export async function saveNotificationSettings(userId: string, settings: NotificationSettings) {
  const { error } = await supabase.from('notification_settings').upsert(
    {
      user_id: userId,
      morning_summary: settings.morningSummary,
      summary_time: settings.summaryTime,
      task_reminders: settings.taskReminders,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Istanbul',
    },
    { onConflict: 'user_id' },
  )
  if (error) throw error
}

export async function sendTestNotification() {
  const { data, error } = await supabase.functions.invoke(NOTIFY_FUNCTION, {
    body: { action: 'test' },
  })
  if (error) throw new Error('Deneme bildirimi gönderilemedi.')
  return (data?.sent as number | undefined) ?? 0
}
