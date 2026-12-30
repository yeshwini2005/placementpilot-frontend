import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { createHash } from 'node:crypto'
import pg from 'pg'
import { postgresFixture } from './test-postgres.mjs'
import { readConfig } from '../server/config.mjs'
import { createApp } from '../server/app.mjs'
import { dashboardStats } from '../src/lib/dashboard.js'

const postgresMode = process.env.NEXORA_TEST_POSTGRES === '1'
async function start(dbPath = ':memory:', options = {}) {
  const isolated = postgresMode && !options.databaseUrl ? await postgresFixture() : null
  let app
  try {
    app = await createApp({ dbPath, databaseUrl: isolated?.databaseUrl, ...options })
    app.server.listen(0, '127.0.0.1')
    await once(app.server, 'listening')
  } catch (error) {
    if (app) await app.closeDatabase()
    if (isolated) await isolated.cleanup()
    throw error
  }
  const origin = 'http://127.0.0.1:' + app.server.address().port
  async function close() {
    await new Promise(resolve => app.server.close(resolve))
    await app.closeDatabase()
    if (isolated) await isolated.cleanup()
  }
  return { origin, close }
}
function client(origin) {
  let cookie = ''
  return {
    cookie: () => cookie,
    async call(path, method = 'GET', body, headers = {}) {
      const response = await fetch(origin + '/api' + path, {
        method, headers: { ...(cookie ? { cookie } : {}), ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...headers },
        body: body === undefined ? undefined : JSON.stringify(body)
      })
      const newCookie = response.headers.get('set-cookie')
      if (newCookie) cookie = newCookie.split(';')[0]
      return { status: response.status, body: await response.json(), headers: response.headers }
    }
  }
}
async function fixture(t) {
  const app = await start()
  t.after(app.close)
  return client(app.origin)
}
const password = 'test-password-927'
const signup = (c, email = 'student@example.test', name = 'Test Student') => c.call('/auth/register', 'POST', { name, email, password })
const application = { company: 'Example Labs', role: 'Engineering Intern', status: 'Applied', appliedDate: '2026-12-29', deadline: '2027-01-05', notes: 'Prepare portfolio' }
const interview = { company: 'Example Labs', role: 'Engineering Intern', round: 'Technical Interview', date: '2027-01-02', time: '10:30', mode: 'Online', status: 'Upcoming', notes: '', outcome: '' }

