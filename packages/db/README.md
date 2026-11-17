# @countmein/db

Drizzle schema, migrations and persistence functions for Postgres (Supabase).

- `pnpm db:generate` writes SQL to `migrations/` from `src/schema.ts`
- `pnpm db:migrate` applies it using `DIRECT_URL`

No business rules here: those live in `@countmein/core`.
