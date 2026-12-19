import { clearCookie, isSecure } from './_lib/auth.js'
import { method, send } from './_lib/http.js'

export default async function handler(req, res) {
  if (!method(req, res, ['POST'])) return
  send(res, 200, { ok: true }, { 'Set-Cookie': clearCookie(isSecure(req)) })
}
