import {
  pgTable,
  text,
  timestamp,
  boolean,
  serial,
  integer,
} from 'drizzle-orm/pg-core'

// --- Better Auth required tables (camelCase columns match Better Auth) -----

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

// --- App tables ------------------------------------------------------------

export const payLinks = pgTable('pay_links', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const transactions = pgTable('transactions', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  description: text('description').notNull(),
  type: text('type').$type<'IN' | 'OUT'>().notNull(),
  amountCents: integer('amountCents').notNull(),
  status: text('status')
    .$type<'pending' | 'completed'>()
    .notNull()
    .default('pending'),
  method: text('method'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const cards = pgTable('cards', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull().unique(),
  last4: text('last4').notNull(),
  expMonth: integer('expMonth').notNull(),
  expYear: integer('expYear').notNull(),
  frozen: boolean('frozen').notNull().default(false),
  monthlyLimitCents: integer('monthlyLimitCents').notNull().default(500000),
  dailyLimitCents: integer('dailyLimitCents').notNull().default(100000),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export type Transaction = typeof transactions.$inferSelect
export type Card = typeof cards.$inferSelect