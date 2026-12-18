import bays from './campanaBays.json' with { type: 'json' }
import photographs from './campanaPhotos.json' with { type: 'json' }

// In plan units. South of the wall returns the passage is continuous.
// West, east, north, passage limits, and north opening where present.
export const campanaPlan = {
  651: [894.2, 908.8, 353, 893.6, 908.8, 897.6, 902],
  652: [875.8, 892.8, 353, 875.4, 893.6],
  653: [861.2, 874.6, 353, 860.4, 875.4],
  654: [847.4, 860, 356.8, 844.6, 860.4],
  655: [819.2, 841.6, 356.8, 816.2, 844.6, 827.8, 833],
  656: [800.8, 813.4, 356.8, 800.4, 816.2],
  657: [787, 799.4, 353, 786.6, 800.4],
  658: [767.6, 785.8, 353, 767.2, 786.6],
  659: [747, 766.4, 353, 747, 767.2, 756, 760.4],
}
// [Campana room, north gallery, axis, south approach, north approach,
//  north face of the wall]. Portal limits are in museum map coordinates.
// Access is a virtual transfer. A shared SVG edge does not imply an open door.
export const campanaTransfers = [
  [651, 641, 899.8, 354.1, 350.3, 351.52],
  [655, 645, 830.4, 357.9, 351.8, 353.1],
  [659, 649, 758.2, 354.1, 350.3, 351.48],
]
export const campanaNames = Object.fromEntries(
  ['V', 'IV', 'III', 'II', 'I', 'D', 'C', 'B', 'A'].map((suffix, i) => [
    651 + i,
    ['坎帕纳长廊 ' + suffix, 'Campana Gallery ' + suffix],
  ]),
)
export const campanaPhotos = photographs
export const campanaBays = bays
const kinds = {
  murale: ['壁柜', 'Wall case'],
  centrale: ['中央柜', 'Central case'],
  isolée: ['独立柜', 'Freestanding case'],
  encastrée: ['嵌入柜', 'Built-in case'],
  "d'angle": ['转角柜', 'Corner case'],
  plate: ['平柜', 'Flat case'],
  'entre les salles 655 et 656': ['655–656 厅间展柜', 'Case between 655 and 656'],
}
export function campanaBay(place, t) {
  if (!place) return t('厅内未分柜', 'Gallery only')
  if (place === 'Accès réservé') return t('限制进入区', 'Restricted access')
  if (place === 'Hors vitrine') return t('柜外陈列', 'Outside cases')
  const cabinet = place.match(/^Armoire (\d+)(?:\s*, Etagère (\d+))?$/)
  if (cabinet)
    return (
      t('陈列柜 ', 'Cabinet ') +
      cabinet[1] +
      (cabinet[2] ? t(' · 第 ' + cabinet[2] + ' 层', ' · Shelf ' + cabinet[2]) : '')
    )
  const m = place.match(/^Vitrine (\d+(?: [AB])?) (.+)$/)
  return m && kinds[m[2]] ? t(...kinds[m[2]]) + ' ' + m[1] : place
}
export function campanaSelection(key) {
  const m = /^campana(65[1-9])_(\d+)$/.exec(key)
  if (m && bays[m[1]].some(([id]) => id === +m[2])) return { n: m[1], ref: m[2] }
}
// Placement of the virtual photo reader is independent of the position
// of the object in the dated installation. Only the photograph carries pins.
export function campanaEntry(n) {
  const [west, east, north, , , , opening] = campanaPlan[n]
  const middle = ((opening || west) + east) / 2
  if (String(n) === '651') return [901.6, 362.18, -Math.atan2(0.775, 2.171), -0.058]
  // Aim at the runners on Cp 190, with both shelves in view.
  if (String(n) === '652') return [middle - 0.05, north + 4.54, -Math.atan2(0.2125, 2.476), -0.117]
  // The three views look into the cases from the continuous south aisle.
  if (String(n) === '653') return [865.03, 361.73, -Math.atan2(0.45, 1.965), -0.19]
  if (String(n) === '654') return [851.13, 364.78, -Math.atan2(0.317, 2.164), -0.029]
  if (String(n) === '655') return [834.12, 365.02, -Math.atan2(0.648, 2.218), -0.232]
  return [middle - 2.45, north + 7.08, -Math.atan2(2.45, 6.65), 0.068]
}
