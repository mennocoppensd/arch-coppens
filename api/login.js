import { credentialsMatch, isSecure, sessionCookie } from './_lib/auth.js'
import { method, readJson, send } from './_lib/http.js'

export default async function handler(req, res) {
  if (!method(req, res, ['POST'])) return

  try {
    const body = await readJson(req)
    if (!credentialsMatch(body.username || '', body.password || '')) {
      send(res, 401, { error: 'Gebruikersnaam of wachtwoord is onjuist' })
      return
    }
    send(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(isSecure(req)) })
  } catch {
    send(res, 400, { error: 'Aanmelden mislukt' })
  }
}
