import { drop } from '../rooms/italian/italian.js'
import { room } from '../catalog/gallery.js'
const { halfWidth: W, front: F, back: B, depth: D, screen: S } = room
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const margin = 0.3
// Only the Italian gallery uses base as a level adjustment. The
// sculpture galleries already include pedestal height in world y.
export const elevation = (w) => w.y + (w.goya ? -drop : w.italian ? (w.base ?? 0) : 0)
export function allowed(x, z) {
  if (Math.abs(x) > W - 0.69 - margin) return false
  const north = Math.abs(x) < room.northOpening - margin
  const south = Math.abs(x) > 6.09 + margin
  if (z > F - margin - (south ? 0 : 0.7) || z < B + margin + (north ? 0 : 0.7)) return false
  if (Math.abs(x) < S + margin && z > -D - 0.64 - margin && z < margin + 0.12) return false
  return (x / 3.74) ** 2 + ((z - 0.4) / 1.47) ** 2 > 1
}
export class Visitor {
  constructor() {
    this.keys = new Set()
    this.go(room.spawn)
  }
  go([x, z, yaw, pitch]) {
    this.x = x
    this.z = z
    this.yaw = yaw
    this.pitch = pitch
    this.stop()
  }
  get pose() {
    return [this.x, this.z, this.yaw, this.pitch]
  }
  stop() {
    this.keys.clear()
    this.dx = 0
    this.dz = 0
  }
  look(dx, dy, sensitivity = 1) {
    // A count of relative movement is an angle, independent of render cadence.
    const radians = 0.0021 * sensitivity
    this.turn(dx * radians, dy * radians)
  }
  turn(x, y) {
    this.yaw -= x
    this.pitch = clamp(this.pitch - y, -Math.PI / 2 + 0.001, Math.PI / 2 - 0.001)
  }
  move(dt, speed) {
    const down = (k) => +this.keys.has(k)
    const side = down('KeyD') - down('KeyA'),
      forward = down('KeyW') - down('KeyS')
    const h = Math.hypot(forward, side) || 1
    const rate = (speed * (down('ShiftLeft') || down('ShiftRight') ? 4.65 : 2.52)) / h
    const c = Math.cos(this.yaw),
      s = Math.sin(this.yaw)
    this.dx = (c * side - s * forward) * rate
    this.dz = (-c * forward - s * side) * rate
    const rot = 1.32 * dt
    this.turn(rot * (down('ArrowRight') - down('ArrowLeft')), rot * (down('ArrowDown') - down('ArrowUp')))
    if (Math.hypot(this.dx, this.dz) < 0.004) return [...this.keys].some((key) => key.startsWith('Arrow'))
    const steps = Math.ceil((Math.hypot(this.dx, this.dz) * dt) / 0.05)
    for (let i = 0; i < steps; i++) {
      const x = this.x + (this.dx * dt) / steps,
        z = this.z + (this.dz * dt) / steps
      if ((this.clear || allowed)(x, this.z)) this.x = x
      if ((this.clear || allowed)(this.x, z)) this.z = z
    }
    return true
  }
}
// A segment crossing the island cannot target a work on its far side.
export function visible(p, w) {
  if ((p.floor ?? null) !== (w.zone?.level ?? null)) return false
  if (w.ramesside && p.zone && p.zone !== w.zone) return false
  if (w.chapel && p.zone && p.zone !== w.zone) return false
  if (w.ceiling && !w.glass) return p.zone === w.zone || !p.sight || p.sight(w)
  if (w.zone)
    return (
      ((w.study && w.k >= 2 && w.k !== 3) ||
        w.ceiling ||
        w.pavement ||
        w.n === '185' ||
        (w.lower && [1472, 1485, 1486, 1501, 1502].includes(w.id)) ||
        (w.michel && (w.id < 1444 || w.id > 1450)) ||
        (w.monument && w.bay === 0) ||
        (w.pergamon && w.id === 1713) ||
        (w.lagide && w.id === 1723) ||
        (w.melos && w.id === 114) ||
        w.athena ||
        w.boat ||
        w.ramesside ||
        w.kingdom ||
        w.amun ||
        w.salt ||
        w.amarna ||
        w.earlyNew ||
        w.middle ||
        w.thinite ||
        w.naqada ||
        w.marie632 ||
        w.louisXVI ||
        w.turkish ||
        w.grog ||
        w.boudoir ||
        w.antoinette ||
        w.weill ||
        w.guerrand ||
        w.auguste ||
        w.schlichting ||
        w.chevreuse ||
        w.luynes ||
        w.riahiTea ||
        w.porcelain ||
        w.breteuil ||
        w.rothschild ||
        w.piranesi ||
        w.abondant ||
        w.louis614 ||
        w.cabinet613 ||
        w.green612 ||
        w.oeben ||
        w.queen610 ||
        w.landau ||
        w.histoire ||
        w.louis ||
        w.bavaria ||
        w.cressent ||
        w.niarchos ||
        w.chagoury ||
        w.dange ||
        w.camondo ||
        w.pavillon ||
        w.midi ||
        w.northCourt ||
        w.templeModel ||
        w.scribe ||
        (w.field && (w.ref || w.number < 3)) ||
        w.nileCase ||
        w.manege ||
        w.gate ||
        w.reverse ||
        w.radius ||
        w.ref === 1250 ||
        ((w.ref === 1297 || w.ref===1367 || w.ref===1298 || w.ref===1272) && w.shape && p.zone === w.zone) ||
        (p.x - w.x) * w.nx + (p.z - w.z) * w.nz > 0) &&
      (!p.sight || p.sight(w))
    )
  if ((p.x - w.x) * w.nx + (p.z - w.z) * w.nz <= 0) return false
  for (const edge of [0, -D]) {
    if ((p.z - edge) * (w.z - edge) >= 0) continue
    if (Math.abs(p.x + ((w.x - p.x) * (edge - p.z)) / (w.z - p.z)) <= S) return false
  }
  return true
}
export function travel(p, w) {
  return Math.hypot(p.x - w.x, p.z - w.z)
}
export function inReach(p, w) {
  if (w.amun || w.salt || w.amarna || w.earlyNew) return travel(p, w) <= 2.84
  if (w.middle) return travel(p, w) <= 2.78
  if (w.kingdom) return travel(p, w) <= 2.68
  if (w.thinite) return travel(p, w) <= 2.7
  if (w.naqada) return travel(p, w) <= 2.4
  if (w.marie632) return travel(p, w) <= 6.84
  if (w.louisXVI) return travel(p, w) <= 5.62
  if (w.turkish) return travel(p, w) <= 5.62
  if (w.grog) return travel(p, w) <= 4.91
  if (w.boudoir) return travel(p, w) <= 3.88
  if (w.antoinette) return travel(p, w) <= 3.48
  if (w.weill) return travel(p, w) <= 3.73
  if (w.guerrand) return travel(p, w) <= 4.85
  if (w.auguste) return travel(p, w) <= (w.ref ? 3.31 : 5.25)
  if (w.schlichting) return travel(p, w) <= 3.36
  if (w.chevreuse) return travel(p, w) <= (w.id <= 2547 ? 4.86 : 3.48)
  if (w.luynes) return travel(p, w) <= 3.22
  if (w.riahiTea) return travel(p, w) <= 2.46
  if (w.porcelain) return w.sites.some((site) => travel(p, site) <= 3.46)
  if (w.breteuil) return travel(p, w) <= (w.ceiling ? 3.55 : 3.17)
  if (w.rothschild) return travel(p, w) <= (w.wall === 'first' || w.wall === 'second' ? 3.65 : 5.45)
  if (w.piranesi) return travel(p, w) <= 7.2
  if (w.abondant) return travel(p, w) <= 6.8
  if (w.louis614) return travel(p, w) <= 6.5
  if (w.cabinet613) return travel(p, w) <= 6.29
  if (w.green612) return travel(p, w) <= 5.75
  if (w.oeben) return travel(p, w) <= 3.44
  if (w.queen610) return travel(p, w) <= 2.94
  if (w.landau) return travel(p, w) <= (w.caseNumber ? 1.76 : 2.88)
  if (w.ref === 'octagon') return travel(p, w) <= 5.2
  if (w.italian) return travel(p, w) <= Math.max(4.1, Math.hypot(w.x - w.view[0], w.z - w.view[1]) + 0.64)
  if (w.study) return travel(p, w) < (w.k === 3 ? 3.2 : 2.36)
  return travel(p, w) <= Math.max(4.8, Math.hypot(w.x - w.view[0], w.z - w.view[1]) + 1.1)
}
