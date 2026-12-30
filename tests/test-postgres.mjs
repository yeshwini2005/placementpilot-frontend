import { randomUUID } from 'node:crypto'
import pg from 'pg'

export async function postgresFixture() {
  const postgresUrl = process.env.TEST_POSTGRES_URL
  if (!postgresUrl) throw new Error('Set TEST_POSTGRES_URL to a disposable local PostgreSQL database.')
  const url = new URL(postgresUrl)
  if (!['localhost','127.0.0.1','[::1]'].includes(url.hostname)) throw new Error('Postgres tests only accept a local database, never a hosted database.')
  const admin = new pg.Client({ connectionString: postgresUrl })
  const schema = 'nexora_test_' + randomUUID().replaceAll('-', '')
  await admin.connect()
  try { await admin.query('CREATE SCHEMA ' + schema) }
  finally { await admin.end() }
  url.searchParams.set('options', '-c search_path=' + schema)
  return {
    databaseUrl: url.toString(),
    async cleanup() {
      const cleanup = new pg.Client({ connectionString: postgresUrl })
      await cleanup.connect()
      try { await cleanup.query('DROP SCHEMA ' + schema + ' CASCADE') }
      finally { await cleanup.end() }
    },
  }
}
