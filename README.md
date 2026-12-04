This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Progressive quiz progress

Account profiles, profile-picture storage, account email synchronization, quiz history, and tier progress use Supabase. In the Supabase SQL Editor, run `supabase/schema.sql` first, then run `supabase/progressive_quizzes.sql`. If the schema was already set up, rerun the updated `supabase/schema.sql` to create the avatar bucket and policies and keep profile email synchronized after a confirmed email change. The migration creates question-level history (including the selected answer), per-tool tier progress, reset logs, and the RPCs used to fetch unseen questions and record answers. If progressive quiz progress was already set up, run the updated `supabase/progressive_quizzes.sql` again to add selected-answer storage and update the answer-recording RPC. It enforces a limit of 60 account-backed writes per account per hour across quiz answers, quiz results, challenge results, and progress resets. It also validates question IDs and the expected question count for published tier and topic quiz sets before saving; keep that validation in sync if the quiz bank changes. Direct authenticated writes to progress tables and write RPCs are revoked; only the server-side API can write using the service-role key.

Account-backed writes go through the Next.js `/api/progress` route so the app can also enforce a shared per-IP limit (120 writes per minute and 600 per hour). This requires an Upstash Redis REST database. Set `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, and `SUPABASE_SERVICE_ROLE_KEY` in local `.env.local` and in the deployment provider's server-side environment variables. Never expose the service-role key to browser code or use a `NEXT_PUBLIC_` prefix. The route validates the caller's Supabase access token, uses the verified account ID for writes, and uses trusted client-IP headers supplied by Netlify or Vercel. It hashes IPs before using them as rate-limit keys and fails closed if the rate-limit service or trusted IP header is unavailable. The Next.js route and Upstash limiter are portable between Netlify and Vercel. This IP limit applies to progress writes; sign-up and sign-in continue to rely on Supabase Auth's rate limits.

The home page includes a separate, progress-driven swimlane roadmap for SQL, Excel, Power BI, Python, Statistics, and Data Cleaning. It links to existing quiz questions and challenges, locks items behind prerequisites, and derives completion from existing quiz/challenge history; it does not write to the manual checklist's progress store. The `/roadmaps` page remains the independently checkable four-step learning-path checklist; signed-in learners sync its milestones to `learning_path_progress`, while guests and signed-out learners save them in the current browser. The table and its account-write rate-limit trigger are created by `supabase/progressive_quizzes.sql`.

All three difficulty tiers are available at any time. Progress automatically records the highest tier attempted and advances when at least 80% of a tier's questions have been completed; this is informational and does not restrict selection. Each question is stored once per account, and the unseen-question RPC checks only the IDs in the selected tier's candidate pool. Guests use browser storage for the same no-repeat, pause/resume, review-missed, export, and reset behavior; guest progress does not sync across devices.

The dashboard's **Reset quiz progress** controls can reset one tool or all quiz progress. They require typing `RESET`; earned badges and challenge records are retained, and account resets are timestamped in `progress_reset_log`.

The `/quizzes` page includes searchable topic quizzes and linked Playground projects for SQL, Excel, Power BI / DAX, Python, Statistics, and Data Cleaning. Topic quizzes have three questions each and share the existing browser/account progress history. Re-run `supabase/progressive_quizzes.sql` to update the account-write function so it accepts the published topic question IDs and their three-question sets.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
