import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { group, box } from '../../core/scene.js'
import { portal } from './apollo.js'
import gate from './apolloGate.json' with { type: 'json' }

// Split the museum's frontal plate at the hinges, jambs and fixed transom.
// Each moving leaf is shown fully open. Keep one ray target across all parts.
export function buildGate(parent, texture) {
  const { opening: h, leaf, depth } = portal
  const {
    height,
    width,
    pixels: [pw, ph],
  } = gate
  const sections = []
  function panel(x, y, z, yaw, w, size, l, t, r, b) {
    const face = new T.PlaneGeometry(w, size)
    const uv = face.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) ? r : l) / pw, 1 - (uv.getY(i) ? t : b) / ph)
    sections.push(face.rotateY(yaw).translate(x, y, z))
    const surround = group(parent, x, y, z, yaw)
    for (const sign of [-1, 1]) {
      box(surround, sign * (w / 2 - 0.012), 0, 0, 0.024, size, 0.062, 0x877968)
      box(surround, sign * (w / 2 - 0.026), 0, 0.031, 0.009, size, 0.011, 0xc6b38e)
      box(surround, 0, sign * (size / 2 - 0.014), 0, w, 0.028, 0.068, 0x897c69)
    }
    return surround
  }
  const top = panel(0, (h + height) / 2, depth, 0, width, height - h, 140, 88, 867, 575)
  for (const [y, d, shade] of [
    [-0.265, 0.1, 0xa49377],
    [-0.282, 0.14, 0xe4d5bd],
    [-0.39, 0.126, 0x8b7b6a],
    [-0.6, 0.094, 0xd3c2a6],
  ]) {
    box(top, 0, y, 0, width + 0.072, 0.023, d, shade)
  }
  const jamb = width / 2 - leaf
  for (const k of [-1, 1]) {
    panel(k * (leaf + jamb / 2), h / 2, depth, 0, jamb, h, k < 0 ? 140 : 786, 575, k < 0 ? 220 : 867, 1476)
    const door = panel(
      k * leaf,
      h / 2,
      depth + leaf / 2,
      (-k * Math.PI) / 2,
      leaf,
      h,
      k < 0 ? 220 : 503,
      575,
      k < 0 ? 503 : 786,
      1476,
    )
    box(door, 0, -1.21, 0, leaf, 0.024, 0.075, 0xc6b38e)
    for (const y of [-1.15, 0, 1.15]) box(door, (-k * leaf) / 2, y, 0, 0.068, 0.14, 0.079, 0x5b5144)
  }
  const material = new T.MeshBasicMaterial({ map: texture('/art/' + gate.id + 's.jpg'), side: T.DoubleSide })
  // Leave the darkest gaps in the pierced ironwork open to the adjoining gallery.
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      '#include <map_fragment>\nif (max(max(diffuseColor.r, diffuseColor.g), diffuseColor.b) < 0.004) discard;',
    )
  }
  const mesh = new T.Mesh(mergeGeometries(sections), material)
  mesh.userData.art = gate.id
  parent.add(mesh)
  return mesh
}