test('health is public; workspace, account and record endpoints require a session', async t => {
  const c = await fixture(t)
  assert.equal((await c.call('/health')).status, 200)
  for (const path of ['/auth/me','/workspace','/applications','/interviews','/applications/1']) assert.equal((await c.call(path)).status, 401)
  assert.equal((await c.call('/applications','POST',application)).status, 401)
})
test('registration normalizes email, sets a private cookie and starts with honest empty data', async t => {
  const c = await fixture(t)
  const result = await signup(c, 'STUDENT@example.test')
  assert.equal(result.status, 201)
  assert.equal(result.body.user.email, 'student@example.test')
  assert.equal(result.body.user.password, undefined)
  assert.match(result.headers.get('set-cookie'), /HttpOnly; SameSite=Strict/)
  const data = (await c.call('/workspace')).body
  assert.deepEqual(data.applications, [])
  assert.deepEqual(data.interviews, [])
  assert.equal(data.profile.email, 'student@example.test')
  assert.ok(data.categories.every(category => category.progress === 0 && category.topics.every(topic => topic.progress === 0)))
  assert.equal((await signup(c)).status, 409)
})
test('password validation, wrong credentials, login and logout invalidation', async t => {
  const c = await fixture(t)
  assert.equal((await c.call('/auth/register','POST',{name:'Test',email:'invalid',password})).status, 400)
  assert.equal((await c.call('/auth/register','POST',{name:'Test',email:'student@example.test',password:'short'})).status, 400)
  assert.equal((await signup(c)).status, 201)
  const previousCookie = c.cookie()
  assert.equal((await c.call('/auth/logout','POST')).status, 200)
  assert.equal((await c.call('/auth/me','GET',undefined,{cookie:previousCookie})).status, 401)
  assert.equal((await c.call('/auth/login','POST',{email:'student@example.test',password:'wrong'})).status, 401)
  assert.equal((await c.call('/auth/login','POST',{email:'STUDENT@example.test',password})).status, 200)
  assert.equal((await c.call('/auth/me')).body.user.name, 'Test Student')
})
test('application create/read/update/delete and status/date validation', async t => {
  const c = await fixture(t); await signup(c)
  assert.equal((await c.call('/applications','POST',{...application, company:''})).status,400)
  assert.equal((await c.call('/applications','POST',{...application, status:'Invented'})).status,400)
  assert.equal((await c.call('/applications','POST',{...application, appliedDate:'2027-02-30'})).status,400)
  const created = await c.call('/applications','POST',application)
  assert.equal(created.status,201)
  const id = created.body.id
  assert.equal((await c.call('/applications/'+id)).body.company,application.company)
  assert.equal((await c.call('/applications/'+id,'PUT',{...application,status:'Offer'})).body.status,'Offer')
  assert.equal((await c.call('/workspace')).body.applications[0].status,'Offer')
  assert.equal((await c.call('/applications/'+id,'DELETE')).status,200)
  assert.equal((await c.call('/applications/'+id)).status,404)
})
test('interview CRUD, date/time and result rules', async t => {
  const c = await fixture(t); await signup(c)
  assert.equal((await c.call('/interviews','POST',{...interview,time:'25:99'})).status,400)
  const result = await c.call('/interviews','POST',interview)
  assert.equal(result.status,201)
  const id = result.body.id
  assert.equal((await c.call('/interviews/'+id)).body.round,interview.round)
  assert.equal((await c.call('/interviews/'+id,'PUT',{...interview,status:'Completed',outcome:'Passed'})).body.outcome,'Passed')
  assert.equal((await c.call('/interviews/'+id,'PUT',{...interview,status:'Cancelled',outcome:'Passed'})).body.outcome,'')
  assert.equal((await c.call('/interviews/'+id,'DELETE')).status,200)
  assert.deepEqual((await c.call('/workspace')).body.interviews,[])
})
test('ownership checks block reading, editing or deleting another account’s records', async t => {
  const app = await start(); t.after(app.close)
  const a = client(app.origin), b = client(app.origin)
  await signup(a,'a@example.test'); await signup(b,'b@example.test')
  for (const [kind,value] of [['applications',application],['interviews',interview]]) {
    const result = await a.call('/'+kind,'POST',value)
    assert.equal(result.status,201)
    const path = '/'+kind+'/'+result.body.id
    assert.deepEqual((await b.call('/'+kind)).body,[])
    for (const method of ['GET','PUT','DELETE']) assert.equal((await b.call(path,method,method==='PUT' ? value : undefined)).status,404)
    assert.equal((await a.call(path)).status,200)
  }
})
test('profile edits persist, login email cannot be spoofed; preferences are isolated', async t => {
  const app = await start(); t.after(app.close)
  const a = client(app.origin), b = client(app.origin)
  await signup(a,'a@example.test'); await signup(b,'b@example.test')
  const initial = (await a.call('/workspace')).body.profile
  const updated = await a.call('/profile','PUT',{...initial,name:'Updated',email:'b@example.test',skills:['Java']})
  assert.equal(updated.status,200); assert.equal(updated.body.email,'a@example.test')
  assert.equal((await a.call('/workspace')).body.profile.name,'Updated')
  assert.notEqual((await b.call('/workspace')).body.profile.name,'Updated')
  assert.equal((await a.call('/settings','PATCH',{notifications:'yes'})).status,400)
  assert.equal((await a.call('/settings','PATCH',{notifications:true})).body.notifications,true)
  assert.equal((await b.call('/workspace')).body.settings.notifications,false)
})
test('preparation progress derives category average and status, rejects invalid inputs', async t => {
  const c = await fixture(t); await signup(c)
  assert.equal((await c.call('/preparation/1/101','PATCH',{progress:101})).status,400)
  assert.equal((await c.call('/preparation/1/999','PATCH',{progress:50})).status,404)
  const result = await c.call('/preparation/1/101','PATCH',{progress:100})
  assert.equal(result.status,200)
  assert.equal(result.body[0].topics[0].status,'Completed')
  assert.equal(result.body[0].progress,14)
  assert.equal((await c.call('/workspace')).body.categories[0].topics[0].progress,100)
})
test('cross-origin writes are rejected and malformed JSON is reported', async t => {
  const c = await fixture(t); await signup(c)
  assert.equal((await c.call('/applications','POST',application,{origin:'https://other.example'})).status,403)
  assert.equal((await c.call('/applications','POST',application,{'content-type':'text/plain'})).status,415)
  assert.equal((await c.call('/applications','POST',[])).status,400)
  const app = await start(); t.after(app.close)
  const other = client(app.origin); await signup(other)
  const response = await fetch(app.origin + '/api/applications', {method:'POST',headers:{cookie:other.cookie(),'Content-Type':'application/json'},body:'{broken'})
  assert.equal(response.status,400)
})
test('database and sessions survive an app restart; password and session token are hashed', async () => {
  const dir = postgresMode ? null : mkdtempSync(join(tmpdir(), 'nexora-test-'))
  const dbPath = dir ? join(dir, 'test.sqlite') : ':memory:'
  const isolated = postgresMode ? await postgresFixture() : null
  const options = isolated ? { databaseUrl: isolated.databaseUrl } : {}
  let app, restarted, db, connection
  try {
    app = await start(dbPath, options)
    const c = client(app.origin)
    assert.equal((await signup(c)).status, 201)
    const token = c.cookie().split('=')[1]
    assert.equal((await c.call('/applications', 'POST', application)).status, 201)
    await app.close()
    app = undefined
    let userRow, sessionRow
    if (isolated) {
      connection = new pg.Client({ connectionString: isolated.databaseUrl })
      await connection.connect()
      userRow = (await connection.query('SELECT salt, password_hash FROM users')).rows[0]
      sessionRow = (await connection.query('SELECT token_hash FROM sessions')).rows[0]
      await connection.end()
      connection = undefined
    } else {
      db = new DatabaseSync(dbPath)
      userRow = db.prepare('SELECT salt, password_hash FROM users').get()
      sessionRow = db.prepare('SELECT token_hash FROM sessions').get()
      db.close()
      db = undefined
    }
    assert.notEqual(userRow.password_hash, password)
    assert.match(userRow.salt, /^[a-f0-9]{32}$/)
    assert.match(userRow.password_hash, /^[a-f0-9]{128}$/)
    assert.equal(sessionRow.token_hash, createHash('sha256').update(token).digest('hex'))
    assert.notEqual(sessionRow.token_hash, token)
    restarted = await start(dbPath, options)
    const returned = client(restarted.origin)
    const result = await returned.call('/workspace', 'GET', undefined, { cookie: 'nexora_session=' + token })
    assert.equal(result.status, 200)
    assert.equal(result.body.applications[0].company, application.company)
  } finally {
    if (connection) await connection.end()
    if (db) db.close()
    if (restarted) await restarted.close()
    if (app) await app.close()
    if (isolated) await isolated.cleanup()
    if (dir) rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
  }
})

