import * as T from 'three'

// These three finishes are reserved for architecture and fittings. They
// share Three's map, colour-space and fog handling with the rest of the room.
const surface = (kind, options, lighting) => {
  const material = new T.MeshBasicMaterial(options)
  material.customProgramCacheKey = () => kind
  material.onBeforeCompile = (shader) => {
    const location = 'varying vec3 galleryPoint;\n'
    shader.vertexShader =
      location +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n galleryPoint=(modelMatrix*vec4(position,1.)).xyz;',
      )
    shader.fragmentShader =
      location +
      shader.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + lighting)
  }
  return material
}

export const plasterFinish = (map, side = T.FrontSide) =>
  surface(
    'plaster',
    { map, side, vertexColors: true },
    `
    vec3 fibre=texture2D(map,vMapUv*6.83+vec2(.47,.17)).rgb;
    float pores=texture2D(map,vMapUv.yx*22.4).g;
    vec3 normalFace=normalize(cross(dFdx(galleryPoint),dFdy(galleryPoint)));
    vec3 viewDir=normalize(cameraPosition-galleryPoint);
    float f=clamp(1.-abs(dot(viewDir,normalFace)),0.,1.);
    float powder=pow(f,3.)*(.79+.4*fibre.r);
    diffuseColor.rgb*=.814+.22*fibre+.112*pores;
    diffuseColor.rgb+=vec3(.011,.012,.014)*powder;
    // Lower wall catches warm light from the floor, upper wall from above.
    diffuseColor.rgb*=mix(vec3(1.01,.956,.915),vec3(.979,.997,1.04),smoothstep(.48,6.2,galleryPoint.y));
  `,
  )

export const giltFinish = (map) =>
  surface(
    'gilt',
    { map },
    `
    vec3 dir=normalize(cameraPosition-galleryPoint);
    vec3 n=normalize(cross(dFdx(galleryPoint),dFdy(galleryPoint)));
    vec3 ray=reflect(-dir,n);
    float ridge=texture2D(map,vMapUv+vec2(0.,.004)).g-texture2D(map,vMapUv-vec2(0.,.004)).g;
    float soft=exp(-3.4*pow(abs(ray.y-.24+ridge*.69),2.));
    float shine=pow(clamp(diffuseColor.r,0.,1.),3.);
    float band=.61+.13*cos(5.2*ray.x+4.9*ray.z+.28*galleryPoint.y);
    diffuseColor.rgb*=vec3(.95,.882,.779)*(band+.32*soft);
    diffuseColor.rgb+=vec3(.238,.183,.111)*shine*soft;
  `,
  )

// Mouldings, skirtings and plinths use the same vertex-colour batch. This
// small amount of variation avoids a new material and map for each piece.
export const joineryFinish = () =>
  surface(
    'joinery',
    { vertexColors: true },
    `
    vec3 p=galleryPoint;
    vec3 n=normalize(cross(dFdx(p),dFdy(p)));
    vec3 dir=normalize(cameraPosition-p);
    float rim=pow(clamp(1.-abs(dot(n,dir)),0.,1.),3.);
    float falloff=smoothstep(0.,.62,p.y);
    vec3 light=mix(vec3(.70,.645,.596),vec3(.981,.981,.984),falloff);
    light*=.974+.034*cos(p.x*1.13+p.z*1.22)+.029*sin(p.y*2.68+.4*p.z);
    vec3 bit=fract(p*vec3(37.93,42.61,46.71));
    bit+=dot(bit,bit.yzx+19.19);
    float grain=fract((bit.x+bit.y)*bit.z)-.5;
    diffuseColor.rgb*=light*(1.+.054*grain);
    diffuseColor.rgb+=vec3(.022,.022,.021)*rim*falloff;
  `,
  )

// The navigation footprint describes the base of each piece of furniture in
// metres. Write partial pixel coverage into the existing light field only.
// Keep the room IDs, collision raster and the floor finish channel unchanged.
export function groundFixtures(field, width, cell, cuts) {
  const height = field.length / (width * 2)
  for (const [x, z, rx, rz] of cuts) {
    if (rx <= 0 || rz <= 0 || Math.min(rx, rz) > 1.8) continue
    const left = (x - rx) / cell,
      right = (x + rx) / cell
    const top = (z - rz) / cell,
      bottom = (z + rz) / cell
    for (let j = Math.max(0, Math.floor(top)); j < Math.min(height, bottom); j++) {
      const v = Math.min(j + 1, bottom) - Math.max(j, top)
      for (let i = Math.max(0, Math.floor(left)); i < Math.min(width, right); i++) {
        const cover = v * (Math.min(i + 1, right) - Math.max(i, left))
        const idx = (j * width + i) * 2
        field[idx] = Math.min(field[idx], 255 - Math.round(144 * cover))
      }
    }
  }
}
