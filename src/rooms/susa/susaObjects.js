import { burialVessel } from './burialVessels.js'
import { burialFind } from './burialFinds.js'
import { hoardSolid } from './hoardSolids.js'
import { templeSolid } from '../susa-region/templeSolids.js'
import { dailySolid } from '../susa-region/dailySolids.js'
import { accountSolid } from '../susa-region/accountSolids.js'
import { plainSolid, refineClay } from '../susa-region/plainSolids.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import photos from '../../catalog/caseImages.json' with { type: 'json' }

// Work in the object's own frame, standing on the xz plane. Map only
// surfaces seen in the source view. No repeated decoration on the reverse.
export function susaGeometry(item) {
  const { form: f, radians, size } = item.shape
  const [h, w, d] = size.map((n) => n / 100)
  const [sw, sh] = f.close ? (f.no === 60 ? [640, 445] : [480, 614]) : photos[item.ark]
  const scale = 200 / Math.max(sw, sh)
  const parts = []
  function include(g, sample) {
    const { position: p, uv } = g.attributes
    const coverage = []
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const [u, v, factor] = sample ? sample(x, y, z, i) : [100, 100, 0]
      if (factor < 0) uv.setXY(i, u / 2200, 1 - v / 1817)
      else uv.setXY(i, 0.5 + (u - 100) / (sw * scale), 0.5 - (v - 100) / (sh * scale))
      coverage.push(factor)
    }
    g.setAttribute('coverage', new T.Float32BufferAttribute(coverage, 1))
    parts.push(g)
  }
  const front = (x, z) => T.MathUtils.smoothstep(z / Math.max(1e-6, Math.hypot(x, z)), 0.018, 0.33)
  const curve = (points, r, sample) => {
    const path = new T.CatmullRomCurve3(points.map((q) => new T.Vector3(...q)))
    include(new T.TubeGeometry(path, 26, r, 10, false), sample)
  }
  const oval = (x, y, z, a, b, c, sample, angle = 0) =>
    include(new T.SphereGeometry(1, 24, 16).scale(a, b, c).rotateZ(angle).translate(x, y, z), sample)
  if (f.burial) (f.vessel ? burialVessel : burialFind)(f, include)
  else if (f.hoard) hoardSolid(f, include)
  else if (f.temple) templeSolid(f, include)
  else if (f.uruk) dailySolid(f, include)
  else if (f.trace) accountSolid(f, include)
  else if (f.animal || f.figure || f.whorl || f.labret || f.pebble) {
    plainSolid(f, include, oval)
  } else if (f.outline) {
    const border = new T.Shape(f.outline.map(([x, y]) => new T.Vector2(x * 0.001, -y * 0.001)))
    if (f.slots) {
      for (const [x, y, dir] of [
        [92, 74, 1],
        [108, 75, -1],
        [122, 76, 1],
        [69, 119, -1],
        [89, 119, 1],
        [109, 118, -1],
      ]) {
        const hole = new T.Path()
        hole.moveTo(x * 0.001, (-y + dir * 10) * 0.001)
        hole.lineTo((x - 3) * 0.001, (-y - dir * 9) * 0.001)
        hole.lineTo((x + 3) * 0.001, (-y - dir * 9) * 0.001)
        hole.closePath()
        border.holes.push(hole)
      }
    }
    let g = new T.ExtrudeGeometry(border, {
      depth: d,
      bevelThickness: 0.0004,
      bevelSize: 0.0004,
      bevelSegments: 2,
    })
    if (f.bow) {
      const finer = refineClay(g)
      g.dispose()
      g = finer
    }
    include(g, (x, y, z) => [
      100 + (x * 1000 - 100) * 0.96,
      100 + (-y * 1000 - 100) * 0.955,
      z > d * 0.5 ? 1 : 0,
    ])
    if (f.bow) {
      const p = g.attributes.position
      for (let i = 0; i < p.count; i++) {
        const t = (p.getX(i) - 0.1) / 0.07
        p.setZ(i, p.getZ(i) - d * f.bow * t * t)
      }
      g.computeVertexNormals()
    }
    g.rotateZ((f.turn * Math.PI) / 180)
  } else if (f.beads) {
    // Trace the two branches in the museum photograph. Each tiny bead
    // samples a patch on its own branch, including the blue central pair.
    const branch = [
      [100, 20],
      [132, 27],
      [153, 45],
      [163, 77],
      [161, 106],
      [148, 136],
      [127, 158],
      [107, 176],
    ]
    for (const side of [-1, 1]) {
      const line = new T.CatmullRomCurve3(branch.map(([x, y]) => new T.Vector3(side * (x - 100), 0, y - 100)))
      for (let i = 0; i < 47; i++) {
        const q = line.getPointAt((i + 0.5) / 47),
          r = i === 46 ? 5.8 : 1.93
        const bead = new T.SphereGeometry(r, 10, 8).translate(q.x, r, q.z)
        include(bead, (x, y, z) => [100 + q.x + (x - q.x) * 0.44, 100 + q.z + (z - q.z) * 0.44, 1])
      }
    }
  } else if (f.mace) {
    const g = new T.SphereGeometry(1, 80, 56)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const groove = Math.min(Math.abs(x), Math.abs(z))
      const radius = 1 - 0.045 * Math.exp(-480 * groove * groove)
      p.setXYZ(i, x * radius, y * radius, z * radius)
    }
    g.computeVertexNormals()
    include(g, (x, y, z) => [98 + 23 * x, 101 - 23 * y, front(x, z)])
  } else if (f.ram) {
    // SB 5883. Head lowered to the left, horns curling down by the cheeks.
    const wool = (x, y, z) => [91 + x * 1570, 145 - y * 1280, T.MathUtils.smoothstep(z, -0.001, 0.007)]
    oval(0.006, 0.034, 0, 0.025, 0.014, 0.015, wool, -0.08)
    oval(-0.009, 0.041, 0, 0.012, 0.016, 0.012, wool, 0.49)
    oval(-0.021, 0.041, 0, 0.009, 0.016, 0.009, wool, -0.4)
    oval(-0.025, 0.032, 0, 0.007, 0.006, 0.007, wool)
    for (const sign of [-1, 1]) {
      for (const a of [-1, 1])
        oval(0.005 + a * 0.014, 0.014, sign * 0.007, 0.005, 0.016, 0.005, wool, 0.11 * a)
      const z = sign * 0.014
      curve(
        [
          [-0.013, 0.05, z * 0.38],
          [-0.016, 0.055, z * 0.84],
          [-0.012, 0.051, z],
          [-0.013, 0.04, z],
          [-0.017, 0.037, z],
        ],
        0.0037,
        wool,
      )
    }
  } else if (f.shard || f.axe) {
    const outline = f.axe
      ? [
          [61, 36],
          [68, 29],
          [88, 25],
          [108, 25],
          [127, 28],
          [142, 35],
          [137, 74],
          [134, 160],
          [130, 172],
          [108, 175],
          [79, 173],
          [63, 168],
          [64, 80],
        ]
      : [
          [63, 57],
          [97, 56],
          [137, 61],
          [155, 117],
          [149, 134],
          [95, 151],
          [91, 146],
          [55, 155],
          [45, 105],
        ]
    const edge = new T.Shape(outline.map(([x, y]) => new T.Vector2(x / 1000, -y / 1000)))
    const g = new T.ExtrudeGeometry(edge, {
      depth: d,
      bevelEnabled: true,
      bevelThickness: 0.0008,
      bevelSize: 0.0008,
      bevelSegments: 3,
    }).center()
    const bounds = g.boundingBox.getSize(new T.Vector3())
    g.scale(w / bounds.x, h / bounds.y, d / bounds.z)
    g.translate(0, h / 2, 0)
    const x0 = f.axe ? 101 : 100,
      y0 = f.axe ? 100 : 105
    include(g, (x, y, z) => [
      x0 + (x / w) * (f.axe ? 77 : 104),
      y0 - (y / h - 0.5) * (f.axe ? 145 : 93),
      z > 0 ? 1 : 0,
    ])
  } else if (f.mirror) {
    const disk = new T.CylinderGeometry(w * 0.5, w * 0.5, h, 72).translate(0, h / 2, 0)
    const [cx, cy, span] = f.disk || [97, 100, 151]
    include(disk, (x, y, z) => [
      cx + (x / w) * span,
      cy + (z / w) * (f.disk ? span : 147),
      y > h * 0.5 ? 1 : 0,
    ])
  } else {
    const radius = (f.spout ? d : w) * 0.5,
      height = f.basket ? h * 0.55 : f.spout === 2 ? h * 0.731 : h
    const max = Math.max(...f.profile.map((p) => p[1])),
      start = f.profile[0][0],
      span = f.profile.at(-1)[0] - start
    const outer = f.profile.map(([row, r]) => [(radius * r) / max, ((row - start) / span) * height])
    function ring(pairs, sample) {
      const g = new T.LatheGeometry(
        pairs.map(([r, y]) => new T.Vector2(r, y)),
        72,
        f.arc ? -f.arc / 2 : 0,
        f.arc || Math.PI * 2,
      )
      if (f.pouring) {
        const p = g.attributes.position
        for (let i = 0; i < p.count; i++) {
          const t = T.MathUtils.smoothstep(p.getY(i) / height, 0.63, 1)
          const run = t * Math.pow(Math.max(0, p.getX(i) / radius), 27)
          p.setX(i, p.getX(i) + 0.019 * run)
          p.setY(i, p.getY(i) + 0.003 * run)
        }
        g.computeVertexNormals()
      }
      if (f.rim) {
        // Carry each cross-section from the circular foot to the traced lip.
        const pos = g.attributes.position
        const [cx, cy, rx, ry] = f.face
        const path = new T.CatmullRomCurve3(
          f.rim.map(([x, y]) => new T.Vector3(x, y, 0)),
          true,
        )
        const start = f.rim.findIndex(([x, y]) => x > cx && y > cy + ry * 0.8)
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i),
            y = pos.getY(i),
            z = pos.getZ(i)
          const k = Math.hypot(x, z),
            blend = T.MathUtils.smoothstep(y / height, 0, 0.84)
          const index = Math.floor(i / pairs.length)
          const pt = path.getPoint((1 + start / f.rim.length - index / 72) % 1)
          pos.setXYZ(
            i,
            x * (1 - blend) + (blend * k * (pt.x - cx)) / rx,
            y,
            z * (1 - blend) + (blend * k * (pt.y - cy)) / ry,
          )
        }
        g.computeVertexNormals()
      }
      include(g, sample)
    }
    const photo = (x, y, z) => [
      f.axis +
        (f.neckShift || 0) * T.MathUtils.smoothstep(y / height, 0.34, 1) +
        (x / radius) * (max - 1.6) * (f.margin || 1),
      start + (f.margin ? -1.7 + (y / height) * (span + 3.8) : 0.5 + (y / height) * (span - 1.2)),
      front(x, z),
    ]
    ring(outer, f.face && !f.both ? null : photo)
    const [lip] = outer.at(-1)
    ring([
      [f.pierced ? radius * 0.36 : 0, 0],
      [outer[0][0], 0],
    ])
    const portion = f.face ? 0.93 : 0.89
    const inside = outer
      .slice(1, -1)
      .reverse()
      .filter(([, y]) => y > height * 0.15)
      .map(([r, y]) => [r * portion, y])
    // Thin rolled edge, hollow body, gently rounded floor.
    const cavity = [
      [lip, height],
      [lip * 0.975, height],
      [lip * portion, height * 0.978],
      ...(f.pierced
        ? [
            [radius * 0.36, height * 0.914],
            [radius * 0.36, 0],
          ]
        : [...inside, [outer[0][0] * 0.8, height * 0.125], [0, height * 0.116]]),
    ]
    ring(
      cavity,
      f.face
        ? (x, y, z) => {
            // For the two tilted vessels the case photograph looks
            // into the bowl. Its ellipse resolves decoration invisible
            // from the low camera of the individual catalogue plate.
            if (f.basin) {
              const [cx, cy, a, b, angle] = f.basin
              const i = (x / radius) * a,
                j = (z / radius) * b
              return [
                cx + i * Math.cos(angle) - j * Math.sin(angle),
                cy + i * Math.sin(angle) + j * Math.cos(angle),
                -1,
              ]
            }
            const [u, v, rx, ry] = f.face
            return [
              u + (x / radius) * rx,
              v + (z / radius) * ry,
              T.MathUtils.smoothstep(y / height, 0.002, 0.085),
            ]
          }
        : f.opening
          ? (x, y, z) => [100, 100, 2 + T.MathUtils.smoothstep(y / height, 0.77, 0.997)]
          : null,
    )
    if (f.spout) {
      const open = f.spout === 2
      const run = w - d
      const startY = height * (open ? 0.92 : 0.34)
      const rise = open ? h - startY : height * 0.17
      const r = open ? 0.014 : 0.006
      const g = new T.CylinderGeometry(
        r * 0.62,
        r,
        Math.hypot(run, rise),
        36,
        10,
        true,
        0,
        open ? Math.PI : 2 * Math.PI,
      )
      // Negative local x is the upper side after turning the cylinder.
      g.rotateZ(-Math.atan2(run, rise))
      g.translate(radius * (open ? 0.39 : 0.85) + run * 0.5, startY + rise * 0.5, 0)
      include(g, (x, y, z) => (open ? [100 + x * 523, 145 - y * 548, 1] : [91 + x * 1320, 170 - y * 1130, 1]))
    }
    if (f.basket) {
      const points = []
      for (let i = 0; i <= 10; i++) {
        const angle = (Math.PI * i) / 10
        points.push([0.023 * Math.cos(angle), height - 0.003 + 0.029 * Math.sin(angle), 0])
      }
      curve(points, 0.0031, (x, y) => [100 + (x / 0.035) * 45, 100 - (y - height) * 1360, 0.76])
    }
    if (f.handles) {
      for (const sign of [-1, 1]) {
        const g = new T.TorusGeometry(0.004, 0.002, 8, 20)
        include(g.translate(sign * radius * 0.94, height * 0.55, 0), photo)
      }
    }
    if (f.lugs) {
      for (let i = 0; i < 4; i++) {
        const angle = ((i + 0.5) * Math.PI) / 2
        const r = radius * (f.red ? 0.96 : 0.84)
        const g = new T.TorusGeometry(0.0042, 0.0023, 8, 14)
        g.rotateY(Math.PI / 2 + angle)
        if (f.red) g.rotateZ(Math.PI / 2)
        include(g.translate(r * Math.sin(angle), height * 0.68, r * Math.cos(angle)), photo)
      }
    }
  }
  const geo = mergeGeometries(parts)
  for (const piece of parts) piece.dispose()
  geo.computeBoundingBox()
  const extents = geo.boundingBox.getSize(new T.Vector3())
  geo.center().scale(w / extents.x, h / extents.y, d / extents.z)
  if (f.yaw) geo.rotateY((f.yaw * Math.PI) / 180)
  geo.rotateX(radians)
  geo.computeBoundingBox()
  geo.translate(0, -geo.boundingBox.min.y, 0)
  geo.computeBoundingBox()
  geo.computeBoundingSphere()
  return geo
}

