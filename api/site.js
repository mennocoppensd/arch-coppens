import { isAuthed } from './_lib/auth.js'
import { method, readJson, send } from './_lib/http.js'
import { readSite, writeSite } from './_lib/store.js'

export default async function handler(req, res) {
  if (!method(req, res, ['GET', 'PUT'])) return

  try {
    if (req.method === 'GET') {
      send(res, 200, await readSite())
      return
    }

    if (!isAuthed(req)) {
      send(res, 401, { error: 'Niet aangemeld' })
      return
    }

    const site = await readJson(req)
    await writeSite(site)
    send(res, 200, { ok: true })
  } catch (error) {
    send(res, error.status || 500, { error: error.message || 'Opslaan mislukt' })
  }
}
