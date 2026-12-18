import { asset } from '../core/assets.js'
import { category, collectionLabel, material } from '../ui/terms.js'
import stats from './holdings.json' with { type: 'json' }
export { stats }
export const normalize = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replaceAll('œ', 'oe')
    .replace(/[’']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

export async function loadJSON(path) {
  const response = await fetch(asset(path))
  if (!response.ok) throw Error('Unavailable catalogue: ' + path)
  // Accommodate servers that transparently decode .gz.
  const bytes = new Uint8Array(await response.arrayBuffer())
  const stream = new Blob([bytes]).stream()
  return new Response(
    bytes[0] === 31 && bytes[1] === 139 ? stream.pipeThrough(new DecompressionStream('gzip')) : stream,
  ).json()
}
export function locationCategory(loc) {
  return loc.trim() === 'non exposé' ? ['未展出', 'Not on display'] : ['其他位置', 'Other locations']
}
const yieldFrame = () => new Promise((resolve) => setTimeout(resolve, 0))
// Only needed for museum-wide searches. Room-level browsing never expands
// this index. Reuse translated terms instead of normalizing 219k copies.
export async function extraRecords(payload, guide, pause = yieldFrame) {
  if (payload.rows.length !== stats.off + stats.other) throw Error('Incomplete catalogue')
  const places = payload.locations.map((location) => ({
    key: location === 'non exposé' ? '-' : '+',
    location,
    room: '',
    caseName: '',
    lookup: normalize([location, ...locationCategory(location)].join(' ')),
  }))
  const term = (s, pair) => ({ s, pair, key: normalize([s, ...(pair || [])].join(' ')) })
  const departments = payload.departments.map((s) => term(s, collectionLabel({ department: s })))
  const kinds = payload.kinds.map((s) => term(s, category({ kind: s, title: '' })))
  const mats = payload.materials.map((s) => term(s, material({ material: s })))
  const artists = payload.artists.map(normalize),
    origins = payload.origins.map(normalize)
  const entries = []
  for (let i = 0; i < payload.rows.length; i++) {
    if (i && !(i % 6144)) await pause()
    const [ark, inv, title, dp, l, m, k, o, a, y, b, imageCount] = payload.rows[i]
    const selection = guide.get(ark),
      group = departments[dp],
      kind = kinds[k],
      mat = mats[m]
    const type = kind.s ? kind.pair : category({ kind: '', title })
    const search =
      normalize(
        [
          ark,
          inv,
          inv.replaceAll(' ', ''),
          title,
          y,
          b,
          ...(selection?.title || []),
          ...(selection?.artist || []),
          ...(kind.s ? [] : type || []),
        ].join(' '),
      ) +
      ' ' +
      [group.key, kind.key, mat.key, artists[a], origins[o]].join(' ')
    entries.push({
      ark,
      inv,
      title,
      department: group.s,
      group: group.pair,
      place: places[l],
      material: mat.s,
      mat: mat.pair,
      kind: kind.s,
      type,
      artist: payload.artists[a],
      origin: payload.origins[o],
      years: [y, b],
      imageCount,
      selection,
      search,
    })
  }
  return entries
}

let pending
export function supplement(guide) {
  return (pending ||= loadJSON('/catalog/search.json.gz')
    .then((p) => extraRecords(p, guide))
    .catch((e) => {
      pending = null
      throw e
    }))
}
const cache = new Map()
export async function original(ark) {
  if (!/^cl\d{9}$/.test(ark)) throw Error('Invalid ARK')
  const key = ark.slice(0, -3)
  if (!cache.has(key)) {
    if (cache.size >= 3) cache.delete(cache.keys().next().value)
    cache.set(
      key,
      loadJSON('/catalog/' + key + '.json.gz').catch((e) => {
        cache.delete(key)
        throw e
      }),
    )
  }
  const source = (await cache.get(key))[ark]
  if (source?.arkId !== ark) throw Error('Missing ARK')
  return source
}

export function enrich(row, source) {
  const images = source.image
    .filter((v) => /^https:\/\/collections\.louvre\.fr\//.test(v.urlImage))
    .map((v) => [v.urlImage, v.copyright || '', v.type || ''])
  return {
    ...row,
    images,
    note: source.description || '',
    period: source.displayDateCreated.replace(/^Date de création\/fabrication\s*:\s*/, ''),
    dims: Array.from(source.dimension, (v) => [v.type, v.displayDimension]),
    source,
  }
}

// Keep the catalogue's own wording in separate, collapsible sections.
export function historicalText(j, t, esc) {
  const paragraphs = (a) =>
    a
      .filter(Boolean)
      .map((s) => '<p>' + esc(s) + '</p>')
      .join('')
  const section = (title, lines) => {
    const html = paragraphs(lines)
    return html ? '<details><summary>' + title + '</summary>' + html + '</details>' : ''
  }
  return [
    section(t('题记与铭文', 'Inscriptions'), [j.inscriptions, j.namesAndTitles, j.onomastics]),
    section(t('发现与来源', 'Discovery and provenance'), [
      j.dateOfDiscovery,
      j.placeOfDiscovery,
      j.provenance,
      j.objectHistory,
    ]),
    section(t('收藏与入藏', 'Ownership and acquisition'), [
      ...j.previousOwner.map((v) => v.value),
      ...j.acquisitionDetails.map((v) =>
        [v.mode, ...(v.dates || []).map((d) => d.value)].filter(Boolean).join(' · '),
      ),
      j.ownedBy,
      j.heldBy,
      j.longTermLoanTo,
    ]),
    section(
      t('展览记录', 'Exhibition history'),
      j.exhibition.map((e) => e.value),
    ),
    section(
      t('参考文献', 'Bibliography'),
      j.bibliography.map((b) => [b.bibliographyRef, b.bibliographyDetail].filter(Boolean).join(' · ')),
    ),
  ].join('')
}
