-- Evaluated challenge submissions (Stage 2 of docs/challenge-evaluated-submissions-design.md).
--
-- Run order: supabase/schema.sql, then supabase/progressive_quizzes.sql,
-- then this file. This script is idempotent and safe to rerun.
--
-- challenge_results remains the completion summary that achievements and
-- the dashboard read. This table is the append-only attempt history:
-- one row per submission, written only by the server (service role) after
-- it verifies the caller's access token. Learners can read only their
-- own rows through row-level security.

create table if not exists public.challenge_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  challenge_id text not null check (char_length(challenge_id) between 1 and 100),
  challenge_version integer not null check (challenge_version >= 1),
  attempt_number integer not null check (attempt_number >= 1),
  submission_kind text not null check (
    submission_kind in ('sql', 'python', 'dax', 'formula', 'free_text', 'checklist')
  ),
  submitted_answer text not null check (
    char_length(btrim(submitted_answer)) between 1 and 20000
  ),
  submission_payload jsonb not null default '{}'::jsonb check (
    jsonb_typeof(submission_payload) = 'object'
  ),
  evaluation_mode text not null check (
    evaluation_mode in ('automated', 'self_assessed')
  ),
  evaluation_status text not null default 'pending' check (
    evaluation_status in ('pending', 'passed', 'failed')
  ),
  score numeric(5, 2) check (score is null or score between 0 and 100),
  checks_passed integer check (checks_passed is null or checks_passed >= 0),
  checks_total integer check (checks_total is null or checks_total >= 0),
  feedback text check (feedback is null or char_length(feedback) <= 4000),
  feedback_details jsonb not null default '[]'::jsonb check (
    jsonb_typeof(feedback_details) = 'array'
  ),
  evaluator text check (evaluator is null or char_length(evaluator) between 1 and 100),
  evaluator_version integer check (evaluator_version is null or evaluator_version >= 1),
  idempotency_key uuid not null,
  submitted_at timestamptz not null default now(),
  evaluated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint challenge_submissions_attempt_unique
    unique (user_id, challenge_id, attempt_number),
  constraint challenge_submissions_idempotency_unique
    unique (user_id, idempotency_key),
  constraint challenge_submissions_checks_consistent check (
    checks_passed is null
    or checks_total is null
    or checks_passed <= checks_total
  ),
  constraint challenge_submissions_evaluated_consistent check (
    (evaluation_status = 'pending' and evaluated_at is null)
    or (evaluation_status <> 'pending' and evaluated_at is not null)
  )
);

create index if not exists challenge_submissions_user_challenge_idx
  on public.challenge_submissions (user_id, challenge_id, submitted_at desc);

create index if not exists challenge_submissions_user_submitted_idx
  on public.challenge_submissions (user_id, submitted_at desc);

create index if not exists challenge_submissions_pending_idx
  on public.challenge_submissions (submitted_at)
  where evaluation_status = 'pending';

alter table public.challenge_submissions enable row level security;

drop policy if exists "Users can read their own challenge submissions"
  on public.challenge_submissions;

create policy "Users can read their own challenge submissions"
on public.challenge_submissions for select
using (auth.uid() = user_id);

-- No direct client writes: submissions and verdicts are written by the
-- Next.js API route with the service role after token verification.
revoke all on table public.challenge_submissions from public, anon, authenticated;
grant select on table public.challenge_submissions to authenticated;
grant select, insert, update on table public.challenge_submissions to service_role;

-- Reuse the per-user account write rate limit from progressive_quizzes.sql.
drop trigger if exists challenge_submissions_write_rate_limit
  on public.challenge_submissions;
create trigger challenge_submissions_write_rate_limit
  before insert on public.challenge_submissions
  for each row execute function public.enforce_user_write_rate_limit();

create or replace function public.set_challenge_submission_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists challenge_submissions_updated_at
  on public.challenge_submissions;
create trigger challenge_submissions_updated_at
  before update on public.challenge_submissions
  for each row execute function public.set_challenge_submission_updated_at();

-- Insert one attempt with a server-assigned attempt number.
-- Idempotent on (user_id, idempotency_key): a retried submit returns the
-- original row instead of creating a duplicate attempt.
-- Returns the submission as jsonb without user_id / idempotency_key,
-- plus already_existed so the API can answer 200 vs 201.
create or replace function public.submit_challenge_attempt(
  p_user_id uuid,
  p_challenge_id text,
  p_challenge_version integer,
  p_submission_kind text,
  p_submitted_answer text,
  p_submission_payload jsonb,
  p_evaluation_mode text,
  p_idempotency_key uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  existing public.challenge_submissions%rowtype;
  inserted public.challenge_submissions%rowtype;
  next_attempt integer;
begin
  if p_user_id is null then
    raise exception 'Sign in is required to submit a challenge attempt.';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_user_id::text || ':' || p_challenge_id, 0)
  );

  select *
    into existing
    from public.challenge_submissions
   where user_id = p_user_id
     and idempotency_key = p_idempotency_key;

  if found then
    return (to_jsonb(existing) - 'user_id' - 'idempotency_key')
      || jsonb_build_object('already_existed', true);
  end if;

  select coalesce(max(attempt_number), 0) + 1
    into next_attempt
    from public.challenge_submissions
   where user_id = p_user_id
     and challenge_id = p_challenge_id;

  insert into public.challenge_submissions (
    user_id,
    challenge_id,
    challenge_version,
    attempt_number,
    submission_kind,
    submitted_answer,
    submission_payload,
    evaluation_mode,
    evaluation_status,
    idempotency_key
  ) values (
    p_user_id,
    p_challenge_id,
    p_challenge_version,
    next_attempt,
    p_submission_kind,
    p_submitted_answer,
    coalesce(p_submission_payload, '{}'::jsonb),
    p_evaluation_mode,
    'pending',
    p_idempotency_key
  )
  returning * into inserted;

  return (to_jsonb(inserted) - 'user_id' - 'idempotency_key')
    || jsonb_build_object('already_existed', false);
end;
$$;

revoke all on function public.submit_challenge_attempt(
  uuid, text, integer, text, text, jsonb, text, uuid
) from public, anon, authenticated;
grant execute on function public.submit_challenge_attempt(
  uuid, text, integer, text, text, jsonb, text, uuid
) to service_role;
