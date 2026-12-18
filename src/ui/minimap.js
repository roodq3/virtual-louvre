import { studyFixtures, studyRoom } from '../rooms/islam/islamStudies.js'
import { deckId, deckPieces, deckOrigin } from '../rooms/visconti/viscontiDeck.js'
import { physicalWalls } from '../rooms/apollo/apollo.js'
import { unit } from '../core/palace.js'
import { exhibits, room } from '../catalog/gallery.js'
import { cabinets } from '../shared/cabinets.js'
import { doors } from '../core/visit.js'

// Rasterise the plan once per level. The moving inset only samples a small
// rectangle from it, independently of the WebGL drawing buffer.
const plans = new Map()
function cachedPlan(floor) {
  if (plans.has(floor)) return plans.get(floor)
  const tex = document.createElement('canvas')
  tex.width = 950 * 3
  tex.height = 478 * 3
  const c = tex.getContext('2d')
  c.scale(3, 3)
  c.fillStyle = '#66737c'
  const path = new Path2D()
  for (const a of physicalWalls(floor)) {
    path.moveTo(a[0], a[1])
    for (let i = 2; i < a.length; i += 2) path.lineTo(a[i], a[i + 1])
    path.closePath()
  }
  c.fill(path, 'evenodd')
  c.lineWidth = 0.45
  c.strokeStyle = '#afbac3'
  c.stroke(path)
  plans.set(floor, tex)
  return tex
}
export function drawInset(canvas, p) {
  const c = canvas.getContext('2d')
  const scale =
    p.floor === null ? 6.5 : studyRoom(p.zone) ? 15 : cabinets.some((b) => b.zone === p.zone) ? 15 : 3.2
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.clearRect(0, 0, canvas.width, canvas.height)
  c.translate(180, 120)
  c.save()
  c.scale(scale, scale)
  c.translate(-p.x, -p.z)
  if (p.floor === null) {
    c.fillStyle = '#68727b'
    c.fillRect(-room.halfWidth, room.back, room.halfWidth * 2, room.front - room.back)
    c.fillStyle = '#171d24'
    c.fillRect(-room.screen, -room.depth, 2 * room.screen, room.depth)
  } else {
    const w = 360 / scale,
      h = 240 / scale,
      k = 3 / unit
    c.drawImage(
      cachedPlan(p.floor),
      (p.x - w / 2) * k,
      (p.z - h / 2) * k,
      w * k,
      h * k,
      p.x - w / 2,
      p.z - h / 2,
      w,
      h,
    )
    const location = studyRoom(p.zone)
    if (location) {
      c.save()
      c.translate(...location.origin)
      for (const [x, z, w, d, yaw] of studyFixtures(p.zone)) {
        c.save()
        c.translate(x, z)
        c.rotate(-yaw)
        c.fillStyle = '#2b3948'
        c.fillRect(-w / 2, -d / 2, w, d)
        c.fillStyle = '#e2c389'
        c.fillRect(-w / 2, -0.055, w, 0.11)
        c.restore()
      }
      c.restore()
    }
    if (p.zone?.id === deckId) {
      c.save()
      c.translate(deckOrigin[0] * unit, deckOrigin[1] * unit)
      c.fillStyle = '#66737c'
      c.fillRect(9.65, -1.48, 24.55, 10.55)
      c.fillStyle = '#202831'
      c.fillRect(10.14, 2.615, 22.118, 8.846)
      c.fillStyle = '#334555'
      for (const [x, z, w, d, angle = 0] of deckPieces) {
        c.save()
        c.translate(x, z)
        c.rotate(-angle)
        c.fillRect(-w / 2, -d / 2, w, d)
        c.restore()
      }
      c.restore()
    }
  }
  c.fillStyle = '#ffd382'
  for (const w of exhibits)
    if ((w.zone?.level ?? null) === p.floor && !(p.zone?.id === deckId && w.n === '186')) {
      c.beginPath()
      c.arc(w.x, w.z, 4 / scale, 0, Math.PI * 2)
      c.fill()
    }
  if (p.floor === 0)
    for (const a of cabinets) {
      c.save()
      c.translate(a.x, a.z)
      c.rotate(-a.angle)
      c.fillRect(-a.width / 2, -a.depth, a.width, a.depth)
      c.restore()
    }
  for (const d of doors)
    if (d.floor === p.floor && (!d.from || d.from === p.zone?.id)) {
      c.fillStyle = '#131f29'
      c.strokeStyle = '#88e5fc'
      c.lineWidth = 3 / scale
      const r = 6.5 / scale
      c.fillRect(d.x - r, d.y - r, r * 2, r * 2)
      c.strokeRect(d.x - r, d.y - r, r * 2, r * 2)
    }
  c.restore()
  c.rotate(-p.yaw)
  c.beginPath()
  c.moveTo(0, 0)
  c.lineTo(-36, -62)
  c.lineTo(36, -62)
  c.closePath()
  const beam = c.createLinearGradient(0, 0, 0, -62)
  beam.addColorStop(0, '#fff9')
  beam.addColorStop(1, '#fff0')
  c.fillStyle = beam
  c.fill()
  c.beginPath()
  c.moveTo(0, -15)
  c.lineTo(11, 10)
  c.lineTo(0, 6)
  c.lineTo(-11, 10)
  c.closePath()
  c.fillStyle = '#ffffff'
  c.strokeStyle = '#26374d'
  c.lineWidth = 2.8
  c.stroke()
  c.fill()
}
