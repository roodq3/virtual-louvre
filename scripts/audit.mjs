import campanaUpdates from '../src/rooms/campana/campanaUpdates.json' with { type: 'json' }
import campanaViews from '../src/rooms/campana/campanaViews.json' with { type: 'json' }
import { landauCases } from '../src/rooms/landau/landau.js'
// Count *matches*, never subtract a gallery's total installed works from
// its older inventory. Some works have moved, and some postdate the export.
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import roomImages from '../src/catalog/roomImages.json' with { type: 'json' }
import roomLatest from './roomLocations.json' with { type: 'json' }
import { caseTitle, caseNote } from '../src/catalog/caseNotes.js'
import latest from './caseLocations.json' with { type: 'json' }
import { sameCase } from './caseEvidence.mjs'
import { objects, registerCase } from '../src/shared/cabinets.js'
import { works } from '../src/catalog/gallery.js'
import { byKey, states, wings, code } from '../src/core/palace.js'
import { bay } from '../src/ui/terms.js'
import catalogue from '../src/catalog/catalogue.json' with { type: 'json' }

const roomName = (name) => name.replace('Aile Aile ', 'Aile ').trim()
const caseNo = (name) => name.match(/\bVitrine (\d+[a-c]?)\b/i)?.[1]

function moved(place, current) {
  if (!current) return false
  const formerCase = caseNo(place.location)
  return (
    roomName(place.room) !== roomName(current.room) ||
    Boolean(formerCase && formerCase !== caseNo(current.location))
  )
}

export function audit(archive) {
  const { rows, places } = archive || JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
  const curated = new Map(works.map((w) => [w.ark, w]))
  const rooms = new Map()
  const pending = []
  const seen = new Set()
  const location = places.map((p) => ({ zone: byKey(p.key), label: bay(p.location, (cn) => cn) }))
  const counts = (key) => {
    if (!rooms.has(key))
      rooms.set(key, { matched: 0, remaining: 0, hasImage: 0, hasSublocation: 0, hasGuide: 0, review: 0 })
    return rooms.get(key)
  }
  for (const w of rows) {
    if (seen.has(w.ark)) throw Error('Duplicate ARK ' + w.ark)
    seen.add(w.ark)
    const entry = curated.get(w.ark)
    const { zone, label } = location[w.ref]
    const place = places[w.ref]
    const r = counts(zone?.key)
    const item = objects.get(w.ark),
      cabinet = registerCase(w.ref) || landauCases.find((c) => c.ref === w.ref)
    if (item && (item.zone !== zone || item.cabinet.ref !== cabinet?.ref))
      throw Error('Mismatched display case for ' + w.ark)
    if ((entry?.wall && (entry.zone || states) === zone) || item) {
      r.matched++
      continue
    }
    // Historical models still need a current location check.
    const changed = campanaUpdates[w.ark]
      ? campanaUpdates[w.ark].location !== place.location
      : cabinet && !cabinet.landau
        ? !sameCase(cabinet, latest[w.ark])
        : moved(place, entry ? catalogue[w.ark] : roomLatest[w.ark])
    const local = Boolean(entry || cabinet || roomImages[w.ark])
    // A bilingual reading can survive even if no plate is available.
    const title = entry?.title || caseTitle(w.ark)
    const guide = entry?.description || (title && caseNote(w))
    const image = local || w.images.length || campanaViews[w.ark]?.length
    r.remaining++
    if (image) r.hasImage++
    if (label) r.hasSublocation++
    if (title?.length === 2 && title.every(Boolean) && guide?.length === 2 && guide.every(Boolean))
      r.hasGuide++
    if (changed) r.review++
    const flag = cabinet?.unplaced
      ? changed
        ? '已知柜号，复查展陈变更'
        : '已知柜号，待定位展柜'
      : !zone
        ? '核对展厅'
        : changed
          ? cabinet
            ? '已定位历史展柜，复查展陈变更'
            : '复查展厅或展柜变更'
          : cabinet
            ? '已定位展柜，待核柜内位置'
            : entry?.wall
              ? '复查不同展厅'
              : entry
                ? '已有双语导读'
                : !image
                  ? '缺少图像'
                  : label
                    ? '已知展厅及分区'
                    : '仅有厅号'
    pending.push([
      zone?.key || '',
      zone ? wings[zone.wing][0] : '',
      zone?.level ?? '',
      zone ? code(zone) : '',
      label,
      flag,
      w.ark,
      w.inv,
      title?.[0] || w.title,
      place.room,
      place.location,
      w.dims.map((a) => a.join(' ')).join(' · '),
      local ? '本地' : image ? '馆方链接' : '无',
      entry?.id ?? '',
      '?ark=' + w.ark,
      'https://collections.louvre.fr/en/ark:/53355/' + w.ark,
    ])
  }
  pending.sort(
    (a, b) =>
      a[1].localeCompare(b[1], 'zh') ||
      a[2] - b[2] ||
      a[3].localeCompare(b[3], 'zh', { numeric: true }) ||
      a[4].localeCompare(b[4], 'zh', { numeric: true }) ||
      a[6].localeCompare(b[6]),
  )
  return { pending, counts, rows, places }
}
