import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync, readdirSync, renameSync, mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const folder = 'resources/media'
const types = new Set(['art', 'views', 'objects', 'rooms', 'textures', 'maps'])
const hosts = new Set(['collections.louvre.fr', 'livres.louvre.fr'])
const read = (name) => readFileSync(name, 'utf8')
export function validate(item) {
  const { path, mode, source, credit, license, sha256, ark } = item
  if (
    typeof path !== 'string' ||
    !/^\/[a-z]+\/[\w-]+\.(jpg|png)$/.test(path) ||
    !types.has(path.split('/')[1])
  )
    throw Error('Invalid path ' + path)
  if (ark && !/^cl\d{9}$/.test(ark)) throw Error('Invalid ARK ' + ark)
  if (
    !['local', 'remote'].includes(mode) ||
    ![source, credit, license].every((v) => typeof v === 'string' && v.trim())
  )
    throw Error('Missing source, rights or mode ' + path)
  if (!/^[0-9a-f]{64}$/.test(sha256)) throw Error('Invalid SHA-256 ' + path)
  if (mode === 'remote') {
    const u = new URL(source)
    if (
      u.protocol !== 'https:' ||
      u.port ||
      u.username ||
      u.password ||
      !hosts.has(u.hostname) ||
      !(u.hostname === 'collections.louvre.fr'
        ? u.pathname.startsWith('/media/')
        : u.pathname.startsWith('/steles-puniques-carthage/'))
    )
      throw Error('Unexpected source ' + source)
  }
}
function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? files(join(dir, d.name)) : [join(dir, d.name)],
  )
}
export function loadMedia(base = folder) {
  const result = new Map()
  for (const f of files(base)
    .filter((f) => f.endsWith('.jsonl'))
    .sort()) {
    for (const [i, line] of read(f).split(/\r?\n/).entries()) {
      if (!line.trim()) continue
      try {
        const m = JSON.parse(line)
        validate(m)
        if (result.has(m.path)) throw Error('Duplicate path ' + m.path)
        result.set(m.path, { ...m, origin: f })
      } catch (e) {
        throw Error(f + ':' + (i + 1) + ' ' + e.message)
      }
    }
  }
  return result
}
const sha = (file) => createHash('sha256').update(readFileSync(file)).digest('hex')
function atomic(file, data) {
  mkdirSync(dirname(file), { recursive: true })
  const tmp = file + '.' + process.pid + '.tmp'
  writeFileSync(tmp, data, { flag: 'wx' })
  renameSync(tmp, file)
}
function manifest(map) {
  return (
    JSON.stringify(Object.fromEntries([...map.keys()].sort().map((p) => [p, map.get(p).sha256])), null, 1) +
    '\n'
  )
}
function put(map, args) {
  const [file, replace] = args
  if (!file || args.length > 2 || (replace && replace !== '--replace'))
    throw Error('media:put <record.json> [--replace]')
  const m = JSON.parse(read(file))
  if (m.mode === 'local') {
    validate({ ...m, sha256: '0'.repeat(64) })
    m.sha256 = sha('public' + m.path)
  }
  validate(m)
  const old = map.get(m.path)
  if (old && !replace) throw Error('Already registered. Use --replace to update ' + m.path)
  if (!old && replace) throw Error('No previous record ' + m.path)
  const f = old?.origin || join(folder, m.path.split('/')[1], 'additions.jsonl')
  map.set(m.path, { ...m, origin: f })
  const part = [...map.values()].filter((v) => v.origin === f).sort((a, b) => (a.path < b.path ? -1 : 1))
  atomic(f, part.map(({ origin, ...v }) => JSON.stringify(v)).join('\n') + '\n')
  atomic('media-sha256.json', manifest(map))
  console.log(m.path, f)
}
function check(map) {
  const hashes = JSON.parse(read('media-sha256.json'))
  let local = 0,
    remote = 0
  const errors = []
  for (const [key, item] of map) {
    if (hashes[key] !== item.sha256) errors.push('Stale digest ' + key)
    delete hashes[key]
    const f = 'public' + key
    if (item.mode === 'local') local++
    else remote++
    if (!existsSync(f)) {
      if (item.mode === 'local') errors.push('Missing file ' + f)
    } else if (sha(f) !== item.sha256) errors.push('File changed ' + key)
  }
  for (const p of Object.keys(hashes)) errors.push('Missing metadata ' + p)
  for (const dir of types)
    if (existsSync('public/' + dir))
      for (const p of files('public/' + dir)) {
        if (/\.(jpg|png)$/.test(p) && !map.has('/' + p.slice(7).replaceAll('\\', '/')))
          errors.push('Unregistered ' + p)
      }
  for (const file of files('src').filter((f) => f.endsWith('.js'))) {
    for (const [, p] of read(file).matchAll(
      /['"](\/(?:art|rooms|objects|views|maps|textures)\/[\w-]+\.(?:png|jpg))['"]/g,
    )) {
      if (!map.has(p)) errors.push(file + ' references ' + p)
    }
  }
  if (errors.length) throw Error(errors.length + ' media errors\n' + errors.slice(0, 20).join('\n'))
  console.log(
    local + ' local, ' + remote + ' remote. All registered checksums and literal references passed.',
  )
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [action, ...args] = process.argv.slice(2)
  const map = loadMedia()
  if (action === 'check') check(map)
  else if (action === 'put') put(map, args)
  else if (action === 'sync') atomic('media-sha256.json', manifest(map))
  else if (action === 'find' && args[0]) {
    const found = [...map.values()].filter((v) =>
      [v.path, v.ark, v.source].some((s) => s?.includes(args[0])),
    )
    for (const entry of found) console.log(JSON.stringify(entry))
    if (!found.length) process.exitCode = 1
  } else throw Error('Use check, sync, find <path or ARK>, or put <record.json> [--replace]')
}
