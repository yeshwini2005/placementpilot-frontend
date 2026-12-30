import { createApp } from './app.mjs'
import { readConfig } from './config.mjs'

try {
  const { host, port, app } = readConfig()
  const { server, closeDatabase } = await createApp(app)
  server.on('error', async error => {
    console.error('Server error:', error.code ?? error.name)
    await closeDatabase()
    process.exitCode = 1
  })
  server.listen(port, host, () => console.log(`Nexora listening on port ${port}`))
  let stopping = false
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => {
    if (stopping) return
    stopping = true
    server.close(async () => {
      try { await closeDatabase(); process.exit(0) }
      catch { process.exit(1) }
    })
    setTimeout(() => process.exit(1), 15_000).unref()
  })
} catch (error) {
  // Never print a connection string or database password in deployment logs.
  console.error('Nexora could not start:', error.code ?? (error.message.startsWith('Production requires') || error.message === 'Invalid PORT.' || error.message.startsWith('DATABASE_URL must') ? error.message : 'database initialization failed'))
  process.exitCode = 1
}
