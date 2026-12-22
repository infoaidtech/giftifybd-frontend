/* eslint-disable @typescript-eslint/no-require-imports -- Node CommonJS verification utility. */
const assert = require('node:assert/strict')
;(async () => {
 const site = process.env.AUDIT_SITE || 'http://localhost:3000'
 const backend = process.env.AUDIT_BACKEND || 'http://localhost:9000'
 const title = 'Giftify QA category ' + Date.now()
 let cookie = '', createdId, token
 const call = async (data) => {
  const response = await fetch(site + '/api/dashboard/catalogue', { method: data ? 'POST' : 'GET', headers: { Origin: site, Cookie: cookie, 'Content-Type': 'application/json' }, body: data ? JSON.stringify(data) : undefined, signal: AbortSignal.timeout(45000) })
  return { status: response.status, data: await response.json() }
 }
 try {
  const auth = await fetch(site + '/api/dashboard/login', { method: 'POST', headers: { Origin: site, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }) })
  assert.equal(auth.status, 200)
  cookie = auth.headers.getSetCookie().map(c => c.split(';')[0]).join('; ')
  let state = (await call()).data
  state.data.categories.push({ id: 'qa-category', en: title, bn: 'যাচাই বিভাগ', parent: state.data.categories[0].id, description: '' })
  let result = await call(state)
  assert.equal(result.status, 200, JSON.stringify(result.data))
  state = result.data
  const category = state.data.categories.find(c => c.en === title)
  assert.ok(category)
  createdId = category.id
  category.bn = 'পরীক্ষিত বিভাগ'
  result = await call(state)
  assert.equal(result.status, 200)
  assert.equal(result.data.data.categories.find(c => c.id === createdId).bn, category.bn)
  state = result.data
  const cyclic = structuredClone(state)
  cyclic.data.categories.find(c => c.id === createdId).parent = createdId
  assert.equal((await call(cyclic)).status, 400)
  state.data.categories = state.data.categories.filter(c => c.id !== createdId)
  result = await call(state)
  assert.equal(result.status, 200)
  assert.ok(!result.data.data.categories.some(c => c.id === createdId))
  createdId = undefined
  console.log('Category create, bilingual edit, cycle rejection and delete passed')
 } finally {
  if (createdId) {
   const response = await fetch(backend + '/auth/user/emailpass', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }) })
   token = (await response.json()).token
   const result = await fetch(backend + '/admin/product-categories/' + createdId, { method: 'DELETE', headers: { Authorization: 'Bearer ' + token } })
   assert.ok(result.ok, 'Remove exact temporary category')
  }
 }
})().catch(e => { console.error(e.message); process.exitCode = 1 })
