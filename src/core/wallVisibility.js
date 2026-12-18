import { Box3 } from 'three'

// An interval at distance R is opaque only if every ray in it meets a
// continuous wall before R. Overestimate depth, never the width of a wall.
const depths = [3, 5, 8, 12, 18, 26, 38]
const range = depths.at(-1)
const pi = Math.PI
const turn = 2 * pi

function angularCover(segments, x, z, near) {
  const arcs = []
  for (const edge of segments) {
    const ax = edge.x - x,
      az = edge.z - z
    if (Math.abs(ax) > range || Math.abs(az) > range) continue
    const bx = edge.endX - x,
      bz = edge.endZ - z
    const far2 = Math.max(ax * ax + az * az, bx * bx + bz * bz)
    if (far2 > range * range) continue
    // Ignore segments that may intersect the camera's near clipping plane.
    const t = Math.min(1, Math.max(0, -(ax * edge.dx + az * edge.dz) / edge.length2))
    if ((ax + t * edge.dx) ** 2 + (az + t * edge.dz) ** 2 <= near * near) continue
    const a = Math.atan2(az, ax),
      b = Math.atan2(bz, bx)
    const l = Math.min(a, b),
      r = Math.max(a, b)
    if (r - l > pi) {
      arcs.push({ l: r, r: pi, far2 }, { l: -pi, r: l, far2 })
    } else arcs.push({ l, r, far2 })
  }
  arcs.sort((a, b) => a.l - b.l)
  return depths.map((d) => {
    const bounds = []
    for (const a of arcs) {
      if (a.far2 > d * d) continue
      const last = bounds.length - 1
      if (last < 0 || a.l > bounds[last]) bounds.push(a.l, a.r)
      else if (a.r > bounds[last]) bounds[last] = a.r
    }
    return bounds
  })
}

function covered(bounds, l, r) {
  for (let i = 0; i < bounds.length && bounds[i] <= l; i += 2) {
    if (bounds[i + 1] >= r) return true
  }
  return false
}

// Subdivide long walls to avoid discarding a nearby section because its
// other endpoint is far away. Input edges come from the rendered wall mesh.
export function wallIndex(walls) {
  const segments = []
  for (const [x0, z0, x1, z1] of walls) {
    const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 2)
    let x = x0,
      z = z0
    for (let i = 1; i <= n; i++) {
      const endX = i === n ? x1 : x0 + ((x1 - x0) * i) / n
      const endZ = i === n ? z1 : z0 + ((z1 - z0) * i) / n
      const dx = endX - x,
        dz = endZ - z
      segments.push({ x, z, endX, endZ, dx, dz, length2: dx * dx + dz * dz })
      x = endX
      z = endZ
    }
  }
  return (x, z, near) => {
    const layers = angularCover(segments, x, z, near)
    return (cx, cz, radius) => {
      const dx = cx - x,
        dz = cz - z
      const dist = Math.sqrt(dx * dx + dz * dz)
      const front = dist - radius
      let k = depths.length - 1
      while (k >= 0 && depths[k] >= front) k--
      if (k < 0) return false
      const span = layers[k]
      if (!span.length) return false
      const angle = Math.atan2(dz, dx)
      const extent = Math.asin(radius / dist)
      const l = angle - extent,
        r = angle + extent
      if (l < -pi) return covered(span, l + turn, pi) && covered(span, -pi, r)
      if (r > pi) return covered(span, l, pi) && covered(span, -pi, r - turn)
      return covered(span, l, r)
    }
  }
}

// Ground floor exhibits are static. Keep their original layer for picking.
// Render on a second layer, removing only complete bounds behind opaque walls.
export function groundVisibility(scene, walls, height, plates = new Map()) {
  const assigned = new Set()
  function requests(material) {
    const result = []
    const collect = (map) => {
      if (plates.has(map)) {
        assigned.add(map)
        result.push(plates.get(map))
      }
    }
    for (const m of Array.isArray(material) ? material : [material]) {
      collect(m?.map)
      if (m?.uniforms) for (const u of Object.values(m.uniforms)) collect(u?.value)
    }
    return result.length ? result : null
  }
  const from = wallIndex(walls)
  const objects = []
  const box = new Box3()
  scene.updateMatrixWorld(true)
  scene.traverse((obj) => {
    if (!obj.layers.isEnabled(0)) return
    obj.layers.enable(1)
    const geo = obj.geometry
    if (
      !obj.isMesh ||
      !geo?.attributes?.position ||
      obj.isInstancedMesh ||
      obj.isSkinnedMesh ||
      !obj.frustumCulled ||
      obj.morphTargetInfluences
    )
      return
    if (!geo.boundingBox) geo.computeBoundingBox()
    box.copy(geo.boundingBox).applyMatrix4(obj.matrixWorld)
    if (box.isEmpty() || box.min.y < 0 || box.max.y > height - 0.02) return
    const radius = 0.035 + Math.hypot(box.max.x - box.min.x, box.max.z - box.min.z) * 0.5
    objects.push({
      obj,
      load: requests(obj.material),
      x: (box.min.x + box.max.x) * 0.5,
      z: (box.min.z + box.max.z) * 0.5,
      radius,
    })
  })
  // Textures with no mapped mesh (including custom samplers) keep their
  // normal eager behaviour. Several meshes may share one idempotent request.
  for (const [key, load] of plates) if (!assigned.has(key)) load()
  plates.clear()
  let lastX, lastZ, lastNear
  function activate(item) {
    if (!item.load) return
    for (const load of item.load) load()
    item.load = null
  }
  return (camera) => {
    const { x, y, z } = camera.position
    if (y <= 0 || y >= height) {
      for (const item of objects) activate(item)
      camera.layers.set(0)
      return
    }
    camera.layers.set(1)
    const m = camera.projectionMatrix.elements
    const near = camera.near * Math.hypot(1, 1 / m[0], 1 / m[5]) + 0.03
    if (x === lastX && z === lastZ && near === lastNear) return
    lastX = x
    lastZ = z
    lastNear = near
    const hidden = from(x, z, near)
    for (const o of objects) {
      if (hidden(o.x, o.z, o.radius)) {
        o.obj.layers.disable(1)
        // Start fetching the next gallery before the visitor crosses a doorway.
        if (o.load && (o.x - x) ** 2 + (o.z - z) ** 2 < (12 + o.radius) ** 2) activate(o)
      } else {
        o.obj.layers.enable(1)
        activate(o)
      }
    }
  }
}
