import { breteuilOrigin } from '../breteuil/breteuil.js'
import { rothschildOrigin } from '../rothschild/rothschild.js'
import { piranesiOrigin, half616, length616 } from '../piranesi/piranesi.js'
import * as T from 'three'
import { abondantOrigin, half615, length615 } from './abondant.js'

// Intersect the cone through the open door with the bounds of each mesh.
// Bounds which straddle a plane are retained. This is independent of yaw,
// pitch and zoom, so a fast turn never has to wait for the next frame.
function through(eyeX, eyeZ, xMin, xMax, zMin, zMax, door, near, far) {
  if (xMax < door) return false
  const d = door - eyeX,
    lo = near - eyeZ,
    hi = far - eyeZ
  const left = Math.max(xMin, door) - eyeX,
    right = xMax - eyeX
  return (
    (zMax - eyeZ) * d >= lo * (lo < 0 ? right : left) && (zMin - eyeZ) * d <= hi * (hi < 0 ? left : right)
  )
}
export function salonVisible(x, z, xMin, xMax, zMin, zMax) {
  if (xMax >= -half615 - 0.05 && xMin <= half615 + 0.05 && zMax >= -0.12 && zMin <= length615 + 0.12)
    return true
  // East opens into the side passage. The adjoining 614 wall has two
  // further openings on the west. Allow for the full width of the jamb.
  if (through(x, z, xMin, xMax, zMin, zMax, 4.0, 5.71, 7.24)) return true
  if (!through(-x, z, -xMax, -xMin, zMin, zMax, 4.0, 4.19, 5.14)) return false
  if (xMax >= -9.65) return true
  const span = 4.0 + x,
    reach = 9.62 + x
  const minZ = z + ((4.19 - z) * reach) / span,
    maxZ = z + ((5.14 - z) * reach) / span
  return maxZ >= 4.12 && (minZ <= 6.05 || maxZ >= 8.51)
}

export function piranesiVisible(x, z, x0, x1, z0, z1) {
  if (x1 >= -half616 - 0.11 && x0 <= half616 + 0.11 && z1 >= -0.1 && z0 <= length616 + 0.1) return true
  return (
    through(x, z, x0, x1, z0, z1, 7.261, 5.81, 7.48) ||
    through(-x, z, -x1, -x0, z0, z1, 7.261, 3.264, 4.922) ||
    through(z, x, z0, z1, x0, x1, 8.17, -0.814, 1.089)
  )
}
export function breteuilVisible(x, z, x0, x1, z0, z1) {
  return (
    (x1 >= -2.79 && x0 <= 2.79 && z1 >= -2.79 && z0 <= 3.17) ||
    through(-z, x, -z1, -z0, x0, x1, 2.657, -0.85, 0.85) ||
    through(x, z, x0, x1, z0, z1, 2.657, -0.8, 0.8) ||
    through(-x, z, -x1, -x0, z0, z1, 2.657, -0.8, 0.8)
  )
}
export function passageVisible(x, z, x0, x1, z0, z1) {
  if (x1 >= -7.7 && x0 <= 7.92 && z1 >= -2.13 && z0 <= 2.13) return true
  return (
    through(z, x, z0, z1, x0, x1, 1.11, -0.86, 0.86) || through(-z, x, -z1, -z0, x0, x1, 1.432, -0.705, 1.131)
  )
}
// Layer 0 is left intact for picking and for every other gallery. The
// floor model is static here. Build bounds lazily, once per level instance.
export function salonPortals(scene) {
  const [X, Z] = abondantOrigin
  let bounds, lastX, lastZ, lastRoom
  function prepare() {
    const box = new T.Box3()
    const records = []
    scene.updateMatrixWorld(true)
    scene.traverse((obj) => {
      const geo = obj.geometry
      if (!geo?.attributes?.position || (obj.layers.mask & 1) === 0) return
      if (!geo.boundingBox) geo.computeBoundingBox()
      box.copy(geo.boundingBox).applyMatrix4(obj.matrixWorld)
      records.push([obj, box.min.x - X, box.max.x - X, box.min.z - Z, box.max.z - Z])
    })
    return records
  }
  return (camera, number) => {
    const next = number === '616',
      passage = number === '617',
      rotunda = number === '618'
    const dx = rotunda
        ? breteuilOrigin[0] - X
        : passage
          ? rothschildOrigin[0] - X
          : next
            ? piranesiOrigin[0] - X
            : 0,
      dz = rotunda
        ? breteuilOrigin[1] - Z
        : passage
          ? rothschildOrigin[1] - Z
          : next
            ? piranesiOrigin[1] - Z
            : 0
    const visible = rotunda
      ? breteuilVisible
      : passage
        ? passageVisible
        : next
          ? piranesiVisible
          : salonVisible
    const x = camera.position.x - X - dx,
      z = camera.position.z - Z - dz
    if (
      rotunda
        ? Math.max(Math.abs(x), Math.abs(z)) >= 2.61
        : passage
          ? z <= -1.4 || z >= 1.08 || Math.abs(x) > 4.3
          : next
            ? Math.abs(x) >= 7.218 || z <= 0 || z >= 8.13
            : number !== '615' || Math.abs(x) >= 3.93 || z <= 0 || z >= length615
    ) {
      camera.layers.set(0)
      return
    }
    if (!bounds) bounds = prepare()
    if (lastX !== x || lastZ !== z || lastRoom !== number) {
      lastRoom = number
      for (const [obj, x0, x1, z0, z1] of bounds) {
        if (visible(x, z, x0 - dx, x1 - dx, z0 - dz, z1 - dz)) obj.layers.enable(1)
        else obj.layers.disable(1)
      }
      lastX = x
      lastZ = z
    }
    camera.layers.set(1)
  }
}
