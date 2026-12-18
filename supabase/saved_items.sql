create table if not exists public.saved_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_type text not null check (item_type in ('quiz', 'challenge', 'dataset')),
  item_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, item_type, item_id)
);

create index if not exists saved_items_user_created_idx
  on public.saved_items (user_id, created_at desc);

alter table public.saved_items enable row level security;

drop policy if exists "Users can read their own saved items" on public.saved_items;
drop policy if exists "Users can insert their own saved items" on public.saved_items;
drop policy if exists "Users can delete their own saved items" on public.saved_items;

create policy "Users can read their own saved items"
on public.saved_items for select
using (auth.uid() = user_id);

create policy "Users can insert their own saved items"
on public.saved_items for insert
with check (auth.uid() = user_id);

create policy "Users can delete their own saved items"
on public.saved_items for delete
using (auth.uid() = user_id);

revoke all on table public.saved_items from anon, public;
grant select, insert, delete on table public.saved_items to authenticated;
