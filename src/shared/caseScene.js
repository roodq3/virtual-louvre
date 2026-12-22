import { burialCase, hoardCase, templeCase, dailyCase, plainCase, sialkCase, susaCase } from '../rooms/susa/susaCase.js'
import { urukCase } from '../rooms/girsu/girsuScene.js'
import { colbert, punicCase } from '../rooms/carthage/carthageScene.js'
import * as T from 'three'
import { cabinets, panels } from './cabinets.js'
import { add, group, plane, mat, box } from '../core/scene.js'
import { unit } from '../core/palace.js'

function mapped(w, h, project, imageHeight = 733) {
  const geo = new T.PlaneGeometry(w, h, 56, 12)
  const { uv } = geo.attributes
  for (let i = 0; i < uv.count; i++) {
    const [x, y] = project(uv.getX(i), 1 - uv.getY(i))
    uv.setXY(i, x / 1100, 1 - y / imageHeight)
  }
  return geo
}
export function caseFootprints(cuts) {
  // The temporary panels at Hall Colbert stand in front of the masonry.
  // Keep the north exit and the route along both sides of the island clear.
  cuts.push([627.4 * unit, 160.6 * unit, 0.48, 3.7], [631.1 * unit, 155.5 * unit, 2.79, 0.405])
  cuts.push([619.81 * unit, 158.57 * unit, 1.26, 0.255])
  for (const { x, z, nx, nz, width: w, depth: d } of cabinets)
    cuts.push([x - (nx * d) / 2, z - (nz * d) / 2, nx ? d / 2 : w / 2, nx ? w / 2 : d / 2])
}
export function buildCases(scene, texture, near = () => texture) {
  const targets = []
  const rail = 0x433831,
    edge = 0x262124,
    trim = 0x86755d
  colbert(scene, texture, mapped)
  for (const c of panels) {
    if (c.sculpted) {
      if (c.ref === 1297) susaCase(scene, c, near(c), targets, mapped)
      else if (c.ref === 1444 || c.ref === 1327) plainCase(scene,c,near(c),targets,mapped)
      else if (c.ref === 1272) burialCase(scene, c, near(c), targets, mapped)
      else if (c.ref === 1298) hoardCase(scene, c, near(c), targets, mapped)
      else if (c.ref === 1367) templeCase(scene, c, near(c), targets, mapped)
      else if (c.ref === 1296) dailyCase(scene, c, near(c), targets, mapped)
      else if (c.ref === 1394) sialkCase(scene, c, near(c), targets, mapped)
      else if (c.ref === 1292) urukCase(scene, c, texture, targets)
      else punicCase(scene, c, texture, targets)
      continue
    }
    const { width: w, height: h, depth: d, sill: y } = c
    const a = group(scene, c.x, 0, c.z, c.angle)
    const cy = y + h / 2
    const photo = add(a, mapped(w, h, c.image, c.imageHeight), mat({ map: texture(c.photo) }), 0, cy, 0)
    photo.userData.cabinet = c
    targets.push(photo)
    // The Til Barsip cutouts appear obliquely in the room photograph.
    // Keep their centres from the perspective solution and use the
    // museum's front views to show the individual paint layers.
    if (c.ref === 1307) {
      photo.material.map = null
      photo.material.color.set(0xd2bda2)
      const dims = [
        [0.625, 0.65],
        [0.55, 0.49],
        [0.635, 0.516],
        [0.311, 0.307],
      ]
      for (const [i, item] of c.items.entries()) {
        const [pw, ph] = dims[i],
          [u, v] = c.panel(...item.mark)
        const px = (u - 0.5) * w,
          py = y + (1 - v) * h
        box(a, px, py, 0.005, pw + 0.052, ph + 0.052, 0.008, 0x73614e)
        const tile = add(
          a,
          plane(pw, ph),
          mat({ map: texture('/objects/' + item.ark + '.jpg') }),
          px,
          py,
          0.011,
        )
        tile.userData.cabinet = c
        tile.userData.item = item
        targets.push(tile)
      }
      // The two smaller openings are visible, but their left/right order
      // cannot be read reliably. Keep them in the photograph only.
    }
    if (c.ref === 1405 && !c.back) {
      const item = c.items[0],
        [u, v] = c.panel(...item.mark)
      const shape = new T.Shape()
      shape.moveTo(-0.004, 0.132)
      shape.lineTo(0.006, 0.132)
      shape.bezierCurveTo(0.017, 0.02, 0.103, -0.023, 0.109, -0.122)
      shape.quadraticCurveTo(0.015, -0.147, -0.092, -0.123)
      shape.bezierCurveTo(-0.121, -0.065, -0.034, 0.031, -0.004, 0.132)
      const geo = new T.ShapeGeometry(shape, 28)
      const { uv, position } = geo.attributes
      for (let j = 0; j < uv.count; j++)
        uv.setXY(j, 0.503 + 2.23 * position.getX(j), 0.486 + 2.48 * position.getY(j))
      const cap = add(
        a,
        geo,
        mat({ map: texture('/objects/' + item.ark + '.jpg') }),
        (u - 0.5) * w,
        y + (1 - v) * h,
        0.005,
      )
      cap.userData.cabinet = c
      cap.userData.item = item
      targets.push(cap)
    }
    if (c.back) continue
    const light = c.zone.n === '231' || c.zone.n === '232'
    if (c.ref === 1250) {
      const side = group(a, 0, cy, -d, Math.PI)
      // Part of case 4 is visible beyond the pier. Its right-hand end
      // can be opened from the north, but no individual hit is inferred.
      box(side, 0, 0, -0.028, w, h, 0.025, 0xbfb19d)
      const south = add(
        side,
        mapped(0.46, h, (u, v) => [0.55 * (1248 + 39 * u), 0.55 * (1004 + 141 * v)], 1010.9),
        mat({ map: texture('/rooms/292013-full.jpg') }),
        w / 2 - 0.23,
        0,
        0.001,
      )
      const wall = add(side, plane(w - 0.46, h), mat({ color: 0xd0c1ae }), -0.23, 0, 0)
      for (const face of [south, wall]) {
        face.userData.overview = true
        face.userData.cabinet = c
        targets.push(face)
      }
    }
    if (c.ref === 1315) {
      // The pair of recessed wall displays flank the smaller head case.
      box(a, 0, 1.54, -0.409, 3.19, 3.08, 0.132, 0xdac5af)
      for (const q of [1140, 1790]) box(a, (q / 3010 - 0.5) * w, cy, 0.009, 0.026, h + 0.02, 0.027, edge)
    }
    const wall = [1315, 1278, 1291, 1290, 1284].includes(c.ref)
    if ([1291, 1290, 1284].includes(c.ref)) {
      box(a, 0, y - 0.078, -d * 0.56, 0.027, 0.104, d * 0.88, edge)
      box(a, 0, y - 0.121, -d * 0.89, 0.035, 0.11, 0.073, edge)
    }
    const base = wall ? 0.051 : y
    box(a, 0, y - base / 2, -d / 2, w + 0.034, base, d, rail)
    if (!wall) {
      box(a, 0, 0.037, -d / 2, w + 0.008, 0.074, d - 0.024, edge)
      box(a, 0, 0.093, -d / 2, w + 0.032, 0.039, d, trim)
      const shadow = add(
        a,
        plane(w + 0.45, d + 0.44),
        new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          vertexShader:
            'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader:
            'varying vec2 p; void main(){vec2 v=abs(p-.5);gl_FragColor=vec4(.026,.017,.012,.46*(1.-smoothstep(.26,.5,v.y))*(1.-smoothstep(.39,.5,v.x)));}',
        }),
        0,
        0.012,
        -d / 2,
      )
      shadow.rotation.x = -Math.PI / 2
    }
    box(a, 0, y + h + 0.023, -d / 2, w + 0.042, 0.046, d + 0.038, rail)
    box(a, 0, y + h - 0.008, 0.006, w - 0.005, 0.015, 0.02, edge)
    box(a, 0, y - 0.009, 0.01, w + 0.046, 0.024, 0.022, edge)
    if (![1297, 1405, 1250, 1242, 1243, 1234, 1355].includes(c.ref))
      box(a, 0, cy, -d, w + 0.022, h, 0.024, light ? 0xd8cbb1 : 0x473e37)
    if (light && c.ref !== 1297) {
      box(a, 0, cy + h * 0.46, -d - 0.014, w, 0.16, 0.036, rail)
      for (const k of [-1, 1]) box(a, k * (w / 2 + 0.002), cy, -d - 0.012, 0.025, h, 0.025, edge)
    }
    for (const k of [-1, 1]) {
      if (c.zone.n === '228' || c.zone.n === '230') {
        const edgeGroup = group(a, k * (w / 2 + 0.009), cy, -d * 0.5, (k * Math.PI) / 2)
        add(
          edgeGroup,
          plane(d, h),
          mat({ transparent: true, color: 0xb0c6c8, opacity: 0.15, side: T.DoubleSide, depthWrite: false }),
        )
        box(edgeGroup, k * (d / 2 - 0.012), 0, 0, 0.024, h, 0.024, rail)
        box(edgeGroup, 0, h / 2 - 0.036, 0, d, 0.072, 0.024, rail)
        box(edgeGroup, 0, -h / 2 + 0.025, 0, d, 0.05, 0.025, rail)
        for (let j = 0; j < 4; j++)
          box(edgeGroup, ((j + 0.5) / 4 - 0.5) * d, h / 2 - 0.08, -0.022, 0.028, 0.027, 0.04, 0xfffcea)
      } else box(a, k * (w / 2 + 0.009), cy, -d * 0.5, 0.018, h, d, light ? 0xb3b0a0 : 0x574d40)
      box(a, k * (w / 2 + 0.004), cy, 0.01, 0.018, h, 0.029, edge)
      box(a, k * (w / 2 + 0.006), cy, 0.025, 0.003, h, 0.002, trim)
    }
    const glass = add(
      a,
      plane(w, h),
      mat({ color: 0xc9e6f6, opacity: 0.026, depthWrite: false, transparent: true }),
      0,
      cy,
      0.024,
    )
    glass.renderOrder = 1
  }
  // Tangopaso, Salle 235, views 1 and 2. The screened window, reveal and
  // ledge are between the floor-standing and suspended cases.
  const screen = group(scene, 619.81 * unit, 0, 158.57 * unit, Math.PI)
  screen.scale.x = 0.83
  box(screen, 0, 1.87, 0, 3.02, 3.74, 0.074, 0xd2c4ae)
  box(screen, 0, 0.425, 0.042, 2.72, 0.85, 0.082, 0xd6c9b7)
  box(screen, 0, 0.815, 0.098, 2.69, 0.065, 0.152, 0xb6a58c)
  for (const k of [-1, 1]) {
    box(screen, k * 0.623, 2.245, 0.046, 1.18, 2.765, 0.04, 0xbdb7ac)
    box(screen, k * 1.37, 1.85, 0.072, 0.234, 3.7, 0.16, 0xd4c5ac)
    box(screen, k * 1.24, 2.241, 0.088, 0.046, 2.8, 0.061, 0xa69882)
    box(screen, k * 0.618, 0.895, 0.084, 1.18, 0.035, 0.036, 0xafa38d)
    box(screen, k * 1.373, 0.25, 0.156, 0.239, 0.495, 0.038, 0xb7aa98)
    box(screen, k * 0.02, 2.26, 0.074, 0.032, 2.78, 0.031, 0x96846c)
  }
  box(screen, 0, 0.075, 0.135, 2.65, 0.15, 0.27, 0xb3a795)
  // Through the window in the original photograph, looking into Cour Puget.
  const bay = group(scene, 618.53 * unit, 0, 139.02 * unit)
  box(bay, 0, 2.07, 0, 1.81, 2.64, 0.16, 0x82725e)
  add(
    bay,
    mapped(1.68, 2.42, (u, v) => [616 + 240 * u, 5 + 372 * v]),
    mat({ map: texture('/rooms/291732-full.jpg') }),
    0,
    2.05,
    0.085,
  )
  for (const k of [-1, 1]) box(bay, 0.89 * k, 2.07, 0.1, 0.063, 2.67, 0.18, 0xded2be)
  box(bay, 0, 3.36, 0.1, 1.93, 0.085, 0.18, 0xe7dcc9)
  return targets
}
