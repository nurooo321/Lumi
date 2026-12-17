-- Lumi bildirimleri: cihaz abonelikleri, kullanıcı ayarları ve gönderilen hatırlatmalar.
-- Yalnızca yeni tablolar ekler. Mevcut tablolara dokunmaz.

create table if not exists public.push_subscriptions (
  endpoint text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  p256dh text not null,
  auth text not null,
  user_agent text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists push_subscriptions_user_id_idx on public.push_subscriptions (user_id);

create table if not exists public.notification_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  morning_summary boolean not null default true,
  summary_time text not null default '08:30',
  task_reminders boolean not null default true,
  timezone text not null default 'Europe/Istanbul',
  last_summary_date date
);

-- Sadece gönderici fonksiyon kullanır (kullanıcılar erişemez).
create table if not exists public.task_reminders_sent (
  task_id uuid not null,
  due_at text not null,
  sent_at timestamptz not null default now(),
  primary key (task_id, due_at)
);

alter table public.push_subscriptions enable row level security;
alter table public.notification_settings enable row level security;
alter table public.task_reminders_sent enable row level security;

drop policy if exists "push_subscriptions_own" on public.push_subscriptions;
create policy "push_subscriptions_own" on public.push_subscriptions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "notification_settings_own" on public.notification_settings;
create policy "notification_settings_own" on public.notification_settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant select, insert, update, delete on public.push_subscriptions to authenticated;
grant select, insert, update on public.notification_settings to authenticated;
