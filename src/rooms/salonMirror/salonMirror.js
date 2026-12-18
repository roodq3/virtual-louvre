import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { add, batch } from '../../core/scene.js'
import { block, frame } from '../ramesside/ramessideScene.js'
import { grogFinish } from '../grog/grogFinish.js'
const pi = Math.PI
// Keep a separate reflection set per room, even on the same floor.
export function createSalon(origin, glassLine, transoms = false, floral = false) {
  const [X, Z] = origin
  const rooms = new WeakMap()
  function finishes(texture) {
    const m = grogFinish(texture, origin, !transoms, floral)
    return {
      ...m,
      shade: new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        vertexShader: `varying vec2 U;
      void main(){ U=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
        fragmentShader: `varying vec2 U;
      void main(){
       vec2 p=U*2.-1.;
       float k=dot(p,p);
       gl_FragColor=vec4(.027,.010,.006,.54*exp(-4.3*k)+.24*exp(-27.*k));
       #include <colorspace_fragment>
      }`,
      }),
      wall: m.material(0xf5e6ca),
      cream: m.material(0xfff6dc),
      trim: m.material(0xdcc7a5),
      blue: m.material(0x385779, 10),
      paleBlue: m.material(0x6086a9, 10),
      midnight: m.material(0x16314a, 10),
      crystal: m.material(0xe5fafc, transoms ? 9 : 11),
      giltWood: m.material(0xf6c571, 2),
      goldSilk: m.material(0xf4cb56, 10),
      white: m.material(0xf9f3eb, 6),
      lapis: m.material(0x435065, 6),
      red: m.material(0x713525, 6),
      teal: m.material(0x336579, 9),
      umber: m.material(0x392e23, 3),
    }
  }
  function install(scene, root, w = null) {
    const materials = new Set()
    root.traverse((o) => {
      if (o.isMesh) materials.add(o.material)
    })
    batch(root, materials)
    root.position.set(X, 0, Z)
    const meshes = root.children.filter((o) => o.isMesh)
    const reflected = rooms.get(scene)
    for (const obj of meshes) {
      if (obj.material.transparent) {
        obj.raycast = () => {}
        obj.renderOrder = obj.material.defines?.KIND === 7 ? 4 : 3
        continue
      }
      if (w?.ref) obj.userData.roomCase = w
      else if (w) obj.userData.art = w.id
      // Share the buffers, but never copy any hit-test metadata or another mirror.
      if (reflected) {
        const proxy = new T.Mesh(obj.geometry, obj.material)
        proxy.position.copy(root.position)
        reflected.add(proxy)
      }
    }
    scene.add(root)
    return meshes
  }
  // A virtual eye behind the mirror sees the room through the glass rectangle.
  // The off-centre frustum fills the render target even for a very oblique view.
  // Only the reflected position and texture versions matter when the visitor pans.
  function mirror(scene, x, y, z, width, height, yaw) {
    const proxy = rooms.get(scene),
      virtual = new T.PerspectiveCamera()
    // The transoms above the painted doors lie on the same plane. Share
    // one camera and one render pass between the separate pieces of silver.
    const mainWidth = width
    const offsets = transoms ? (yaw ? [Math.sign(yaw) * 1.358] : [-1.705, 1.705]) : []
    if (transoms) width = yaw ? 3.72 : 4.47
    const pixels = transoms ? (yaw ? 173 : 212) : 248
    const tw = Math.round(width * pixels),
      th = Math.round(height * pixels)
    const target = new T.WebGLRenderTarget(tw, th, {
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
    })
    const mat = new T.ShaderMaterial({
      uniforms: {
        reflected: { value: target.texture },
        stepUV: { value: new T.Vector2(0.81 / tw, 0.81 / th) },
      },
      vertexShader: `varying vec2 U;
     void main(){
       U=vec2(1.-uv.x,uv.y);
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
      fragmentShader: `varying vec2 U;
     uniform vec2 stepUV;
     uniform sampler2D reflected;
     void main(){
       vec2 d=stepUV,e=vec2(d.x,-d.y);
       vec3 v=texture2D(reflected,U).rgb*.4;
       v+=.15*(texture2D(reflected,U+d).rgb+texture2D(reflected,U-d).rgb+
         texture2D(reflected,U+e).rgb+texture2D(reflected,U-e).rgb);
       vec2 edge=min(U,1.-U);
       float border=smoothstep(.0,.027,min(edge.x,edge.y));
       gl_FragColor=vec4((v*vec3(.737,.763,.781)+vec3(.032,.039,.04))*(.74+.26*border),1.);
       #include <colorspace_fragment>
     }`,
    })
    function pane(dx, w, h) {
      const geo = new T.PlaneGeometry(w, h).translate(dx, (height - h) / 2, 0)
      const { uv, position } = geo.attributes
      for (let i = 0; i < uv.count; i++)
        uv.setXY(i, 0.5 + position.getX(i) / width, 0.5 + position.getY(i) / height)
      return geo
    }
    const parts = [pane(0, mainWidth, height), ...offsets.map((v) => pane(v, 0.957, 0.935))]
    const surface = add(scene, mergeGeometries(parts), mat, X + x, y, Z + z, yaw)
    for (const part of parts) part.dispose()
    surface.isReflector = true
    surface.raycast = () => {}
    const local = new T.Vector3(),
      last = new T.Vector3()
    let version = -1
    virtual.rotation.y = yaw + pi
    surface.onBeforeRender = (renderer, _, camera) => {
      const dx = camera.position.x - X,
        dz = camera.position.z - Z
      if (Math.abs(dx) > 3.7 || dz > (floral ? 8.67 : 6.1) || dz < glassLine - 0.1) return
      let rev = proxy.children.length
      for (const obj of proxy.children) {
        const u = obj.material?.uniforms
        if (u)
          rev +=
            (u.plate?.value?.version || 0) + (u.grain?.value?.version || 0) + (u.plaster?.value?.version || 0)
      }
      if (rev === version && last.distanceToSquared(camera.position) < 0.000004) return
      local.copy(camera.position)
      surface.worldToLocal(local)
      const { x: a, y: b, z: n } = local
      if (n <= 0.018) return
      virtual.position.copy(surface.localToWorld(local.setZ(-n)))
      virtual.near = n
      virtual.far = n + (floral ? 9.2 : 8.4)
      virtual.projectionMatrix.makePerspective(
        a - width / 2,
        a + width / 2,
        height / 2 - b,
        -height / 2 - b,
        n,
        virtual.far,
      )
      virtual.projectionMatrixInverse.copy(virtual.projectionMatrix).invert()
      const previous = renderer.getRenderTarget()
      try {
        renderer.setRenderTarget(target)
        renderer.render(proxy, virtual)
      } finally {
        renderer.setRenderTarget(previous)
      }
      version = rev
      last.copy(camera.position)
    }
    surface.geometry.addEventListener('dispose', () => target.dispose())
  }

  return { rooms, finishes, install, mirror }
}

