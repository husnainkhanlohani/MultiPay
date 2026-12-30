import pg from 'pg'

const { Pool } = pg

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  console.log('[init-db] DATABASE_URL not set, skipping table initialization.')
  process.exit(0)
}

const pool = new Pool({ connectionString })

const sql = `
CREATE TABLE IF NOT EXISTS "user" (
  "id" text PRIMARY KEY,
  "name" text NOT NULL,
  "email" text NOT NULL UNIQUE,
  "emailVerified" boolean NOT NULL DEFAULT false,
  "image" text,
  "createdAt" timestamp NOT NULL DEFAULT now(),
  "updatedAt" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "session" (
  "id" text PRIMARY KEY,
  "expiresAt" timestamp NOT NULL,
  "token" text NOT NULL UNIQUE,
  "createdAt" timestamp NOT NULL DEFAULT now(),
  "updatedAt" timestamp NOT NULL DEFAULT now(),
  "ipAddress" text,
  "userAgent" text,
  "userId" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "account" (
  "id" text PRIMARY KEY,
  "accountId" text NOT NULL,
  "providerId" text NOT NULL,
  "userId" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "accessToken" text,
  "refreshToken" text,
  "idToken" text,
  "accessTokenExpiresAt" timestamp,
  "refreshTokenExpiresAt" timestamp,
  "scope" text,
  "password" text,
  "createdAt" timestamp NOT NULL DEFAULT now(),
  "updatedAt" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "verification" (
  "id" text PRIMARY KEY,
  "identifier" text NOT NULL,
  "value" text NOT NULL,
  "expiresAt" timestamp NOT NULL,
  "createdAt" timestamp DEFAULT now(),
  "updatedAt" timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "pay_links" (
  "id" serial PRIMARY KEY,
  "userId" text NOT NULL,
  "slug" text NOT NULL UNIQUE,
  "description" text NOT NULL,
  "createdAt" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "transactions" (
  "id" serial PRIMARY KEY,
  "userId" text NOT NULL,
  "description" text NOT NULL,
  "type" text NOT NULL,
  "amountCents" integer NOT NULL,
  "status" text NOT NULL DEFAULT 'pending',
  "method" text,
  "createdAt" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "cards" (
  "id" serial PRIMARY KEY,
  "userId" text NOT NULL UNIQUE,
  "last4" text NOT NULL,
  "expMonth" integer NOT NULL,
  "expYear" integer NOT NULL,
  "frozen" boolean NOT NULL DEFAULT false,
  "monthlyLimitCents" integer NOT NULL DEFAULT 500000,
  "dailyLimitCents" integer NOT NULL DEFAULT 100000,
  "createdAt" timestamp NOT NULL DEFAULT now()
);
`

try {
  await pool.query(sql)
  console.log('[init-db] Database tables verified/created successfully.')
} catch (err) {
  console.error('[init-db] Failed to initialize database tables:', err)
  process.exit(1)
} finally {
  await pool.end()
}
