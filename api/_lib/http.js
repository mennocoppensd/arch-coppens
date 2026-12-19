export function send(res, status, data, headers = {}) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  for (const [key, value] of Object.entries(headers)) res.setHeader(key, value)
  res.end(JSON.stringify(data))
}

export async function readJson(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  const raw = Buffer.concat(chunks).toString('utf8')
  return raw ? JSON.parse(raw) : {}
}

export function method(req, res, allowed) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204
    res.end()
    return false
  }
  if (!allowed.includes(req.method)) {
    send(res, 405, { error: 'Methode niet toegelaten' })
    return false
  }
  return true
}
