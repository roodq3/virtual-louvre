import { campanaNames } from '../rooms/campana/campana.js'
import { fitBreteuil } from '../rooms/breteuil/breteuilPlan.js'
import { fitRothschild } from '../rooms/rothschild/rothschildPlan.js'
import { fitPiranesi } from '../rooms/piranesi/piranesiPlan.js'
import { fitAbondant } from '../rooms/abondant/abondantPlan.js'
import { fitVestibule } from '../rooms/vestibule/vestibulePlan.js'
import { fitItalianLevel } from '../rooms/italian/italian.js'
import { fitCourt, visitorLevel } from '../rooms/visconti/visconti.js'
import { names } from '../ui/names.js'
import data from './levels.json' with { type: 'json' }
export const unit = 0.65
import { fitPartition } from '../rooms/lebrun/lebrun.js'
import { openSusiana } from '../rooms/susa-region/susiana.js'
export const levels = {
  ...data,
  1: fitBreteuil(fitRothschild(fitPiranesi(fitAbondant(fitVestibule(fitItalianLevel(data[1])))))),
  [-1]: fitCourt(data[-1]),
  0: openSusiana(data[0]),
  2: fitPartition(data[2]),
}
export const hall = {
  id: 'napoleon',
  n: '',
  title: 'Hall Napoléon',
  wing: 'Louvre',
  level: -2,
  at: [531, 253.5],
  dept: 'Services',
  key: 'hall',
  poly: [],
}
export const zones = [hall]
for (const [level, f] of Object.entries(levels)) {
  f.zones.forEach((z, i) => {
    z.key = level + '_' + (i + 1)
    z.level = +level
    z.index = i + 1
    zones.push(z)
  })
}
export const byKey = (k) => zones.find((z) => z.key === k)
export const findRoom = (n, level = ['338', '291611'].includes(String(n)) ? -1 : undefined) =>
  zones.find(
    (z) =>
      (z.n === String(n) || z.id === String(n) || (z.id === '296708' && /^227\s*bis$/i.test(n))) &&
      (level == null || z.level === level || visitorLevel(z) === level),
  )
