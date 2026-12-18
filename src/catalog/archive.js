import campanaViews from '../rooms/campana/campanaViews.json' with { type: 'json' }
import campanaUpdates from '../rooms/campana/campanaUpdates.json' with { type: 'json' }
import { campanaBay, campanaBays, campanaSelection } from '../rooms/campana/campana.js'
import { amunGroups } from '../rooms/amun/amun.js'
import { saltGroups } from '../rooms/salt/salt.js'
import { amarnaGroups } from '../rooms/amarna/amarna.js'
import { earlyNewGroups } from '../rooms/earlyNewKingdom/earlyNewKingdom.js'
import amunUpdates from '../rooms/amun/amunUpdates.json' with { type: 'json' }
import saltUpdates from '../rooms/salt/saltUpdates.json' with { type: 'json' }
import amarnaUpdates from '../rooms/amarna/amarnaUpdates.json' with { type: 'json' }
import earlyNewUpdates from '../rooms/earlyNewKingdom/earlyNewKingdomUpdates.json' with { type: 'json' }
import { middleGroups } from '../rooms/middleKingdom/middleKingdom.js'
import middleUpdates from '../rooms/middleKingdom/middleKingdomUpdates.json' with { type: 'json' }
import { kingdomGroups } from '../rooms/oldKingdom/oldKingdom.js'
import kingdomUpdates from '../rooms/oldKingdom/oldKingdomUpdates.json' with { type: 'json' }
import { thiniteGroups } from '../rooms/thinite/thinite.js'
import thiniteUpdates from '../rooms/thinite/thiniteUpdates.json' with { type: 'json' }
import { naqadaGroups } from '../rooms/naqada/naqada.js'
import { marie632Groups } from '../rooms/marie632/marie632.js'
import { louisXVIGroups } from '../rooms/louis/louisXVI.js'
import { turkishGroups } from '../rooms/turkish/turkish.js'
import { grogGroups } from '../rooms/grog/grog.js'
import { boudoirGroups } from '../rooms/boudoir/boudoir.js'
import writingBox from '../rooms/boudoir/boudoirBox.json' with { type: 'json' }
import { antoinetteGroups } from '../rooms/antoinette/antoinette.js'
import { weillGroups, weillZone } from '../rooms/weill/weill.js'
import otherVase from '../rooms/weill/weillVase.json' with { type: 'json' }
import { guerrandGroups } from '../rooms/guerrand/guerrand.js'
import { augusteGroups } from '../rooms/auguste/auguste.js'
import { rohanPlates, rohanTitle } from '../rooms/schlichting/schlichting.js'
import courtExtras from '../rooms/northCourt/northCourtExtra.json' with { type: 'json' }
import { caseAlbum, byObject, hasAlbum } from '../ui/caseAlbum.js'
import { dimensionsLabel } from '../core/dimensions.js'
import viscontiPhotos from '../rooms/visconti/viscontiPhotos.json' with { type: 'json' }
import craftReadings from '../rooms/crafts/craftReadings.json' with { type: 'json' }
import { visitorLevel } from '../rooms/visconti/visconti.js'
import { photoChooser, bindChooser } from './photographs.js'
import { caseViews } from './caseViews.js'
import { caseTitle, caseNote } from './caseNotes.js'
import {
  stats,
  normalize,
  loadJSON,
  supplement,
  original,
  enrich,
  historicalText,
  locationCategory,
} from './holdings.js'
import { asset } from '../core/assets.js'
import { states, findRoom, byKey, code, label, wings, zones } from '../core/palace.js'
import { works } from './gallery.js'
import {
  departments,
  category,
  collectionLabel,
  material,
  dimensionLabel,
  dating,
  bay,
  introduction,
} from '../ui/terms.js'
import { catalogueCase } from '../shared/cabinets.js'
import { craftCases, craftReadingCases } from '../rooms/crafts/crafts.js'
import { writingCases } from '../rooms/scribes/scribes.js'
import { fieldCases } from '../rooms/fields/fields.js'
import { nileCases } from '../rooms/nile/nile.js'
import { objects, caseByRef as caseFromPhoto, showcase } from '../shared/cabinets.js'
import updatedCovers from './updatedCovers.json' with { type: 'json' }
import roomImages from './roomImages.json' with { type: 'json' }
import caseImages from './caseImages.json' with { type: 'json' }
import snapshot from './catalogue.json' with { type: 'json' }
import index from './archiveIndex.json' with { type: 'json' }

const esc = (s) =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const root = 'https://collections.louvre.fr/'
const guide = new Map(works.map((w) => [w.ark, w]))
import { landauCases } from '../rooms/landau/landau.js'
const caseByRef = (ref) =>
  landauCases.find((c) => c.ref === Number(ref)) ||
  caseFromPhoto(ref) ||
  [...craftCases, ...writingCases, ...fieldCases, ...nileCases].find((c) => c.ref === Number(ref) && c.view)
