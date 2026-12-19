import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { list, put } from '@vercel/blob'
import { defaultSite, validSite } from './defaults.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const localFile = join(root, '.data', 'site.json')

function useBlob() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN) && Boolean(process.env.VERCEL)
}

export async function readSite() {
  if (useBlob()) {
    const { blobs } = await list({ prefix: 'site.json', limit: 10 })
    const blob = blobs.find((item) => item.pathname === 'site.json')
    if (!blob) return defaultSite()
    const response = await fetch(blob.url, { cache: 'no-store' })
    if (!response.ok) return defaultSite()
    const site = await response.json()
    return validSite(site) ? site : defaultSite()
  }

  try {
    const site = JSON.parse(await readFile(localFile, 'utf8'))
    return validSite(site) ? site : defaultSite()
  } catch {
    return defaultSite()
  }
}

export async function writeSite(site) {
  if (!validSite(site)) {
    const error = new Error('Ongeldige sitegegevens')
    error.status = 400
    throw error
  }

  if (useBlob()) {
    await put('site.json', JSON.stringify(site), {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json',
      cacheControlMaxAge: 60,
    })
    return
  }

  await mkdir(dirname(localFile), { recursive: true })
  await writeFile(localFile, JSON.stringify(site, null, 2))
}
