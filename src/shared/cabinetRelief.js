import * as T from 'three'
import { add, mat } from '../core/scene.js'
const q = Math.PI / 2

export function contact(g, width, depth, x = 0, z = 0, y = 0) {
  // Fade the contact shadows at the edge of each foot.
  for (const s of [1, 0.76, 0.55]) {
    const k = add(
      g,
      new T.CircleGeometry(1, 24),
      mat({
        color: 0x160914,
        transparent: true,
        opacity: 0.23,
        depthWrite: false,
      }),
      x,
      y + 0.001,
      z,
    )
    k.scale.set(s * width, s * depth, 1)
    k.rotation.x = -q
  }
}

// The silhouette and holes use the archive plate's own pixel space.
// Sample the return from a second, inward projection of the edge.
export function relief(g, w, paint, contour, depth, rimMaterial = null) {
  const [width, height, outer, ...holes] = contour
  const us = outer.filter((_, i) => !(i % 2)),
    vs = outer.filter((_, i) => i % 2)
  const left = Math.min(...us),
    right = Math.max(...us),
    bottom = Math.max(...vs),
    top = Math.min(...vs)
  const sx = w.width / (right - left),
    sy = w.height / (bottom - top),
    cx = (left + right) / 2
  const positions = (a) =>
    a.flatMap((v, i) => (i % 2 ? [] : [new T.Vector2((v - cx) * sx, (bottom - a[i + 1]) * sy)]))
  const path = new T.Shape(positions(outer))
  path.holes = holes.map((p) => new T.Path(positions(p)))
  const mesh = new T.ExtrudeGeometry(path, { depth, bevelEnabled: false })
  const rim = [],
    normal = mesh.attributes.normal
  for (let i = 0; i < normal.count; i += 3) if (normal.getZ(i) < 0.5) rim.push(i, i + 1, i + 2)
  mesh.clearGroups()
  mesh.setIndex(rim)
  const edge = rimMaterial ?? paint.clone()
  if (!rimMaterial) edge.color.multiplyScalar(0.56)
  const vtx = mesh.attributes.position,
    uvEdge = mesh.attributes.uv
  for (let i = 0; i < vtx.count; i++) {
    const x = vtx.getX(i),
      y = vtx.getY(i),
      z = vtx.getZ(i) / depth
    const falloff = 0.82 + 0.16 * z
    uvEdge.setXY(i, ((x * falloff) / sx + cx) / width, 1 - (bottom - y / sy) / height)
    vtx.setX(i, x * (0.92 + 0.08 * z))
  }
  add(g, mesh, edge, 0, 0, -depth * 0.5)
  const cap = new T.ShapeGeometry(path),
    { position, uv } = cap.attributes
  for (let i = 0; i < uv.count; i++) {
    const x = position.getX(i),
      y = position.getY(i)
    uv.setXY(i, (x / sx + cx) / width, 1 - (bottom - y / sy) / height)
  }
  add(g, cap, paint, 0, 0, depth * 0.5)
  return cap
}
