import * as T from 'three'
import { islands } from './campanaCases.js'
import { islandGeometry } from './campanaForms.js'
import { glaze } from '../attic652/attic652.js'
import notes from './campanaNotes.json' with { type: 'json' }
import { unit } from '../../core/palace.js'
import { add, group, plane, mat } from '../../core/scene.js'

// Soft occlusion around the foot, not a square opaque patch on the glass.
export function contactMaterial() {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 q;
    void main(){ q=2.*uv-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec2 q;
    void main(){
      float r=dot(q,q);
      float a=.39*exp(-10.*r)+.24*exp(-3.*r);
      gl_FragColor=vec4(.09,.057,.029,a*(1.-smoothstep(.7,1.,r)));
      #include <colorspace_fragment>
    }`,
  })
}
export function buildIslands(
  root,
  zone,
  faces,
  cuts,
  { box, local, glass, inscription, oak, walnut, steel, lamp, contact },
) {
  const metal = [6, 0x716960],
    back = [6, 0x4f483f],
    deck = 0.894,
    top = 2.291
  for (const shelfCase of islands.filter((c) => String(c.room) === zone.n)) {
    const { bay, width: w, depth: d, x, z, shelf, items } = shelfCase
    const g = group(root, x * unit, 0, z * unit)
    cuts.push([g.position.x, g.position.z, w / 2, d / 2 + 0.132])
    function shadow(x, y, z, width, depth) {
      const mesh = add(g, plane(width, depth), contact, x, y + 0.0017, z)
      mesh.rotation.x = -Math.PI / 2
    }
    shadow(0, 0.012, 0, w * 1.84, d * 2.25)
    const mainH = top - deck
    box(g, walnut, 0, deck - 0.038, 0, w - 0.063, 0.068, d - 0.031)
    box(g, back, 0, deck - 0.004, 0, w - 0.042, 0.008, d - 0.031)
    box(g, steel, 0, top + 0.003, 0, w, 0.057, d)
    box(g, metal, 0, top - 0.028, 0, w - 0.087, 0.012, d - 0.085)
    // Side panels run down to the floor. The front lip and readers slope
    // outwards, leaving the span between the two uprights clear.
    for (const sign of [-1, 1]) {
      const u = sign * (w / 2 - 0.027)
      const panel = group(g, 0, 0, 0, sign === 1 ? 0 : Math.PI)
      box(g, oak, u, 0.439, 0, 0.052, 0.86, d)
      box(g, steel, u - sign * 0.03, 0.442, 0, 0.01, 0.856, d - 0.018)
      box(g, walnut, u, 0.024, 0, 0.053, 0.041, d)
      box(g, steel, u, deck - 0.023, 0, 0.054, 0.046, d)
      shadow(u, 0.012, 0, 0.43, d * 1.76)
      for (const s of [-1, 1]) {
        box(g, steel, u, (deck + top) / 2, s * (d / 2 - 0.017), 0.045, mainH, 0.034)
        box(g, metal, u + sign * 0.023, (deck + top) / 2, s * (d / 2 - 0.012), 0.0028, mainH, 0.012)
      }
      for (const y of [shelf, top - 0.008, deck]) {
        box(g, steel, u, y, 0, 0.047, 0.021, d - 0.039)
        box(panel, steel, 0, y, d / 2 - 0.014, w - 0.078, 0.016, 0.023)
      }
      box(panel, lamp, 0, top - 0.036, d * 0.295, w - 0.201, 0.005, 0.053)
      const slant = box(panel, metal, 0, deck - 0.047, d / 2 + 0.053, w - 0.064, 0.014, 0.151)
      slant.rotation.x = 0.578
      const text = inscription(w - 0.099, 0.119, (_, line, H) => {
        line(String(bay).padStart(2, '0'), 67, H / 2, Math.min(45, H * 0.72), '#f2d89f', 92)
        const labels = items.map((k) => k.inv).join('   ·   ')
        line(labels, 561, H / 2, Math.min(27, H * 0.45), '#f4eddc', 822)
      })
      add(panel, plane(w - 0.099, 0.119), mat({ map: text }), 0, deck - 0.038, d / 2 + 0.062).rotation.x =
        0.578 - Math.PI / 2
      add(panel, plane(w - 0.08, mainH - 0.038), glass, 0, (deck + top) / 2, d / 2 - 0.01)
      add(g, plane(d - 0.058, mainH - 0.046), glass, u, (deck + top) / 2, 0, (sign * Math.PI) / 2)
    }
    function glassShelf(y, left, right) {
      const centre = (right + left) / 2
      add(g, plane(right - left, d - 0.032), glass, centre, y, 0).rotation.x = -Math.PI / 2
      add(g, plane(right - left, d - 0.032), glass, centre, y - 0.007, 0).rotation.x = Math.PI / 2
    }
    if (bay === 14) {
      // Backing with four individually suspended Corinthian pinakes.
      box(g, metal, -0.417, (top + deck) / 2, 0.01, 0.418, mainH - 0.086, 0.04)
      box(g, [6, 0x82715b], -0.417, (top + deck) / 2, 0.031, 0.397, mainH - 0.112, 0.003)
      glassShelf(shelf, -0.2, w / 2 - 0.034)
    } else glassShelf(shelf, -w / 2 + 0.034, w / 2 - 0.034)
    if (bay === 15 && zone.n === '653') {
      glassShelf(1.911, -w / 2 + 0.031, w / 2 - 0.031)
      for (const s of [-1, 1]) box(g, steel, 0, 1.911, s * (d / 2 - 0.012), w - 0.062, 0.014, 0.02)
    }
    for (const item of items) {
      const {
        ark,
        at: [u, lift, v],
        form,
      } = item
      const geo = islandGeometry(item)
      const size = geo.boundingBox.getSize(new T.Vector3())
      const level = item.upper ? shelf : deck
      const base = item.plaque ? lift : level + lift
      if (item.plaque) {
        box(g, steel, u, base + size.y * 0.5, v - 0.005, size.x + 0.009, size.y + 0.009, 0.003)
        for (const s of [-1, 1]) box(g, metal, u + s * size.x * 0.28, base, v, 0.003, 0.004, 0.019)
      } else {
        if (form === 'cup') {
          for (const s of [-1, 1]) {
            box(g, metal, u + s * 0.059, level + 0.011, v + 0.04, 0.005, 0.022, 0.109)
            box(g, metal, u + s * 0.059, level + 0.048, v - 0.023, 0.004, 0.096, 0.009).rotation.x = -0.34
          }
          box(g, metal, u, level + 0.008, v + 0.055, 0.127, 0.014, 0.011)
        } else if (form === 'dinos') {
          for (const s of [-1, 1]) {
            box(g, steel, u + s * 0.063, level + 0.034, v, 0.011, 0.068, 0.011)
            box(g, steel, u, level + 0.034, v + s * 0.063, 0.011, 0.068, 0.011)
          }
          box(g, steel, u, level + 0.007, v, 0.136, 0.014, 0.132)
        } else if (lift) {
          const width = Math.min(0.247, size.x * 0.71),
            depth = Math.min(0.24, size.z * 0.85)
          box(g, metal, u, level + lift / 2, v, width, lift, depth)
          if (form === 'bull') box(g, steel, u + 0.033, base + size.y * 0.47, v - 0.008, 0.003, size.y, 0.005)
          shadow(u, level, v, width * 1.86, depth * 1.56)
        }
        shadow(u, base, v, Math.min(size.x * 1.54, w * 0.44), Math.min(size.z * 1.6, d * 0.72))
      }
      const mesh = add(g, geo, glaze(local('/objects/' + ark + '.jpg', 1200)), u, base + size.y / 2, v)
      mesh.userData.reader = {
        id: ark,
        zone,
        model: true,
        bay,
        action: 'archive:spot-' + ark,
        title: notes[ark].title.map((t) => t + ' · 2019'),
      }
      faces.push(mesh)
    }
  }
}