test('production settings require a hosted database and HTTPS; TLS verification is enforced', () => {
  assert.throws(() => readConfig({ NODE_ENV:'production' }), /DATABASE_URL/)
  assert.throws(() => readConfig({ NODE_ENV:'production', DATABASE_URL:'postgres://example.invalid/db' }), /HTTPS/)
  assert.throws(() => readConfig({ NODE_ENV:'production', DATABASE_URL:'sqlite://local', APP_ORIGIN:'https://nexora.example' }), /PostgreSQL/)
  const result = readConfig({ NODE_ENV:'production', DATABASE_URL:'postgres://test:secret@example.invalid/db?sslmode=disable', APP_ORIGIN:'https://nexora.example', SECURE_COOKIES:'false' })
  assert.equal(result.host,'0.0.0.0')
  assert.equal(result.app.secureCookies,true)
  assert.equal(result.app.publicOrigin,'https://nexora.example')
  assert.equal(new URL(result.app.databaseUrl).searchParams.get('sslmode'),'verify-full')
  assert.equal(readConfig({}).app.databaseUrl,undefined)
})

test('production requests enforce exact HTTPS origin, secure cookies and response headers', async t => {
  const publicOrigin = 'https://nexora.example'
  const app = await start(':memory:', { publicOrigin, secureCookies:true })
  t.after(app.close)
  const c = client(app.origin)
  const body = { name:'Student', email:'student@example.test', password }
  for (const origin of [undefined,'http://nexora.example','https://evil.example']) {
    const headers = origin ? { origin } : {}
    assert.equal((await c.call('/auth/register','POST',body,headers)).status,403)
  }
  const result = await c.call('/auth/register','POST',body,{origin:publicOrigin})
  assert.equal(result.status,201)
  assert.match(result.headers.get('set-cookie'), /HttpOnly; SameSite=Strict; Max-Age=\d+; Secure/)
  assert.match(result.headers.get('strict-transport-security'), /max-age=/)
  assert.match(result.headers.get('content-security-policy'), /frame-ancestors 'none'/)
  assert.equal(result.headers.get('x-frame-options'),'DENY')
  assert.equal((await c.call('/auth/logout','POST',undefined,{origin:publicOrigin})).status,200)
})

test('concurrent preparation changes do not overwrite each other', async t => {
  const c = await fixture(t); await signup(c)
  const results = await Promise.all([
    c.call('/preparation/1/101','PATCH',{progress:100}),
    c.call('/preparation/1/102','PATCH',{progress:50}),
  ])
  for (const result of results) assert.equal(result.status,200)
  const topics = (await c.call('/workspace')).body.categories[0].topics
  assert.equal(topics.find(topic => topic.id === 101).progress,100)
  assert.equal(topics.find(topic => topic.id === 102).progress,50)
})

test('SQL-like values are treated as data, not executable SQL', async t => {
  const c = await fixture(t); await signup(c)
  const company = "Acme'; DROP TABLE users; --"
  const result = await c.call('/applications','POST',{...application,company})
  assert.equal(result.status,201)
  assert.equal((await c.call('/applications/'+result.body.id)).body.company,company)
  assert.equal((await c.call('/auth/me')).status,200)
})

test('dashboard excludes past/closed deadlines and past interviews', () => {
  const now=new Date(2026,11,29,12)
  const stats=dashboardStats([
    application, {...application,status:'Offer'}, {...application,deadline:'2026-12-28'},
  ],[interview,{...interview,date:'2026-12-28'},{...interview,status:'Completed'}],now)
  assert.equal(stats.totalApplications,3); assert.equal(stats.totalOffers,1)
  assert.equal(stats.deadlineCount,1); assert.equal(stats.upcomingInterviews,1)
})
