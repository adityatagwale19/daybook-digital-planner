-- Daycraft cloud sync. Run this once in the Supabase SQL editor.
-- Each account has one row holding an end-to-end encrypted copy of its planner.
-- The server never sees the sync passphrase, so it cannot read the data.

create table if not exists public.vaults (
  user_id uuid primary key references auth.users (id) on delete cascade,
  box jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.vaults enable row level security;

-- People can only see and change their own row.
create policy "read own vault" on public.vaults
  for select using (auth.uid() = user_id);
create policy "insert own vault" on public.vaults
  for insert with check (auth.uid() = user_id);
create policy "update own vault" on public.vaults
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "delete own vault" on public.vaults
  for delete using (auth.uid() = user_id);

-- Keep a single copy small: about 5 MB of encrypted text at most.
alter table public.vaults drop constraint if exists vault_size;
alter table public.vaults add constraint vault_size check (pg_column_size(box) < 5000000);
