import { pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core'

export const records = pgTable('records', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull().default('General'),
  status: text('status').notNull().default('Active'),
  notes: text('notes').notNull().default(''),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

export type RecordRow = typeof records.$inferSelect