export const states = findRoom(711)
export const onFloor = (z) => Math.max(-1, z.level)
export const wings = {
  Denon: ['德农馆', 'Denon'],
  Sully: ['叙利馆', 'Sully'],
  Richelieu: ['黎塞留馆', 'Richelieu'],
  Louvre: ['卢浮宫', 'Louvre'],
}
export const guidePlan = 'https://api-www.louvre.fr/sites/default/files/2026-05/2026-05_Plan_Louvre_EN.pdf'
const departments = {
  Continents: ['五大洲画廊', 'Gallery of Five Continents'],
  Peintures: ['绘画', 'Paintings'],
  AE: ['古埃及文物', 'Egyptian Antiquities'],
  AO: ['古代近东文物', 'Near Eastern Antiquities'],
  AGER: ['希腊、伊特鲁里亚与罗马', 'Greek, Etruscan & Roman'],
  OA: ['装饰艺术', 'Decorative Arts'],
  Sculptures: ['雕塑', 'Sculptures'],
  AGERSculpt: ['古典雕塑', 'Classical sculpture'],
  AI: ['伊斯兰艺术', 'Islamic Art'],
  ArtsOrient: ['东方艺术', 'Eastern Art'],
  Horloge: ['卢浮宫历史', 'History of the Louvre'],
  PG: ['小画廊', 'Petite Galerie'],
  Dessins: ['素描与版画', 'Prints & Drawings'],
  Services: ['楼梯与通道', 'Passage'],
}
const landmarks = {
  ...campanaNames,
  102: ['马利庭院', 'Cour Marly'],
  105: ['皮热庭院', 'Cour Puget'],
  133: ['中世纪护城河', 'Medieval moat'],
  135: ['中世纪主塔', 'Medieval keep'],
  160: ['多纳泰罗长廊', 'Galerie Donatello'],
  185: ['伊斯兰艺术', 'Islamic Art'],
  227: ['汉谟拉比法典厅', 'Hammurabi'],
  229: ['科尔萨巴德庭院', 'Cour Khorsabad'],
  338: ['狮身人面像地窖', 'Crypt of the Sphinx'],
  345: ['米洛的维纳斯厅', 'Venus de Milo'],
  403: ['米开朗基罗长廊', 'Galerie Michel-Ange'],
  544: ['拿破仑三世大客厅', 'Grand Salon'],
  548: ['拿破仑三世大餐厅', 'Grand Dining Room'],
  635: ['古埃及古王国', 'Old Kingdom'],
  700: ['莫利安厅', 'Salle Mollien'],
  701: ['德农厅', 'Salle Denon'],
  702: ['达鲁厅', 'Salle Daru'],
  703: ['胜利女神平台', 'Daru Landing'],
  705: ['阿波罗长廊', 'Galerie d’Apollon'],
  601: ['国王史厅', 'History of the King'],
  602: ['路易十四厅', 'Louis XIV Room'],
  603: ['巴伐利亚选侯书房', 'Study of the Elector of Bavaria'],
  604: ['夏尔·克雷桑厅', 'Charles Cressent'],
  707: ['迪沙泰尔厅', 'Salle Duchâtel'],
  710: ['大画廊', 'Grande Galerie'],
  711: ['国家厅', 'Salle des États'],
  712: ['大画廊', 'Grande Galerie'],
  801: ['美第奇长廊', 'Galerie Médicis'],
  825: ['普桑厅', 'Nicolas Poussin'],
  837: ['荷兰绘画', 'Dutch Paintings'],
  napoleon: ['拿破仑大厅', 'Hall Napoléon'],
  165205: ['达鲁楼梯下层', 'Daru Staircase'],
  197658: ['莫利安楼梯', 'Mollien Staircase'],
  199370: ['勒菲埃尔楼梯', 'Lefuel Staircase'],
  198807: ['勒菲埃尔楼梯', 'Lefuel Staircase'],
  165568: ['勒菲埃尔楼梯', 'Lefuel Staircase'],
}
export function label(z) {
  return (
    landmarks[z.id] ||
    names[z.id] ||
    names[z.n] ||
    landmarks[z.n] ||
    departments[z.dept] || [z.title, z.title]
  )
}
export const code = (z) => (z.id === '296708' ? '227 bis' : z.n || '◇')
export const locationURL = (z) =>
  z.dept === 'Continents'
    ? guidePlan
    : z.img
      ? 'https://collections.louvre.fr/en/recherche?location%5B0%5D=' + z.id
      : 'https://collections.louvre.fr/en/plan'
export function indexAt(raster, x, y) {
  const a = Math.floor((x / unit) * 5),
    b = Math.floor((y / unit) * 5)
  return a >= 0 && b >= 0 && a < 4750 && b < 2390 ? raster[b * 4750 + a] : 0
}
export function zoneAt(floor, raster, x, y) {
  const i = indexAt(raster, x, y)
  if (i === 249) return hall
  return levels[floor].zones[i - 1]
}
export function clear(raster, x, y, r = 0.275) {
  for (const [dx, dy] of offsets) if (!indexAt(raster, x + dx * r, y + dy * r)) return false
  return true
}
const offsets = [
  [0, 0],
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
  [0.71, 0.71],
  [-0.71, 0.71],
  [0.71, -0.71],
  [-0.71, -0.71],
]
export function section(z) {
  if (z === hall) return 'hall'
  if (['700', '701', '702'].includes(z.n)) return 'red'
  if (['710', '712', '716'].includes(z.n)) return 'long'
  if (['102', '105'].includes(z.n)) return 'court'
  if (z.n >= 538 && z.n <= 549) return 'salon'
  if (z.n >= 132 && z.n <= 137) return 'medieval'
  if (z.n === '345' || z.n === '703' || z.n === '338') return 'marble'
  if (z.dept === 'Peintures') return 'gallery'
  if (z.dept === 'OA') return 'decor'
  return 'stone'
}
