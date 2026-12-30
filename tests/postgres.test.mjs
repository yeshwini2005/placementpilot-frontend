// Reuse the full contract suite with a real PostgreSQL server.
// No hosted database, real user account, or secret is used in the CI job.
if (!process.env.TEST_POSTGRES_URL) throw new Error('Set TEST_POSTGRES_URL to a disposable localhost PostgreSQL database.')
process.env.NEXORA_TEST_POSTGRES = '1'
await import('./api.test.mjs')
