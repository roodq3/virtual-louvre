import * as T from 'three'
import { panel } from '../ramesside/ramessideScene.js'
export function label(g, m, text, x, y, z, w, h, plate = false) {
  if (typeof document === 'undefined') return
  const c = document.createElement('canvas')
  c.width = plate ? 384 : 1200
  c.height = plate ? 240 : 92
  const ctx = c.getContext('2d')
  if (plate) {
    ctx.fillStyle = '#625c53'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.font = '148px Georgia,serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#dddcd6'
    ctx.fillText(text, 192, 154)
    ctx.fillRect(36, 172, 312, 3)
    ctx.font = '31px Georgia,serif'
    ctx.fillText('S U L L Y', 192, 215)
  } else {
    ctx.fillStyle = '#292639'
    ctx.font = 'bold 55px Georgia,serif'
    ctx.fillText(text, 5, 65, 1190)
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  const material = new T.MeshBasicMaterial({ map, transparent: !plate, depthWrite: plate })
  const sign = panel(g, material, x, y, z, w, h)
  sign.rotation.y = Math.PI
  sign.renderOrder = 5
  sign.raycast = () => {}
}
