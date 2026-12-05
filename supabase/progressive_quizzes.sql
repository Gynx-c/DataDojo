create table if not exists public.user_quiz_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  quiz_id text not null,
  track text not null check (track in ('sql', 'excel', 'powerbi', 'python', 'statistics', 'data-cleaning')),
  tier text not null check (tier in ('beginner', 'intermediate', 'pro')),
  score smallint not null check (score in (0, 1)),
  chosen_answer jsonb,
  result_pending boolean not null default false,
  quiz_result_id uuid references public.quiz_results(id) on delete set null,
  completed_at timestamptz not null default now(),
  constraint user_quiz_history_unique_question unique (user_id, quiz_id)
);

alter table public.user_quiz_history
  add column if not exists chosen_answer jsonb;
alter table public.user_quiz_history
  add column if not exists result_pending boolean not null default false;
alter table public.user_quiz_history
  add column if not exists quiz_result_id uuid references public.quiz_results(id) on delete set null;

create index if not exists user_quiz_history_user_track_tier_idx
  on public.user_quiz_history (user_id, track, tier, quiz_id);
create index if not exists user_quiz_history_user_missed_idx
  on public.user_quiz_history (user_id, track, tier, completed_at desc)
  where score = 0;

create table if not exists public.user_write_rate_limits (
  user_id uuid primary key references auth.users(id) on delete cascade,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0 check (request_count between 0 and 60)
);
alter table public.user_write_rate_limits enable row level security;
revoke all on table public.user_write_rate_limits from public, anon, authenticated;

drop policy if exists "Users can insert their own quiz results" on public.quiz_results;
drop policy if exists "Users can insert their own challenge results" on public.challenge_results;
revoke insert, update, delete on public.quiz_results, public.challenge_results from anon, authenticated;
revoke insert, update, delete on public.user_quiz_history from anon, authenticated;
grant select on public.quiz_results, public.challenge_results to authenticated;
grant insert on public.quiz_results, public.challenge_results to service_role;

create or replace function public.consume_user_write_rate_limit(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  rate_limit_window timestamptz := now();
begin
  if p_user_id is null then
    raise exception 'Sign in is required to save progress.';
  end if;

  insert into public.user_write_rate_limits as rate_limit (user_id, window_started_at, request_count)
  values (p_user_id, rate_limit_window, 1)
  on conflict (user_id) do update
  set window_started_at = case
        when rate_limit.window_started_at <= rate_limit_window - interval '1 hour' then rate_limit_window
        else rate_limit.window_started_at
      end,
      request_count = case
        when rate_limit.window_started_at <= rate_limit_window - interval '1 hour' then 1
        else rate_limit.request_count + 1
      end
  where rate_limit.window_started_at <= rate_limit_window - interval '1 hour'
    or rate_limit.request_count < 60;

  if not found then
    raise exception 'Write rate limit exceeded. Try again later.';
  end if;
end;
$$;
revoke all on function public.consume_user_write_rate_limit(uuid) from public, anon, authenticated;

create or replace function public.enforce_user_write_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.consume_user_write_rate_limit(new.user_id);
  return new;
end;
$$;
revoke all on function public.enforce_user_write_rate_limit() from public, anon, authenticated;

drop trigger if exists quiz_results_write_rate_limit on public.quiz_results;
create trigger quiz_results_write_rate_limit
  before insert on public.quiz_results
  for each row execute function public.enforce_user_write_rate_limit();

drop trigger if exists challenge_results_write_rate_limit on public.challenge_results;
create trigger challenge_results_write_rate_limit
  before insert on public.challenge_results
  for each row execute function public.enforce_user_write_rate_limit();

alter table public.challenge_results
  drop constraint if exists challenge_results_challenge_id_check;

alter table public.user_quiz_history enable row level security;
drop policy if exists "Users can read their own question history" on public.user_quiz_history;
create policy "Users can read their own question history"
  on public.user_quiz_history for select using (auth.uid() = user_id);
drop policy if exists "Users can insert their own question history" on public.user_quiz_history;
drop policy if exists "Users can delete their own question history" on public.user_quiz_history;

create table if not exists public.user_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  track text not null check (track in ('sql', 'excel', 'powerbi', 'python', 'statistics', 'data-cleaning')),
  current_tier text not null default 'beginner' check (current_tier in ('beginner', 'intermediate', 'pro')),
  quizzes_completed integer not null default 0 check (quizzes_completed >= 0),
  average_score numeric(5, 2) not null default 0 check (average_score between 0 and 100),
  updated_at timestamptz not null default now(),
  primary key (user_id, track)
);