// Preserve the snapshot case names for the historical cabinet index.
function currentZone(w) {
  if (campanaUpdates[w.ark]) return null
  const loc = amunUpdates.changed[w.ark]?.location
  if (loc?.includes('Salle 644 ')) return byKey('1_112')
  if (loc?.includes('Salle 317 ')) return byKey('0_31')
  if (middleUpdates.changed[w.ark]) return byKey('0_46')
  if (earlyNewUpdates.changed[w.ark] && !w.current?.location.includes('Salle 637')) return null
  return w.place.zone
}
function displayBay(location, t) {
  if (location.startsWith('Lattes (France)')) return t('拉特亨利·普拉德考古博物馆', 'Musée archéologique Henri Prades, Lattes')
  if (location.startsWith('Arles (France)')) return t('阿尔勒古代博物馆', 'Musée départemental Arles antique')
  if (location.startsWith('Naples (Italie)')) return t('那不勒斯国家考古博物馆', 'National Archaeological Museum, Naples')
  if (location.startsWith('Marseille (France)')) return t('马赛欧洲与地中海文明博物馆', 'Mucem, Marseille')
  if (location.startsWith('Bayonne (France)')) return t('巴约讷博纳–埃勒博物馆', 'Musée Bonnat-Helleu, Bayonne')
  if (location.includes(' - Galerie Campana ')) return campanaBay(location.split(', ').slice(2).join(', '), t)
  if (location === 'Turin (Italie), Museo Egizio')
    return t('意大利都灵埃及博物馆', 'Museo Egizio, Turin, Italy')
  if (location === 'non exposé') return t('未展出', 'Not on display')
  const study = location.match(/Galerie d'études?(?:, Vitrine ge ([123]))?$/)
  if (study)
    return (
      t('研究陈列区', 'Study gallery') +
      (study[1] ? t(' · ' + study[1] + ' 号柜', ' · Case ' + study[1]) : '')
    )
  return bay(location, t)
}
const recordsPerPage = 20
const num = (n) => n.toLocaleString('en-US')
const mapped = zones.filter((z) => index.counts[z.key]).sort((a, b) => +a.n - +b.n || a.level - b.level)
export const archiveCount = (z) => index.counts[z?.key] || 0
export const archiveTotal = stats.total
let task

// Build one search index only on first use. No image requests are made for lists.
export function prepare(data) {
  if (data.rows.length !== index.total || data.edition !== '2025-06') throw Error('Archive version mismatch')
  for (const place of data.places) {
    place.zone = byKey(place.key)
    place.caseName = normalize(bay(place.location, (_, a) => a))
      .replace(/\s+/g, '')
      .replace(/^case(ge)?0+(?=\d)/, 'case$1')
    const z = place.zone
    place.lookup = normalize(
      [
        place.room,
        place.location,
        ...(z ? [...label(z), ...wings[z.wing], code(z)] : []),
        bay(place.location, (a) => a),
        bay(place.location, (_, a) => a),
      ].join(' '),
    )
  }
  // OA 5497 2 was catalogued separately after the June 2025 snapshot.
  // Keep its entry local to the pair and explicit lookups, outside the dated counts.
  const vase = data.rows.find((w) => w.ark === 'cl010113548')
  if (vase)
    data.companion = {
      ark: otherVase.arkId,
      inv: otherVase.objectNumber[0].value,
      ref: vase.ref,
      title: otherVase.title,
      kind: 'Vase',
      artist: otherVase.creator.map((c) => c.label).join(', '),
      origin: otherVase.placeOfCreation,
      period: otherVase.displayDateCreated,
      material: otherVase.materialsAndTechniques,
      department: otherVase.collection,
      years: [],
      imageCount: 0,
      images: [],
    }
  // MR 380 76 also has a 2025 record in the off-site index. Offer the
  // revised position only within the new cabinet, never count it twice.
  const currentCase = data.places.findIndex(
    (p) => p.key === '1_93' && p.location === writingBox.currentLocation,
  )
  if (currentCase >= 0)
    data.writingBox = {
      ark: writingBox.arkId,
      inv: writingBox.objectNumber[0].value,
      ref: currentCase,
      title: writingBox.title,
      kind: 'Écritoire',
      artist: writingBox.creator.map((c) => c.label).join(', '),
      origin: writingBox.placeOfCreation,
      period: writingBox.displayDateCreated,
      material: writingBox.materialsAndTechniques,
      department: writingBox.collection,
      years: [],
      images: [],
      imageCount: writingBox.image.length,
    }
  const additions = [data.companion, data.writingBox].filter(Boolean)
  for (const w of data.rows.concat(additions)) {
    w.place = data.places[w.ref]
    w.selection = guide.get(w.ark)
    w.item = objects.get(w.ark)
    if (campanaUpdates[w.ark]) w.current = campanaUpdates[w.ark]
    w.type = category(w)
    w.mat = material(w)
    w.group = collectionLabel(w)
    if (
      w.place.key === '1_107' ||
      w.place.key === '1_105' ||
      w.place.key === '1_104' ||
      w.place.key === '1_103' ||
      w.place.key === '1_102' ||
      w.place.key === '1_101'
    ) {
      const current = (
        w.place.key === '1_107'
          ? amunUpdates
          : w.place.key === '1_105'
            ? amarnaUpdates
            : w.place.key === '1_104'
              ? earlyNewUpdates
              : w.place.key === '1_103'
                ? middleUpdates
                : w.place.key === '1_101'
                  ? kingdomUpdates
                  : thiniteUpdates
      ).changed[w.ark]
      if (current) w.current = current
    }
    w.search = normalize(
      [
        w.ark,
        w.title,
        w.inv,
        w.inv.replaceAll(' ', ''),
        ...(w.current?.inv
          ? [w.current.inv, w.current.inv.replaceAll(' ', ''), ...(w.current.inventory || [])]
          : []),
        w.kind,
        w.artist,
        w.origin,
        w.period,
        w.material.slice(0, 120),
        ...w.group,
        ...(w.type || []),
        ...(w.mat || []),
        ...(w.item?.title || caseTitle(w.ark) || []),
        ...(w.selection?.title || []),
        ...(w.selection?.artist || []),
      ].join(' '),
    )
  }
  return data
}
async function load() {
  return prepare(await loadJSON('/archive.json.gz'))
}
const isBroad = (k) => k === '' || k === '-' || k === '+'
const galleryKey = (k) => !!k && !['?', '@', '-', '+'].includes(k)
const caseGroups = {
  ...amunGroups,
  ...saltGroups,
  ...amarnaGroups,
  ...earlyNewGroups,
  ...middleGroups,
  ...kingdomGroups,
  ...thiniteGroups,
  ...naqadaGroups,
  ...marie632Groups,
  ...louisXVIGroups,
  ...turkishGroups,
  ...grogGroups,
  ...boudoirGroups,
  ...antoinetteGroups,
  ...weillGroups,
  ...guerrandGroups,
  ...augusteGroups,
  rohan623: { zone: '1_87', pattern: /Vitrine 8$/, title: rohanTitle, members: rohanPlates },
  floor663: {
    zone: '1_130',
    pattern: /Vitrine /,
    title: ['会议厅展柜', 'Cases in the Salle des Séances'],
  },
  ...Object.fromEntries(
    Array.from({ length: 25 }, (_, i) => {
      const no = 26 + i
      return [
        'shelf663_' + no,
        {
          zone: '1_130',
          pattern: new RegExp('Vitrine ' + no + '$'),
          title: ['展柜 ' + no, 'Case ' + no],
        },
      ]
    }),
  ),

  floor662: {
    zone: '1_129',
    pattern: /Vitrine /,
    title: ['亨利二世厅展柜', 'Cases in the Henri II Room'],
  },
  shelf662_17: {
    zone: '1_129',
    pattern: /Vitrine 17$/,
    title: ['展柜 17', 'Case 17'],
  },
  shelf662_18: {
    zone: '1_129',
    pattern: /Vitrine 18$/,
    title: ['展柜 18', 'Case 18'],
  },
  shelf662_19: {
    zone: '1_129',
    pattern: /Vitrine 19$/,
    title: ['展柜 19', 'Case 19'],
  },
  shelf662_20: {
    zone: '1_129',
    pattern: /Vitrine 20$/,
    title: ['展柜 20', 'Case 20'],
  },
  shelf662_21: {
    zone: '1_129',
    pattern: /Vitrine 21$/,
    title: ['展柜 21', 'Case 21'],
  },
  shelf662_22: {
    zone: '1_129',
    pattern: /Vitrine 22$/,
    title: ['展柜 22', 'Case 22'],
  },
  shelf662_23: {
    zone: '1_129',
    pattern: /Vitrine 23$/,
    title: ['展柜 23', 'Case 23'],
  },
  shelf662_24: {
    zone: '1_129',
    pattern: /Vitrine 24$/,
    title: ['展柜 24', 'Case 24'],
  },
  shelf662_25: {
    zone: '1_129',
    pattern: /Vitrine 25$/,
    title: ['展柜 25', 'Case 25'],
  },
  floor660: {
    zone: '1_117',
    pattern: /Vitrine /,
    title: ['七壁炉厅展柜', 'Cases in the Seven Fireplaces'],
  },
  shelf660_2: {
    zone: '1_117',
    pattern: /Vitrine 2$/,
    title: ['展柜 2', 'Case 2'],
  },
  shelf660_3: {
    zone: '1_117',
    pattern: /Vitrine 3$/,
    title: ['展柜 3', 'Case 3'],
  },
  shelf660_4: {
    zone: '1_117',
    pattern: /Vitrine 4$/,
    title: ['展柜 4', 'Case 4'],
  },
  shelf660_15: {
    zone: '1_117',
    pattern: /Vitrine 15$/,
    title: ['展柜 15', 'Case 15'],
  },
  walls648: {
    zone: '1_115',
    pattern: /Vitrine (?:[1-9]|1[0-9]) murale/,
    title: ['沿墙展柜 1 至 19', 'Wall cases 1 to 19'],
  },
  centre648: {
    zone: '1_115',
    pattern: /Vitrine 2[24] centrale/,
    title: ['中央展柜 22、24', 'Central cases 22 and 24'],
  },
  shelf648_20: {
    zone: '1_115',
    pattern: /Vitrine 20 centrale/,
    title: ['中央展柜 20', 'Central case 20'],
  },
  shelf648_21: {
    zone: '1_115',
    pattern: /Vitrine 21 centrale/,
    title: ['中央展柜 21', 'Central case 21'],
  },
  shelf648_23: {
    zone: '1_115',
    pattern: /Vitrine 23 centrale/,
    title: ['中央展柜 23', 'Central case 23'],
  },
  shelf648_25: {
    zone: '1_115',
    pattern: /Vitrine 25 centrale/,
    title: ['中央展柜 25', 'Central case 25'],
  },
  walls647: {
    zone: '1_114',
    pattern: /Vitrine [1-9] murale/,
    title: ['沿墙展柜 1 至 9', 'Wall cases 1 to 9'],
  },
  flat647: {
    zone: '1_114',
    pattern: /Vitrine 1[45] [AB] plate/,
    title: ['平柜 14、15', 'Flat cases 14 and 15'],
  },
  centre647: {
    zone: '1_114',
    pattern: /Vitrine 1[02] centrale/,
    title: ['中央展柜 10、12', 'Central cases 10 and 12'],
  },
  shelf647_11: {
    zone: '1_114',
    pattern: /Vitrine 11 centrale/,
    title: ['中央展柜 11 · 游戏用具', 'Central case 11 · Games'],
  },
  shelf647_13: {
    zone: '1_114',
    pattern: /Vitrine 13 centrale/,
    title: ['中央展柜 13 · 陶壶', 'Central case 13 · Vessels'],
  },
  octagon: {
    zone: '1_133',
    pattern: /Vitrine octogonale/,
    title: ['八角展柜', 'Octagonal case'],
  },
  walls646: {
    zone: '1_113',
    pattern: /Vitrine (?:[1-9]|10) murale/,
    title: ['沿墙展柜 1 至 10', 'Wall cases 1 to 10'],
  },
  flanks: {
    zone: '1_113',
    pattern: /Vitrine (?:12|14) centrale/,
    title: ['中央展柜 12、14', 'Central cases 12 and 14'],
  },
  case11: {
    zone: '1_113',
    pattern: /Vitrine 11 centrale/,
    title: ['中央展柜 11 · 乐舞', 'Central case 11 · Music and dance'],
  },
  case13: {
    zone: '1_113',
    pattern: /Vitrine 13 centrale/,
    title: ['中央展柜 13 · 陶俑', 'Central case 13 · Terracottas'],
  },
}
export function searchEntries(data, scope, ref, query, department = '', illustrated = false, access = '') {
  let phrase = normalize(query)
    .replace(/(?:第\s*)?(\d+)\s*号\s*(中央柜|壁柜|桌柜)/g, '$2 $1')
    .replace(/(中央柜|壁柜|桌柜)\s*(\d+)\s*号/g, '$1 $2')
  const named = phrase.match(
    /(?:中央柜|壁柜|桌柜|(?:central|wall|table) case|vitrine (?:centrale|murale|table))\s*0*(\d+)\b/i,
  )
  let group
  if (named) {
    const label = named[0].replace(/\s*\d+$/, '')
    const kind = /中央柜|centrale?/.test(label)
      ? 'central'
      : /壁柜|murale|wall/.test(label)
        ? 'wall'
        : 'table'
    phrase = phrase.replace(named[0], '')
    group = kind + 'case' + named[1]
  }
  const crown = phrase.match(
    /(?:王室珠宝|crown jewels|vitrine)\s*(?:·\s*)?(旧制度时期|ancien regime|帝国时期|empire|1800[–-]1850)/,
  )
  if (crown) {
    const name = crown[1]
    const period = /旧制度|ancien/.test(name) ? 'ancient' : name.startsWith('1800') ? 'years' : 'empire'
    group = {
      ancient: 'crownjewels·ancienregime',
      years: 'crownjewels·1800–1850',
      empire: 'crownjewels·empire',
    }[period]
    phrase = phrase.replace(crown[0], '')
  }
  const matchCase = phrase.match(
    /(?:\b(?:case|vitrine)\s*|展柜\s*)(?:ge\s*)?\d+(?:\.\d+)?(?:\s*bis|[a-h]\b)?(?:\s*号)?/i,
  )
  const matchRoom = phrase.match(
    /(?:(?:\b(?:room|salle|gallery)\s*)\d{3}(?:\s*bis)?|\d{3}\s*(?:bis\s*)?(?:号)?厅|\b227\s*bis\b)/i,
  )
  const roomId = matchRoom?.[0].match(/\d{3}(?:\s*bis)?/i)[0].replace(/\s*bis/i, ' bis')
  const cabinet = matchCase?.[0]
    .replace(/\s+|号/g, '')
    .replace(/^(vitrine|展柜)/, 'case')
    .replace(/^case(ge)?0+(?=\d)/, 'case$1')
  if (matchCase) phrase = phrase.replace(matchCase[0], '')
  if (matchRoom) phrase = phrase.replace(matchRoom[0], '')
  const ark = phrase.match(/(?:^|\/)(cl\d{9})(?:\.json)?\s*$/)?.[1]
  const inv = phrase.trim().match(/^([a-z]{1,5})\s*(\d+)$/)
  const codeRE = inv ? new RegExp('(?:^| / )' + inv[1] + ' *' + inv[2] + '(?=$|[ ./,-])', 'i') : null
  const splitNumber = phrase.trim().match(/^n\s*(\d+)\s*([a-z])$/)
  const suffix = splitNumber ? 'N ' + splitNumber[1] + ' ' + splitNumber[2].toUpperCase() : ''
  const terms = phrase
    .split(' ')
    .filter(Boolean)
    .map((part) => (/^\d+$/.test(part) ? new RegExp('(?:^|[^0-9])' + part + '(?=$|[^0-9])') : part))
  const matches = (w) => {
    if (access === 'walk' && !w.item && !w.selection?.wall) return false
    if (access === 'local' || illustrated) {
      const local = w.selection || caseImages[w.ark] || roomImages[w.ark]
      if (!local && (access === 'local' || !(w.imageCount || w.images?.length || campanaViews[w.ark]?.length))) return false
    }
    if (department && w.department !== department) return false
    if (scope === '@' ? !w.place.room : scope === '?' ? !!w.place.key : scope && scope !== w.place.key)
      return false
    if (caseGroups[ref]?.inventory && !caseGroups[ref].inventory.test(w.inv)) return false
    if (caseGroups[ref]?.members && !caseGroups[ref].members.has(w.ark)) return false
    if (
      caseGroups[ref]
        ? !caseGroups[ref].pattern.test((caseGroups[ref].current && w.current?.location) || w.place.location)
        : ref !== '' && w.ref !== +ref
    )
      return false
    if (group && group !== w.place.caseName) return false
    if (cabinet) {
      const activeCase =
        w.current && !campanaUpdates[w.ark] && !/^\d+$/.test(ref)
          ? w.current.location === 'non exposé'
            ? ''
            : normalize(bay(w.current.location, (_, en) => en)).replace(/\s+/g, '')
          : w.place.caseName
      if (cabinet !== activeCase) return false
    }
    if (roomId && (!w.place.zone || roomId !== code(w.place.zone))) return false
    if (ark) return w.ark === ark
    if (suffix && w.place.key === '1_102') return (w.current?.inv || w.inv) === suffix
    if (codeRE)
      return (
        codeRE.test(w.inv) ||
        !!(w.current && (codeRE.test(w.current.inv) || w.current.inventory?.some((n) => codeRE.test(n))))
      )
    return terms.every((k) =>
      typeof k === 'string'
        ? w.search.includes(k) || w.place.lookup.includes(k)
        : k.test(w.search) || k.test(w.place.lookup),
    )
  }
  const results = scope === '-' || scope === '+' ? [] : data.rows.filter(matches)
  if ((ref === 'mounts628' || ref === 'writing628') && data.writingBox && matches(data.writingBox))
    results.push(data.writingBox)
  const partner = data.companion
  if (
    partner &&
    (ref === 'celadon626' || ark === partner.ark || /^oa *5497 *2$/.test(phrase)) &&
    matches(partner)
  )
    results.push(partner)
  if (isBroad(scope) && data.extra) for (const row of data.extra) if (matches(row)) results.push(row)
  return results
}
const linked = (href, caption) =>
  '<a target="_blank" rel="noopener noreferrer" href="' + esc(href) + '">' + esc(caption) + ' ↗</a>'
export function archiveBrowser({ player, t, tr, button, icon, language, circ, viewer, backToPhoto }) {
  let album, startAlbum, returnTo, reading
  let direct = false,
    data,
    container,
    home,
    scope,
    openedFace,
    ref,
    query,
    page,
    result,
    selected,
    photo,
    zoom,
    timer,
    focus
  let request = 0,
    department = '',
    illustrated = false,
    access = ''
  const heading = (p) =>
    p.key === '-' || p.key === '+' ? tr(locationCategory(p.location)) : roomName(p.zone)
  const roomName = (z) => (z ? (z.n ? code(z) + ' · ' : '') + tr(label(z)) : t('其他展厅', 'Other galleries'))
  const artistName = (w) =>
    w.selection ? tr(w.selection.artist) : /^anonyme$/i.test(w.artist) ? t('佚名', 'Anonymous') : w.artist
  const localName = (w) =>
    w.item
      ? tr(w.item.title)
      : caseTitle(w.ark)
        ? tr(caseTitle(w.ark))
        : w.selection
          ? tr(w.selection.title)
          : w.title || w.kind || w.ark
  const widthLimit = (s, n) => (s.length > n ? s.slice(0, n) + '…' : s)
  const bayName = (p) => bay(p.location, t) || roomName(p.zone)
  const formatRoom = (z) =>
    tr(wings[z.wing]) + ' · ' + t(visitorLevel(z) + ' 层', 'Level ' + visitorLevel(z)) + ' · ' + roomName(z)
  const labelFor = (w) =>
    w.selection
      ? [tr(w.selection.date), tr(w.selection.medium)].join(' · ')
      : [w.type ? tr(w.type) : tr(w.group), dating(w, t), w.mat ? tr(w.mat) : ''].filter(Boolean).join(' · ')
  function header() {
    return (
      '<header><div class="ar-caption"><div class="eyebrow">LOUVRE &nbsp; / &nbsp; 2025.06</div><h2>' +
      t('馆藏档案', 'Collection archive') +
      '</h2></div><div class="ar-tools">' +
      language() +
      circ('close') +
      '</div></header><div id="archiveBody" aria-live="polite">' +
      t('正在读取本地档案…', 'Reading local records…') +
      '</div>'
    )
  }
  function begin(key) {
    album?.unmount()
    album = returnTo = startAlbum = null
    reading = false
    if (/^(guide|photo)-/.test(key)) {
      const fromGuide = key.startsWith('guide-')
      key = key.slice(6)
      if (hasAlbum(key)) startAlbum = { id: key, fromGuide }
    }
    direct = typeof key === 'string' && key.startsWith('spot-')
    if (direct) key = key.slice(5)
    const c = direct
      ? objects.get(key)?.cabinet
      : typeof key === 'string' && key.includes('-')
        ? catalogueCase(key) || showcase(key)
        : null
    openedFace = c
    focus = /^cl\d{9}$/i.test(key) ? key.toLowerCase() : ''
    const group = campanaSelection(key)
    home = group ? findRoom(group.n) : c?.zone || byKey(key) || player.zone || states
    access = key === 'walk' || key === 'local' ? key : ''
    scope = key === 'all' || access || !archiveCount(home) ? '' : home.key
    request++
    illustrated = false
    department = query = ''
    ref = group ? group.ref : caseGroups[key]?.zone === scope ? key : c ? String(c.ref) : ''
    page = photo = 0
    selected = undefined
  }
  async function mount() {
    const target = (container = document.getElementById('archiveBody'))
    try {
      task ||= load()
      data = await task
      if (target !== container || !target.isConnected) return
      if (focus) {
        let row = data.rows.find((w) => w.ark === focus)
        if (focus === otherVase.arkId) {
          row = data.companion
          ref = 'celadon626'
        }
        if (!row) {
          data.extra ||= await supplement(guide)
          if (target !== container || !target.isConnected) return
          row = data.extra.find((w) => w.ark === focus)
        }
        if (row) {
          home = row.place.zone || home
          scope = row.place.key || '?'
          result = searchEntries(data, scope, ref, '')
          selected = result.indexOf(row)
        } else {
          scope = ''
          query = focus
        }
        focus = ''
      }
      if (startAlbum) {
        openAlbum(startAlbum.id, undefined, startAlbum.fromGuide)
        startAlbum = null
      } else if (album && !reading) showAlbum()
      else if (selected !== undefined) detail()
      else list()
    } catch (e) {
      task = undefined
      if (target.isConnected)
        target.innerHTML =
          '<p>' +
          t('暂时无法打开档案。', 'The archive is unavailable.') +
          '</p>' +
          button('archive:all', t('重试', 'Retry'), 'primary')
      console.error(e)
    }
  }
  const visible = () => container?.isConnected
  const option = (value, name, chosen) =>
    '<option value="' +
    esc(value) +
    '" ' +
    (value === chosen ? 'selected' : '') +
    '>' +
    esc(name) +
    '</option>'
  function list() {
    if (!visible()) return
    clearTimeout(timer)
    request++
    direct = false
    selected = undefined
    container.parentElement.classList.remove('record-mode', 'wide')
    const here = archiveCount(home)
    const places = data.places.map((p, i) => ({ p, i })).filter(({ p }) => p.key === scope && scope)
    const groups = Object.entries(caseGroups).filter(([, g]) => g.zone === scope)
    const filterable = groups.length > 0 || places.length > 1
    const dated = campanaBays[byKey(scope)?.n]
    places.sort((a, b) => bayName(a.p).localeCompare(bayName(b.p), 'fr', { numeric: true }))
    const chip = (k, title, count) =>
      button('scope:' + k, title + ' · ' + num(count), scope === k ? 'active' : '')
    container.innerHTML =
      '<div class="ar-band"><div class="ar-scope">' +
      (here ? chip(home.key, (home.n ? code(home) + ' ' : '') + (campanaBays[home.n] ? t('厅 · 2025 年 6 月', ' · June 2025') : t('本厅', 'Gallery')), here) : '') +
      chip('', t('全馆', 'All'), stats.total) +
      chip('@', t('有展厅记录', 'With gallery'), stats.gallery) +
      chip('-', t('未展出', 'Not on display'), stats.off) +
      chip('+', t('其他位置', 'Other locations'), stats.other) +
      '</div><label class="ar-illustrated"><input type="checkbox" id="illustrated" ' +
      (illustrated ? 'checked' : '') +
      '>' +
      t('只看有图', 'With images') +
      '</label></div>' +
      '<div class="ar-search"><input type="search" id="archiveQuery" value="' +
      esc(query) +
      '" placeholder="' +
      t('题名、作者、馆藏号、材质或 ARK', 'Title, artist, inventory number, material or ARK') +
      '" aria-label="' +
      t('搜索档案', 'Search archive') +
      '">' +
      '<select id="archiveAccess" aria-label="' +
      t('浏览方式', 'Viewing options') +
      '">' +
      option('', t('全部档案', 'All records'), access) +
      option('local', t('有离线图片', 'Offline images'), access) +
      option('walk', t('可前往作品', 'Visit in 3D'), access) +
      '</select>' +
      '<select id="archiveRoom" aria-label="' +
      t('选择展厅', 'Select gallery') +
      '">' +
      option('', t('全部馆藏', 'All holdings'), scope) +
      option('@', t('有展厅记录', 'With gallery'), scope) +
      option('-', t('未展出', 'Not on display'), scope) +
      option('+', t('其他位置', 'Other locations'), scope) +
      option('?', t('其他展厅', 'Other galleries'), scope) +
      mapped.map((z) => option(z.key, roomName(z) + ' · ' + num(archiveCount(z)), scope)).join('') +
      '</select>' +
      '<select id="archiveDept" aria-label="' +
      t('馆藏部门', 'Collection') +
      '">' +
      option('', t('全部部门', 'All collections'), department) +
      departments.map((d) => option(d, tr(collectionLabel({ department: d })), department)).join('') +
      '</select>' +
      '<select id="archiveBay" ' +
      (filterable ? '' : 'hidden ') +
      'aria-label="' +
      (groups.length ? t('选择藏品组或展位', 'Choose a group or location') : t('选择展柜', 'Select case')) +
      '" ' +
      (filterable ? '' : 'disabled') +
      '>' +
      option('', t('全部展位', 'All locations'), ref) +
      groups.map(([id, g]) => option(id, t(...g.title), ref)).join('') +
      (places.length > 1 ? places : [])
        .map(({ p, i }) =>
          option(
            String(i),
            (dated || ['1_102', '1_103', '1_104'].includes(scope) ? '2025 · ' : '') +
              (displayBay(p.location, t) || p.location.split(',').at(-1).trim()),
            ref,
          ),
        )
        .join('') +
      '</select></div>' +
      '<div id="arRows"></div><footer id="arPages"></footer>'
    container.querySelector('#illustrated').onchange = (e) => {
      illustrated = e.target.checked
      page = 0
      results()
    }
    const input = container.querySelector('#archiveQuery')
    input.oninput = () => {
      query = input.value
      page = 0
      clearTimeout(timer)
      // Retire the previous query immediately, including any outstanding catalogue read.
      ++request
      container.querySelector('#arRows').replaceChildren()
      container.querySelector('#arPages').textContent = t('正在检索…', 'Searching…')
      timer = setTimeout(() => {
        if (input.isConnected) results()
      }, 125)
    }
    container.querySelector('#archiveAccess').onchange = (e) => {
      access = e.target.value
      page = 0
      results()
    }
    container.querySelector('#archiveRoom').onchange = (e) => setScope(e.target.value)
    container.querySelector('#archiveDept').onchange = (e) => {
      department = e.target.value
      page = 0
      results()
    }
    container.querySelector('#archiveBay').onchange = (e) => {
      ref = e.target.value
      page = 0
      results()
    }
    results()
  }
  function setScope(k) {
    scope = k
    ref = ''
    page = 0
    list()
  }
  async function results() {
    const token = ++request
    if (isBroad(scope) && !data.extra) {
      container.querySelector('#arRows').innerHTML =
        '<div class="ar-empty">' + t('正在读取全馆目录…', 'Opening the full catalogue…') + '</div>'
      try {
        data.extra = await supplement(guide)
      } catch (e) {
        if (visible() && token === request)
          container.querySelector('#arRows').innerHTML =
            '<div class="ar-empty">' +
            t('暂时无法读取馆藏。', 'Catalogue unavailable.') +
            button('retryarchive', t('重试', 'Retry'), 'secondary') +
            '</div>'
        return
      }
    }
    if (token !== request || !visible()) return
    result = searchEntries(data, scope, ref, query, department, illustrated, access)
    renderPage()
  }
  // Returning to a two-sided case keeps the side used to open the archive.
  function destination(z, c, item, css) {
    if (c && c.ref === openedFace?.ref) c = openedFace
    if (item) return button('case:' + item.ark, icon('nav', 16) + t('前往作品', 'Visit exhibit'), css)
    if (c && c.zone === z) return button('case:' + c.id, icon('walk', 16) + t('前往展柜', 'Visit case'), css)
    return button(
      'room:' + z.key,
      icon('walk', 16) +
        (css === 'primary' ? t('前往展厅', 'Visit gallery') : t('进入此厅', 'Enter gallery')),
      css,
    )
  }
  function renderPage() {
    const max = Math.max(1, Math.ceil(result.length / recordsPerPage))
    page = Math.max(0, Math.min(page, max - 1))
    const start = page * recordsPerPage
    const el = container.querySelector('#arRows')
    el.innerHTML =
      result
        .slice(start, start + recordsPerPage)
        .map((w, i) => {
          const z = currentZone(w),
            tag = displayBay(w.current?.location || w.place.location, t)
          const info = [
            w.current?.location === 'non exposé'
              ? ''
              : z?.n
                ? code(z)
                : earlyNewUpdates.changed[w.ark] || campanaUpdates[w.ark]
                  ? ''
                  : heading(w.place),
            tag,
          ]
            .filter(Boolean)
            .join(' · ')
          const meta = [widthLimit(artistName(w), 70), labelFor(w)].filter(Boolean).join(' · ')
          const tile =
            caseImages[w.ark] || roomImages[w.ark]
              ? '<img loading="lazy" alt="" src="' +
                asset(
                  caseViews[w.ark]?.[0].file.endsWith('-detail')
                    ? '/views/' + w.ark + '-detail.jpg'
                    : '/objects/' + w.ark + '.jpg',
                ) +
                '">'
              : w.selection
                ? '<img loading="lazy" alt="" src="' + asset('/art/' + w.selection.id + 's.jpg') + '">'
                : icon(w.images?.length || w.imageCount || campanaViews[w.ark]?.length ? 'book' : 'info', 18)
          return button(
            'record:' + (i + start),
            '<span class="ar-thumb">' +
              tile +
              '</span><span class="ar-heading"><strong>' +
              esc(localName(w)) +
              '</strong><small>' +
              esc(meta) +
              '</small></span><span class="ar-number">' +
              esc(w.current?.inv || w.inv || w.ark) +
              '</span><span class="ar-case">' +
              esc(info) +
              '</span>' +
              icon('next', 16),
            'ar-row',
          )
        })
        .join('') ||
      '<div class="ar-empty">' +
        t('未找到匹配的档案。', 'No matching records.') +
        button('cleararchive', t('重置搜索', 'Reset search'), 'secondary') +
        '</div>'
    el.scrollTop = 0
    const pager = (dir, tag, disabled) =>
      '<button ' +
      (disabled ? 'disabled' : '') +
      ' data-do="archivepage:' +
      dir +
      '">' +
      icon(tag, 18) +
      '</button>'
    const cabinet = craftReadingCases.find((c) => c.ref === Number(ref) && c.zone.key === scope)
    container.querySelector('#arPages').innerHTML =
      '<span>' +
      num(result.length) +
      t(' 条记录', ' records') +
      '</span>' +
      (hasAlbum(cabinet?.id)
        ? button('installation:' + cabinet.id, t('展柜实景', 'Case photos'), 'ar-go')
        : '') +
      (galleryKey(scope) ? destination(byKey(scope), caseByRef(ref), null, 'ar-go') : '') +
      '<div>' +
      pager(-1, 'prev', !page) +
      (page + 1) +
      ' / ' +
      num(max) +
      pager(1, 'next', page + 1 === max) +
      '</div>'
  }
  async function detail() {
    clearTimeout(timer)
    const token = ++request,
      row = result[selected]
    container.parentElement.classList.add('record-mode')
    container.innerHTML = '<div class="ar-empty">' + t('正在打开藏品…', 'Opening record…') + '</div>'
    let w
    try {
      const source =
        row === data.writingBox
          ? writingBox
          : row.ark === otherVase.arkId
            ? otherVase
            : await original(row.ark)
      if (token !== request || !visible()) return
      const notice = kingdomUpdates.changed[row.ark]?.notice
      w = enrich(row, notice ? { ...source, ...notice } : source)
    } catch (e) {
      if (token === request && visible())
        container.innerHTML =
          '<div class="ar-empty">' +
          t('暂时无法打开藏品。', 'Record unavailable.') +
          button('archiveback', t('返回结果', 'Back to results'), 'secondary') +
          button('retrydetail', t('重试', 'Retry'), 'secondary') +
          '</div>'
      return
    }
    const z = currentZone(w),
      featured = w.selection
    const link = root + 'en/ark:/53355/' + w.ark
    const cached = caseImages[w.ark] || roomImages[w.ark]
    const i = cached?.[2] || 0
    const denonPhotos =
      featured?.ramesside ||
      featured?.amun ||
      featured?.salt ||
      featured?.amarna ||
      featured?.earlyNew ||
      featured?.middle ||
      featured?.kingdom ||
      featured?.thinite ||
      featured?.naqada ||
      featured?.marie632 ||
      featured?.louisXVI ||
      featured?.turkish ||
      featured?.grog ||
      featured?.boudoir ||
      featured?.antoinette ||
      featured?.weill ||
      featured?.guerrand ||
      featured?.auguste ||
      featured?.schlichting ||
      featured?.chevreuse ||
      featured?.luynes ||
      featured?.riahiTea ||
      featured?.porcelain ||
      featured?.breteuil ||
      featured?.rothschild ||
      featured?.piranesi ||
      featured?.abondant ||
      featured?.louis614 ||
      featured?.cabinet613 ||
      featured?.green612 ||
      featured?.oeben ||
      featured?.queen610 ||
      featured?.landau ||
      featured?.histoire ||
      featured?.louis ||
      featured?.bavaria ||
      featured?.cressent ||
      featured?.niarchos ||
      featured?.chagoury ||
      featured?.dange ||
      featured?.camondo ||
      featured?.pavillon ||
      featured?.midi ||
      featured?.lower ||
      featured?.michel ||
      featured?.manege ||
      featured?.sculpture ||
      featured?.greek ||
      featured?.mars ||
      featured?.gate ||
      [
        '325',
        '327',
        '328',
        '333',
        '334',
        '335',
        '336',
        '337',
        '338',
        '339',
        '340',
        '341',
        '342',
        '343',
        '344',
        '345',
        '346',
        '348',
        '700',
        '701',
        '702',
        '703',
        '704',
        '706',
        '707',
        '708',
        '712',
        '713',
        '714',
        '715',
        '661',
        '709',
        '710',
        '716',
        '717',
        '718',
        '719',
      ].includes(featured?.n)
    const angles =
      (featured && !featured.zone) ||
      featured?.babylon ||
      featured?.akkad ||
      featured?.assyria ||
      featured?.n === '229' ||
      denonPhotos
        ? [featured]
        : featured?.susa
          ? [featured, ...featured.other]
          : []
    // All current views in 601–603 are local. A small and large
    // rendition of the same museum negative share the same plate key.
    const plate = (url) => url.replace(/\/(?:small|large|original)\//, '/')
    const localPlates = [
      '1_70',
      '1_71',
      '1_72',
      '1_97',
      '1_100',
      '1_101',
      '1_102',
      '1_103',
      '1_104',
    ].includes(w.place?.key)
      ? new Set(
          [featured?.source || updatedCovers[w.ark]?.[0], ...(caseViews[w.ark] || []).map((v) => v.source)]
            .filter(Boolean)
            .map(plate),
        )
      : null
    const images = [
      ...(featured
        ? [
            {
              local: true,
              label: featured.susa ? featured.label : null,
              url: asset('/art/' + featured.id + '.jpg'),
              credit: featured.credit + ' · ' + featured.lic,
            },
          ]
        : []),
      ...(featured?.reverse
        ? [
            {
              local: true,
              reverse: true,
              label: featured.slate ? ['背面高清图', 'High resolution reverse'] : null,
              url: asset('/art/' + featured.id + 'r.jpg'),
              credit: featured.reverse.credit + ' · ' + featured.lic,
            },
          ]
        : []),
      ...angles.slice(1).map((v) => ({
        local: true,
        source: v.source,
        label: v.label,
        credit: v.credit + ' · ' + featured.lic,
        url: asset('/art/' + v.file + '.jpg'),
      })),
      ...(updatedCovers[w.ark] ? [updatedCovers[w.ark], ...w.images] : w.images)
        // Cross-listed dials, see research/632-dials.csv. Keep the correct
        // photograph with each object and both historical comparisons.
        .filter(
          ([url]) =>
            !(w.ark === 'cl010098662' && url.endsWith('/0001269011_OG.JPG')) &&
            !(w.ark === 'cl010098663' && url.endsWith('/0001269015_OG.JPG')),
        )
        // The 2026 notices reassign plate 824845 to Br 5665.
        .filter(([url]) => w.ark !== 'cl010258501' || !url.endsWith('/0000824845_OG.JPG'))
        .filter(
          ([url]) =>
            !angles.some((v) => v.source.endsWith(url)) &&
            !(
              (featured?.stele || featured?.slate) &&
              [featured, featured.reverse].some((v) => v.source.endsWith(url))
            ),
        )
        .map(([url, credit, type], index) =>
          cached && index === i
            ? {
                url: asset('/objects/' + w.ark + '.jpg'),
                credit,
                type,
                source: url,
                local: true,
                label:
                  ['1_133', '1_113', '1_114', '1_115', '1_117', '1_129', '1_130'].includes(w.place.key) &&
                  /\/cache\/(small|medium)\//.test(url)
                    ? ['离线预览', 'Offline preview']
                    : caseViews[w.ark]?.[0].file.endsWith('-detail')
                      ? ['整串项链', 'Entire necklace']
                      : null,
              }
            : { url, credit, type },
        ),
    ]
    if (cached && w.place.key === '1_82' && !featured) {
      // Keep the local /small/ plate first. The original is fetched
      // only if the visitor explicitly selects the full-size photograph.
      const original = images[i].source
      images[i].label = ['离线预览', 'Offline preview']
      if (!images.some((v) => v.url === original))
        images.splice(i + 1, 0, {
          url: original,
          credit: images[i].credit,
          type: images[i].type,
          label: ['馆方原图', 'Museum photograph'],
        })
    }
    if (localPlates)
      for (let j = images.length - 1; j >= 0; j--) {
        if (!images[j].local && localPlates.has(plate(images[j].url))) images.splice(j, 1)
      }
    if (cached && i !== 0) images.unshift(...images.splice(i, 1))
    for (const v of caseViews[w.ark] || []) {
      const old = images.findIndex((im) => !im.local && im.url === v.source)
      if (old >= 0) images.splice(old, 1)
      images.push({
        ...v,
        local: true,
        url: asset((v.roomPhoto ? '/rooms/' : '/views/') + v.file + '.jpg'),
      })
    }
    // Keep supplementary views after the dated snapshot. They follow
    // the same opt-in remote image flow, never requesting on entry.
    for (const view of campanaViews[w.ark] ||
      saltUpdates.more[w.ark] ||
      earlyNewUpdates.more[w.ark] ||
      middleUpdates.more[w.ark] ||
      kingdomUpdates.more[w.ark] ||
      thiniteUpdates.more[w.ark] ||
      viscontiPhotos[w.ark] ||
      courtExtras[w.ark] ||
      craftReadings[w.ark]?.images ||
      []) {
      if (!images.some((image) => (image.source || image.url) === view.url)) images.push(view)
    }
    if (w.ark === otherVase.arkId)
      images.push({
        local: true,
        source: weillZone.img,
        url: asset('/rooms/' + weillZone.id + '.jpg'),
        label: ['成对陈列', 'The pair on display'],
        credit: weillZone.credit,
      })
    // A close-up can identify the selected piece more clearly than a group plate.
    const lead = images.findIndex((v) => v.local && v.lead)
    if (lead > 0) {
      images[0].label = ['藏宝罐与出土器物', 'The jar and its contents']
      images.unshift(...images.splice(lead, 1))
    }
    const file = images[photo]
    const changed = featured && snapshot[w.ark].room !== w.place.room
    const step = (amount, tag) =>
      button(
        'archivestep:' + amount,
        icon(tag, 19),
        '',
        amount < 0 ? t('上一件', 'Previous') : t('下一件', 'Next'),
      )
    const pair = (k, s) => (s ? '<div><dt>' + k + '</dt><dd>' + esc(s) + '</dd></div>' : '')
    const measures = featured?.measuredCm
      ? dimensionsLabel(featured, t)
      : featured && (featured.height || featured.length || featured.width)
        ? [featured.height || featured.length, featured.width, featured.depth]
            .filter(Boolean)
            .map((x) => +(x * 100).toFixed(2))
            .join(' × ') + ' cm'
        : w.dims.map(([name, value]) => dimensionLabel(name, tr) + ' ' + value).join(' · ')
    const sublocation = displayBay(w.current?.location || w.place.location, t)
    const marker = [
      w.current?.location === 'non exposé'
        ? ''
        : z
          ? formatRoom(z)
          : earlyNewUpdates.changed[w.ark] || campanaUpdates[w.ark]
            ? ''
            : heading(w.place),
      sublocation,
    ]
      .filter(Boolean)
      .join(' · ')
    const caption = artistName(w)
    const action = featured?.wall
      ? button(
          'visit:' + featured.id,
          icon('nav', 16) +
            (changed ? t('前往馆内陈列', 'View in the virtual museum') : t('前往作品', 'Visit exhibit')),
          'primary',
        )
      : z && w.current?.location !== 'non exposé'
        ? destination(z, caseByRef(w.ref), w.item, 'primary')
        : ''
    container.parentElement.classList.add('record-mode')
    container.innerHTML =
      '<div class="ar-back">' +
      button(
        'archiveback',
        icon('prev', 16) + (reading ? t('返回实景', 'Back to photograph') : t('返回结果', 'Back to results')),
      ) +
      '<small>' +
      num(selected + 1) +
      ' / ' +
      num(result.length) +
      '</small>' +
      step(-1, 'prev') +
      step(1, 'next') +
      '</div>' +
      '<div class="artbody"><div class="viewer"><div id="stage"><img draggable="false" alt=""></div><div class="ar-status"></div>' +
      '<div class="zoom glass" hidden>' +
      button('arzoom:out', icon('out')) +
      '<output id="percent">100%</output>' +
      button('arzoom:in', icon('in')) +
      button('arzoom:reset', icon('reset', 18)) +
      button('arzoom:wide', icon('expand', 17), '', t('放大或还原', 'Expand or restore')) +
      '</div></div>' +
      '<aside><div class="eyebrow">' +
      esc(marker) +
      '</div><h2>' +
      esc(localName(w)) +
      '</h2>' +
      (caption ? '<h3>' + esc(caption) + '</h3>' : '') +
      '<p class="ar-meta">' +
      esc(featured ? tr(featured.date) + ' · ' + tr(featured.medium) : labelFor(w)) +
      '</p>' +
      '<p class="ar-intro">' +
      esc(
        w.item
          ? tr(w.item.description)
          : caseTitle(w.ark)
            ? tr(caseNote(w))
            : featured
              ? tr(featured.description)
              : introduction(w, t, tr),
      ) +
      '</p>' +
      '<div class="ar-actions">' +
      (!reading && byObject.has(w.ark)
        ? button('installation:' + byObject.get(w.ark), t('查看展位实景', 'Find in photograph'), 'ar-go')
        : '') +
      action +
      (kingdomUpdates.parts[w.ark]
        ? button(
            'archive:' + kingdomUpdates.parts[w.ark],
            t('查看关联馆藏与图片', 'View related record and photographs'),
            'ar-go',
          )
        : '') +
      (featured ? button('art:' + featured.id, t('精选导读', 'Featured work'), 'ar-go') : '') +
      '</div>' +
      '<dl>' +
      pair(t('馆藏号', 'Inventory'), w.current?.inv || w.inv) +
      pair(t('馆藏部门', 'Collection'), tr(w.group)) +
      (w.ark === otherVase.arkId ? pair(t('馆藏档案更新', 'Record updated'), otherVase['modified ']) : '') +
      pair(
        campanaBays[z?.n] ? t('2025 年 6 月陈列', 'June 2025 display') : t('位置', 'Location'),
        w.place.key === '-'
          ? heading(w.place)
          : w.current?.location === 'non exposé'
            ? t('未展出', 'Not on display')
            : w.current?.location || w.place.location,
      ) +
      (campanaUpdates[w.ark] || middleUpdates.changed[w.ark] ||
      ((earlyNewUpdates.changed[w.ark] || amunUpdates.changed[w.ark]) &&
        w.current.location !== w.place.location)
        ? pair(t('2025 年 6 月陈列', 'June 2025 display'), w.place.location)
        : '') +
      (w.current ? pair(t('馆藏档案更新', 'Record updated'), w.current.date) : '') +
      (['cl010023884', 'cl010023886'].includes(w.ark)
        ? pair(t('陈列状态', 'Display status'), t('2026 年 7 月 · 未展出', 'July 2026 · Not on display'))
        : '') +
      pair(t('尺寸', 'Size'), measures) +
      (featured
        ? ''
        : pair(t('年代', 'Period'), w.period) +
          pair(t('制作地', 'Origin'), w.origin) +
          pair(t('材质与技法', 'Materials and techniques'), w.material)) +
      '</dl>' +
      (w.note || featured
        ? '<details><summary>' +
          t('法文介绍', 'In French') +
          '</summary><p>' +
          esc(w.title) +
          '</p><p>' +
          esc(w.note) +
          '</p></details>'
        : '') +
      historicalText(w.source, t, esc) +
      '<div class="ar-credit">' +
      (kingdomUpdates.parts[w.ark]
        ? esc(w.ark)
        : linked(link, t('卢浮宫馆藏档案', 'Musée du Louvre') + ' · ' + w.ark)) +
      (file
        ? '<br>' +
          esc(file.credit) +
          '<br>' +
          (file.local
            ? linked(
                file.source || (file.reverse ? featured.reverse.source : featured.source),
                t('图片出处', 'Image source'),
              )
            : linked(file.url, t('馆方原图', 'Museum image')))
        : '') +
      '</div></aside></div>' +
      '<footer><small>' +
      t('作品图像', 'Images') +
      '</small><div class="ar-views">' +
      ((featured && (!featured.zone || denonPhotos) && images.length > 1) || [116, 304].includes(featured?.id)
        ? photoChooser(images, photo, 'archivephoto', button, tr, t, icon)
        : images
            .map((im, i) =>
              button(
                'archivephoto:' + i,
                im.label
                  ? tr(im.label)
                  : im.reverse
                    ? t('背面', 'Reverse')
                    : im.local
                      ? cached && Math.max(...cached) < 1000
                        ? t('馆图', 'Photograph')
                        : t('高清图', 'High resolution')
                      : t('馆图 ', 'View ') +
                        (i +
                          1 -
                          Number(!!featured) -
                          Number(!!featured?.reverse) -
                          (featured?.other?.length || 0)),
                i === photo ? 'active' : '',
              ),
            )
            .join('')) +
      '</div></footer>'
    const views = container.querySelector('.ar-views')
    bindChooser(container, (i) => handle('archivephoto', i))
    const current = views.querySelector('.active')
    if (current && !views.querySelector('.photo-select'))
      views.scrollTop = current.offsetTop - views.offsetTop
    const status = container.querySelector('.ar-status'),
      img = container.querySelector('#stage img')
    function loadImage() {
      status.textContent = t('载入图片…', 'Loading image…')
      img.referrerPolicy = 'no-referrer'
      img.onload = () => {
        if (!img.isConnected) return
        status.hidden = true
        img.alt = localName(w)
        zoom = viewer({
          pixels: [img.naturalWidth, img.naturalHeight],
          external: true,
        })
        container.querySelector('.zoom').hidden = false
      }
      img.onerror = () => {
        if (img.isConnected)
          status.innerHTML =
            t('暂时无法读取馆方图片。', 'Museum image unavailable.') +
            '<br>' +
            linked(link, t('查看馆方档案', 'Open museum record'))
      }
      img.src = file.url
    }
    if (!file)
      status.innerHTML =
        t('此条记录没有附图。', 'No photograph in this record.') +
        '<br>' +
        linked(link, t('查看馆方档案', 'Open museum record'))
    else if (file.local) loadImage()
    else {
      status.innerHTML =
        icon('book', 32) +
        '<p>' +
        t('馆方图片需联网查看', 'Museum photographs require an internet connection') +
        '</p>' +
        button('arload', t('载入馆方图片', 'Load museum image'), 'primary') +
        '<p>' +
        esc(file.credit) +
        '</p>'
      status.querySelector('button').onclick = loadImage
    }
  }
  function openAlbum(id, ark, fromGuide = false) {
    clearTimeout(timer)
    const c = catalogueCase(id)
    const records = data.rows.filter((w) => w.ref === c.ref)
    returnTo = { result, selected, photo, fromGuide }
    const back = fromGuide
      ? ['展厅实景', 'Gallery photos']
      : ark
        ? ['作品档案', 'Object record']
        : ['展柜目录', 'Case records']
    album = caseAlbum({
      id,
      ark,
      get back() {
        return tr(back)
      },
      records,
      t,
      tr,
      esc,
      button,
      icon,
      linked,
    })
    const byArk = new Map(records.map((w) => [w.ark, w]))
    returnTo.byArk = byArk
    showAlbum()
  }
  function showAlbum() {
    ++request
    container.parentElement.classList.remove('wide', 'record-mode')
    album.render(container)
  }
  function closeAlbum() {
    if (reading) {
      album.resume(result[selected].ark)
      reading = false
      showAlbum()
      return
    }
    album.unmount()
    album = null
    const { fromGuide, ...state } = returnTo
    returnTo = null
    result = state.result
    selected = state.selected
    photo = state.photo
    if (fromGuide) backToPhoto()
    else if (selected !== undefined) detail()
    else list()
  }
  function handle(a, arg) {
    if (a === 'installation') openAlbum(arg, selected === undefined ? undefined : result[selected].ark)
    else if (a === 'archiveback' && album) closeAlbum()
    else if (a === 'plateread' && album) {
      album.unmount()
      reading = true
      result = album.keys.map((key) => returnTo.byArk.get(key))
      selected = album.keys.indexOf(album.ark)
      photo = 0
      detail()
    } else if (album && !reading && album.handle(a, arg)) return true
    else if (a === 'retrydetail') detail()
    else if (a === 'retryarchive') results()
    else if (a === 'scope') setScope(arg)
    else if (a === 'archivepage') {
      page += Number(arg)
      renderPage()
    } else if (a === 'cleararchive') {
      illustrated = false
      access = ''
      department = ''
      query = ''
      ref = ''
      page = 0
      list()
    } else if (a === 'record') {
      selected = +arg
      photo = 0
      detail()
    } else if (a === 'archiveback') {
      page = Math.floor(selected / recordsPerPage)
      list()
    } else if (a === 'archivestep') {
      selected = (selected + +arg + result.length) % result.length
      photo = 0
      detail()
    } else if (a === 'archivephoto') {
      photo = +arg
      detail()
    } else if (a === 'arzoom') {
      if (arg === 'wide') container.parentElement.classList.toggle('wide')
      else zoom?.action(arg)
    } else if (a !== 'arload') return false
    return true
  }
  return {
    begin,
    header,
    mount,
    handle,
    unmount: () => album?.unmount(),
    direct: () => !album && direct,
    active: () => visible() && (!!album || selected !== undefined),
  }
}
