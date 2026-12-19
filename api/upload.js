import { handleUpload } from '@vercel/blob/client'
import { isAuthed } from './_lib/auth.js'
import { method, readJson, send } from './_lib/http.js'

export default async function handler(req, res) {
  if (!method(req, res, ['POST'])) return
  if (!isAuthed(req)) {
    send(res, 401, { error: 'Niet aangemeld' })
    return
  }

  try {
    const body = await readJson(req)
    const json = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname) => {
        if (!pathname.startsWith('uploads/')) throw new Error('Ongeldig bestandspad')
        return {
          allowedContentTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
          addRandomSuffix: true,
          maximumSizeInBytes: 15 * 1024 * 1024,
        }
      },
    })
    send(res, 200, json)
  } catch (error) {
    send(res, 400, { error: error.message || 'Upload mislukt' })
  }
}