alter table public.user_progress enable row level security;
drop policy if exists "Users can read their own progress" on public.user_progress;
create policy "Users can read their own progress"
  on public.user_progress for select using (auth.uid() = user_id);
drop policy if exists "Users can create their own progress" on public.user_progress;
drop policy if exists "Users can update their own progress" on public.user_progress;
drop policy if exists "Users can delete their own progress" on public.user_progress;

create table if not exists public.user_earned_badges (
  user_id uuid not null references auth.users(id) on delete cascade,
  badge_id text not null,
  earned_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);
alter table public.user_earned_badges enable row level security;
drop policy if exists "Users can read their own preserved badges" on public.user_earned_badges;
create policy "Users can read their own preserved badges"
  on public.user_earned_badges for select using (auth.uid() = user_id);

create table if not exists public.progress_reset_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  track text,
  reset_at timestamptz not null default now()
);
create index if not exists progress_reset_log_user_time_idx
  on public.progress_reset_log (user_id, reset_at desc);
alter table public.progress_reset_log enable row level security;
drop policy if exists "Users can read their own reset log" on public.progress_reset_log;
create policy "Users can read their own reset log"
  on public.progress_reset_log for select using (auth.uid() = user_id);
drop policy if exists "Users can create their own reset log" on public.progress_reset_log;
revoke insert, update, delete on public.user_progress, public.user_earned_badges, public.progress_reset_log from anon, authenticated;

grant select on public.user_quiz_history, public.user_progress, public.user_earned_badges, public.progress_reset_log to authenticated;

create or replace function public.get_unseen_quiz_ids(p_track text, p_tier text, p_candidate_ids text[])
returns table(quiz_id text)
language sql
stable
security definer
set search_path = ''
as $$
  select candidate.quiz_id
  from unnest(coalesce(p_candidate_ids, '{}'::text[])) as candidate(quiz_id)
  where not exists (
    select 1
    from public.user_quiz_history history
    where history.user_id = auth.uid()
      and history.track = p_track
      and history.tier = p_tier
      and history.quiz_id = candidate.quiz_id
  );
$$;

