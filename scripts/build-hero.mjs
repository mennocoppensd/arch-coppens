import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const csv = readFileSync(join(root, 'scripts', 'beelden.csv'), 'utf8')
const rows = csv.trim().split(/\r?\n/).slice(1).map((line) => {
  const [code, file, source] = line.split(';')
  return { code, file, source }
})

const MIN_WIDTH = 1600
const MIN_HEIGHT = 900
const MAX_EDGE = 2400
const outDir = join(root, 'public', 'hero')

rmSync(outDir, { recursive: true, force: true })
mkdirSync(outDir, { recursive: true })

const unique = [...new Map(rows.map((row) => [row.source, row])).values()]
const seen = new Set()
const slides = []

async function download(url) {
  const response = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } })
  if (!response.ok) throw new Error(`${response.status} ${url}`)
  return Buffer.from(await response.arrayBuffer())
}

for (const row of unique) {
  if (/\.gif($|\?)/i.test(row.source)) continue
  try {
    const input = await download(row.source)
    const hash = createHash('sha1').update(input).digest('hex')
    if (seen.has(hash)) continue
    seen.add(hash)
    const image = sharp(input, { failOn: 'none' }).rotate()
    const meta = await image.metadata()
    const width = meta.width || 0
    const height = meta.height || 0
    if (width < MIN_WIDTH || height < MIN_HEIGHT || width < height) continue

    const name = `${String(slides.length + 1).padStart(3, '0')}.jpg`
    await image
      .resize({
        width: MAX_EDGE,
        height: MAX_EDGE,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .jpeg({ quality: 84, mozjpeg: true })
      .toFile(join(outDir, name))

    slides.push(`/hero/${name}`)
    console.log('kept', name, row.code, `${width}x${height}`)
  } catch (error) {
    console.log('skip', row.source, error.message)
  }
}

writeFileSync(join(root, 'src', 'data', 'hero.json'), `${JSON.stringify(slides, null, 2)}\n`)
console.log('slides', slides.length)
