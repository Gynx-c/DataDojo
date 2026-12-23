# DataDojo

DataDojo is a data-skills learning workspace for people learning practical analytics. It combines short quizzes, guided learning paths, scenario-based challenges, sample datasets, and browser-based tools so learners can practice SQL, Excel, Power BI / DAX, Python, statistics, and data cleaning in one place.

## Features

- Topic and tier quizzes with explanations, review, and saved progress.
- Global search across quizzes, challenges, and sample datasets.
- Shareable quiz-question and challenge URLs, plus saved-item bookmarks.
- Guided learning roadmaps and milestone checklists.
- SQL, Python, and spreadsheet-oriented practice challenges.
- Sample dataset previews and CSV downloads.
- Browser tools for CSV inspection, formula conversion, and SQL/Python practice.
- Guest progress stored in the browser; account progress can sync through Supabase.
- Dashboard, achievements, and account settings.

The project is intended for learners and people practicing entry-level data analysis workflows. It is an educational practice app, not a production data-analysis or execution environment.

## Technology

- Next.js App Router, React, TypeScript, and Tailwind CSS.
- Supabase Auth, Postgres, and Storage for account-backed features.
- Upstash Redis for shared IP-based write rate limiting.
- ESLint and Node's built-in test runner.

The browser playground loads SQL.js, Pyodide, and CodeMirror from cdnjs/jsDelivr. Using those playground features requires a network connection to those CDNs.

## Prerequisites

- Node.js 20.9 or later.
- npm (the repository includes `package-lock.json`; use npm to install dependencies).
- A Supabase project for account-backed progress.
- An Upstash Redis REST database for account-backed write rate limiting.

Guest learning features can be explored without configuring Supabase, but account creation and cloud-saved progress require the services above.

## Local setup

1. Install the locked dependencies:

   ```sh
   npm ci
   ```

2. Create a local environment file:

   ```powershell
   Copy-Item .env.example .env.local
   ```

3. Replace the placeholders in `.env.local` with values from your own development Supabase and Upstash projects. Keep server-only credentials private; do not commit `.env.local` or expose the Supabase service-role key in browser code.

4. In the Supabase SQL Editor, run `supabase/schema.sql` first, then `supabase/progressive_quizzes.sql`, then `supabase/challenge_submissions.sql` for evaluated challenge attempts and `supabase/app_health.sql` for the daily keep-alive health check. For an existing project, also run `supabase/saved_items.sql` to add the saved-items table and its ownership policies. Follow the migration notes in those SQL files before applying schema changes.

5. Start the development server:

   ```sh
   npm run dev
   ```

   Open `http://localhost:3000`.

### Environment variables

`.env.example` contains placeholders only. Configure these values in `.env.local` for local development and in the deployment provider's environment settings for production:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase publishable/anon key used by the browser client. |
| `NEXT_PUBLIC_APP_URL` | Canonical application origin and auth redirect origin; use the local origin for development and the exact HTTPS site origin in production. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key used for account-backed progress writes. Never prefix it with `NEXT_PUBLIC_`. |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST endpoint used for IP-based rate limits. |
| `UPSTASH_REDIS_REST_TOKEN` | Server-only Upstash REST token. |

The service-role and Upstash credentials must only be available to server-side code. Do not paste credentials into issues, screenshots, logs, or source files.

## Database and progress behavior

Account-backed writes use the Next.js `/api/progress` and `/api/challenge-submissions` routes. The routes validate the caller's Supabase access token, validate published quiz/challenge identifiers, and apply IP- and account-based write limits. Challenge submissions are append-only attempts in `challenge_submissions` (learners can read only their own rows); `challenge_results` remains the completion summary. IP addresses are hashed before being used as rate-limit keys. In production, the rate limiter expects trusted client-IP headers from a supported deployment provider and fails closed if rate limiting cannot be enforced.

The SQL setup creates the profile, quiz, challenge, learning-path, and saved-items tables and policies. Saved items are private to the owning account through row-level security. If progressive quiz features were already installed, rerun the documented SQL setup when adopting schema updates. Review the SQL scripts before applying them to a production database.

Free-plan Supabase projects pause after a week of low database activity. The `Supabase keep-alive` GitHub Actions workflow makes one small database request daily through the `app_health_check` function; it needs `SUPABASE_URL` and `SUPABASE_ANON_KEY` repository secrets and only runs on schedule from the default branch.

Guest quiz, challenge, learning-path progress, and saved items are stored in the current browser and do not sync across devices. Signed-in bookmarks sync through Supabase. The dashboard's reset controls require typing `RESET`; earned badges and challenge records are retained.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run the local development server. |
| `npm run build` | Create an optimized production build. |
| `npm start` | Serve the production build locally. |
| `npm run lint` | Run ESLint. |
| `npx tsc --noEmit` | Run the TypeScript type check. |
| `node --test lib/formula-converter.test.js` | Run the current unit tests. |

There is no `npm test` script or end-to-end test suite configured at this time.

## Data sources and third-party assets

The practice questions, challenge scenarios, and dataset examples are maintained in the application source. The repository does not currently include a separate data-source or asset attribution register. Before redistribution, verify the origin and permitted use of all question text, sample data, fonts, icons, and other visual assets. The browser playground also depends on third-party CDN-hosted libraries; see the project dependencies and application source for the packages and CDN URLs in use.

## Limitations and future work

- Cloud progress and account features need separately configured Supabase and Upstash services.
- Guest progress is browser-local and can be lost when browser storage is cleared.
- Automated end-to-end coverage and a dedicated security scanning workflow are not configured.
- Content, dataset, and asset provenance should be documented before public distribution.

## License

This project is licensed under the MIT License; see [LICENSE](./LICENSE). Third-party dependencies and materials remain subject to their own licenses and terms.
