// Zero-dependency local/Docker server: static public/ + /api/hint + /healthz.
import http from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { handleHint } from './server/hint.mjs'

const ROOT = path.dirname(fileURLToPath(import.meta.url))
const PUBLIC = path.join(ROOT, 'public')
const PORT = Number(process.env.PORT || 3000)
const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
}
export const SECURITY_HEADERS = {
  'Content-Security-Policy':
    "default-src 'self'; img-src 'self' data:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
}
function sendJson(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...SECURITY_HEADERS })
  res.end(JSON.stringify(obj))
}
export const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://localhost')
  if (url.pathname === '/healthz') return sendJson(res, 200, { ok: true })
  if (url.pathname === '/api/hint') {
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed.' })
    const chunks = []
    let size = 0
    for await (const c of req) {
      size += c.length
      if (size > 100_000) return sendJson(res, 413, { error: 'Body too large.' })
      chunks.push(c)
    }
    let body
    try {
      body = JSON.parse(Buffer.concat(chunks).toString())
    } catch {
      return sendJson(res, 400, { error: 'Invalid JSON body.' })
    }
    const { status, json } = await handleHint(body)
    return sendJson(res, status, json)
  }
  if (req.method !== 'GET' && req.method !== 'HEAD')
    return sendJson(res, 405, { error: 'Method not allowed.' })
  const rel = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html'
  const file = path.join(PUBLIC, rel)
  if (!file.startsWith(PUBLIC)) return sendJson(res, 403, { error: 'Forbidden.' })
  try {
    const st = await stat(file)
    if (!st.isFile()) throw new Error('dir')
    const data = await readFile(file)
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
      ...SECURITY_HEADERS,
      ...(rel.startsWith('vendor/')
        ? { 'Cache-Control': 'public, max-age=31536000, immutable' }
        : {}),
    })
    return res.end(req.method === 'HEAD' ? undefined : data)
  } catch {
    try {
      const html = await readFile(path.join(PUBLIC, 'index.html'))
      res.writeHead(200, { 'Content-Type': 'text/html', ...SECURITY_HEADERS })
      return res.end(req.method === 'HEAD' ? undefined : html)
    } catch {
      return sendJson(res, 503, { error: 'Missing build output.' })
    }
  }
})
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  server.listen(PORT, () => console.log(`listening on :${PORT}`))
}
