# Evaluated challenge submissions — Stage 1 design proposal

Status: **APPROVED by Eyitayomi on 2026-12-23.** Stage 2 (migration + submission capture) is being built on this branch; automated checking, feedback, and repeatable-attempt UI follow in Stages 3–5.

Branch: `feature/evaluated-challenges` (one long-lived branch for all five stages, with a commit per stage; no temporary per-stage branches, and nothing merges to `main` without Eyitayomi's explicit go-ahead).

## Why change this

Today a challenge is completed by ticking every step in a checklist
(`app/challenges/[id]/page.tsx`) and pressing "Finish challenge". The only
record is one row in `challenge_results` (`user_id`, `challenge_id`,
`completed_at`, unique per user/challenge). Nothing the learner actually
produced is captured or checked, completed challenges disappear from the
list, and there is no attempt history or retry.

This proposal keeps what works (guest mode, achievements, dashboard,
roadmaps) and adds an append-only submissions layer on top.

## Proposed new table: `public.challenge_submissions`

One row per attempt. Rows are never edited by the learner; the only update
is the server writing the evaluation result onto a `pending` row.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` PK, default `gen_random_uuid()` | |
| `user_id` | `uuid` not null, FK `auth.users(id)` on delete cascade | Set by the server from the verified access token, never accepted from the client. |
| `challenge_id` | `text` not null | References a code-defined challenge in `lib/challenges.ts`, so there is no FK. The API validates it against the published challenge allowlist, exactly as `/api/progress` does today. |
| `challenge_version` | `integer` not null, check `>= 1` | Version of the challenge prompt/dataset/expected output the attempt was judged against, so editing a challenge later never reinterprets old attempts. |
| `attempt_number` | `integer` not null, check `>= 1` | Assigned by the server (see "Attempt numbering"). Unique with `(user_id, challenge_id, attempt_number)`. |
| `submission_kind` | `text` not null, check in (`sql`, `python`, `dax`, `formula`, `free_text`, `checklist`) | What the learner was asked to produce. |
| `submitted_answer` | `text` not null, check length 1–20000 | The actual SQL query / code / formula / written answer. For `checklist` (self-assessed) this stores a short confirmation summary. |
| `submission_payload` | `jsonb` not null default `'{}'` | Structured extras only: checklist step states, structured numeric fields (e.g. KPI values), chosen options. Not a dumping ground; the API schema defines it per challenge. |
| `evaluation_mode` | `text` not null, check in (`automated`, `self_assessed`) | `self_assessed` is shown honestly in the UI; it is never presented as machine-verified. |
| `evaluation_status` | `text` not null default `pending`, check in (`pending`, `passed`, `failed`) | Self-assessed completions are stored as `passed` **with** `evaluation_mode = 'self_assessed'`, so completion logic stays simple and the label stays honest. |
| `score` | `numeric(5,2)` null, check 0–100 | Null while pending and for pure self-assessed attempts. |
| `checks_passed` / `checks_total` | `integer` null, checks `>= 0` and passed `<=` total | Per-check summary, e.g. 3 of 4 checks passed. |
| `feedback` | `text` null, check length `<= 4000` | The learner-facing summary: what was right, what was wrong, what to try next. |
| `feedback_details` | `jsonb` not null default `'[]'` | Array of `{ check_id, label, passed, message }` plus truncated expected/actual snippets where safe to show. Never contains the full answer key beyond what Stage 4 deliberately reveals after an attempt. |
| `evaluator` | `text` null | Which checker produced the verdict, e.g. `server_sql`, `server_values`, `server_pattern`, `self_assessed`. Makes the trust level auditable. |
| `evaluator_version` | `integer` null, check `>= 1` | So a fixed checker bug can be distinguished from old verdicts. |
| `idempotency_key` | `uuid` not null | Client-generated per submit click; unique with `(user_id, idempotency_key)` so a double-click or retry cannot create two attempts. |
| `submitted_at` | `timestamptz` not null default `now()` | |
| `evaluated_at` | `timestamptz` null | Null while `pending`; set when the verdict is written. |
| `created_at` / `updated_at` | `timestamptz` not null default `now()` | `updated_at` maintained by the evaluating write. |

Indexes:

- unique `(user_id, challenge_id, attempt_number)`
- unique `(user_id, idempotency_key)`
- `(user_id, challenge_id, submitted_at desc)` — attempt history per challenge
- `(user_id, submitted_at desc)` — recent activity
- partial `(submitted_at)` where `evaluation_status = 'pending'` — find stuck evaluations

### Attempt numbering

`attempt_number` is assigned inside the same server transaction/RPC that
inserts the row, using an advisory lock keyed on `(user_id, challenge_id)`
(or `insert ... select coalesce(max(attempt_number),0)+1` under that lock).
The client never supplies it, and the unique constraint is the backstop.

## Security model (matches the existing progress writes)

- Row-level security enabled.
- `authenticated` may **select only their own rows** (`auth.uid() = user_id`).
- No direct insert/update/delete for `anon` or `authenticated`. All writes go
  through a Next.js API route using the service-role client after verifying
  the caller's access token — the same pattern as `lib/server/progress-supabase.ts`.
- The existing per-user write rate-limit trigger
  (`enforce_user_write_rate_limit`) is attached to inserts, and the API route
  also enforces the existing IP write limit.
- Request body limit for the new route: 32 KB (the current `/api/progress`
  4 KB limit is too small for code submissions), with Zod validation of
  challenge ID, kind, answer length, and payload shape per challenge.
- Submitted code is stored as data and is never executed by the API process
  itself (see "Evaluation trust boundary").

## Relationship to `challenge_results`

`challenge_results` stays as the **completion summary** that achievements,
the dashboard, and roadmaps already read. It is not replaced.

- When an attempt passes (automated) or is completed self-assessed, the
  server upserts `challenge_results` for `(user_id, challenge_id)`,
  preserving the earliest `completed_at`.
- Existing `challenge_results` rows are legacy self-reported completions.
  They remain valid completions; no fake submission rows are backfilled,
  because there is no submitted answer to backfill from.
- A later failed retry never removes a completion. "Completed" means
  "has passed at least once"; attempt history shows everything else.

## Guest mode

Guests have no `user_id`, so guest attempts are **not** written to this
table. Guests get the same submission UI and the same automated feedback
evaluated locally/in-session, with attempt history in `localStorage`
(alongside the existing guest completion storage), and a clear
"sign in to save your attempts" prompt. Guest code is never uploaded
automatically after sign-in; importing it would need an explicit action.

## Evaluation trust boundary

Feedback in the browser (sql.js / Pyodide in the playground) is instant and
useful, but a verdict produced only in the browser can be forged by anyone
who edits the request. So:

- **SQL challenges:** the server re-runs the submitted query against an
  in-memory SQLite (sql.js) copy of the challenge dataset in an isolated
  worker with a timeout, a single read-only `SELECT`/`WITH` statement rule,
  and a row limit. The stored verdict comes from that server run
  (`evaluator = 'server_sql'`). The browser run is only a preview.
- **Python challenges:** arbitrary Python is not executed in the Next.js API
  process. Options, in order of preference: (1) check structured values /
  normalised expected output server-side (`server_values`) where the
  challenge can be expressed that way; (2) run Pyodide in an isolated
  server worker with a timeout and no network/filesystem; (3) until one of
  those exists for a challenge, mark it `self_assessed` rather than
  pretending a browser verdict is verified.
- **Free-text / interpretation:** pattern checks can verify required facts
  (numbers, named categories), but judgement stays `self_assessed` (or
  manual later). Feedback copy must say which parts were machine-checked.
- Expected outputs, tolerances, and model solutions live in a **server-only**
  evaluator module, not in the client bundle. The model solution is revealed
  to the learner only after an attempt, per Stage 4.
- There is no AI-hint system in the codebase today (quizzes show a stored
  explanation after answering). Stage 4 reuses that pattern: stored,
  per-check feedback and explanation text, not generated hints.

## How the six current challenges map

Starter code today often contains most of the solution, so Stage 2/3 also
replaces starters with scaffolds (data + TODO) — otherwise evaluation would
just check that the learner submitted the provided answer.

| Challenge | Kind | Mode | What gets checked |
| --- | --- | --- | --- |
| `sales-cleanup` | `sql` | automated | Final query returns sales total per region, highest first, against a dataset that actually contains the invalid/duplicate rows the scenario describes (today's playground `sales` table has neither — dataset and prompt must be aligned first). |
| `sql-customer-segmentation` | `sql` | automated | Region, product, order count, revenue, sorted by revenue desc; column names/order normalised, numeric tolerance applied. |
| `spreadsheet-reconciliation` | `python` | automated | Variance per category and the HR-only category flagged; normalised stdout or structured values. |
| `powerbi-kpi-scorecard` | `dax` + structured values | automated + self-assessed | KPI values checked numerically; DAX measure checked for required functions/structure; "what matters most" explanation self-assessed. (Today this is labelled Power BI but runs Python — the submission kind should match the tool being taught.) |
| `data-cleaning-triage` | `python` | automated | Cleaned record set equals expected set (order-insensitive), duplicates/missing handled as specified. |
| `a-b-test-significance` | structured values + `free_text` | automated + self-assessed | Conversion rates and uplift checked numerically (7.00%, 8.50%, +1.50pp); interpretation self-assessed against a model explanation that does not overclaim significance. |

## Stages and commits on this branch

1. **Design (this document).** Confirm schema before any migration code.
2. **Migration + submission capture.** `supabase/challenge_submissions.sql`
   (idempotent, following the existing manual-SQL pattern), submission API
   route, challenge page captures a real answer; checklist remains for
   self-assessed parts. Test: two-account scenario — each account sees only
   its own submissions; existing challenges still completable.
3. **Automated checking.** Server-only evaluators per challenge, starting
   with the two SQL challenges; others stay clearly `self_assessed` until
   their checker lands.
4. **Feedback and results.** Pass/fail, per-check feedback, expected output
   / model solution revealed after an attempt.
5. **Repeatable attempts.** Completed challenges stay listed with a
   Completed badge, attempt count, history, review, and retry.

Each stage: one commit on `feature/evaluated-challenges`, lint + typecheck +
tests + build run before hand-over, and Eyitayomi verifies before the next
stage builds on it. Merge to `main` only on Eyitayomi's explicit go-ahead.

## Open decisions for Eyitayomi

1. Confirm the schema above (especially: keep `challenge_results` as the
   completion summary, and self-assessed stored as `passed` +
   `evaluation_mode = 'self_assessed'`).
2. Guest attempts stay local-only (recommended) vs requiring sign-in to
   submit at all.
3. Python evaluation route: structured-values checking first (recommended,
   no code execution risk) vs isolated Pyodide worker.
4. Retention: keep every attempt forever (recommended for history), with
   account deletion cascading; optionally let learners delete individual
   attempts later (completion summary would remain).
