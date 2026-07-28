import { createFileRoute } from '@tanstack/react-router'
import { desc, eq } from 'drizzle-orm'
import { db } from '../../db/index.js'
import { records } from '../../db/schema.js'

type RecordInput = {
  id?: number
  title?: string
  category?: string
  status?: string
  notes?: string
}

const cleanText = (value: unknown, fallback = '') =>
  typeof value === 'string' ? value.trim() : fallback

const readBody = async (request: Request) => {
  try {
    return (await request.json()) as RecordInput
  } catch {
    return null
  }
}

export const Route = createFileRoute('/api/records')({
  server: {
    handlers: {
      GET: async () => {
        const rows = await db
          .select()
          .from(records)
          .orderBy(desc(records.updatedAt))

        return Response.json(rows)
      },
      POST: async ({ request }) => {
        const body = await readBody(request)
        const title = cleanText(body?.title)

        if (!title) {
          return Response.json({ error: 'A title is required.' }, { status: 400 })
        }

        const [created] = await db
          .insert(records)
          .values({
            title,
            category: cleanText(body?.category, 'General') || 'General',
            status: cleanText(body?.status, 'Active') || 'Active',
            notes: cleanText(body?.notes),
          })
          .returning()

        return Response.json(created, { status: 201 })
      },
      PUT: async ({ request }) => {
        const body = await readBody(request)
        const id = Number(body?.id)
        const title = cleanText(body?.title)

        if (!Number.isInteger(id) || id < 1 || !title) {
          return Response.json(
            { error: 'A valid record and title are required.' },
            { status: 400 },
          )
        }

        const [updated] = await db
          .update(records)
          .set({
            title,
            category: cleanText(body?.category, 'General') || 'General',
            status: cleanText(body?.status, 'Active') || 'Active',
            notes: cleanText(body?.notes),
            updatedAt: new Date(),
          })
          .where(eq(records.id, id))
          .returning()

        if (!updated) {
          return Response.json({ error: 'Record not found.' }, { status: 404 })
        }

        return Response.json(updated)
      },
      DELETE: async ({ request }) => {
        const url = new URL(request.url)
        const id = Number(url.searchParams.get('id'))

        if (!Number.isInteger(id) || id < 1) {
          return Response.json({ error: 'A valid record is required.' }, { status: 400 })
        }

        const [deleted] = await db
          .delete(records)
          .where(eq(records.id, id))
          .returning({ id: records.id })

        if (!deleted) {
          return Response.json({ error: 'Record not found.' }, { status: 404 })
        }

        return new Response(null, { status: 204 })
      },
    },
  },
})
