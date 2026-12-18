import * as T from 'three'

const vertex = `
uniform vec3 origin;
varying vec3 P,N,V;
varying vec2 U;
void main(){
 vec4 world=modelMatrix*vec4(position,1.);
 P=world.xyz-origin; N=mat3(modelMatrix)*normal; V=cameraPosition-world.xyz; U=uv;
 gl_Position=projectionMatrix*viewMatrix*world;
}`
export function galleryShader(texture, [x, z], fragment) {
  const base = {
    origin: { value: new T.Vector3(x, 0, z) },
    oak: { value: texture('/textures/oak.jpg') },
    plaster: { value: texture('/textures/plaster.jpg') },
  }
  function material(tint, mode = 0, plate = null) {
    return new T.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      defines: { MODE: mode },
      uniforms: { ...base, tint: { value: new T.Color(tint) }, plate: { value: plate } },
      side: T.DoubleSide,
      transparent: mode === 4,
      depthWrite: mode !== 4,
      forceSinglePass: true,
    })
  }
  return material
}
