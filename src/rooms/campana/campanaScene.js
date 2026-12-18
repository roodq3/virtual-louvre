import { buildIslands, contactMaterial } from './campanaFurniture.js'
import { buildCase26, case26, buildWallCases } from '../attic652/attic652.js'
import plates from './campanaPlates.json' with { type: 'json' }
import * as T from 'three'
import { group, add, plane, mat, batch } from '../../core/scene.js'
import { unit, findRoom } from '../../core/palace.js'
import {
  campanaTransfers,
  campanaBays,
  campanaBay,
  campanaNames,
  campanaPhotos,
  campanaPlan,
} from './campana.js'
import { campanaFinish, campanaGlass } from './campanaFinish.js'
import updates from './campanaUpdates.json' with { type: 'json' }
import notes from './campanaNotes.json' with { type: 'json' }
import images from '../../catalog/roomImages.json' with { type: 'json' }

const half = Math.PI / 2,
  pi = Math.PI,
  H = 5.1
const emerald = [1, 0x507a62],
  dark = [1, 0x214942],
  oak = [2, 0x9d5834],
  walnut = [2, 0x673822]
const leaf = [3, 0xe2b86c],
  linen = [4, 0xc4b9a0],
  plaster = [5, 0xe2d6b8],
  steel = [6, 0x303337]
const lamp = [7, 0xfff7cf],
  day = [7, 0xd5eaf5],
  frieze = [8, 0x588965]

function frame(parent, surface, style, x, y, z, w, h, d) {
  const geo = new T.BoxGeometry(w, h, d)
  const length = geo.attributes.position.count
  const c = new T.Color(style[1])
  const rgb = new Float32Array(length * 3)
  for (let i = 0; i < length; i++) c.toArray(rgb, i * 3)
  geo.setAttribute('tint', new T.BufferAttribute(rgb, 3))
  geo.setAttribute('finish', new T.BufferAttribute(new Float32Array(length).fill(style[0]), 1))
  return add(parent, geo, surface, x, y, z)
}

// Caption strips and case indexes belong to the virtual reader. Keep the
// 2019 wall photographs intact, including their original aspect ratios.
function inscription(w, h, draw) {
  if (typeof document === 'undefined') return new T.Texture()
  const el = document.createElement('canvas')
  el.width = 1024
  el.height = Math.max(48, Math.round((1024 * h) / w))
  const ctx = el.getContext('2d')
  ctx.fillStyle = '#163936'
  ctx.fillRect(0, 0, el.width, el.height)
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  const line = (text, x, y, size, colour = '#f3e1be', width = 950, font = 'Georgia, serif') => {
    ctx.fillStyle = colour
    ctx.font = size + 'px ' + font
    ctx.fillText(text, x, y, width)
  }
  draw(ctx, line, el.height)
  const t = new T.CanvasTexture(el)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}

