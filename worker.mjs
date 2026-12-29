export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const respond = status => new Response(null, {status})
    if (url.pathname !== '/message') return respond(404)
    if (request.method !== 'POST') return new Response(null, {status:405, headers:{Allow:'POST'}})
    if (request.headers.get('Origin') !== url.origin) return respond(403)
    if (request.headers.get('Content-Type') !== 'application/json') return respond(415)
    if (!(Number(request.headers.get('Content-Length')) <= 20000) || !request.headers.has('Content-Length')) return respond(413)
    const key = request.headers.get('CF-Connecting-IP') || 'local'
    if (!(await env.LIMIT.limit({key})).success) return respond(429)
    const data = await request.json().catch(() => null)
    if (!data || data.website) return respond(400)
    const note = {received: new Date().toISOString()}
    for (const [field, max] of Object.entries({name:80,email:254,phone:30,subject:120,message:3000})) {
      const value = data[field]
      if (typeof value !== 'string' || value.length > max || (!value.trim() && field !== 'phone')) return respond(400)
      note[field] = value.trim()
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(note.email)) return respond(400)
    const token = data['cf-turnstile-response']
    if (typeof token !== 'string' || !token.trim() || token.length > 2048) return respond(403)
    if (!env.TURNSTILE_SECRET) return respond(503)
    try {
      const verification = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        body: new URLSearchParams({secret: env.TURNSTILE_SECRET, response: token}),
        signal: AbortSignal.timeout(8000)
      })
      if (!verification.ok) return respond(503)
      const result = await verification.json()
      const localTest = ['localhost', '127.0.0.1'].includes(url.hostname)
        && env.TURNSTILE_SECRET === '1x0000000000000000000000000000000AA'
      if (result.success !== true || (!localTest &&
          (result.hostname !== url.hostname || result.action !== 'contact'))) return respond(403)
    } catch {
      return respond(503)
    }
    try {
      await env.INBOX.put(note.received + '-' + crypto.randomUUID(), JSON.stringify(note), {expirationTtl: 90*86400})
      return respond(204)
    } catch {
      return respond(503)
    }
  }
}


