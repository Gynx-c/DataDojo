create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  bio text default '',
  avatar_url text default '',
  created_at timestamptz not null default now()
);

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, bio, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'bio', ''),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', '')
  )
  on conflict (id) do update
  set email = excluded.email,
      full_name = excluded.full_name,
      bio = excluded.bio,
      avatar_url = excluded.avatar_url;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.create_profile_for_new_user();

alter table public.profiles enable row level security;

drop policy if exists "Users can read their own profile" on public.profiles;
drop policy if exists "Users can insert their own profile" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;
drop policy if exists "Users can delete their own profile" on public.profiles;

create policy "Users can read their own profile"
on public.profiles for select
using (auth.uid() = id);

create policy "Users can insert their own profile"
on public.profiles for insert
with check (auth.uid() = id);

create policy "Users can update their own profile"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "Users can delete their own profile"
on public.profiles for delete
using (auth.uid() = id);

create table if not exists public.quiz_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  track text not null check (track in ('sql', 'excel', 'powerbi', 'python', 'statistics', 'data-cleaning')),
  level text not null check (level in ('beginner', 'intermediate', 'pro')),
  score integer not null check (score >= 0),
  total_questions integer not null check (total_questions > 0 and score <= total_questions),
  completed_at timestamptz not null default now()
);

create index if not exists quiz_results_user_completed_idx
  on public.quiz_results (user_id, completed_at desc);

alter table public.quiz_results enable row level security;

drop policy if exists "Users can read their own quiz results" on public.quiz_results;
drop policy if exists "Users can insert their own quiz results" on public.quiz_results;

create policy "Users can read their own quiz results"
on public.quiz_results for select
using (auth.uid() = user_id);

create policy "Users can insert their own quiz results"
on public.quiz_results for insert
with check (auth.uid() = user_id);

create table if not exists public.challenge_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  challenge_id text not null check (challenge_id in ('sales-cleanup', 'sql-customer-segmentation', 'dax-kpi-scorecard')),
  completed_at timestamptz not null default now(),
  unique (user_id, challenge_id)
);

create index if not exists challenge_results_user_completed_idx
  on public.challenge_results (user_id, completed_at desc);

alter table public.challenge_results enable row level security;

drop policy if exists "Users can read their own challenge results" on public.challenge_results;
drop policy if exists "Users can insert their own challenge results" on public.challenge_results;

create policy "Users can read their own challenge results"
on public.challenge_results for select
using (auth.uid() = user_id);

create policy "Users can insert their own challenge results"
on public.challenge_results for insert
with check (auth.uid() = user_id);
