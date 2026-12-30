import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { createApp } from '../server/app.mjs'
import { dashboardStats } from '../src/lib/dashboard.js'

async function start(dbPath = ':memory:', options = {}) {
  const app = createApp({ dbPath, ...options })
  app.server.listen(0, '127.0.0.1')
  await once(app.server, 'listening')
  const origin = 'http://127.0.0.1:' + app.server.address().port
  async function close() { await new Promise(resolve => app.server.close(resolve)); app.closeDatabase() }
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
test('database persists across process restarts, password and session token are not stored in plaintext', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'nexora-test-'))
  const dbPath = join(dir, 'test.sqlite')

  let app, restarted, db

  try {
    app = await start(dbPath)
    const c = client(app.origin)

    await signup(c)
    const token = c.cookie().split('=')[1]

    await c.call('/applications', 'POST', application)

    await app.close()
    app = undefined

    db = new DatabaseSync(dbPath)

    assert.notEqual(
      db.prepare('SELECT password_hash FROM users').get().password_hash,
      password
    )

    assert.notEqual(
      db.prepare('SELECT token_hash FROM sessions').get().token_hash,
      token
    )

    db.close()
    db = undefined

    restarted = await start(dbPath)
    const returned = client(restarted.origin)

    const result = await returned.call(
      '/workspace',
      'GET',
      undefined,
      { cookie: 'nexora_session=' + token }
    )

    assert.equal(
      result.body.applications[0].company,
      application.company
    )
  } finally {
    if (db) db.close()
    if (restarted) await restarted.close()
    if (app) await app.close()

    rmSync(dir, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 100
    })
  }
})
test('dashboard excludes past/closed deadlines and past interviews', () => {
  const now=new Date(2026,11,29,12)
  const stats=dashboardStats([
    application, {...application,status:'Offer'}, {...application,deadline:'2026-12-28'},
  ],[interview,{...interview,date:'2026-12-28'},{...interview,status:'Completed'}],now)
  assert.equal(stats.totalApplications,3); assert.equal(stats.totalOffers,1)
  assert.equal(stats.deadlineCount,1); assert.equal(stats.upcomingInterviews,1)
})
