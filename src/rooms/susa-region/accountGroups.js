import * as T from 'three'
import { add, box } from '../../core/scene.js'
import photos from '../../catalog/caseImages.json' with { type: 'json' }

// The five unfolded designs, paired fragments and groups of counters
// have one accession number each. All parts lead to that same record.
export function companions(root, item, main, targets, floor) {
  const {
    at: [x, y, z],
    form: f,
    size: [h, w],
  } = item.shape
  const { kind, trace } = f
  const id = item.ark.slice(-6)
  const steel = 0x413932
  const addPart = (g, u, v, d, region) => {
    const [sw, sh] = f.close ? [640, 445] : photos[item.ark]
    const scale = 200 / Math.max(sw, sh)
    const { position: p, uv } = g.attributes
    const weight = []
    for (let i = 0; i < p.count; i++) {
      const [a, b, c] = region ? region(p.getX(i), p.getY(i), p.getZ(i)) : [100, 100, 0]
      uv.setXY(i, 0.5 + (a - 100) / (sw * scale), 0.5 - (b - 100) / (sh * scale))
      weight.push(c)
    }
    g.setAttribute('coverage', new T.Float32BufferAttribute(weight, 1))
    const part = add(root, g, main.material, u, v, -d)
    part.userData = { ...main.userData, companion: true }
    targets.push(part)
  }
  const post = (u, depth, top, width) => {
    box(root, u, floor + 0.001, -depth, width, 0.002, 0.024, steel)
    box(root, u, (floor + top) / 2, -depth, 0.0018, top - floor + 0.003, 0.0018, steel)
  }
  if (kind === 'roll') {
    const [, , , , cx, cy, a, b] = trace
    const width = w * Math.PI * 0.01
    const height = h * 0.01
    const u = x - w * 0.005 - width * 0.5 - 0.007
    const g = new T.BoxGeometry(width, height, 0.005)
    addPart(g, u, y + height * 0.5, z, (i, j, k) => [
      cx + (1.94 * a * i) / width,
      cy - (1.94 * b * j) / height,
      k > 0 ? 1 : 0,
    ])
    post(u, z, y, width * 0.78)
  }
  if (kind === 'pair') {
    const geo = new T.SphereGeometry(1, 20, 14).scale(0.011, 0.0145, 0.0085)
    addPart(geo, x + 0.047, y + 0.015, z, (i, j, k) => [
      52 + i * 1640,
      69 - j * 1640,
      T.MathUtils.smoothstep(k, 0, 0.005),
    ])
    post(x + 0.047, z, y, 0.024)
  }
  if (!['176019', '175963', '175929'].includes(id)) return
  const layout = id === '176019' ? [5, 5, 5] : id === '175963' ? [3, 3, 2] : [3, 3, 1]
  const span = layout[0] * 0.015 + 0.008
  const depth = z - 0.094
  box(root, x, floor + 0.0015, -depth, span, 0.003, 0.059, steel)
  for (const [j, n] of layout.entries())
    for (let i = 0; i < n; i++) {
      const large = (id === '176019' && j === 2 && i < 3) || (id === '175929' && j === 2)
      const cone = id === '176019' ? j === 2 || (j === 1 && i < 4) : id === '175929' && j !== 0
      const disc = (id === '175929' && j === 0) || (id === '175963' && j === 2)
      const r = disc ? 0.007 : large ? 0.008 : 0.005
      const height = cone ? (large ? 0.023 : 0.012) : disc ? 0.0035 : 2 * r
      const g = cone
        ? new T.ConeGeometry(r, height, id === '176019' ? 3 : 14)
        : disc
          ? new T.CylinderGeometry(r, r, height, 18)
          : new T.SphereGeometry(r, 14, 10)
      g.rotateY(i * 2.4 + j * 1.4)
      addPart(g, x + (i - (n - 1) / 2) * 0.0155, floor + 0.003 + height / 2, depth + (j - 1) * 0.018)
    }
}
