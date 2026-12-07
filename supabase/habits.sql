-- Lumi alışkanlık ve seri takibi.
-- Yalnızca yeni tablolar ekler. categories, tasks, notes, mascot_settings
-- ve user_preferences tablolarına dokunmaz.
-- Supabase SQL Editor'da bir kez çalıştır.

create table if not exists public.habits (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  emoji text not null default '✨',
  color text not null default '#F4C4D0',
  description text not null default '',
  frequency text not null default 'daily' check (frequency in ('daily', 'weekly')),
  weekdays integer[] not null default '{}',
  start_date date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.habit_completions (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  habit_id uuid not null references public.habits (id) on delete cascade,
  completed_on date not null,
  created_at timestamptz not null default now(),
  unique (habit_id, completed_on)
);

create index if not exists habits_user_id_idx on public.habits (user_id);
create index if not exists habit_completions_user_id_idx on public.habit_completions (user_id);
create index if not exists habit_completions_habit_id_idx on public.habit_completions (habit_id);

alter table public.habits enable row level security;
alter table public.habit_completions enable row level security;

drop policy if exists "habits_select_own" on public.habits;
drop policy if exists "habits_insert_own" on public.habits;
drop policy if exists "habits_update_own" on public.habits;
drop policy if exists "habits_delete_own" on public.habits;

create policy "habits_select_own" on public.habits
  for select using (auth.uid() = user_id);

create policy "habits_insert_own" on public.habits
  for insert with check (auth.uid() = user_id);

create policy "habits_update_own" on public.habits
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "habits_delete_own" on public.habits
  for delete using (auth.uid() = user_id);

drop policy if exists "habit_completions_select_own" on public.habit_completions;
drop policy if exists "habit_completions_insert_own" on public.habit_completions;
drop policy if exists "habit_completions_update_own" on public.habit_completions;
drop policy if exists "habit_completions_delete_own" on public.habit_completions;

create policy "habit_completions_select_own" on public.habit_completions
  for select using (auth.uid() = user_id);

create policy "habit_completions_insert_own" on public.habit_completions
  for insert with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.habits
      where habits.id = habit_id and habits.user_id = auth.uid()
    )
  );

create policy "habit_completions_update_own" on public.habit_completions
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "habit_completions_delete_own" on public.habit_completions
  for delete using (auth.uid() = user_id);

grant select, insert, update, delete on public.habits to authenticated;
grant select, insert, update, delete on public.habit_completions to authenticated;
