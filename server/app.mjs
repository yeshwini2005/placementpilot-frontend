import { createServer } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import { randomBytes, createHash, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { mkdirSync, existsSync, statSync, createReadStream } from 'node:fs'
import { dirname, resolve, extname, sep } from 'node:path'
import * as domain from './domain.mjs'

const hashPassword = promisify(scrypt)
const COOKIE = 'nexora_session'
const SESSION_MS = 7 * 24 * 60 * 60 * 1000
const MAX_BODY = 32_768
const digest = token => createHash('sha256').update(token).digest('hex')
const publicUser = row => ({ id: row.id, name: row.name, email: row.email })
const httpError = (status, message) => { throw new domain.ApiError(status, message) }

function openDatabase(filename) {
  if (filename !== ':memory:') mkdirSync(dirname(resolve(filename)), { recursive: true })
  const db = new DatabaseSync(filename)
  db.exec(`
    PRAGMA foreign_keys=ON;
    PRAGMA busy_timeout=5000;
    PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
      salt TEXT NOT NULL, password_hash TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS records (
      id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      kind TEXT NOT NULL CHECK(kind IN ('applications','interviews')), data TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS records_owner_kind ON records(user_id, kind, id);
    CREATE TABLE IF NOT EXISTS preferences (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      kind TEXT NOT NULL CHECK(kind IN ('profile','settings','preparation')), data TEXT NOT NULL,
      PRIMARY KEY(user_id,kind)
    );
  `)
  return db
}

async function readBody(req) {
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] ?? '')) httpError(415, 'Use application/json.')
  if (Number(req.headers['content-length']) > MAX_BODY) httpError(413, 'Request body is too large.')
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > MAX_BODY) httpError(413, 'Request body is too large.')
    chunks.push(chunk)
  }
  try { return domain.object(JSON.parse(Buffer.concat(chunks).toString('utf8'))) }
  catch (error) { if (error instanceof domain.ApiError) throw error; httpError(400, 'Invalid JSON.') }
}
function tokenFrom(req) {
  return (req.headers.cookie ?? '').split(';').map(x => x.trim()).find(x => x.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1)
}
function cookie(token, secure, maxAge) {
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure ? '; Secure' : ''}`
}
function json(res, status, value, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers })
  res.end(JSON.stringify(value))
}
const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png', '.ico':'image/x-icon', '.woff2':'font/woff2' }

export function createApp({ dbPath = ':memory:', secureCookies = false, staticDir = null } = {}) {
  const db = openDatabase(dbPath)
  const sql = (statement, ...args) => db.prepare(statement).run(...args)
  const get = (statement, ...args) => db.prepare(statement).get(...args)
  const all = (statement, ...args) => db.prepare(statement).all(...args)
  const record = row => ({ ...JSON.parse(row.data), id: row.id })
  const list = (id, kind) => all('SELECT id,data FROM records WHERE user_id=? AND kind=? ORDER BY id DESC', id, kind).map(record)
  const getRecord = (id, kind, recordId) => get('SELECT id,data FROM records WHERE user_id=? AND kind=? AND id=?', id, kind, recordId)
  const pref = (id, kind, fallback) => {
    const row = get('SELECT data FROM preferences WHERE user_id=? AND kind=?', id, kind)
    return row ? JSON.parse(row.data) : fallback
  }
  const setPref = (id, kind, value) => sql('INSERT INTO preferences(user_id,kind,data) VALUES(?,?,?) ON CONFLICT(user_id,kind) DO UPDATE SET data=excluded.data', id, kind, JSON.stringify(value))
  const currentUser = req => {
    const token = tokenFrom(req)
    if (!token || !/^[a-f0-9]{64}$/.test(token)) return null
    return get('SELECT u.id,u.name,u.email FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?', digest(token), Date.now()) ?? null
  }
  const createSession = (req, user) => {
    const previous = tokenFrom(req)
    if (previous) sql('DELETE FROM sessions WHERE token_hash=?', digest(previous))
    sql('DELETE FROM sessions WHERE expires_at<=?', Date.now())
    const token = randomBytes(32).toString('hex')
    sql('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)', digest(token), user.id, Date.now() + SESSION_MS)
    return cookie(token, secureCookies, SESSION_MS / 1000)
  }
  const attempts = new Map()
  function limitAuth(req) {
    const now = Date.now()
    for (const [key, value] of attempts) if (value.until <= now) attempts.delete(key)
    const key = req.socket.remoteAddress ?? 'unknown'
    const entry = attempts.get(key) ?? { until: now + 60_000, count: 0 }
    if (++entry.count > 20) httpError(429, 'Too many sign-in attempts. Try again in a minute.')
    attempts.set(key, entry)
  }

  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost')
      const path = url.pathname
      const method = req.method
      if (!path.startsWith('/api/')) {
        if (!staticDir || !['GET','HEAD'].includes(method)) return json(res, 404, { error: 'Not found.' })
        const root = resolve(staticDir)
        let file = resolve(root, '.' + decodeURIComponent(path))
        if (file !== root && !file.startsWith(root + sep)) httpError(404, 'Not found.')
        if (!existsSync(file) || !statSync(file).isFile()) {
          if (extname(path)) httpError(404, 'Not found.')
          file = resolve(root, 'index.html')
        }
        if (!existsSync(file)) httpError(503, 'Build the frontend first with npm run build.')
        res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache' })
        if (method === 'HEAD') return res.end()
        return createReadStream(file).pipe(res)
      }

      if (!['GET','HEAD'].includes(method)) {
        if (req.headers['sec-fetch-site'] === 'cross-site') httpError(403, 'Cross-site requests are not allowed.')
        if (req.headers.origin) {
          let origin
          try { origin = new URL(req.headers.origin) } catch { httpError(403, 'Invalid origin.') }
          if (!['http:','https:'].includes(origin.protocol) || origin.host !== req.headers.host) httpError(403, 'Cross-origin requests are not allowed.')
        }
      }
      if (path === '/api/health' && method === 'GET') return json(res, 200, { status: 'ok' })
      if (path === '/api/auth/register' && method === 'POST') {
        limitAuth(req)
        const { name, email, password } = domain.credentials(await readBody(req), true)
        const salt = randomBytes(16).toString('hex')
        const hash = (await hashPassword(password, salt, 64)).toString('hex')
        let result
        try { result = sql('INSERT INTO users(name,email,salt,password_hash) VALUES(?,?,?,?)', name, email, salt, hash) }
        catch (error) { if (String(error.message).includes('UNIQUE constraint failed')) httpError(409, 'An account with this email already exists.'); throw error }
        const user = { id: Number(result.lastInsertRowid), name, email }
        return json(res, 201, { user }, { 'Set-Cookie': createSession(req, user) })
      }
      if (path === '/api/auth/login' && method === 'POST') {
        limitAuth(req)
        const { email, password } = domain.credentials(await readBody(req))
        const row = get('SELECT * FROM users WHERE email=?', email)
        const actual = await hashPassword(password, row?.salt ?? 'missing-user-salt', 64)
        if (!row || !timingSafeEqual(actual, Buffer.from(row.password_hash, 'hex'))) httpError(401, 'Invalid email or password.')
        const user = publicUser(row)
        return json(res, 200, { user }, { 'Set-Cookie': createSession(req, user) })
      }
      if (path === '/api/auth/logout' && method === 'POST') {
        const token = tokenFrom(req)
        if (token) sql('DELETE FROM sessions WHERE token_hash=?', digest(token))
        return json(res, 200, { ok: true }, { 'Set-Cookie': cookie('', secureCookies, 0) })
      }

      const user = currentUser(req)
      if (!user) httpError(401, 'Please sign in.')
      const id = user.id
      if (path === '/api/auth/me' && method === 'GET') return json(res, 200, { user: publicUser(user) })
      if (path === '/api/workspace' && method === 'GET') {
        return json(res, 200, {
          applications: list(id, 'applications'), interviews: list(id, 'interviews'),
          profile: pref(id, 'profile', domain.initialProfile(user)),
          settings: pref(id, 'settings', domain.defaultSettings),
          categories: pref(id, 'preparation', domain.initialCategories()),
        })
      }
      const match = path.match(/^\/api\/(applications|interviews)(?:\/(\d+))?$/)
      if (match) {
        const [, kind, recordId] = match
        const validate = kind === 'applications' ? domain.application : domain.interview
        if (!recordId && method === 'GET') return json(res, 200, list(id, kind))
        if (!recordId && method === 'POST') {
          const data = validate(await readBody(req))
          const result = sql('INSERT INTO records(user_id,kind,data) VALUES(?,?,?)', id, kind, JSON.stringify(data))
          return json(res, 201, { ...data, id: Number(result.lastInsertRowid) })
        }
        if (recordId) {
          const row = getRecord(id, kind, recordId)
          if (!row) httpError(404, 'Record not found.')
          if (method === 'GET') return json(res, 200, record(row))
          if (method === 'PUT') {
            const data = validate(await readBody(req))
            sql('UPDATE records SET data=? WHERE user_id=? AND kind=? AND id=?', JSON.stringify(data), id, kind, recordId)
            return json(res, 200, { ...data, id: row.id })
          }
          if (method === 'DELETE') {
            sql('DELETE FROM records WHERE user_id=? AND kind=? AND id=?', id, kind, recordId)
            return json(res, 200, { ok: true })
          }
        }
      }
      if (path === '/api/profile' && method === 'PUT') {
        const value = domain.profile(await readBody(req), user)
        setPref(id, 'profile', value)
        return json(res, 200, value)
      }
      if (path === '/api/settings' && method === 'PATCH') {
        const patch = await readBody(req)
        const value = domain.settings(patch, pref(id, 'settings', domain.defaultSettings))
        setPref(id, 'settings', value)
        return json(res, 200, value)
      }
      const topic = path.match(/^\/api\/preparation\/(\d+)\/(\d+)$/)
      if (topic && method === 'PATCH') {
        const body = await readBody(req)
        const value = domain.updateProgress(pref(id, 'preparation', domain.initialCategories()), Number(topic[1]), Number(topic[2]), body.progress)
        setPref(id, 'preparation', value)
        return json(res, 200, value)
      }
      return json(res, 404, { error: 'Not found.' })
    } catch (error) {
      if (res.headersSent || res.destroyed) return
      if (!(error instanceof domain.ApiError)) console.error('API error:', error.message)
      json(res, error instanceof domain.ApiError ? error.status : 500, { error: error instanceof domain.ApiError ? error.message : 'Something went wrong.' })
    }
  })
  return { server, closeDatabase: () => db.close() }
}
