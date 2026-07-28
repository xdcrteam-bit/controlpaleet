# Pocket Table

Pocket Table is a small web database for keeping everyday records without managing a spreadsheet or external database service. It provides a polished, responsive interface for adding, searching, editing, organizing, and deleting records.

## Technology

- TanStack Start and React 19 for the application and server routes
- Netlify Database for managed Postgres persistence
- Drizzle ORM for the typed schema and queries
- Tailwind CSS with custom application styling
- Lucide React for interface icons

## Local development

Install dependencies and start the Netlify development environment:

```bash
pnpm install
netlify dev --port 8889
```

Open `http://localhost:8889`. Netlify Database is provisioned automatically when the application connects in a Netlify environment, and migrations in `netlify/database/migrations/` are applied during deployment.

## Data model

Each record contains a title, category, status, optional notes, and creation/update timestamps. The schema lives in `db/schema.ts`, while `/api/records` handles the CRUD operations.