// Section of the painted boiserie. Model the stepped rails and cornice
// separately so that neither is baked into the hangings.
export function salonWall(g, m, w, upperWidth = w) {
  block(g, m.wall, 0, 2.249, 0, w, 4.51, 0.027)
  for (const [y, h, d, mat] of [
    [0.087, 0.153, 0.05, m.trim],
    [0.172, 0.023, 0.064, m.cream],
    [0.916, 0.087, 0.039, m.cream],
    [0.977, 0.036, 0.069, m.trim],
    [1.003, 0.022, 0.08, m.cream],
    [4.016, 0.045, 0.054, m.cream],
    [4.057, 0.036, 0.07, m.trim],
    [4.159, 0.059, 0.119, m.cream],
    [4.223, 0.061, 0.152, m.wall],
    [4.283, 0.073, 0.214, m.cream],
    [4.355, 0.082, 0.276, m.trim],
    [4.448, 0.115, 0.33, m.cream],
  ])
    block(g, mat, 0, y, d / 2, y > 4 ? upperWidth : w, h, d)
  const count = Math.round(upperWidth / 0.067)
  for (let i = 0; i < count; i++)
    block(g, m.cream, ((i + 0.5) / count - 0.5) * upperWidth, 4.104, 0.052, 0.043, 0.056, 0.062)
  for (let i = -1; i <= 1; i++) {
    frame(g, m.trim, (i * w) / 3, 0.556, 0.021, w / 3 - 0.133, 0.548, 0.021, 0.021)
    frame(g, m.cream, (i * w) / 3, 0.556, 0.035, w / 3 - 0.168, 0.514, 0.015, 0.016)
  }
}