drop function if exists public.record_quiz_answer(text, text, text, smallint, integer);
drop function if exists public.record_quiz_answer(uuid, text, text, text, smallint, integer);
create or replace function public.record_quiz_answer(
  p_user_id uuid,
  p_track text,
  p_tier text,
  p_quiz_id text,
  p_score smallint,
  p_tier_question_count integer,
  p_chosen_answer jsonb
)
returns table(current_tier text, quizzes_completed integer, average_score numeric, inserted boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  active_user uuid := p_user_id;
  tier_order text[] := array['beginner', 'intermediate', 'pro'];
  saved_tier text;
  inserted_count integer := 0;
  completed_count integer := 0;
  score_average numeric := 0;
  tier_completed_count integer := 0;
  tier_score_average numeric := 0;
  current_tier_index integer;
  unlocked_tier text;
begin
  if active_user is null then
    raise exception 'Sign in is required to save quiz progress.';
  end if;
  if p_track is null
    or p_track not in ('sql', 'excel', 'powerbi', 'python', 'statistics', 'data-cleaning')
    or p_tier is null
    or p_tier not in ('beginner', 'intermediate', 'pro')
    or p_quiz_id is null
    or p_score is null
    or p_score not in (0, 1)
    or p_tier_question_count is null
    or p_tier_question_count not in (3, 12)
  then
    raise exception 'Invalid quiz answer payload.';
  end if;
  if p_chosen_answer is null
    or jsonb_typeof(p_chosen_answer) not in ('string', 'array')
  then
    raise exception 'Invalid chosen quiz answer.';
  end if;
  if not (
    (
      p_tier_question_count = 12
      and p_quiz_id ~ (
        '^'
        || case p_track when 'statistics' then 'stats' when 'data-cleaning' then 'clean' else p_track end
        || '-'
        || case p_tier when 'beginner' then 'b' when 'intermediate' then 'i' else 'p' end
        || '-(1[0-2]|[1-9])$'
      )
    )
    or (
      p_tier_question_count = 3
      and p_quiz_id ~ (
        '^topic-'
        || p_track
        || '-[a-z0-9-]+-[1-3]$'
      )
    )
  ) then
    raise exception 'Invalid quiz question ID.';
  end if;

  perform public.consume_user_write_rate_limit(active_user);

  insert into public.user_progress (user_id, track)
  values (active_user, p_track)
  on conflict (user_id, track) do nothing;

  select progress.current_tier into saved_tier
  from public.user_progress progress
  where progress.user_id = active_user and progress.track = p_track
  for update;

  insert into public.user_quiz_history (user_id, quiz_id, track, tier, score, chosen_answer, result_pending)
  values (active_user, p_quiz_id, p_track, p_tier, p_score, p_chosen_answer, true)
  on conflict (user_id, quiz_id) do nothing;
  get diagnostics inserted_count = row_count;

  select count(*)::integer, coalesce(round(avg(history.score::numeric) * 100, 2), 0)
    into completed_count, score_average
  from public.user_quiz_history history
  where history.user_id = active_user and history.track = p_track;

  select count(*)::integer, coalesce(round(avg(history.score::numeric) * 100, 2), 0)
    into tier_completed_count, tier_score_average
  from public.user_quiz_history history
  where history.user_id = active_user and history.track = p_track and history.tier = p_tier;

  current_tier_index := greatest(array_position(tier_order, saved_tier), array_position(tier_order, p_tier));
  if tier_completed_count >= ceil(p_tier_question_count * 0.8)
    and array_position(tier_order, p_tier) < array_length(tier_order, 1)
  then
    current_tier_index := greatest(current_tier_index, array_position(tier_order, p_tier) + 1);
  end if;
  unlocked_tier := tier_order[current_tier_index];

  update public.user_progress progress
  set current_tier = unlocked_tier,
      quizzes_completed = completed_count,
      average_score = score_average,
      updated_at = now()
  where progress.user_id = active_user and progress.track = p_track;

  return query select unlocked_tier, completed_count, score_average, inserted_count = 1;
end;
$$;

create or replace function public.record_quiz_result(
  p_user_id uuid,
  p_track text,
  p_tier text,
  p_question_ids text[]
)
returns table(score integer, total_questions integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  active_user uuid := p_user_id;
  standard_prefix text;
  tier_suffix text;
  standard_pattern text;
  topic_pattern text;
  standard_question_count integer;
  distinct_topic_count integer;
  pending_question_count integer;
  pending_score integer;
  claimed_question_count integer;
  new_result_id uuid;
begin
  if active_user is null
    or p_track is null
    or p_track not in ('sql', 'excel', 'powerbi', 'python', 'statistics', 'data-cleaning')
    or p_tier is null
    or p_tier not in ('beginner', 'intermediate', 'pro')
    or p_question_ids is null
    or cardinality(p_question_ids) not between 1 and 12
  then
    raise exception 'Invalid quiz result payload.';
  end if;

  standard_prefix := case p_track when 'statistics' then 'stats' when 'data-cleaning' then 'clean' else p_track end;
  tier_suffix := case p_tier when 'beginner' then 'b' when 'intermediate' then 'i' else 'p' end;
  standard_pattern := '^' || standard_prefix || '-' || tier_suffix || '-(1[0-2]|[1-9])$';
  topic_pattern := '^topic-' || p_track || '-[a-z0-9-]+-[1-3]$';

  if exists (
    select 1
    from unnest(p_question_ids) as submitted(question_id)
    where submitted.question_id is null
      or (
        submitted.question_id !~ standard_pattern
        and submitted.question_id !~ topic_pattern
      )
  ) then
    raise exception 'Invalid quiz question ID.';
  end if;

  if cardinality(p_question_ids) <> (
    select count(distinct submitted.question_id)::integer
    from unnest(p_question_ids) as submitted(question_id)
  ) then
    raise exception 'Duplicate quiz question IDs are not allowed.';
  end if;

  select (count(*) filter (where submitted.question_id ~ standard_pattern))::integer,
         (count(distinct regexp_replace(submitted.question_id, '-[1-3]$', ''))
           filter (where submitted.question_id ~ topic_pattern))::integer
    into standard_question_count, distinct_topic_count
  from unnest(p_question_ids) as submitted(question_id);

  if (standard_question_count > 0 and standard_question_count < cardinality(p_question_ids))
    or (standard_question_count = 0 and distinct_topic_count <> 1)
  then
    raise exception 'Question IDs must belong to one published quiz.';
  end if;

  perform 1
  from public.user_quiz_history history
  where history.user_id = active_user
    and history.track = p_track
    and history.tier = p_tier
    and history.quiz_id = any(p_question_ids)
    and history.result_pending
  order by history.quiz_id
  for update;

  select count(*)::integer, coalesce(sum(history.score)::integer, 0)
    into pending_question_count, pending_score
  from public.user_quiz_history history
  where history.user_id = active_user
    and history.track = p_track
    and history.tier = p_tier
    and history.quiz_id = any(p_question_ids)
    and history.result_pending;

  if pending_question_count <> cardinality(p_question_ids) then
    raise exception 'Quiz answers are unavailable or have already been submitted.';
  end if;

  insert into public.quiz_results (user_id, track, level, score, total_questions)
  values (active_user, p_track, p_tier, pending_score, pending_question_count)
  returning id into new_result_id;

  update public.user_quiz_history history
  set result_pending = false,
      quiz_result_id = new_result_id
  where history.user_id = active_user
    and history.track = p_track
    and history.tier = p_tier
    and history.quiz_id = any(p_question_ids)
    and history.result_pending;
  get diagnostics claimed_question_count = row_count;

  if claimed_question_count <> pending_question_count then
    raise exception 'Quiz answers could not be claimed.';
  end if;

  return query select pending_score, pending_question_count;
end;
$$;

drop function if exists public.reset_quiz_progress(text);
create or replace function public.reset_quiz_progress(p_user_id uuid, p_track text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  active_user uuid := p_user_id;
  quiz_count integer;
  perfect_count integer;
  track_count integer;
  challenge_count integer;
begin
  if active_user is null then
    raise exception 'Sign in is required to reset quiz progress.';
  end if;
  perform public.consume_user_write_rate_limit(active_user);

  select count(*)::integer,
         count(*) filter (where results.score = results.total_questions)::integer,
         count(distinct results.track)::integer
    into quiz_count, perfect_count, track_count
  from public.quiz_results results
  where results.user_id = active_user;

  select count(*)::integer into challenge_count
  from public.challenge_results results
  where results.user_id = active_user;

  insert into public.user_earned_badges (user_id, badge_id)
  select active_user, earned.badge_id
  from (values
    ('first-quiz', quiz_count >= 1),
    ('perfect-run', perfect_count >= 1),
    ('curious-mind', track_count >= 3),
    ('all-rounder', track_count >= 6),
    ('steady-practice', quiz_count >= 10),
    ('workflow-builder', challenge_count >= 1),
    ('versatile-practitioner', challenge_count >= 3)
  ) as earned(badge_id, is_earned)
  where earned.is_earned
  on conflict (user_id, badge_id) do nothing;

  delete from public.user_quiz_history history
  where history.user_id = active_user and (p_track is null or history.track = p_track);
  delete from public.user_progress progress
  where progress.user_id = active_user and (p_track is null or progress.track = p_track);
  delete from public.quiz_results results
  where results.user_id = active_user and (p_track is null or results.track = p_track);

  insert into public.progress_reset_log (user_id, track) values (active_user, p_track);
end;
$$;

create or replace function public.get_missed_quiz_ids(p_track text, p_tier text)
returns table(quiz_id text)
language sql
stable
security definer
set search_path = ''
as $$
  select history.quiz_id
  from public.user_quiz_history history
  where history.user_id = auth.uid()
    and history.track = p_track
    and history.tier = p_tier
    and history.score = 0
  order by history.completed_at desc;
$$;

revoke all on function public.get_unseen_quiz_ids(text, text, text[]) from public;
grant execute on function public.get_unseen_quiz_ids(text, text, text[]) to authenticated;
revoke all on function public.record_quiz_answer(uuid, text, text, text, smallint, integer, jsonb) from public, anon, authenticated;
grant execute on function public.record_quiz_answer(uuid, text, text, text, smallint, integer, jsonb) to service_role;
revoke all on function public.record_quiz_result(uuid, text, text, text[]) from public, anon, authenticated;
grant execute on function public.record_quiz_result(uuid, text, text, text[]) to service_role;
revoke all on function public.reset_quiz_progress(uuid, text) from public, anon, authenticated;
grant execute on function public.reset_quiz_progress(uuid, text) to service_role;
revoke all on function public.get_missed_quiz_ids(text, text) from public;
grant execute on function public.get_missed_quiz_ids(text, text) to authenticated;

create table if not exists public.learning_path_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  track text not null check (track in ('sql', 'excel', 'powerbi', 'python', 'statistics', 'data-cleaning')),
  milestone_id text not null,
  completed boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key (user_id, track, milestone_id)
);

alter table public.learning_path_progress enable row level security;
drop policy if exists "Users can read their own learning path progress" on public.learning_path_progress;
create policy "Users can read their own learning path progress"
  on public.learning_path_progress for select using (auth.uid() = user_id);
revoke insert, update, delete on public.learning_path_progress from anon, authenticated;
grant select on public.learning_path_progress to authenticated;
grant insert, update on public.learning_path_progress to service_role;

drop trigger if exists learning_path_progress_write_rate_limit on public.learning_path_progress;
create trigger learning_path_progress_write_rate_limit
  before insert or update on public.learning_path_progress
  for each row execute function public.enforce_user_write_rate_limit();