export function campanaRooms(scene, cuts, texture) {
  const root = group(scene, 0, 0, 0)
  root.name = 'Galerie Campana'
  scene.userData.campanaQueue = []
  const surface = campanaFinish(texture),
    glass = campanaGlass(),
    contact = contactMaterial()
  const readers = (scene.userData.campana = {})
  const box = (g, ...a) => frame(g, surface, ...a)
  for (const [n, [west, east, north, start, end, from, to]] of Object.entries(campanaPlan)) {
    const local = (path, limit) =>
      texture?.(path, limit, (load) =>
        scene.userData.campanaQueue.push({
          load,
          x: ((west + east) * unit) / 2,
          z: ((north + back) * unit) / 2,
          salon: true,
          campana: true,
        }),
      ) ?? null
    const zone = findRoom(n),
      faces = (readers[n] = [])
    const letter = campanaNames[n][1].split(' ').at(-1)
    const photos = campanaPhotos[n] || []
    const records = campanaBays[n]
    const back = n === '655' ? 371 : 368.8
    const floor = (a, b, c, d) => {
      const w = (b - a) * unit,
        depth = (d - c) * unit,
        x = ((a + b) * unit) / 2,
        z = ((c + d) * unit) / 2
      box(root, [0, 0xffffff], x, 0.003, z, w, 0.016, depth)
      box(root, plaster, x, H + 0.04, z, w, 0.08, depth)
    }
    floor(west, east, north, back)
    if (start < west) floor(start, west, 363.4, 368.8)
    if (east < end) floor(east, end, 363.4, 368.8)
    if (from) floor(from, to, north - 1, north)
    const picture = (g, x, y, z, w, h, map, info) => {
      const face = add(g, plane(w, h), mat({ map }), x, y, z)
      if (info) {
        face.userData.reader = { zone, ...info }
        faces.push(face)
      }
      return face
    }
    const portal = (g, w) => {
      box(g, dark, 0, (H + 3.27) / 2, 0, w, H - 3.27, 0.26)
      for (const i of [-1, 1]) {
        box(g, walnut, i * (w / 2 - 0.058), 1.67, 0, 0.116, 3.34, 0.36)
        box(g, oak, i * (w / 2 - 0.028), 1.67, 0, 0.045, 3.34, 0.39)
        box(g, leaf, i * (w / 2 - 0.079), 1.67, 0, 0.011, 3.34, 0.403)
      }
      for (const [m, y, h, d] of [
        [walnut, 3.27, 0.18, 0.36],
        [oak, 3.4, 0.09, 0.4],
        [leaf, 3.18, 0.018, 0.39],
        [oak, 3.47, 0.058, 0.46],
        [frieze, H - 0.42, 0.19, 0.34],
        [leaf, H - 0.28, 0.09, 0.39],
        [leaf, H - 0.1, 0.08, 0.5],
      ])
        box(g, m, 0, y, 0, w, h, d)
    }
    if (from) {
      const [, destination, axis, , , far] = campanaTransfers.find(([room]) => String(room) === n)
      const width = (to - from) * unit
      const doors = group(root, axis * unit, 0, north * unit)
      portal(doors, width)
      // Close the entire recess up to the back of the neighbouring façade.
      // Otherwise a walkable strip on the floor map cuts behind its panels.
      cuts.push([axis * unit, ((north + far) * unit) / 2, width / 2 + 0.13, ((north - far) * unit) / 2])
      const face = destination === 645 ? [6, 0x66655d] : destination === 649 ? plaster : dark
      box(doors, walnut, 0, 1.61, -0.088, width, 3.22, 0.14)
      for (const sign of [-1, 1]) {
        const sash = group(doors, sign * (width / 4 - 0.035), 0, 0)
        const pane = width / 2 - 0.114
        box(sash, face, 0, 1.57, 0.008, pane, 3.14, 0.056)
        for (const x of [-1, 1]) box(sash, leaf, x * (pane / 2 - 0.092), 1.55, 0.045, 0.022, 2.89, 0.019)
        for (const y of [0.114, 0.926, 2.99]) box(sash, leaf, 0, y, 0.046, pane - 0.169, 0.028, 0.022)
        box(sash, leaf, -sign * (pane / 2 - 0.148), 1.076, 0.089, 0.035, 0.228, 0.089)
        if (destination === 645) add(sash, plane(pane, 3.14), glass, 0, 1.57, 0.059)
      }
      const plaque = inscription(0.7, 0.205, (_, line, h) => line('→   ' + destination, 512, h / 2, 112))
      picture(doors, 0, 2.372, 0.084, 0.7, 0.205, plaque)
    }
    if (n !== '659') portal(group(root, start * unit, 0, 366.1 * unit, half), 5.4 * unit)
    const wall = (g, width) => {
      box(g, emerald, 0, H / 2, 0.068, width, H, 0.049)
      for (const [style, y, h, d] of [
        [walnut, 0.12, 0.24, 0.11],
        [oak, 0.243, 0.052, 0.142],
        [oak, 0.304, 0.069, 0.107],
        [walnut, 3.218, 0.185, 0.121],
        [oak, 3.325, 0.062, 0.162],
        [frieze, 4.617, 0.194, 0.056],
        [leaf, 4.736, 0.052, 0.084],
        [dark, 4.8, 0.07, 0.118],
        [leaf, 4.865, 0.08, 0.16],
        [leaf, 4.935, 0.038, 0.209],
        [plaster, 5.028, 0.143, 0.28],
        [leaf, 5.067, 0.061, 0.36],
      ])
        box(g, style, 0, y, 0.071 + d / 2, width, h, d)
    }
    const span = (a, b, z, angle = 0) => {
      if (b - a < 0.04) return
      const g = group(root, ((a + b) * unit) / 2, 0, z * unit, angle)
      wall(g, (b - a) * unit)
      return g
    }
    const side = (x, a, b, angle) => {
      if (b - a < 0.04) return
      const g = group(root, x * unit, 0, ((a + b) * unit) / 2, angle)
      wall(g, (b - a) * unit)
      return g
    }
    const obstacle = (g, w, d) => {
      const vertical = Math.abs(Math.sin(g.rotation.y)) > 0.5
      cuts.push([
        g.position.x + (Math.sin(g.rotation.y) * d) / 2,
        g.position.z + (Math.cos(g.rotation.y) * d) / 2,
        (vertical ? d : w) / 2,
        (vertical ? w : d) / 2,
      ])
    }
    const showcase = (g, w) => {
      obstacle(g, w, 0.527)
      box(g, dark, 0, 1.79, 0.104, w, 2.67, 0.132)
      box(g, linen, 0, 1.602, 0.185, w - 0.072, 1.987, 0.07)
      box(g, walnut, 0, 0.257, 0.275, w, 0.512, 0.475)
      box(g, oak, 0, 0.277, 0.506, w - 0.02, 0.3, 0.043)
      for (const [m, y, h, d] of [
        [walnut, 0.09, 0.11, 0.529],
        [oak, 0.143, 0.031, 0.54],
        [oak, 0.408, 0.074, 0.531],
        [walnut, 0.48, 0.069, 0.549],
        [steel, 0.553, 0.077, 0.51],
        [dark, 0.62, 0.066, 0.461],
        [steel, 2.596, 0.055, 0.47],
        [walnut, 3.134, 0.173, 0.506],
        [oak, 3.232, 0.05, 0.53],
        [walnut, 3.306, 0.105, 0.55],
        [oak, 3.39, 0.06, 0.589],
        [lamp, 2.546, 0.026, 0.413],
      ])
        box(g, m, 0, y, d / 2, w, h, d)
      box(g, steel, 0, 1.64, 0.085, w, 2.78, 0.019)
      for (const sign of [-1, 1]) {
        box(g, walnut, sign * (w / 2 - 0.032), 1.81, 0.267, 0.064, 2.615, 0.49)
        box(g, steel, sign * (w / 2 - 0.024), 1.8, 0.521, 0.037, 2.606, 0.045)
        box(g, leaf, sign * (w / 2 - 0.044), 1.8, 0.514, 0.008, 2.626, 0.032)
      }
      add(g, plane(w - 0.07, 2.51), glass, 0, 1.78, 0.499)
    }
    const caption = (g, text, w) => {
      const length = Math.min(w - 0.14, 3.1)
      const strip = inscription(length, 0.22, (_, line, h) => line(text, 512, h / 2, Math.min(40, h * 0.53)))
      picture(g, 0, 2.847, 0.23, length, 0.22, strip)
    }
    const photoInfo = {
      id: 'scene' + n,
      action: 'photo',
      title: ['2019 年 3 月陈列 · ' + n, 'March 2019 installation · ' + n],
    }
    const directoryInfo = {
      id: 'index' + n,
      action: 'photo',
      title: ['2025 年展柜目录 · ' + n, '2025 case index · ' + n],
    }
    function indexPanel(g, w, entries) {
      showcase(g, w)
      const h = 1.824,
        width = Math.min(w - 0.19, 3.76)
      const columns = entries.length > 12 ? 3 : 2
      const rows = Math.ceil(entries.length / columns)
      const index = inscription(width, h, (ctx, line, height) => {
        line('GALERIE   CAMPANA    ' + letter, 512, 56, 44)
        line('S A L L E    ' + n + '       /       J U I N    2 0 2 5', 512, 107, 21, '#dac698')
        const step = (height - 152) / rows
        for (let i = 0; i < entries.length; i++) {
          const [, place, count] = entries[i]
          const x = ((i % columns) * 1000) / columns + 12,
            y = 134 + Math.floor(i / columns) * step
          ctx.fillStyle = 'rgba(215,195,144,.32)'
          ctx.fillRect(x + 19, y, 1000 / columns - 38, 1.8)
          ctx.textAlign = 'left'
          line(
            campanaBay(place, (_, en) => en),
            x + 22,
            y + step / 2,
            Math.min(25, step * 0.67),
            '#f1ebdd',
            1000 / columns - 108,
            'sans-serif',
          )
          ctx.textAlign = 'right'
          line(String(count), x + 1000 / columns - 25, y + step / 2, 26, '#eac47b', 56)
        }
      })
      const face = picture(g, 0, 1.594, 0.241, width, h, index, directoryInfo)
      face.userData.entries = entries.map(([id, place, count]) => ({
        zone,
        id: 'bay' + id,
        action: 'archive:campana' + n + '_' + id,
        title: [
          campanaBay(place, (a) => a) + ' · ' + count + ' 件',
          campanaBay(place, (_, b) => b) + ' · ' + count + ' records',
        ],
      }))
      face.userData.grid = { columns, rows, height: Math.round((1024 * h) / width) }
      caption(g, 'C A T A L O G U E      ·      2 0 2 5', w)
    }
    function imagePanel(g, w, list) {
      showcase(g, w)
      const gap = 0.114,
        width = Math.min(2.43, (w - 0.24 - gap * (list.length - 1)) / list.length)
      for (const [i, { file }] of list.entries()) {
        const x = (i - (list.length - 1) / 2) * (width + gap),
          h = width * 0.75
        box(g, steel, x, 1.594, 0.263, width + 0.054, h + 0.054, 0.032)
        picture(g, x, 1.594, 0.284, width, h, local('/rooms/' + file + '.jpg', 1280), photoInfo)
      }
      caption(g, 'C A M P A N A    ' + letter + '     /     M A R S   2 0 1 9', w)
    }
    const works = photos.length ? photos.flatMap((p) => p.marks.map(([ark]) => ark)) : plates[n].objects
    function prints(g, w, items) {
      showcase(g, w)
      const step = (w - 0.2) / items.length
      for (const [i, ark] of items.entries()) {
        const [a, b] = images[ark],
          scale = Math.min(1.42 / b, (step - 0.116) / a)
        const x = step * (i - (items.length - 1) / 2)
        box(g, steel, x, 1.656, 0.265, a * scale + 0.042, b * scale + 0.042, 0.047)
        picture(g, x, 1.656, 0.29, a * scale, b * scale, local('/objects/' + ark + '.jpg', 512), {
          action: 'archive:spot-' + ark,
          id: ark,
          title: notes[ark].title,
        })
        const label = inscription(0.71, 0.123, (_, line, h) => line(updates[ark].inv, 512, h * 0.5, 88))
        picture(g, x, 0.802, 0.289, Math.min(0.71, step - 0.07), 0.123, label)
        if (i) box(g, steel, x - step / 2, 1.779, 0.51, 0.028, 2.529, 0.046)
      }
      caption(g, 'P H O T O T H È Q U E     /     ' + n + '     ·     2025', w)
    }
    if (n === '651') {
      const { x, z, width, depth } = case26
      const stand = group(root, x * unit, 0, z * unit)
      cuts.push([x * unit, z * unit, width / 2, depth / 2 + 0.137])
      buildCase26(stand, faces, zone, { box, local, glass, inscription, oak, walnut, steel, lamp })
    }
    buildIslands(root, zone, faces, cuts, {
      box,
      local,
      glass,
      inscription,
      oak,
      walnut,
      steel,
      lamp,
      contact,
    })
    const main = span(to || west, east, north)
    const mainWidth = (east - (to || west)) * unit - 0.96
    if (n === '652') {
      buildWallCases(main, faces, zone, {
        box,
        obstacle,
        local,
        glass,
        inscription,
        oak,
        walnut,
        steel,
        linen,
        dark,
        lamp,
        leaf,
      })
      const panel = (s) => group(root, main.position.x + s * 3.652, 0, main.position.z)
      imagePanel(panel(-1), 2.96, photos)
      indexPanel(panel(1), 2.96, records)
    } else if (photos.length) imagePanel(main, mainWidth, photos)
    else indexPanel(main, mainWidth, records)
    if (from) {
      const left = span(west, from, north)
      if (n === '655') indexPanel(left, (from - west) * unit - 0.75, records)
      if (n === '659') prints(left, (from - west) * unit - 0.97, [plates[n].roundel])
    }
    for (const s of [-1, 1]) {
      const x = s < 0 ? west : east
      const g = side(x, north, 363.4, -s * half)
      const w = (363.4 - north) * unit - 1.44
      const divide = Math.ceil(works.length / 2)
      prints(g, w, s < 0 ? works.slice(0, divide) : works.slice(divide))
      if (x === 747 || x === 908.8) side(x, 363.4, 368.8, -s * half)
    }
    span(start, west, 363.4)
    span(east, end, 363.4)
    if (n === '655') {
      side(west, 368.8, 371, half)
      side(east, 368.8, 371, -half)
      span(start, west, 368.8, pi)
      span(east, end, 368.8, pi)
    }
    const south = span(n === '655' ? west : start, n === '655' ? east : end, back, pi)
    const width = (n === '655' ? east - west : end - start) * unit
    for (const x of [-width * 0.217, width * 0.217]) {
      const win = group(south, x, 0, 0)
      box(win, walnut, 0, 2.414, 0.088, 1.94, 4.09, 0.101)
      box(win, day, 0, 2.427, 0.151, 1.71, 3.81, 0.024)
      for (let j = -1; j <= 1; j++) {
        box(win, steel, 0.846 * j, 2.427, 0.184, j === 0 ? 0.045 : 0.085, 3.874, 0.066)
        box(win, oak, 0.93 * j, 2.427, 0.18, j === 0 ? 0.014 : 0.055, 3.98, 0.036)
      }
      for (let j = -3; j <= 3; j++) box(win, steel, 0, 2.427 + j * 0.636, 0.189, 1.69, 0.039, 0.054)
      for (const [y, h, d] of [
        [0.483, 0.097, 0.24],
        [0.39, 0.078, 0.19],
        [4.376, 0.092, 0.185],
        [4.463, 0.073, 0.25],
      ])
        box(win, oak, 0, y, d / 2, 1.998, h, d)
    }
    // Slotted floor grilles visible under the cases on both views of 653.
    if (photos.length) {
      const grate = group(root, ((east + west) * unit) / 2, 0, (north + 3.26) * unit)
      box(grate, steel, 0, 0.014, 0, 0.49, 0.005, 0.425)
      for (let j = -8; j <= 8; j++) box(grate, walnut, j * 0.026, 0.02, 0, 0.014, 0.007, 0.412)
    }
    if (plates[n]) {
      const ark = plates[n].ceiling
      const center = group(root, ((east + west) * unit) / 2, 0, ((north + back) * unit) / 2)
      const [px, py] = images[ark]
      // INV 2232 A gives the central compartment. The Heim photograph
      // includes both coves, while its inventory size covers only the centre.
      const width = { 652: 5.6, 653: 3.82, 654: 4.14, 655: 9.05, 656: 4.18, 657: 4.6, 658: 5.64, 659: 6 }[n]
      const depth = n === '659' ? 3.7 : (width * py) / px
      const curve = n === '655'
      const panel = new T.PlaneGeometry(width, depth, 1, curve ? 36 : 1)
      if (curve) {
        const p = panel.attributes.position
        for (let i = 0; i < p.count; i++) {
          const corner = Math.max(0, (Math.abs(p.getY(i)) * 2) / depth - 0.41) / 0.59
          p.setZ(i, 0.405 * corner * corner)
        }
        panel.computeVertexNormals()
      }
      const painting = add(
        center,
        panel,
        mat({ map: local('/objects/' + ark + '.jpg', 1500), color: 0xfff3db }),
        0,
        5.018,
        0,
      )
      painting.rotation.x = half
      painting.userData.reader = {
        zone,
        action: 'archive:spot-' + ark,
        id: ark,
        ceiling: true,
        title: notes[ark].title.map((name) => name + ' · 2025'),
      }
      faces.push(painting)
      for (const sign of [-1, 1]) {
        for (const [y, h, trim, offset, finish] of [
          [5.038, 0.084, 0.231, 0.112, walnut],
          [4.988, 0.063, 0.077, 0.037, leaf],
          [4.958, 0.046, 0.039, 0.105, dark],
          [4.93, 0.063, 0.116, 0.163, leaf],
          [4.986, 0.043, 0.028, 0.24, leaf],
        ]) {
          box(
            center,
            finish,
            0,
            y - (curve ? 0.401 : 0),
            sign * (depth / 2 + offset),
            width + 2 * offset + trim,
            h,
            trim,
          )
          if (!curve)
            box(center, finish, sign * (width / 2 + offset), y, 0, trim, h, depth + 2 * offset + trim)
        }
        if (curve) {
          // Sweep the gilded returns along the edges of the cove.
          const height = (z) => 5.01 - 0.405 * (Math.max(0, (Math.abs(z) * 2) / depth - 0.41) / 0.59) ** 2
          for (let i = 0; i < 36; i++) {
            const z0 = depth * (i / 36 - 0.5),
              z1 = z0 + depth / 36
            const slope = height(z1) - height(z0)
            const trim = box(
              center,
              leaf,
              sign * (width / 2 + 0.059),
              (height(z1) + height(z0)) / 2,
              (z1 + z0) / 2,
              0.122,
              0.098,
              Math.hypot(slope, z1 - z0) + 0.004,
            )
            trim.rotation.x = -Math.atan2(slope, z1 - z0)
          }
        }
      }
    }
  }
  batch(root, [surface, glass, contact], 13)
  // The nine halls have their own floor, opaque doors, walls and ceiling.
  // Keep the entire enfilade on the same layer, including the door reveals.
  // Layer zero still serves raycasts and views from the rest of the floor.
  root.traverse((m) => m.layers.enable(2))
}

export function readerAt(scene, zone, ray) {
  const faces = scene.userData.campana?.[zone?.n]
  if (!faces) return
  const hit = ray.intersectObjects(faces, false)[0]
  if (!hit || hit.distance > 4.8) return
  const { reader, grid, entries } = hit.object.userData
  if (!grid) return reader
  const { columns, rows, height } = grid
  const col = Math.floor(((hit.uv.x * 1024 - 12) * columns) / 1000)
  const row = Math.floor((((1 - hit.uv.y) * height - 134) * rows) / (height - 152))
  if (col >= 0 && col < columns && row >= 0 && row < rows) return entries[row * columns + col] || reader
  return reader
}
