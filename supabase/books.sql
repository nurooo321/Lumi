-- Lumi kitaplık: okunan kitaplar.
-- Yalnızca yeni bir tablo ekler. Diğer tablolara (tasks, notes, habits...) dokunmaz.
-- Supabase SQL Editor'da bir kez çalıştır.

create table if not exists public.books (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  started_on date,
  finished_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (finished_on is null or started_on is null or finished_on >= started_on)
);

create index if not exists books_user_id_idx on public.books (user_id);

alter table public.books enable row level security;

drop policy if exists "books_select_own" on public.books;
drop policy if exists "books_insert_own" on public.books;
drop policy if exists "books_update_own" on public.books;
drop policy if exists "books_delete_own" on public.books;

create policy "books_select_own" on public.books
  for select using (auth.uid() = user_id);

create policy "books_insert_own" on public.books
  for insert with check (auth.uid() = user_id);

create policy "books_update_own" on public.books
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "books_delete_own" on public.books
  for delete using (auth.uid() = user_id);

grant select, insert, update, delete on public.books to authenticated;

-- Aylık okuma hedefi (kullanıcı başına bir satır).
create table if not exists public.reading_goals (
  user_id uuid primary key references auth.users (id) on delete cascade,
  monthly_goal integer not null default 2 check (monthly_goal between 1 and 50),
  updated_at timestamptz not null default now()
);

alter table public.reading_goals enable row level security;

drop policy if exists "reading_goals_select_own" on public.reading_goals;
drop policy if exists "reading_goals_insert_own" on public.reading_goals;
drop policy if exists "reading_goals_update_own" on public.reading_goals;

create policy "reading_goals_select_own" on public.reading_goals
  for select using (auth.uid() = user_id);

create policy "reading_goals_insert_own" on public.reading_goals
  for insert with check (auth.uid() = user_id);

create policy "reading_goals_update_own" on public.reading_goals
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant select, insert, update on public.reading_goals to authenticated;
