// Lumi bildirim gönderici (Supabase Edge Function).
//
// Üç iş yapar:
//  - { action: 'public-key' }  → uygulamaya bildirim anahtarını verir
//  - { action: 'test' }        → giriş yapmış kullanıcıya deneme bildirimi gönderir
//  - { action: 'cron' }        → her 5 dakikada bir çalışır: sabah özeti + 1 saat kala hatırlatma
//
// Gerekli gizli değerler (Supabase → Edge Functions → Secrets):
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (mailto:...), CRON_SECRET

import { createClient } from 'npm:@supabase/supabase-js@2'
import webpush from 'npm:web-push@3.6.7'

const VAPID_PUBLIC_KEY = Deno.env.get('VAPID_PUBLIC_KEY') ?? ''
const VAPID_PRIVATE_KEY = Deno.env.get('VAPID_PRIVATE_KEY') ?? ''
const VAPID_SUBJECT = Deno.env.get('VAPID_SUBJECT') ?? 'mailto:lumi@example.com'
const CRON_SECRET = Deno.env.get('CRON_SECRET') ?? ''

const SUMMARY_WINDOW_MINUTES = 180 // sabah özeti, ayarlanan saatten en geç 3 saat sonrasına kadar gönderilir
const REMINDER_MINUTES = 60

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const admin = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  { auth: { persistSession: false } },
)

webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY)

type Sub = { endpoint: string; user_id: string; p256dh: string; auth: string }
type Payload = { title: string; body: string; tag?: string; url?: string }

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  })
}

/** Verilen saat diliminde tarih ("2026-12-17") ve saat ("08:30"). */
export function localParts(timeZone: string, date: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00'
  return { date: `${get('year')}-${get('month')}-${get('day')}`, time: `${get('hour')}:${get('minute')}` }
}

function minutesOf(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

async function sendToUser(subs: Sub[], payload: Payload) {
  let sent = 0
  for (const sub of subs) {
    try {
      await webpush.sendNotification(
        { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
        JSON.stringify(payload),
        { TTL: 60 * 60 },
      )
      sent += 1
    } catch (error) {
      const code = (error as { statusCode?: number }).statusCode
      if (code === 404 || code === 410) {
        // Cihaz aboneliği artık geçersiz (uygulama silinmiş vb.)
        await admin.from('push_subscriptions').delete().eq('endpoint', sub.endpoint)
      } else {
        console.error('Bildirim gönderilemedi:', code, error)
      }
    }
  }
  return sent
}

async function runSchedule(now = new Date()) {
  const { data: subs, error: subsError } = await admin
    .from('push_subscriptions')
    .select('endpoint, user_id, p256dh, auth')
  if (subsError) throw subsError

  const byUser = new Map<string, Sub[]>()
  for (const sub of (subs ?? []) as Sub[]) {
    byUser.set(sub.user_id, [...(byUser.get(sub.user_id) ?? []), sub])
  }
  if (byUser.size === 0) return { users: 0, summaries: 0, reminders: 0 }

  const { data: settingsRows, error: settingsError } = await admin
    .from('notification_settings')
    .select('*')
    .in('user_id', [...byUser.keys()])
  if (settingsError) throw settingsError
  const settingsByUser = new Map((settingsRows ?? []).map((row) => [row.user_id as string, row]))

  let summaries = 0
  let reminders = 0

  for (const [userId, userSubs] of byUser) {
    const settings = settingsByUser.get(userId) ?? {}
    const timeZone = (settings.timezone as string) || 'Europe/Istanbul'
    const morningSummary = settings.morning_summary ?? true
    const summaryTime = String(settings.summary_time ?? '08:30').slice(0, 5)
    const taskReminders = settings.task_reminders ?? true

    const nowLocal = localParts(timeZone, now)
    const soonLocal = localParts(timeZone, new Date(now.getTime() + REMINDER_MINUTES * 60_000))

    // 1) Sabah özeti
    const minutesSinceSummary = minutesOf(nowLocal.time) - minutesOf(summaryTime)
    if (
      morningSummary &&
      minutesSinceSummary >= 0 &&
      minutesSinceSummary <= SUMMARY_WINDOW_MINUTES &&
      settings.last_summary_date !== nowLocal.date
    ) {
      const { count } = await admin
        .from('tasks')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('due_date', nowLocal.date)
        .neq('status', 'done')

      const n = count ?? 0
      const sent = await sendToUser(userSubs, {
        title: 'Günaydın ☀️',
        body: n > 0 ? `Bugün ${n} görevin var.` : 'Bugün planlanmış görevin yok. Küçük bir görev eklemek iyi gelebilir.',
        tag: `summary-${nowLocal.date}`,
      })
      await admin
        .from('notification_settings')
        .upsert({ user_id: userId, last_summary_date: nowLocal.date }, { onConflict: 'user_id' })
      if (sent) summaries += 1
    }

    // 2) Görevden 1 saat önce
    if (taskReminders) {
      const { data: tasks, error: tasksError } = await admin
        .from('tasks')
        .select('id, title, due_date, due_time, status')
        .eq('user_id', userId)
        .neq('status', 'done')
        .in('due_date', [...new Set([nowLocal.date, soonLocal.date])])
      if (tasksError) throw tasksError

      const nowKey = `${nowLocal.date}T${nowLocal.time}`
      const soonKey = `${soonLocal.date}T${soonLocal.time}`

      for (const task of tasks ?? []) {
        const time = String(task.due_time ?? '').slice(0, 5)
        if (!/^\d{2}:\d{2}$/.test(time)) continue
        const dueKey = `${task.due_date}T${time}`
        if (dueKey <= nowKey || dueKey > soonKey) continue

        // Aynı görev + aynı saat için bir kez gönder (saat değişirse yeniden hatırlatır).
        const { error: claimError } = await admin
          .from('task_reminders_sent')
          .insert({ task_id: task.id, due_at: dueKey })
        if (claimError) continue // zaten gönderilmiş

        const sent = await sendToUser(userSubs, {
          title: `1 saat sonra: ${task.title}`,
          body: `Saat ${time} · Lumi`,
          tag: `task-${task.id}`,
        })
        if (sent) reminders += 1
      }
    }
  }

  return { users: byUser.size, summaries, reminders }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })

  let body: { action?: string } = {}
  try {
    body = await req.json()
  } catch {
    // boş gövde
  }

  try {
    if (body.action === 'public-key') {
      return json({ publicKey: VAPID_PUBLIC_KEY })
    }

    if (body.action === 'test') {
      const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '')
      const { data: userData } = await admin.auth.getUser(token)
      const user = userData?.user
      if (!user) return json({ error: 'Giriş gerekli' }, 401)

      const { data: subs } = await admin
        .from('push_subscriptions')
        .select('endpoint, user_id, p256dh, auth')
        .eq('user_id', user.id)

      const sent = await sendToUser((subs ?? []) as Sub[], {
        title: 'Lumi 💗',
        body: 'Bildirimler çalışıyor!',
        tag: 'test',
      })
      return json({ sent })
    }

    if (body.action === 'cron') {
      if (!CRON_SECRET || req.headers.get('x-cron-secret') !== CRON_SECRET) {
        return json({ error: 'Yetkisiz' }, 401)
      }
      return json(await runSchedule())
    }

    return json({ error: 'Bilinmeyen işlem' }, 400)
  } catch (error) {
    console.error(error)
    return json({ error: error instanceof Error ? error.message : 'Hata' }, 500)
  }
})
