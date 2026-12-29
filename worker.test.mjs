import test from 'node:test'
import assert from 'node:assert/strict'
import worker from './worker.mjs'

test('only verified contact messages reach KV', async t => {
  const origin = 'https://home.olog2n.workers.dev'
  const inbox = []
  const env = {
    LIMIT: {limit: async () => ({success:true})},
    INBOX: {put: async (...args) => inbox.push(args)},
    TURNSTILE_SECRET: 'mock'
  }
  const submit = async token => {
    const body = JSON.stringify({name:'Test', email:'test@example.org', phone:'',
      subject:'Hello', message:'Testing', 'cf-turnstile-response':token})
    const request = new Request(origin + '/message', {method:'POST', body,
      headers:{origin, 'Content-Type':'application/json', 'Content-Length':String(body.length)}})
    return (await worker.fetch(request, env)).status
  }
  const valid = {success:true, hostname:new URL(origin).hostname, action:'contact'}
  let result
  const verify = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://challenges.cloudflare.com/turnstile/v0/siteverify')
    assert.equal(options.body.get('response'), 'sample-token')
    return result ? Response.json(result) : new Response(null,{status:503})
  })
  assert.equal(await submit(),403)
  assert.equal(await submit('x'.repeat(2049)),403)
  assert.equal(verify.mock.callCount(),0)
  assert.equal(await submit('sample-token'),503)
  for (const change of [{success:false},{hostname:'example.org'},{action:'login'}]) {
    result = {...valid,...change}
    assert.equal(await submit('sample-token'),403)
  }
  assert.equal(inbox.length,0)
  result = valid
  assert.equal(await submit('sample-token'),204)
  assert.equal(inbox.length,1)
  assert.equal(inbox[0][1].includes('sample-token'),false)
  assert.equal(inbox[0][2].expirationTtl,90*86400)
})
