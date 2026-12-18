// Optional local index for small workspaces. Release packages use ordinary JPEGs.
import { readFileSync, existsSync, readSync, openSync, closeSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createHash } from 'node:crypto'
import { unradix } from './portable.mjs'

const path = '.progress/packed-views.json'
const entries = new Map(existsSync(path) ? Object.entries(JSON.parse(readFileSync(path, 'utf8'))) : [])
for (const key of entries.keys())
  if (!/^\/views\/cl\d+-\d+\.jpg$/.test(key)) throw Error('Invalid studio path')

export function readPlate(tour, [start, size, length, hash]) {
  if (
    ![start, size, length].every(Number.isSafeInteger) ||
    start < 0 ||
    size < 1 ||
    length > 32 * 1024 * 1024 ||
    length < size ||
    !/^[a-f0-9]{64}$/.test(hash)
  )
    throw Error('Invalid plate metadata')
  const bytes = Buffer.alloc(length)
  const fd = openSync(tour, 'r')
  try {
    if (readSync(fd, bytes, 0, length, start) !== length) throw Error('Incomplete plate')
  } finally {
    closeSync(fd)
  }
  const photo = Buffer.from(unradix(bytes, size))
  if (createHash('sha256').update(photo).digest('hex') !== hash) throw Error('Photo digest mismatch')
  return photo
}

export function readPublic(key) {
  if (entries.has(key) && !existsSync('public' + key)) return readPlate('Louvre.html', entries.get(key))
  return readFileSync('public' + key)
}

function attach(server) {
  if (!entries.size) return
  server.middlewares.use((req, res, next) => {
    const key = req.url.split('?')[0]
    if (!['HEAD', 'GET'].includes(req.method) || !entries.has(key)) return next()
    const photo = readPlate('Louvre.html', entries.get(key))
    res.writeHead(200, {
      'Content-Type': 'image/jpeg',
      'Content-Length': photo.length,
      'Cache-Control': 'private, max-age=3600',
    })
    res.end(req.method === 'GET' ? photo : undefined)
  })
}

export function writeViews(dir) {
  if (!entries.size) return
  mkdirSync(resolve(dir, 'views'), { recursive: true })
  for (const [key, entry] of entries) {
    const target = resolve(dir, key.slice(1))
    const photo = readPlate('Louvre.html', entry)
    if (!existsSync(target)) writeFileSync(target, photo, { flag: 'wx' })
    else if (!photo.equals(readFileSync(target))) throw Error('Different photo ' + key)
  }
}

export const studioViews = {
  name: 'studio-views',
  configurePreviewServer: attach,
  configureServer: attach,
  writeBundle({ dir }) {
    if (dir) writeViews(dir)
  },
}
