import * as T from 'three'
import { add, group, mat, plane } from '../../core/scene.js'
import { profiledObject } from '../../shared/profiledObject.js'
import { block, frame } from '../ramesside/ramessideScene.js'
// Sections along the 120 x 150 photographic grid. Fourth ordinate is
// relative depth, measured from the profile when one is available.
const profiles = {
  2021: [
    0,
    0xb29a78,
    [
      [18, 55, 76, 0.24],
      [22, 53, 78, 0.47],
      [29, 51, 85, 0.56],
      [43, 46, 90, 0.64],
      [55, 45, 89, 0.63],
      [64, 41, 86, 0.62],
      [69, 40, 86, 0.48],
      [77, 34, 90, 0.46],
      [86, 24, 94, 0.64],
      [94, 23, 102, 0.78],
      [106, 19, 106, 0.87],
      [124, 16, 109, 0.98],
      [139, 11, 108, 1],
      [142, 15, 101, 0.98],
    ],
    [3, 10, 109, 21, 141],
  ],
  2022: [
    0,
    0x4c281a,
    [
      [32, 37, 84, 0.89],
      [35, 33, 87, 1],
      [38, 34, 86, 0.98],
      [40, 40, 81, 0.75],
      [55, 43, 78, 0.71],
      [95, 47, 75, 0.57],
      [99, 48, 74, 0.54],
      [104, 51, 70, 0.41],
      [109, 57, 66, 0.176],
      [117, 57, 66, 0.176],
      [121, 53, 70, 0.31],
      [124, 52, 71, 0.36],
      [133, 51, 72, 0.42],
      [136, 54, 70, 0.37],
    ],
  ],
  2023: [
    0,
    0x38261c,
    [
      [33, 35, 86, 0.65],
      [37, 35, 87, 0.68],
      [40, 41, 81, 0.53],
      [44, 40, 83, 0.57],
      [48, 28, 94, 0.81],
      [54, 23, 97, 0.946],
      [66, 23, 97, 1],
      [84, 28, 93, 0.875],
      [108, 38, 85, 0.61],
      [119, 40, 81, 0.51],
      [123, 38, 81, 0.54],
      [126, 41, 78, 0.5],
    ],
    [1, 25, 95, 35, 125],
  ],
  2024: [
    0,
    0x251c1a,
    [
      [28, 50, 63, 0.19],
      [33, 52, 60, 0.12],
      [37, 32, 77, 0.62],
      [41, 30, 80, 0.65],
      [46, 30, 80, 0.64],
      [53, 20, 90, 0.87],
      [65, 14, 95, 0.98],
      [81, 15, 95, 1],
      [112, 26, 84, 0.72],
      [126, 28, 81, 0.65],
      [130, 27, 81, 0.7],
      [133, 30, 79, 0.65],
    ],
    [3, 17, 102, 27, 135],
  ],
  2025: [
    0,
    0xae966b,
    [
      [30, 51, 66, 0.58],
      [34, 39, 79, 0.72],
      [43, 24, 94, 0.77],
      [64, 11, 108, 0.88],
      [83, 8, 112, 0.96],
      [106, 8, 112, 1],
      [115, 12, 108, 0.95],
      [117, 24, 93, 0.83],
      [136, 25, 93, 0.87],
    ],
  ],
  2026: [
    0,
    0xb48958,
    [
      [22, 49, 71, 0.55],
      [28, 38, 84, 0.61],
      [46, 23, 95, 0.74],
      [69, 16, 104, 0.93],
      [93, 12, 109, 1],
      [120, 15, 106, 0.96],
      [124, 21, 98, 0.82],
      [138, 22, 97, 0.93],
    ],
  ],
  2027: [
    0,
    0x88775d,
    [
      [13, 52, 63, 0.62],
      [18, 42, 78, 0.69],
      [29, 29, 89, 0.78],
      [47, 19, 101, 0.84],
      [68, 10, 108, 0.96],
      [80, 9, 109, 1],
      [102, 12, 107, 0.93],
      [109, 26, 91, 0.77],
      [136, 27, 90, 0.83],
    ],
  ],
  2028: [
    0,
    0xa57646,
    [
      [12, 57, 68, 0.57],
      [19, 52, 73, 0.76],
      [24, 35, 89, 0.78],
      [43, 26, 97, 0.88],
      [51, 26, 97, 0.935],
      [61, 12, 109, 0.98],
      [74, 11, 109, 1],
      [86, 18, 98, 0.975],
      [89, 26, 92, 0.86],
      [116, 26, 92, 0.84],
      [124, 28, 90, 0.81],
      [139, 31, 86, 0.76],
    ],
    [1, 19, 99, 11, 142],
  ],
}
function handle(g, w, side) {
  const h = w.fh,
    b = w.fw
  const nodes =
    w.id === 2024
      ? [
          [0.27, 0.237],
          [0.437, 0.422],
          [0.598, 0.389],
          [0.632, 0.251],
          [0.478, 0.094],
        ]
      : w.id === 2023
        ? [
            [0.409, 0.235],
            [0.529, 0.294],
            [0.546, 0.208],
            [0.364, 0.135],
          ]
        : [
            [0.21, -0.089],
            [0.402, -0.054],
            [0.434, 0.005],
            [0.373, 0.045],
            [0.235, 0.002],
          ]
  const curve = new T.CatmullRomCurve3(nodes.map(([x, y]) => new T.Vector3(side * x * b, y * h, 0)))
  add(g, new T.TubeGeometry(curve, 26, b * 0.029, 10), mat({ color: 0x312322 }))
}
function painting(g, w, texture) {
  const trim = mat({ color: 0x1a1719 }),
    brass = mat({ color: 0x9e8051 })
  const b = w.width,
    h = w.height
  const fw = w.fw > b ? w.fw : b + 0.187,
    fh = w.fh > h ? w.fh : h + 0.187
  const side = (fw - b) / 2,
    end = (fh - h) / 2
  for (const k of [-1, 1]) {
    block(g, trim, (k * (b + side)) / 2, 0, -0.014, side, fh, 0.092)
    block(g, trim, 0, (k * (h + end)) / 2, -0.014, b, end, 0.092)
  }
  frame(g, brass, 0, 0, 0.034, b, h, 0.012, 0.021)
  frame(g, trim, 0, 0, 0.032, fw - 0.042, fh - 0.042, 0.021, 0.046)
  add(g, plane(b, h), mat({ map: texture('/art/' + w.id + '.jpg', 1550) }))
}
export function etruriaObject(scene, w, texture) {
  const g = group(scene, w.x, w.y, w.z, w.angle)
  if (!w.ramCase) painting(g, w, texture)
  else {
    profiledObject(g, w, texture, profiles, w.ramCase === 15)
    if (w.ramCase === 2) {
      handle(g, w, 1)
      if (w.id !== 2024) handle(g, w, -1)
      if (w.id === 2024)
        add(g, new T.SphereGeometry(0.013, 12, 10), mat({ color: 0x84522e }), -0.078, 0.056, 0)
      if (w.id === 2022)
        add(
          g,
          new T.CircleGeometry(0.19, 48),
          mat({ color: 0x211710 }),
          0,
          w.fh * 0.5 + 0.0007,
          0,
        ).rotation.x = -Math.PI / 2
    }
  }
  if (w.ramCase === 2 || w.ramCase === 3) {
    const [sx, sz] = {
      2021: [0.353, 0.179],
      2022: [0.106, 0.096],
      2023: [0.133, 0.109],
      2024: [0.075, 0.067],
    }[w.id]
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 a; void main(){a=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 a;void main(){gl_FragColor=vec4(.087,.042,.026,.71*exp(-dot(a,a)*18.));
      #include <colorspace_fragment>
      }`,
    })
    add(g, plane(3 * sx, 3 * sz), m, 0, -w.fh / 2 + 0.0018, 0).rotation.x = -Math.PI / 2
  }
  const hits = []
  g.traverse((o) => {
    if (o.isMesh && !o.material.transparent) {
      o.userData.art = w.id
      hits.push(o)
    }
  })
  return hits
}
