import { isAuthed } from './_lib/auth.js'
import { method, send } from './_lib/http.js'

export default async function handler(req, res) {
  if (!method(req, res, ['GET'])) return
  send(res, 200, {
    authed: isAuthed(req),
    upload: process.env.BLOB_READ_WRITE_TOKEN && process.env.VERCEL ? 'blob' : 'local',
  })
}
