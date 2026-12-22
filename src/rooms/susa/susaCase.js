import { burialShelves } from './susaBurial.js'
import { burialCabinet, burialSupport } from './burialDisplay.js'
import { hoardShelves } from './susaHoard.js'
import { hoardSupport, hoardCabinet } from './hoardDisplay.js'
import { templeShelves } from './susaTemple.js'
import { templeSupport, templeCabinet } from '../susa-region/templeDisplay.js'
import { dailyShelves } from './susaDaily.js'
import { accountShelves } from './susaAccounts.js'
import { companions } from '../susa-region/accountGroups.js'
import { plainShelves, plainLedges } from '../susa-region/susianaPlain.js'
import { sialkShelves, sialkEnds } from '../susa-region/sialk.js'
import * as T from 'three'
import { box, add, group, plane, mat } from '../../core/scene.js'
import { susaShelves } from './susaIsland.js'
import { susaGeometry, susaSlip } from './susaObjects.js'

// MO171719 and P7160405 show a clear island, a stone foot and a narrow
// opaque partition. Give each side its own picking surface at the partition.
function glass() {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec3 p,n;
    void main(){p=(modelMatrix*vec4(position,1.)).xyz;n=mat3(modelMatrix)*normal;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `varying vec3 p,n;
    void main(){
      vec3 v=normalize(cameraPosition-p);
      vec3 r=reflect(-v,normalize(n));
      float fresnel=pow(1.-abs(dot(v,normalize(n))),3.);
      float window=smoothstep(.16,.85,r.z)*(1.-smoothstep(.045,.073,abs(r.x+.28)));
      float strip=exp(-pow(26.*abs(r.y-.52),2.));
      gl_FragColor=vec4(.78,.9,.97,.024+.15*fresnel+.061*window+.045*strip);
    }`,
  })
}
function shadow(strength = 0.46) {
  return new T.ShaderMaterial({
    uniforms: { weight: { value: strength } },
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 coord;void main(){coord=2.*uv-1.;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float weight;varying vec2 coord;void main(){
   float r=dot(coord,coord);
   gl_FragColor=vec4(.12,.08,.05,weight*exp(-4.*r)*(1.-smoothstep(.67,1.,r)));
 }`,
  })
}
function printedStrip(a, c, texture, mapped, targets) {
  const [xl, yl, xr, yr, dy] = c.back ? [267, 484, 916, 519, 25] : [189, 560, 916, 551, 33]
  const strip = mapped(
    2.49,
    0.134,
    (u, v) => [xl + (xr - xl) * u, yl + (yr - yl) * u + v * dy],
    c.imageHeight,
  )
  const m = add(a, strip, mat({ map: texture(c.photo), color: 0xfff6e6 }), 0, 0.526, -0.074)
  m.rotation.x = -0.48
  m.userData = { cabinet: c, overview: true }
  targets.push(m)
}

function frame(a, c) {
  const { width: w, depth: d } = c
  const centre = -d / 2
  const steel = 0x3e3c39
  const contact = add(a, plane(w * 1.68, d * 1.76), shadow(), 0, 0.014, centre)
  contact.rotation.x = -Math.PI / 2
  box(a, 0, 0.016, centre, w - 0.033, 0.032, d - 0.037, 0x342f2b)
  box(a, 0, 0.085, centre, w + 0.004, 0.12, d + 0.004, 0xaa9e90)
  box(a, 0, 0.163, centre, w + 0.013, 0.04, d + 0.013, steel)
  box(a, 0, 0.228, centre, w - 0.049, 0.089, d - 0.048, 0xb6aca1)
  if (c.ref === 1297) {
    box(a, 0, 0.416, centre, 2.49, 0.34, 1.071, 0xb5a390)
    box(a, 0, 0.581, centre, 2.495, 0.022, 1.087, 0xbfaf96)
    box(a, 0, 0.931, centre, 1.739, 0.678, 0.076, 0xc3b8a6)
  }
  box(a, 0, 2.096, centre, w + 0.012, 0.091, d + 0.009, steel)
  box(a, 0, 2.151, centre, w - 0.053, 0.019, d - 0.044, 0x524e48)
  const glazing = glass()
  for (const side of [-1, 1]) {
    for (const face of [-1, 1]) {
      const z = centre + face * (d / 2 - 0.009)
      box(a, side * (w / 2 - 0.009), 1.119, z, 0.022, 1.888, 0.021, steel)
      box(a, side * (w / 2 - 0.018), 1.119, z + 0.011 * face, 0.003, 1.881, 0.004, 0x9c988d)
    }
    add(a, plane(w, 1.87), glazing, 0, 1.117, centre + (side * d) / 2)
    add(a, plane(d, 1.87), glazing, (side * w) / 2, 1.117, centre, Math.PI / 2)
    box(a, 0, 0.194, centre + side * (d / 2 - 0.012), w, 0.026, 0.028, steel)
    box(a, side * (w / 2 - 0.01), 0.194, centre, 0.023, 0.026, d, steel)
  }
  if (c.ref === 1297)
    for (const y of susaShelves.slice(1)) {
      const pane = add(a, plane(1.883, 0.991), glazing, 0, y - 0.001, centre)
      pane.rotation.x = -Math.PI / 2
      for (const sign of [-1, 1]) {
        box(a, 0, y - 0.005, centre + sign * 0.494, 1.884, 0.009, 0.004, 0x507165)
        box(a, sign * 0.941, y - 0.005, centre, 0.005, 0.009, 0.987, 0x48635b)
        box(a, 0, y - 0.013, centre + sign * 0.041, 1.765, 0.016, 0.012, 0x726a5b)
        for (const x of [-0.778, -0.26, 0.26, 0.778])
          box(a, x, y - 0.016, centre + sign * 0.186, 0.013, 0.017, 0.327, 0x726c62)
      }
    }
  // Lighting rails as seen along the long axis, in the west end view.
  const lamps = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexShader: `varying vec2 pos;void main(){
     pos=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 pos;void main(){
     vec2 delta=fract(pos*vec2(35.,9.))-.5;
     float l=exp(-dot(delta,delta)*180.);
     vec3 metal=mix(vec3(.16,.15,.14),vec3(.37,.34,.30),smoothstep(.01,.086,abs(delta.y)));
     gl_FragColor=vec4(metal+l*vec3(1.76,1.38,.87),1.);
   }`,
  })
  add(a, plane(w - 0.046, d - 0.042), lamps, 0, 2.049, centre).rotation.x = Math.PI / 2
}

export function susaCase(scene, c, texture, targets, mapped) {
  const root = group(scene, c.x, 0, c.z, c.angle)
  if (!c.back) frame(root, c)
  printedStrip(root, c, texture, mapped, targets)
  const panel = add(root, plane(1.738, 0.677), mat({ color: 0xe3dacb }), 0, 0.931, -0.606)
  panel.userData = { cabinet: c, overview: true }
  targets.push(panel)
  for (const x of [-0.682, -0.291, 0.182, 0.596]) box(root, x, 0.93, -0.605, 0.003, 0.676, 0.002, 0x716353)
  // The opaque base and its legend intercept rays, the glass does not.
  const base = add(root, plane(2.49, 0.2), mat({ color: 0xb4a590 }), 0, 0.364, -0.108)
  base.userData = { cabinet: c, overview: true }
  targets.push(base)
  mounts(root, c, texture, targets, susaShelves)
}

function mounts(root, c, texture, targets, shelves) {
  const shade = shadow()
  const contact = shadow(0.78)
  const low = shadow(0.14)
  for (const item of c.items) {
    const {
      form,
      at: [u, y, inset],
      size: [, w],
      tier,
    } = item.shape
    const geometry = susaGeometry(item)
    const image = texture(
      form.close ? '/views/' + item.ark + '-hoard.jpg' : '/objects/' + item.ark + '.jpg',
      form.large ? 1024 : 384,
    )
    const interior =
      form.burial && [13827, 5885].includes(form.no)
        ? texture('/rooms/susa-3-south.jpg')
        : form.basin
          ? texture(c.photo)
          : image
    const m = add(root, geometry, susaSlip(image, form, interior), u, y, -inset)
    m.userData = { cabinet: c, item }
    targets.push(m)
    if (c.ref === 1272) {
      burialSupport(root, item, m, targets, shelves[tier], shade, contact)
      continue
    }
    if (c.ref === 1298) {
      hoardSupport(root, item, m, targets, shelves[tier], shade, contact)
      continue
    }
    if (c.ref === 1367) {
      templeSupport(root, item, m, targets, shelves[tier], shade, contact)
      continue
    }
    if (form.wall) {
      // Short clips, without a horizontal shelf under the blades.
      for (const t of [0.22, 0.8])
        box(root, u, y + t * geometry.boundingBox.max.y, -0.508, 0.009, 0.002, 0.033, 0x62573e)
      continue
    }
    const floor = shelves[tier]
    const size = w / 100
    const occlusion = add(
      root,
      plane(size * 1.62, size * 1.44),
      form.uruk?.startsWith('chain') ? low : c.ref !== 1297 ? contact : shade,
      u + 0.005,
      floor + 0.001,
      -inset - 0.009,
    )
    occlusion.rotation.x = -Math.PI / 2
    if (c.ref === 1394) {
      // Soft shade from the overhead strips on the pale back panel.
      const height = geometry.boundingBox.max.y
      if (inset > 0.29 && u < 0.49 && height > 0.03)
        add(root, plane(size * 1.8, height * 1.8), shade, u + 0.016, y + height * 0.28, -0.631)
    }
    if (c.ref === 1296) {
      const height = geometry.boundingBox.max.y
      if (u > -0.35 && inset > 0.34 && size < 0.22)
        add(root, plane(size * 2.33, height * 1.73), shade, u + 0.021, y + 0.27 * height, -0.647)
      if (form.clear) {
        const support = new T.MeshPhongMaterial({
          color: 0xffefd7,
          transparent: true,
          opacity: 0.22,
          depthWrite: false,
        })
        add(root, new T.BoxGeometry(0.019, form.lift, 0.018), support, u, y - form.lift * 0.5, -inset)
        continue
      }
      if (form.copper) {
        const stem = form.lift + height * 0.55
        box(root, u, floor + 0.001, -inset, 0.029, 0.002, 0.027, 0x413f37)
        box(root, u, floor + stem * 0.5, -inset - 0.002, 0.00135, stem, 0.0014, 0x685b4a)
        continue
      }
      if (form.uruk === 'bottle') {
        box(root, u - 0.035, floor + 0.005, -inset, 0.219, 0.01, 0.174, 0x42372e)
        for (const t of [-1, 1])
          box(root, u - 0.035 + t * 0.042, floor + 0.09, -inset, 0.003, 0.18, 0.003, 0x473932)
        add(
          root,
          new T.TorusGeometry(0.044, 0.002, 7, 48),
          mat({ color: 0x46382e }),
          u - 0.035,
          floor + 0.18,
          -inset,
        ).rotation.x = Math.PI / 2
        continue
      }
    }
    if (c.ref === 1327) {
      companions(root, item, m, targets, floor)
      const h = geometry.boundingBox.max.y
      add(root, plane(size * 2.1, h * 1.86), shade, u + 0.025, y + 0.2 * h, -0.517)
    }
    if (c.ref === 1444) {
      const h = geometry.boundingBox.max.y
      add(root, plane(size * 1.86, h * 1.72), shade, u + 0.024, y + 0.13 * h, -0.517)
      if (form.cradle) {
        for (const t of [-1, 1])
          box(root, u + t * size * 0.251, y + 0.031, -inset + 0.038, 0.007, 0.062, 0.012, 0x41372c)
        box(root, u, y + 0.003, -inset + 0.038, size * 0.52, 0.006, 0.014, 0x41372c)
      }
    }
    if (form.lift) {
      const h = form.lift
      box(root, u, floor + 0.001, -inset, size * 0.71, 0.002, size * 0.48, 0x453d31)
      if ((form.trace && size > 0.066) || form.outline || form.shard || form.axe) {
        for (const sign of [-1, 1])
          box(root, u + size * 0.22 * sign, floor + h * 0.53, -inset, 0.002, h * 1.06, 0.002, 0x40392f)
      } else if (item.ark === 'cl010122812') {
        for (const sign of [-1, 1])
          box(root, u + size * 0.22 * sign, floor + 0.024, -inset, 0.004, 0.048, 0.004, 0x312c28)
      } else box(root, u, floor + h * 0.54, -inset, 0.002, h * 1.08, 0.002, 0x60523f)
    }
    if (form.angle && !form.trace) {
      // Bent wire cradle below each tilted bowl.
      for (const sign of [-1, 1]) {
        const x = u + sign * size * 0.135
        box(root, x, floor + 0.002, -inset, size * 0.014, 0.004, size * 0.55, 0x706654)
        const arm = box(
          root,
          x,
          floor + size * 0.19,
          -inset - size * 0.24,
          0.002,
          size * 0.386,
          0.002,
          0x6e6251,
        )
        arm.rotation.x = -0.14
      }
    }
  }
}

// Tepe Sialk. The back board stops short of the east end, leaving the
// large jar visible through the return glass in the room view MO171719.
export function sialkCase(scene, c, texture, targets, mapped) {
  const a = group(scene, c.x, 0, c.z, c.angle)
  frame(a, c)
  const pane = glass()
  const overview = (mesh) => {
    mesh.userData = { cabinet: c, overview: true }
    targets.push(mesh)
    return mesh
  }
  box(a, 0, 0.272, -0.52, 2.724, 0.002, 1.002, 0xac967c)
  box(a, 0, 0.218, -0.014, 2.742, 0.103, 0.016, 0x46413d)
  box(a, -0.411, 1.041, -0.662, 1.865, 1.535, 0.053, 0xa1927f)
  const board = new T.PlaneGeometry(1.865, 1.535, 45, 60)
  const colors = []
  for (let i = 0; i < board.attributes.position.count; i++) {
    const x = board.attributes.uv.getX(i),
      y = board.attributes.uv.getY(i)
    const light = 0.46 + 0.58 * x + 0.09 * y + 0.065 * Math.sin(x * 19) - 0.17 * Math.exp(-22 * y)
    colors.push(...new T.Color(0xfff6e9).multiplyScalar(light).toArray())
  }
  board.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  overview(add(a, board, mat({ vertexColors: true }), -0.411, 1.041, -0.634))
  // Sample only the narrow exposed legends in the dated photograph.
  // No silhouettes from the original photo are left on the back wall.
  const photo = texture(c.photo)
  for (const [x, y, x0, y0, x1, y1] of [
    [-1.284, 1.646, 163, 74, 195, 153],
    [-1.284, 1.24, 180, 291, 212, 412],
    [-0.807, 1.218, 418, 291, 465, 394],
    [-0.807, 0.824, 427, 576, 470, 621],
    [-0.235, 1.647, 701, 49, 748, 169],
    [-0.235, 1.205, 710, 268, 761, 396],
    [-0.235, 0.853, 724, 568, 777, 663],
    [0.457, 1.626, 1034, 44, 1090, 203],
    [0.457, 1.211, 1042, 275, 1094, 473],
  ]) {
    const strip = mapped(
      0.094,
      (y1 - y0) * 0.00152,
      (u, v) => [(282 + x0 + u * (x1 - x0)) / 2, (510 + y0 + v * (y1 - y0)) / 2],
      c.imageHeight,
    )
    overview(add(a, strip, mat({ map: photo }), x, y, -0.632))
  }
  for (const x of [-1.284, -0.807, -0.235, 0.457])
    for (const dx of [-0.054, 0.054]) box(a, x + dx, 1.041, -0.633, 0.0025, 1.534, 0.002, 0x615b53)
  // Butt joint of the two sliding sheets and the narrow front legend.
  box(a, -0.024, 1.147, -0.006, 0.004, 1.789, 0.005, 0x827e75)
  const strip = mapped(2.707, 0.058, (u, v) => [106 + 895 * u, 751 + 136 * u + v * 6], c.imageHeight)
  overview(add(a, strip, mat({ map: photo }), 0, 0.275, -0.054)).rotation.x = -Math.PI / 2
  for (let i = 1; i < sialkShelves.length; i++) {
    const y = sialkShelves[i],
      right = sialkEnds[i],
      left = -1.329,
      w = right - left,
      x = (left + right) * 0.5
    add(a, plane(w, 0.561), pane, x, y - 0.001, -0.35).rotation.x = -Math.PI / 2
    box(a, x, y - 0.004, -0.07, w, 0.008, 0.006, 0x34473e)
    for (const end of [left, right]) box(a, end, y - 0.004, -0.35, 0.005, 0.008, 0.56, 0x3a5048)
    for (const t of [0.11, 0.42, 0.73, 0.95]) {
      const u = left + t * w
      box(a, u, y - 0.02, -0.621, w * 0.127, 0.035, 0.022, 0x857966)
      box(a, u, y - 0.012, -0.449, 0.009, 0.019, 0.343, 0x675c51)
    }
  }
  mounts(a, c, texture, targets, sialkShelves)
}

// P7160409 and P7160402. The south cases share a buff plinth and a
// segmented back wall with narrow columns of printed descriptions.
export function plainCase(scene, c, texture, targets, mapped) {
  const a = group(scene, c.x, 0, c.z, c.angle)
  const accounts = c.ref === 1327
  const shelves = accounts ? accountShelves : plainShelves
  frame(a, c)
  const pane = glass(),
    photo = texture(c.photo)
  const overview = (mesh) => {
    mesh.userData = { cabinet: c, overview: true }
    targets.push(mesh)
  }
  box(a, 0, 0.447, -0.29, 2.767, 0.343, 0.47, 0x958677)
  box(a, 0, 0.617, -0.291, 2.773, 0.028, 0.482, 0xbcaa8d)
  overview(add(a, plane(2.769, 0.343), mat({ color: 0xaa9d85 }), 0, 0.447, -0.054))
  box(a, 0, 1.34, -0.542, 2.789, 1.417, 0.032, 0x85735e)
  const panel = new T.PlaneGeometry(2.782, 1.418, 90, 58)
  const colors = []
  for (let i = 0; i < panel.attributes.uv.count; i++) {
    const x = panel.attributes.uv.getX(i),
      y = panel.attributes.uv.getY(i)
    const pool = Math.exp(-(((x - 0.836) * 15) ** 2 + ((y - 0.585) * 4.3) ** 2))
    const level = 0.77 + 0.053 * Math.cos((x - 0.1) * 32) - 0.26 * Math.pow(y, 5) - 0.16 * Math.exp(-y * 12)
    const tone = new T.Color(0xeee1c5)
      .multiplyScalar(level)
      .add(new T.Color(0.37, 0.262, 0.125).multiplyScalar(pool))
    colors.push(...tone.toArray())
  }
  panel.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  overview(add(a, panel, mat({ vertexColors: true }), 0, 1.34, -0.524))
  for (const u of accounts
    ? [-1.322, -0.821, -0.698, -0.234, -0.097, 0.042, 0.532, 0.661, 1.194, 1.326]
    : [-1.345, -0.882, -0.743, -0.328, -0.124, 0.04, 0.561, 0.691, 1.077, 1.22, 1.368])
    box(a, u, 1.34, -0.522, 0.0024, 1.416, 0.003, 0x807260)
  // These strips crop the labels only. Do not bake the photographed
  // artefacts back into surfaces behind their reconstructed forms.
  const labels = accounts
    ? [
        [-1.269, 1.715, 81, 6, 120, 82],
        [-0.757, 1.714, 299, 3, 344, 69],
        [-0.64, 1.713, 368, 2, 403, 76],
        [-0.161, 1.709, 679, 4, 708, 80],
        [-0.036, 1.707, 722, 4, 755, 78],
        [0.598, 1.711, 984, 3, 1021, 63],
        [1.26, 1.709, 1415, 2, 1456, 58],
        [-1.268, 1.365, 84, 164, 125, 237],
        [-0.76, 1.369, 301, 166, 338, 238],
        [-0.642, 1.366, 365, 169, 405, 241],
        [-0.165, 1.36, 600, 176, 632, 280],
        [-0.027, 1.365, 674, 176, 710, 237],
        [0.596, 1.366, 979, 167, 1020, 241],
        [1.26, 1.36, 1409, 171, 1447, 267],
        [-0.758, 1.073, 302, 341, 340, 395],
        [-0.156, 1.064, 595, 347, 633, 420],
        [0.59, 1.07, 981, 364, 1017, 433],
        [1.26, 1.056, 1410, 368, 1447, 442],
        [-1.262, 0.765, 91, 494, 121, 562],
        [-0.64, 0.766, 373, 518, 408, 581],
        [-0.155, 0.764, 599, 531, 627, 605],
        [-0.031, 0.76, 721, 541, 756, 615],
        [0.598, 0.764, 979, 549, 1019, 641],
      ]
    : [
        [-1.318, 1.532, 6, 115, 54, 183],
        [-1.318, 1.213, 5, 308, 54, 386],
        [-0.813, 1.573, 322, 83, 360, 173],
        [-0.813, 1.22, 323, 312, 357, 395],
        [-0.04, 1.539, 742, 86, 778, 194],
        [0.623, 1.694, 1102, 10, 1138, 60],
        [0.623, 1.5, 1096, 105, 1133, 195],
        [1.149, 1.527, 1399, 122, 1425, 210],
        [1.149, 1.21, 1390, 315, 1420, 391],
      ]
  const [ox, oy] = accounts ? [316, 410] : [282, 324]
  for (const [x, y, left, top, right, bottom] of labels) {
    const g = mapped(
      0.081,
      (bottom - top) * 0.00152,
      (u, v) => [(ox + left + u * (right - left)) / 2, (oy + top + v * (bottom - top)) / 2],
      c.imageHeight,
    )
    overview(add(a, g, mat({ map: photo, transparent: true, opacity: 0.64 }), x, y, -0.521))
  }
  for (let i = 1; i < shelves.length; i++) {
    for (const [l, r] of accounts ? [[-1.366, 1.366]] : plainLedges[i]) {
      const x = (l + r) / 2,
        y = shelves[i],
        w = r - l
      add(a, plane(w, 0.397), pane, x, y - 0.001, -0.321).rotation.x = -Math.PI / 2
      box(a, x, y - 0.005, -0.121, w, 0.008, 0.005, 0x426158)
      for (const end of [l, r]) box(a, end, y - 0.004, -0.321, 0.004, 0.008, 0.4, 0x38544f)
      for (const t of accounts
        ? [0.06, 0.23, 0.41, 0.56, 0.73, 0.947]
        : i === 2
          ? [0.07, 0.29, 0.5, 0.71, 0.93]
          : [0.12, 0.88]) {
        box(a, l + w * t, y - 0.015, -0.504, 0.067, 0.028, 0.035, 0x726454)
        box(a, l + w * t, y - 0.011, -0.377, 0.009, 0.016, 0.25, 0x736858)
      }
    }
  }
  box(a, accounts ? -0.272 : 0.157, 1.117, -0.002, 0.004, 1.86, 0.004, 0x887d6c)
  mounts(a, c, texture, targets, shelves)
}

// P7160403 and P7160415. The basin and bottle stand clear of both glass
// shelves. The backing and shelf brackets are confined to the right bay.
export function dailyCase(scene, c, texture, targets, mapped) {
  const a = group(scene, c.x, 0, c.z, c.angle)
  frame(a, c)
  const pane = glass()
  const contact = shadow(0.54)
  const panel = (m) => {
    m.userData = { cabinet: c, overview: true }
    targets.push(m)
    return m
  }
  const veneer = (width, height, tint) => {
    const geo = new T.PlaneGeometry(width, height, 64, 40)
    const color = []
    for (let i = 0; i < geo.attributes.position.count; i++) {
      const x = geo.attributes.uv.getX(i),
        y = geo.attributes.uv.getY(i)
      const ambient =
        0.59 + 0.37 * y + 0.17 * Math.cos(4.7 * x - 2.35) + 0.055 * Math.cos(17 * x) - 0.1 * Math.exp(-24 * y)
      color.push(...new T.Color(tint).multiplyScalar(ambient).toArray())
    }
    geo.setAttribute('color', new T.Float32BufferAttribute(color, 3))
    return geo
  }
  box(a, 0, 0.422, -0.539, 2.703, 0.308, 0.919, 0xb09c88)
  box(a, 0, 0.579, -0.533, 2.705, 0.01, 0.948, 0xbda889)
  panel(add(a, plane(2.705, 0.226), mat({ color: 0xb1a08c }), 0, 0.359, -0.077))
  box(a, 0.441, 1.155, -0.679, 1.718, 1.142, 0.036, 0xa39a8a)
  panel(add(a, veneer(1.718, 1.14, 0xfff6e6), mat({ vertexColors: true }), 0.441, 1.155, -0.659))
  const pic = texture(c.photo)
  // Sample the caption strip independently to keep the top of the plinth free.
  const band = mapped(2.69, 0.116, (u, v) => [211 + 659 * u, 522 - 31 * u + v * (30 - 5 * u)], c.imageHeight)
  panel(add(a, band, mat({ map: pic, color: 0xebe7dc }), 0, 0.509, -0.055)).rotation.x = -0.39
  for (const x of [-0.414, -0.31, 0.106, 0.248, 0.669, 0.804, 1.205, 1.298])
    box(a, x, 1.153, -0.656, 0.002, 1.14, 0.003, 0x726658)
  for (const [x, L, R] of [
    [-0.36, 535, 576],
    [0.175, 794, 832],
    [0.737, 1058, 1100],
    [1.25, 1301, 1326],
  ]) {
    for (const [y, T, B] of [
      [1.535, -45, 34],
      [1.19, 141, 227],
    ]) {
      const strip = mapped(
        0.09,
        0.174,
        (u, v) => [(288 + L + u * (R - L)) / 2, (466 + T + v * (B - T)) / 2],
        c.imageHeight,
      )
      panel(add(a, strip, mat({ map: pic }), x, y, -0.654))
    }
  }
  for (const y of dailyShelves.slice(1)) {
    add(a, plane(1.718, 0.44), pane, 0.441, y - 0.002, -0.438).rotation.x = -Math.PI / 2
    for (const z of [-0.218, -0.649]) box(a, 0.441, y - 0.005, z, 1.718, 0.009, 0.004, 0x48635c)
    for (const u of [-0.418, 1.3]) box(a, u, y - 0.005, -0.439, 0.003, 0.009, 0.441, 0x557168)
    for (const u of [-0.343, 0.192, 0.752, 1.248]) {
      box(a, u, y - 0.015, -0.475, 0.009, 0.019, 0.361, 0x564d42)
      box(a, u, y - 0.018, -0.637, 0.051, 0.032, 0.041, 0x756958)
    }
    add(a, plane(1.76, 0.07), contact, 0.44, y - 0.02, -0.651)
  }
  box(a, 0.083, 1.115, -0.004, 0.004, 1.865, 0.004, 0x948e85)
  mounts(a, c, texture, targets, dailyShelves)
}

export function templeCase(scene, c, texture, targets, mapped) {
  const root = group(scene, c.x, 0, c.z, c.angle)
  if (!c.back) frame(root, c)
  templeCabinet(root, c, texture, targets, mapped, glass())
  mounts(root, c, texture, targets, templeShelves[Number(c.back)])
}

export function hoardCase(scene, c, texture, targets, mapped) {
  const root = group(scene, c.x, 0, c.z, c.angle)
  if (!c.back) frame(root, c)
  hoardCabinet(root, c, texture, targets, mapped, glass())
  mounts(root, c, texture, targets, hoardShelves[Number(c.back)])
}

export function burialCase(scene, c, texture, targets, mapped) {
  const root = group(scene, c.x, 0, c.z, c.angle)
  if (!c.back) frame(root, c)
  burialCabinet(root, c, texture, targets, mapped, glass())
  mounts(root, c, texture, targets, burialShelves[Number(c.back)])
}
