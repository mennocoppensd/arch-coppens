import { createReadStream, existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { randomBytes } from 'node:crypto'

const TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
}

async function loadHandler(name) {
  const mod = await import(pathToFileURL(join(process.cwd(), 'api', `${name}.js`)).href + `?t=${Date.now()}`)
  return mod.default
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (chunk) => chunks.push(chunk))
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })
}

async function saveLocalUpload(req, res) {
  const contentType = (req.headers['content-type'] || '').split(';')[0]
  const ext = Object.entries(TYPES).find(([, type]) => type === contentType)?.[0]
  if (!ext) {
    res.statusCode = 400
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ error: 'Alleen jpg, png, webp of gif' }))
    return
  }

  const file = await readBody(req)
  if (!file.length || file.length > 15 * 1024 * 1024) {
    res.statusCode = 400
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ error: 'Bestand is leeg of groter dan 15 MB' }))
    return
  }

  const stored = `${Date.now()}-${randomBytes(4).toString('hex')}${ext === '.jpeg' ? '.jpg' : ext}`
  const dir = join(process.cwd(), '.data', 'uploads')
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, stored), file)
  res.statusCode = 200
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify({ url: `/uploads/${stored}` }))
}

export function cmsDevPlugin() {
  return {
    name: 'cms-dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url?.split('?')[0] || ''

        if (url.startsWith('/uploads/')) {
          const file = join(process.cwd(), '.data', 'uploads', url.slice('/uploads/'.length))
          if (!existsSync(file)) {
            res.statusCode = 404
            res.end('Not found')
            return
          }
          res.setHeader('Content-Type', TYPES[extname(file).toLowerCase()] || 'application/octet-stream')
          createReadStream(file).pipe(res)
          return
        }

        if (!url.startsWith('/api/')) return next()

        if (url === '/api/upload-file' && req.method === 'POST') {
          const session = await loadHandler('session')
          const probe = { statusCode: 200, headers: {}, setHeader(key, value) { this.headers[key] = value }, end(body) { this.body = body } }
          await session(req, probe)
          const authed = JSON.parse(probe.body || '{}').authed
          if (!authed) {
            res.statusCode = 401
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: 'Niet aangemeld' }))
            return
          }
          await saveLocalUpload(req, res)
          return
        }

        const name = url.slice('/api/'.length)
        if (!['site', 'login', 'logout', 'session', 'upload'].includes(name)) return next()

        try {
          const handler = await loadHandler(name)
          await handler(req, res)
        } catch (error) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: error.message }))
        }
      })
    },
  }
}
