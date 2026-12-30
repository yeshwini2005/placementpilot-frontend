// Deployment must fail closed: no ephemeral SQLite fallback, no insecure
// cookies, and no dependence on a client-supplied Host header in production.
export function readConfig(env = process.env) {
  const production = env.NODE_ENV === 'production' || env.RENDER === 'true'
  const port = Number(env.PORT || 3001)
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT.')
  const host = env.HOST || (production ? '0.0.0.0' : '127.0.0.1')
  let databaseUrl = env.DATABASE_URL || undefined
  let publicOrigin
  if (production) {
    if (!databaseUrl) throw new Error('Production requires DATABASE_URL; SQLite is local-only.')
    try {
      const url = new URL(databaseUrl)
      if (!['postgres:', 'postgresql:'].includes(url.protocol)) throw new Error()
      // Neon uses publicly trusted certificates. Never disable verification.
      for (const key of ['uselibpqcompat', 'sslrootcert', 'sslcert', 'sslkey', 'ssl']) url.searchParams.delete(key)
      url.searchParams.set('sslmode', 'verify-full')
      databaseUrl = url.toString()
    } catch { throw new Error('DATABASE_URL must be a PostgreSQL connection string.') }
    try {
      const url = new URL(env.APP_ORIGIN || env.RENDER_EXTERNAL_URL)
      if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error()
      publicOrigin = url.origin
    } catch { throw new Error('Production requires an HTTPS APP_ORIGIN or RENDER_EXTERNAL_URL.') }
  }
  return {
    host, port,
    app: {
      databaseUrl,
      dbPath: env.NEXORA_DB || 'data/nexora.sqlite',
      secureCookies: production || env.SECURE_COOKIES === 'true',
      publicOrigin,
      staticDir: 'dist',
    },
  }
}
