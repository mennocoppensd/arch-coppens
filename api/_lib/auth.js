import crypto from 'node:crypto'

const COOKIE = 'mcd_session'
const MAX_AGE = 60 * 60 * 24 * 14

function secret() {
  return process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || 'dev-only-secret'
}

function sign(payload) {
  return crypto.createHmac('sha256', secret()).update(payload).digest('base64url')
}

function safeEqual(left, right) {
  const a = Buffer.from(String(left))
  const b = Buffer.from(String(right))
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

export function credentialsMatch(username, password) {
  const expectedUser = process.env.ADMIN_USER || 'marc'
  const expectedPass = process.env.ADMIN_PASSWORD || ''
  if (!expectedPass) return false
  return safeEqual(username, expectedUser) && safeEqual(password, expectedPass)
}

export function sessionCookie(secure) {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + MAX_AGE * 1000 })).toString('base64url')
  const value = `${payload}.${sign(payload)}`
  const flags = [`${COOKIE}=${value}`, 'HttpOnly', 'Path=/', 'SameSite=Lax', `Max-Age=${MAX_AGE}`]
  if (secure) flags.push('Secure')
  return flags.join('; ')
}

export function clearCookie(secure) {
  const flags = [`${COOKIE}=`, 'HttpOnly', 'Path=/', 'SameSite=Lax', 'Max-Age=0']
  if (secure) flags.push('Secure')
  return flags.join('; ')
}

export function isSecure(req) {
  const proto = req.headers['x-forwarded-proto']
  return proto === 'https' || Boolean(process.env.VERCEL)
}

function readCookie(req) {
  const header = req.headers.cookie || ''
  const parts = header.split(';').map((part) => part.trim())
  const match = parts.find((part) => part.startsWith(`${COOKIE}=`))
  return match ? match.slice(COOKIE.length + 1) : ''
}

export function isAuthed(req) {
  const raw = readCookie(req)
  const [payload, signature] = raw.split('.')
  if (!payload || !signature) return false
  const expected = sign(payload)
  if (!safeEqual(signature, expected)) return false
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    return Number(data.exp) > Date.now()
  } catch {
    return false
  }
}