export function susaSlip(image, f, interior = image) {
  const tint =
    f.tint ??
    (f.copper
      ? 0x655f46
      : f.uruk?.startsWith('chain')
        ? 0x494745
        : f.red
          ? 0x995d43
          : f.axe || f.mirror
            ? 0x898561
            : f.dark
              ? 0x4b4340
              : f.stone || f.ram
                ? 0xe5d7b6
                : 0xd3b78b)
  return new T.ShaderMaterial({
    side:
      (f.burial && [6809, 2744].includes(f.no)) ||
      f.hoard === 'axe' ||
      f.hoard === 'spout' ||
      f.spout ||
      f.arc ||
      f.uruk === 'bottle'
        ? T.DoubleSide
        : T.FrontSide,
    uniforms: {
      plate: { value: image },
      interior: { value: interior },
      clay: { value: new T.Color(tint) },
      scriptRelief: {
        value: f.trace || f.temple || f.hoard || f.burial ? 1 : 0,
      },
      metal: { value: f.axe || f.mirror || f.copper ? 1 : 0 },
    },
    vertexShader: `
   attribute float coverage;
   varying vec3 point, axis, paint;
   void main(){
     paint=vec3(uv,coverage);
     point=(modelMatrix*vec4(position,1.)).xyz;
     axis=mat3(modelMatrix)*normal;
     gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
   }`,
    fragmentShader: `
   uniform sampler2D plate, interior;
   uniform vec3 clay;
   uniform float metal;
   uniform float scriptRelief;
   varying vec3 point,axis,paint;
   void main(){
     vec3 n=normalize(axis),v=normalize(cameraPosition-point);
     if (!gl_FrontFacing) n = -n;
     vec3 r=reflect(-v,n);
     vec3 sampleColor=texture2D(plate,paint.xy).rgb;
     vec3 surface=mix(clay,sampleColor,clamp(paint.z,0.,1.));
     if(paint.z<-.5) surface=texture2D(interior,paint.xy).rgb;
     if(paint.z>1.5) surface=clay*mix(.055,.93,pow(clamp(paint.z-2.,0.,1.),3.));
     // Fine variation in the unpainted fired clay under the strip lights.
     vec3 q=fract(floor(point*510.)*vec3(.1031,.1030,.0973));
     q+=dot(q,q.yzx+33.33);
     surface*=.963+.074*fract((q.x+q.y)*q.z);
     if (scriptRelief > .5 && paint.z>.5) {
       // Shallow raking light over the impressed face, from the local tonal gradient.
       vec2 pitch=vec2(.0019,0.);
       vec3 slope=texture2D(plate,paint.xy+pitch).rgb-texture2D(plate,paint.xy-pitch).rgb;
       slope+=texture2D(plate,paint.xy+pitch.yx).rgb-texture2D(plate,paint.xy-pitch.yx).rgb;
       surface*=1.+clamp(dot(slope,vec3(.15,.25,.08)),-.15,.15);
     }
     float up=max(0.,dot(n,normalize(vec3(-.45,.94,.24))));
     float fill=clamp(.7*n.z+.33,0.,1.);
     float edge=pow(1.-max(0.,min(1.,dot(n,v))),4.);
     float sheen=exp(-pow(17.*abs(r.y-.85),2.));
     vec3 color=surface*(vec3(.66,.605,.565)+up*vec3(.66,.64,.59)+fill*vec3(.18,.21,.24));
     color+=(.018+.053*metal)*sheen+edge*vec3(.057,.048,.039);
     gl_FragColor=vec4(color,1.);
     #include <colorspace_fragment>
   }`,
  })
}
