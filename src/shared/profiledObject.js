import * as T from 'three'
import { add } from '../core/scene.js'
export function profiledObject(g, w, texture, profiles, flat) {
  const [front, color, rows, back] = profiles[w.id]
  const path = (k) => (k ? '/views/' + w.ark + '-' + k + '.jpg' : '/art/' + w.id + '.jpg')
  const left = Math.min(...rows.map((r) => r[1])),
    right = Math.max(...rows.map((r) => r[2]))
  const start = rows[0][0],
    end = rows.at(-1)[0]
  const limb = w.id === 1932 || w.id === 1942 || w.id === 1966
  const top = w.id === 1932 ? 0.449 : 0
  const bottom = w.id === 1942 ? 0.613 : w.id === 1973 ? w.height / w.fh : 1
  const nx = 48,
    ny = flat ? 44 : 86
  const geometry = new T.PlaneGeometry(1, 1, nx, ny + 2)
  const { position, uv } = geometry.attributes
  const other = [],
    sides = []
  for (let i = 0, j = 1; i <= ny + 2; i++) {
    const t = Math.max(0, Math.min(1, (i - 1) / ny))
    const v = start + (end - start) * t
    while (j < rows.length - 1 && rows[j][0] < v) j++
    const a = rows[j - 1],
      b = rows[j],
      f = (v - a[0]) / (b[0] - a[0])
    const mix = (k) => (a[k] || 0) * (1 - f) + (b[k] || 0) * f
    const l = mix(1),
      r = mix(2),
      depth = mix(3),
      offset = mix(4)
    const power = flat ? 0.124 : [1955, 1958, 1959].includes(w.id) && t > 0.41 ? 0.32 : 0.928
    const shape = (x) => Math.sign(x) * Math.pow(Math.abs(x), power)
    for (let u = 0; u <= nx; u++) {
      const ang = Math.PI * ((2 * u) / nx - 1),
        cs = Math.cos(ang),
        sn = shape(Math.sin(ang))
      const dx = (l + r) / 2 + (r - l) * 0.5 * sn
      const fraction = (dx - left) / (right - left)
      const cap = i === 0 || i === ny + 2
      let z = 0.5 * shape(cs) * depth
      if (flat && cs > 0.5) z += 0.006 * Math.cos(11 * sn + 5 * v)
      if (!flat && t < 0.4 && !limb) z += 0.052 * Math.max(0, cs) ** 6 * Math.exp(-((t - 0.16) ** 2) / 0.003)
      const fw = w.id === 1932 ? 0.065 : w.id === 1942 ? 0.161 : w.fw
      position.setXYZ(
        i * (nx + 1) + u,
        (fraction - 0.5) * fw + (w.id === 1942 ? -0.025 : 0),
        (0.5 - top - (bottom - top) * t) * w.fh,
        (cap ? offset : offset + z) * w.fd,
      )
      uv.setXY(i * (nx + 1) + u, (l + r + (r - l) * sn * 0.947) / 240, 1 - v / 150)
      if (back)
        other.push(
          (back[2] - (0.045 + 0.91 * fraction) * (back[2] - back[1])) / 120,
          1 - (back[3] + t * (back[4] - back[3])) / 150,
        )
      else other.push(0, 0)
      sides.push(cap ? 0 : cs)
    }
  }
  geometry.computeVertexNormals()
  geometry.setAttribute('other', new T.Float32BufferAttribute(other, 2))
  geometry.setAttribute('side', new T.Float32BufferAttribute(sides, 1))
  const image = texture(path(front), flat ? 1500 : 1024)
  const finish = new T.ShaderMaterial({
    side: T.DoubleSide,
    defines: w.id === 1966 ? { FALCON: 1 } : w.id === 1963 ? { LIMESTONE: 1 } : {},
    uniforms: {
      face: { value: image },
      ...(w.id === 1966 ? { flank: { value: texture(path(4), 1024) } } : {}),
      back: { value: back ? texture(path(back[0]), 896) : image },
      reversed: { value: back ? 1 : 0 },
      base: { value: new T.Color(color) },
    },
    vertexShader: `attribute vec2 other;attribute float side;varying vec3 n,local;varying vec2 st,bt;varying float s;
 void main(){local=position;n=mat3(modelMatrix)*normal;st=uv;bt=other;s=side;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D face,back;uniform vec3 base;uniform float reversed;
 varying vec3 n,local;varying vec2 st,bt;varying float s;
 #ifdef FALCON
 uniform sampler2D flank;
 #endif
 void main(){vec3 front=texture2D(face,st).rgb;vec3 rear=texture2D(back,bt).rgb;
 // Reject front and back projection on horizontal breaks, including the
 // end caps. Their source photographs do not record the top surface.
 vec3 N=normalize(n);
 vec3 crossNormal=normalize(cross(dFdx(local),dFdy(local)));
 float vertical=1.-smoothstep(.55,.91,abs(crossNormal.y));
 vec2 grain=vec2(local.x+local.y*.76,local.z+local.y*.81);
 float f=fract(sin(dot(floor(grain*930.),vec2(12.87,75.13)))*423.09);
 vec3 color=base*(.89+.22*f);
 #ifdef FALCON
 vec2 sideUV=vec2(.545-local.z*1.64,.49+local.y*1.1);
 vec3 plumage=texture2D(flank,sideUV).rgb;
 color=mix(color,plumage,smoothstep(.01,.14,plumage.r));
 #endif
 #ifdef LIMESTONE
 color*=.76+.42*texture2D(face,vec2(.42,.61)+.175*grain).rgb;
 vertical*=smoothstep(.015,.255,front.r);
 #endif
 color=mix(color,rear,vertical*reversed*smoothstep(.08,.72,-s)*smoothstep(.003,.051,max(rear.r,max(rear.g,rear.b))));
 color=mix(color,front,vertical*smoothstep(.022,.39,s));
 float light=.94+.22*max(N.y,0.)+.165*max(dot(normalize(vec3(.5,.6,-.3)),N),0.);
 gl_FragColor=vec4(color*light*vec3(1.114,1.066,.992),1.);
 #include <colorspace_fragment>
 }`,
  })
  add(g, geometry, finish)
}
