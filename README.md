# Count Me In

Plans die in the WhatsApp group chat. Count Me In turns "who's in?" into a locked plan, with nothing for friends to install.

## Repo

```
apps/web/          Next.js App Router UI and server actions
packages/core/     Domain logic: plans, constraints, date solver, budgets (pure, tested)
packages/db/       Drizzle schema, migrations, queries (Supabase Postgres)
packages/agent/    Planning agent: tools over core, prompts, Claude/Gemini config (Vercel AI SDK)
packages/evals/    Placeholder: evals
```

## Setup

Needs Node 22+ and pnpm (`npm i -g pnpm`).

1. Create a Supabase project. Under **Project Settings → Database → Connection string**, copy:
   - the **transaction pooler** URL (port 6543) → `DATABASE_URL`
   - the **session pooler** URL (port 5432) → `DIRECT_URL`
2. Configure env:
   ```sh
   cp .env.example .env
   cp .env.example apps/web/.env.local 
   ```
3. Add AI provider keys to `apps/web/.env.local` (see `.env.example`): `ANTHROPIC_API_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY`, and `AGENT_PROVIDER` (`anthropic` or `google`).
4. Install, migrate, run:
   ```sh
   pnpm install
   pnpm db:generate
   set -a; source .env; set +a; pnpm db:migrate
   pnpm dev
   ```
5. Open http://localhost:3000.

## Checks

```sh
pnpm test
pnpm typecheck
pnpm lint
```

CI runs all three on every push and PR.

## Routes

| Route | What |
| --- | --- |
| `/new` | Organiser creates a plan |
| `/join/{shareCode}` | Group invite: enter your name to join |
| `/me/{linkToken}` | Your private link: dates, budget, no-gos |
| `/plan/{planId}` | Plan page: who's in, best dates, no-gos (budget range for the organiser), planner chat |
| `POST /api/plans/{planId}/chat` | Streaming agent endpoint; plan members only |

## Agent

| Role | Claude | Gemini |
| --- | --- | --- |
| planner | `claude-opus-5-5` (effort `low`, refusal fallbacks on) | `gemini-4-argon` (thinking `low`) |

Tools: `get_plan_status`, `find_common_dates`, `propose_my_answers` (drafts only; the person taps Save), and `check_budget_fit` (organiser only). Every tool calls `@countmein/core`; the agent never touches the database, so evals can run it on fixtures.
