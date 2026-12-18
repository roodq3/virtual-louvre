// The public edition keeps the local paths used by Three.js. The development
// and preview servers supply missing photos on demand from the recorded URL.
import { existsSync } from 'node:fs'
import { join } from 'node:path'

const allowed = new Set(['collections.louvre.fr', 'livres.louvre.fr'])
import { loadMedia } from './media.mjs'
const photo = new Map(
  [...loadMedia()].filter(([, item]) => item.mode === 'remote').map(([path, item]) => [path, item.source]),
)
const pending = new Map()
const plate = 'https://livres.louvre.fr/assets/steles/1200/T07-FIG01_ExpoStelesPuniques-05.jpg'

async function requestImage(source) {
  let url = new URL(source)
  const signal = AbortSignal.timeout(30000)
  for (let n = 0; n < 4; n++) {
    if (
      !allowed.has(url.hostname) ||
      url.protocol !== 'https:' ||
      url.port ||
      url.username ||
      url.password ||
      !(url.pathname.startsWith('/media/') || url.pathname.startsWith('/assets/steles/'))
    ) {
      throw Error('Unlisted source')
    }
    const r = await fetch(url, { signal, redirect: 'manual', credentials: 'omit' })
    if ([301, 302, 303, 307, 308].includes(r.status) && r.headers.has('location')) {
      await r.body?.cancel()
      url = new URL(r.headers.get('location'), url)
      continue
    }
    const mime = (r.headers.get('content-type') || '').split(';')[0]
    if (!r.ok || !['image/jpeg', 'image/png', 'image/webp'].includes(mime)) {
      await r.body?.cancel()
      throw Error('Image unavailable')
    }
    const chunks = []
    let length = 0
    for await (const chunk of r.body) {
      length += chunk.length
      if (length > 32 * 1024 ** 2) throw Error('Image too large')
      chunks.push(chunk)
    }
    return { mime, data: Buffer.concat(chunks) }
  }
  throw Error('Too many redirects')
}

function gallery(server) {
  server.middlewares.use(async (req, res, next) => {
    const key = req.url.split('?')[0]
    if (!['GET', 'HEAD'].includes(req.method) || !photo.has(key) || existsSync(join('public', key)))
      return next()
    const source = photo.get(key)
    const url = source.startsWith('https://livres.louvre.fr/') ? plate : source
    try {
      if (!pending.has(url))
        pending.set(
          url,
          requestImage(url).finally(() => pending.delete(url)),
        )
      const { mime, data } = await pending.get(url)
      res.writeHead(200, {
        'Content-Type': mime,
        'Content-Length': data.length,
        'Cache-Control': 'private, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
      })
      res.end(req.method === 'GET' ? data : undefined)
    } catch {
      res.writeHead(502, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' })
      res.end('Museum image unavailable')
    }
  })
}
export const onlineImages = {
  name: 'louvre-catalogue-images',
  configureServer: gallery,
  configurePreviewServer: gallery,
}
