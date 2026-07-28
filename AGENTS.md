# Pocket Table Project Guide

## Architecture

Pocket Table is a TanStack Start application deployed on Netlify. The React page calls a same-origin server route, which uses Drizzle ORM with the native Netlify Database adapter. The database is managed Postgres and requires no connection string in application code.

## Key directories

- `src/routes/` contains file-based UI and API routes.
- `src/routes/index.tsx` contains the single-page record manager.
- `src/routes/api.records.ts` validates and handles record CRUD requests.
- `src/styles.css` contains the complete responsive visual system.
- `db/` contains the Drizzle client and schema.
- `netlify/database/migrations/` contains deploy-time SQL migrations.
- `public/` contains static assets.

## Conventions

- Use TypeScript with strict typing and type-only imports where appropriate.
- Use single quotes and omit semicolons to match the existing source.
- Keep browser-only logic in React components and database access in server routes.
- Validate and normalize request input before database queries.
- Keep API errors short and safe for display in the interface.
- Preserve the editorial, warm-neutral design language and responsive behavior.

## Database changes

Use `@netlify/database` through `drizzle-orm/netlify-db`. Define schema changes in `db/schema.ts`, then generate a migration with `pnpm exec drizzle-kit generate --name <imperative_name>`. Every schema change must include its generated migration under `netlify/database/migrations/`.

## Non-obvious decisions

The API uses one `/api/records` endpoint with HTTP methods for CRUD to keep this small application easy to understand. Filtering happens in the browser because the intended dataset is lightweight, while all source records remain persisted in Netlify Database.
