import { createApp } from './app.mjs'
const port = Number(process.env.PORT || 3001)
const host = process.env.HOST || '127.0.0.1'
const { server, closeDatabase } = createApp({
  dbPath: process.env.NEXORA_DB || 'data/nexora.sqlite',
  secureCookies: process.env.SECURE_COOKIES === 'true',
  staticDir: 'dist',
})
server.listen(port, host, () => console.log(`Nexora running at http://${host}:${port}`))
for (const signal of ['SIGINT','SIGTERM']) process.on(signal, () => server.close(() => { closeDatabase(); process.exit(0) }))
