import { caseView } from './rooms/campana/campanaCases.js'
import { readerAt } from './rooms/campana/campanaScene.js'
import { libraryEnclosed } from './rooms/landau/landauScene.js'
import { courtRise } from './rooms/northCourt/northCourt.js'
import { rosaHorizon } from './rooms/italian/italianScene.js'
import { studies, studyById } from './rooms/italian/italianDetails.js'
import { westernFloor, identifiedPanels } from './rooms/italian/italian.js'
import { galleryLight, matchGalleryOutput } from './core/galleryLight.js'
import { deckId, overlook } from './rooms/visconti/viscontiDeck.js'
import { cryptRise, crossCrypt } from './rooms/crypt/crypt.js'
import { lowerRise } from './rooms/lower/lower.js'
import { stairOffset } from './rooms/michel/michel.js'
import { catalogueCase } from './shared/cabinets.js'
import { showcase, pick } from './shared/cabinets.js'
import { eyeHeight } from './rooms/lebrun/lebrun.js'
import { unit as floorUnit } from './core/palace.js'
import { buildFloor } from './core/architecture.js'
import { findRoom, byKey, states, onFloor } from './core/palace.js'
import { doors, nearest, arrival, threshold, throughStates } from './core/visit.js'
import './ui/style.css'
import * as T from 'three'
import { buildScene } from './core/scene.js'
import { room, byId, exhibits } from './catalog/gallery.js'
import { Visitor, visible, travel, inReach, allowed, elevation } from './core/walk.js'
import { createUI, $ } from './ui/ui.js'

const canvas = $('#world')
const player = new Visitor()
let selectedColumn
player.zone = states
player.floor = null
const floors = new Map()
let active,
  passage,
  request = 0
let saved = {}
try {
  saved = JSON.parse(localStorage.louvre711 || '{}')
} catch {}
const defaults = {
  speed: 1,
  sensitivity: 1,
  reflect: true,
  spots: true,
  inset: true,
}
const prefs = new Proxy(
  { lang: 0, ...defaults, ...saved.prefs },
  {
    set(o, k, v) {
      o[k] = v
      save()
      return true
    },
  },
)
const seen = new Set(saved.seen || [])
function save() {
  try {
    localStorage.louvre711 = JSON.stringify({
      prefs: { ...prefs },
      seen: [...seen],
    })
  } catch {}
}
const ui = createUI({ player, prefs, seen, onAction: action })
let renderer,
  camera,
  scene,
  reflect,
  ready = false,
  locked = false,
  aim,
  drag,
  tour,
  dirty = true,
  slowDevice = false
const ray = new T.Raycaster(),
  point = new T.Vector3()
let pictures = [],
  antialiased
let openOnArrival
function setup() {
  const params = new URLSearchParams(location.search)
  const displayRecord = () => {
    if (/^cl\d{9}$/i.test(params.get('ark'))) action('archive', params.get('ark'))
    else if (catalogueCase(params.get('case')))
      action('archive', (params.get('photo') === '1' ? 'photo-' : '') + params.get('case'))
    else if (['all', 'local', 'walk'].includes(params.get('archive')))
      action('archive', params.get('archive'))
    else if (params.get('archive') === '1') action('archive', player.zone.key)
  }
  let ctx
  try {
    ctx = canvas.getContext('webgl2', { antialias: false, alpha: false })
  } catch {}
  if (!ctx) {
    canvas.hidden = true
    $('#museum').classList.add('unsupported')
    displayRecord()
    $('#notice').textContent = ui.t(
      '此浏览器未启用 WebGL 2，可通过藏品目录赏画。',
      'WebGL 2 is unavailable. Browse the collection below.',
    )
    return
  }
  const dbg = ctx.getExtension('WEBGL_debug_renderer_info')
  slowDevice = !!dbg && /SwiftShader|llvmpipe/i.test(ctx.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
  renderer = new T.WebGLRenderer({ canvas, context: ctx, antialias: false })
  antialiased = galleryLight(renderer)
  camera = new T.PerspectiveCamera(55, 1, 0.08, 80)
  camera.rotation.order = 'YXZ'
  // Stable identifiers also work in a downloaded, offline copy.
  const detail = params.get('detail')
  const selected =
    (Object.hasOwn(identifiedPanels, detail) && byId(identifiedPanels[detail])) ||
    studyById(detail) ||
    (params.has('art') ? byId(params.get('art')) : showcase(params.get('case')))
  if (selected?.columnSet) selectedColumn = selected
  const first = selected
    ? selected.zone || states
    : catalogueCase(params.get('case'))
      ? catalogueCase(params.get('case')).zone
      : findRoom(params.get('room'), params.has('floor') ? Number(params.get('floor')) : undefined)
  active = buildScene(async () => {
    if (first && (first !== states || selected))
      await enter(
        first,
        selected?.view ||
          caseView(first.n, params.get('vitrine'), floorUnit) ||
          (first.id === deckId && params.get('view') === 'mosaics' ? overlook(floorUnit) : undefined),
      )
    else ready = true
    resize()
    if (!ui.panel) openOnArrival = displayRecord
  })
  floors.set(null, active)
  ;({ scene, reflect, pictures } = active)
  matchGalleryOutput(scene)
  resize()
}
function resize() {
  if (!camera) return
  camera.aspect = innerWidth / innerHeight
  camera.fov =
    locked ||
    /^65[1-9]$/.test(player.zone?.n) ||
    player.zone?.n === '640' ||
    player.zone?.n === '639' ||
    player.zone?.n === '638' ||
    player.zone?.n === '637' ||
    player.zone?.n === '636' ||
    player.zone?.n === '635' ||
    player.zone?.n === '634' ||
    player.zone?.n === '633' ||
    player.zone?.n === '632' ||
    player.zone?.n === '631' ||
    player.zone?.n === '630' ||
    player.zone?.n === '629' ||
    player.zone?.n === '628' ||
    player.zone?.n === '627' ||
    player.zone?.n === '626' ||
    player.zone?.n === '625' ||
    player.zone?.n === '624' ||
    player.zone?.n === '623' ||
    player.zone?.n === '622' ||
    player.zone?.n === '621' ||
    player.zone?.n === '619' ||
    player.zone?.n === '620' ||
    player.zone?.n === '618' ||
    player.zone?.n === '617' ||
    player.zone?.n === '616' ||
    player.zone?.n === '615' ||
    player.zone?.n === '614' ||
    player.zone?.n === '613' ||
    player.zone?.n === '612' ||
    player.zone?.n === '611' ||
    player.zone?.n === '610' ||
    player.zone?.n === '609' ||
    player.zone?.n === '601' ||
    player.zone?.n === '602' ||
    player.zone?.n === '603' ||
    player.zone?.n === '604' ||
    player.zone?.n === '605'
      ? 68
      : T.MathUtils.clamp((2 * Math.atan(0.87 / camera.aspect) * 180) / Math.PI, 50, 76)
  if (!locked && player.zone?.n === '634' && player.z < 180 * floorUnit) camera.fov = 74
  if (!locked && player.zone?.n === '633' && player.z < 170 * floorUnit)
    camera.fov = T.MathUtils.clamp(T.MathUtils.radToDeg(2 * Math.atan(2.092 / camera.aspect)), 68, 103)
  camera.updateProjectionMatrix()
  dirty = true
}
function project(w) {
  const sculpture =
    (w.ramesside &&
      !w.ceiling &&
      w.id !== 1887 &&
      w.id !== 1903 &&
      w.id !== 1930 &&
      w.id !== 1961 &&
      w.id !== 1979 &&
      w.id !== 2000 &&
      w.id !== 2008 &&
      w.id !== 2016 &&
      (!w.etruria || w.ramCase)) ||
    w.craft ||
    w.scribe ||
    w.field ||
    w.nile ||
    w.crypt ||
    w.melos ||
    w.athena ||
    w.lagide ||
    w.pergamon ||
    w.aigai ||
    w.monument ||
    w.apulia
  const offset =
    w.kingdom ||
    w.amun ||
    w.salt ||
    w.amarna ||
    w.earlyNew ||
    w.middle ||
    w.thinite ||
    w.naqada ||
    w.marie632 ||
    w.louisXVI ||
    w.turkish ||
    w.grog ||
    w.boudoir ||
    w.antoinette ||
    w.weill ||
    w.guerrand ||
    w.auguste ||
    w.schlichting ||
    w.chevreuse ||
    w.luynes ||
    w.riahiTea ||
    w.porcelain ||
    w.breteuil ||
    w.rothschild ||
    w.piranesi ||
    w.abondant ||
    w.louis614 ||
    w.cabinet613 ||
    w.green612 ||
    w.oeben ||
    w.queen610 ||
    w.landau
      ? 0
      : ((w.histoire || w.louis || w.bavaria || w.cressent || w.niarchos) && !w.ceiling && !w.pavement) ||
          w.chagoury ||
          w.dange ||
          w.camondo ||
          w.pavillon ||
          w.midi ||
          w.templeModel ||
          w.wood ||
          w.atelier
        ? w.fh * 0.5 + 0.05
        : sculpture
          ? (w.vernet || w.meynier || w.seances ? w.fh : w.height) * 0.5 + 0.13
          : w.pavement
            ? 0.031
            : w.id === 1502
              ? 0.045
              : w.ceiling
                ? -0.07
                : w.id === 0
                  ? 0.98
                  : Math.min(0.54, (w.height || w.fh) * 0.33)
  const front =
    w.kingdom ||
    w.amun ||
    w.salt ||
    w.amarna ||
    w.earlyNew ||
    w.middle ||
    w.thinite ||
    w.naqada ||
    w.marie632 ||
    w.louisXVI ||
    w.turkish ||
    w.grog ||
    w.boudoir ||
    w.antoinette ||
    w.weill ||
    w.guerrand ||
    w.auguste ||
    w.schlichting ||
    w.chevreuse ||
    w.luynes ||
    w.riahiTea ||
    w.porcelain ||
    w.breteuil ||
    w.rothschild ||
    w.piranesi ||
    w.abondant ||
    w.louis614 ||
    w.cabinet613 ||
    w.green612 ||
    w.oeben ||
    w.queen610 ||
    w.landau ||
    w.ramesside ||
    sculpture ||
    w.templeModel ||
    (w.chapel && w.ceiling)
      ? 0
      : 0.25
  point
    .set(
      w.x + w.nx * front,
      elevation(w) +
        offset +
        (w.amun || w.salt || w.amarna || w.earlyNew || w.middle || w.kingdom
          ? (w.height || 0.45) * 0.52 + 0.13
          : w.thinite
            ? w.id === 2685
              ? 0.724
              : 1.09
            : w.naqada
              ? 0.345
              : 0),
      w.z + w.nz * front,
    )
    .project(camera)
  return {
    x: ((point.x + 1) * innerWidth) / 2,
    y: ((1 - point.y) * innerHeight) / 2,
    z: point.z,
  }
}
function hit(x = 0, y = 0) {
  if (!camera) return
  ray.setFromCamera({ x, y }, camera)
  if (scene.userData.campana?.[player.zone?.n]) return readerAt(scene, player.zone, ray)
  const target = ray
    .intersectObjects(pictures, false)
    .find(({ object }) =>
      object.userData.throughDoor
        ? player.zone?.n === '701' && player.sight(object.userData.throughDoor)
        : visible(
            player,
            object.userData.roomCase ||
              object.userData.study ||
              object.userData.cabinet ||
              byId(object.userData.art),
          ),
    )
  if (target?.object.userData.roomCase) return target.object.userData.roomCase
  if (target?.object.userData.study) return target.object.userData.study
  if (target?.object.userData.cabinet) return pick(target.object.userData.cabinet, target.uv, target.object)
  const picked = target && byId(target.object.userData.art)
  return picked?.columnSet && selectedColumn ? selectedColumn : picked
}
function focusWork() {
  const direct = hit()
  if (scene.userData.campana?.[player.zone?.n]) return direct
  if (direct && inReach(player, direct)) return direct
  let best = Infinity,
    target
  for (const w of studies) {
    if (w.zone !== player.zone || !inReach(player, w) || !visible(player, w)) continue
    const v = point.set(w.x, elevation(w), w.z).project(camera)
    const offset = Math.hypot(v.x * camera.aspect, v.y)
    if (v.z > 0 && v.z < 1 && offset < Math.min(0.115, 0.057 + 0.052 / travel(player, w)) && offset < best) {
      best = offset
      target = w
    }
  }
  if (target) return target
  for (const w of exhibits) {
    if (!inReach(player, w) || !visible(player, w)) continue
    const d = travel(player, w)
    const v = point.set(w.x, elevation(w), w.z).project(camera)
    const radius =
      w.kingdom ||
      w.amun ||
      w.salt ||
      w.amarna ||
      w.earlyNew ||
      w.middle ||
      w.thinite ||
      w.naqada ||
      w.marie632 ||
      w.louisXVI ||
      w.turkish ||
      w.grog ||
      w.boudoir ||
      w.antoinette ||
      w.weill ||
      w.guerrand ||
      w.auguste ||
      w.schlichting ||
      w.chevreuse ||
      w.luynes ||
      w.riahiTea ||
      w.porcelain ||
      w.breteuil ||
      w.rothschild ||
      w.piranesi ||
      w.abondant ||
      w.louis614 ||
      w.cabinet613 ||
      w.green612 ||
      w.oeben ||
      w.queen610
        ? Math.min(0.12, 0.018 + (w.fw * 0.36) / d)
        : w.landau && w.caseNumber
          ? 0.024
          : Math.min(0.36, 0.085 + 0.44 / d)
    const offset = Math.hypot(v.x * camera.aspect, v.y)
    if (v.z < 1 && v.z > 0 && offset < radius && offset < best) {
      best = offset
      target = w
    }
  }
  return target?.columnSet && selectedColumn ? selectedColumn : target
}
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
let waveClock = 0,
  lastWave = -Infinity
let last = performance.now(),
  lastMove = 0,
  lowRes = false
function tick(now) {
  const dt = Math.min((now - last) * 0.001, 0.25)
  last = now
  requestAnimationFrame(tick)
  if (ui.panel || !ready) return
  if (tour) {
    let a = Math.min(1, (now - tour.start) / tour.duration)
    const { from, to } = tour
    a = a * a * (3 - 2 * a)
    player.go(from.map((start, i) => start + (to[i] - start) * a))
    dirty = true
    if (a >= 1) tour = null
  } else if (player.move(dt, prefs.speed)) dirty = true
  if (dirty && player.floor === null) {
    const exit = threshold(player)
    if (exit) {
      enter(exit.zone, [...exit.dest.slice(0, 2), player.yaw, player.pitch], true)
      return
    }
  }
  if (dirty && player.floor !== null) {
    const at = active.at(player.x, player.z)
    const cryptPose = crossCrypt(player)
    if (cryptPose && at?.n === '338') {
      enter(findRoom(338, -1), cryptPose, true)
      return
    }
    if (at === states) {
      enter(states, throughStates(player), true)
      return
    }
    if (player.floor === -1 && (at?.id === deckId) !== Boolean(active.onDeck)) {
      // Unnumbered corridors (250) retain the current HUD until the next
      // labelled room. Switch the walking surface at the actual jamb.
      enter(at || player.zone, player.pose, true, at?.id === deckId)
      return
    }
    if (at && player.zone !== at) {
      player.zone = at
      ui.hudHTML()
    }
  }
  if (dirty) lastMove = now
  // Redraw the suspended work only while this landing is active.
  // Use the normal still-view resolution when the visitor stops moving.
  if (player.zone?.id === '165624' && scene.userData.midiWave && !reduceMotion.matches && !document.hidden) {
    waveClock += dt
    if (now - lastWave >= (slowDevice ? 120 : 1000 / 30)) {
      lastWave = now
      scene.userData.midiWave(waveClock)
      dirty = true
    }
  }
  if (!dirty && (!lowRes || now - lastMove < 160)) return
  const motion = slowDevice && now - lastMove < 160
  lowRes = motion
  dirty = false
  const ratio = motion ? Math.min(1, 620 / innerWidth) : Math.min(devicePixelRatio, 2, 2300 / innerWidth)
  const width = Math.round(innerWidth * ratio),
    height = Math.round(innerHeight * ratio)
  if (canvas.width !== width || canvas.height !== height) renderer.setSize(width, height, false)
  camera.position.set(
    player.x,
    eyeHeight(player.floor, player.x, player.z, floorUnit) +
      westernFloor(player.floor, player.x, player.z) +
      stairOffset(player.floor, player.x, player.z) +
      lowerRise(player.floor, player.x, player.z) +
      cryptRise(player.floor, player.x, player.z) +
      courtRise(player.floor, player.x, player.z),
    player.z,
  )
  camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ')
  camera.updateMatrixWorld()
  // Test the doorway against the current pose, including pitch and aspect.
  // The continuous 716–712–710 sightline exceeds 200 metres.
  const number = player.zone?.n
  const horizon =
    player.floor !== 1
      ? 80
      : number === '609' && libraryEnclosed(camera)
        ? 10
        : slowDevice &&
            (player.zone?.id === '232197' ||
              [
                '619',
                '620',
                '621',
                '622',
                '623',
                '624',
                '625',
                '626',
                '627',
                '628',
                '629',
                '630',
                '631',
                '632',
                '633',
                '634',
                '635',
                '636',
                '637',
                '638',
                '639',
                '640',
                '618',
                '617',
                '616',
                '615',
                '614',
                '613',
                '612',
                '611',
                '610',
                '609',
                '601',
                '602',
                '603',
                '604',
                '605',
                '606',
                '608',
                '607',
                '600',
                '641',
                '642',
                '643',
                '644',
                '645',
                '646',
                '647',
                '648',
                '649',
                '650',
                '660',
                '662',
                '663',
              ].includes(number))
          ? 49
          : number === '717'
            ? rosaHorizon(camera)
            : ['710', '712', '716'].includes(number)
              ? 245
              : 80
  if (camera.far !== horizon) {
    camera.far = horizon
    camera.updateProjectionMatrix()
  }
  if (scene.userData.campana?.[number]) camera.layers.set(2)
  else if (active.filterView) active.filterView(camera, number)
  else camera.layers.set(0)
  active.approach?.(player.x, player.z, camera.far, number)
  aim = focusWork()
  reflect(prefs.reflect && !motion, motion)
  if (!motion) antialiased(scene, camera, width, height)
  else renderer.render(scene, camera)
  passage = nearest(player)
  ui.update(project, aim, passage)
  $('#museum').classList.remove('loading')
  if (openOnArrival) {
    const open = openOnArrival
    openOnArrival = null
    open()
  }
}
function release() {
  player.stop()
  drag = null
  canvas.removeAttribute('title')
  if (document.pointerLockElement) document.exitPointerLock()
}
async function enter(zone, pose, walking = false, upper = zone?.id === deckId) {
  if (!zone || !renderer) return
  const key = zone === states ? null : onFloor(zone)
  const storey = upper ? deckId : key
  const serial = ++request
  tour = null
  aim = null
  passage = null
  if (!walking) player.stop()
  try {
    if (!floors.has(storey)) {
      ready = false
      $('#museum').classList.add('loading')
      // Do not queue a full redraw for every plate while the floor is
      // streaming. Movement stays live and the last texture always repaints.
      let settled
      const refresh = () => {
        if (slowDevice) {
          clearTimeout(settled)
          settled = setTimeout(() => {
            if (player.floor === key) dirty = true
          }, 140)
        } else dirty = true
      }
      floors.set(storey, buildFloor(key, refresh, storey === deckId))
    }
    const dest = await floors.get(storey)
    if (serial !== request) return
    const view = arrival(zone, dest, pose)
    active = dest
    ;({ scene, reflect, pictures } = active)
    matchGalleryOutput(scene)
    player.floor = key
    player.zone = zone
    player.clear = active.pass
    player.sight = active.sight ? (w) => active.sight(player, w) : null
    const held = walking ? [...player.keys] : []
    player.go(view)
    for (const code of held) player.keys.add(code)
    ui.hudHTML()
    ready = true
    dirty = true
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      canvas.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 280 })
  } catch (error) {
    floors.delete(storey)
    console.error(error)
    ready = true
    dirty = true
    ui.toast(ui.t('该层载入失败，请重试', 'Could not load this floor. Try again.'))
  }
}
function go(pose) {
  player.stop()
  const from = player.pose,
    to = pose.slice()
  const d = Math.hypot(to[0] - from[0], to[1] - from[1])
  to[2] = from[2] + Math.atan2(Math.sin(to[2] - from[2]), Math.cos(to[2] - from[2]))
  const clear = Array.from({ length: 60 }, (_, i) => i / 60).every((k) =>
    (player.clear || allowed)(from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k),
  )
  if (!clear || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    canvas.animate([{ opacity: 0.16 }, { opacity: 1 }], { duration: 330 })
    player.go(to)
    tour = null
  } else
    tour = {
      from,
      to,
      start: performance.now(),
      duration: Math.min(1280, 440 + 55 * d),
    }
  dirty = true
}
async function full() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    ui.toast(ui.t('当前预览不支持全屏，请在独立窗口打开', 'Open in a separate window for fullscreen'))
  }
}
function action(name, arg) {
  if (name === 'fps') return startLook()
  if (name === 'full' || name === 'exit') {
    full()
    return
  }
  if (name === 'save') {
    save()
    return
  }
  if (name === 'preferences') {
    if (arg === 'language') {
      if (ready && !ui.panel) ui.update(project, aim, passage)
    } else dirty = true
    return
  }
  if (name === 'defaults') {
    Object.assign(prefs, defaults)
    dirty = true
    name = 'settings'
  }
  if (name === 'door') {
    const door = doors[arg]
    const aisle = door.zone === states && door.y > 392 * floorUnit
    enter(door.zone, aisle ? [player.x < 533.6 * floorUnit ? -7.25 : 7.25, ...door.dest.slice(1)] : door.dest)
    return
  }
  release()
  tour = null
  if (
    [
      'detail',
      'art',
      'archive',
      'list',
      'trails',
      'album',
      'map',
      'local',
      'photo',
      'help',
      'settings',
    ].includes(name)
  ) {
    ui.show(name, arg)
    return
  } else {
    ui.show('')
    // The scene was paused under the overlay. Restore the controls without
    // resubmitting the same frame. Camera and texture changes stay queued.
    if (name === 'close') {
      if (ready && !dirty) ui.update(project, aim, passage)
      return
    }
    if (name === 'findDetail') {
      const w = studyById(arg)
      if (w) return enter(w.zone, w.view)
    }
    if (name === 'vitrine') {
      const view = caseView(player.zone.n, arg, floorUnit)
      if (view) return enter(player.zone, view)
    }
    if (name === 'case') {
      const c = showcase(arg)
      if (c) return enter(c.zone, c.view)
    }
    if (name === 'room') return enter(byKey(arg))
    if (name === 'visit' || name === 'home') {
      if (!renderer) {
        if (name === 'visit') ui.show('art', arg)
        return
      }
      if (name === 'home') {
        if (player.floor === null) go(room.spawn)
        else enter(player.zone)
      } else {
        const w = byId(arg)
        if (w.columnSet) selectedColumn = w
        if (w.zone || player.floor !== null) enter(w.zone || states, w.view)
        else go(w.view)
      }
    }
  }
  dirty = true
}
function inspect(w) {
  if (!w) return
  if (w.action && w.zone === player.zone && scene.userData.campana?.[w.zone.n]) {
    const [name, key] = w.action.split(':')
    return action(name, key)
  }
  if (!w.zone && player.floor !== null) return action('visit', w.id)
  if (inReach(player, w))
    action(w.study ? 'detail' : w.ref ? 'archive' : 'art', w.cabinet ? 'spot-' + w.ark : w.id)
  else go(w.view)
}
const movement = /^(Key[AWSD]|Shift(Left|Right)|Arrow(Up|Down|Left|Right))$/
document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return
  const k = e.code
  if (k === 'Escape') {
    if ($('.langs')) {
      $('.langs').remove()
      return
    }
    if (ui.panel === 'archive' && ui.archive.active() && !ui.archive.direct()) ui.handle('archiveback')
    else if (ui.panel) action('close')
    else {
      tour = null
      release()
    }
    return
  }
  if (e.target.tagName === 'INPUT' && e.target.type === 'search') return
  if (e.target.tagName === 'SELECT') return
  if (k === 'KeyC' && !e.repeat) {
    action(ui.panel === 'archive' ? 'close' : 'archive', player.zone.key)
    return
  }
  if (ui.panel === 'archive' && ui.archive.active() && ['ArrowRight', 'ArrowLeft'].includes(k)) {
    ui.handle('archivestep', k === 'ArrowRight' ? 1 : -1)
    return
  }
  if (k === 'KeyV' && !e.repeat) {
    if (ui.panel === 'photo') ui.handle('album')
    else action(ui.panel === 'album' ? 'close' : 'album')
    return
  }
  if (k === 'KeyR' && !e.repeat) {
    action(ui.panel === 'trails' ? 'close' : 'trails')
    return
  }
  if (!ui.panel && !e.repeat && (k === 'BracketLeft' || k === 'BracketRight')) {
    ui.handle('skip', k === 'BracketLeft' ? -1 : 1)
    return
  }
  if (['photo', 'album'].includes(ui.panel) && ['ArrowRight', 'ArrowLeft'].includes(k)) {
    ui.handle(ui.panel === 'photo' ? 'step' : 'slide', k === 'ArrowRight' ? 1 : -1)
    return
  }
  if (k === 'KeyP' && !e.repeat) {
    if (ui.panel === 'album') ui.handle('backref')
    else action(ui.panel === 'photo' ? 'close' : 'photo')
    return
  }
  if (k === 'KeyF' && !e.repeat) {
    full()
    return
  }
  if (k === 'KeyM' && !e.repeat) {
    action(ui.panel === 'map' ? 'close' : 'map')
    return
  }
  if (ui.panel) {
    if ((ui.panel === 'art' || ui.panel === 'detail') && ['ArrowLeft', 'ArrowRight'].includes(k))
      ui.handle(k === 'ArrowLeft' ? 'prev' : 'next')
    return
  }
  if (!ready) return
  if (k === 'KeyG' && !e.repeat) {
    if (player.floor === null) return action('local')
    prefs.inset = !prefs.inset
    ui.hudHTML()
    dirty = true
    return
  }
  if (k === 'KeyE' && !e.repeat) {
    if (aim) inspect(aim)
    else if (passage) action('door', passage.id)
    else ui.toast(ui.t('请靠近并对准作品', 'Approach and face a work'))
  }
  if (movement.test(k)) {
    e.preventDefault()
    tour = null
    player.keys.add(k)
  }
})
document.addEventListener('keyup', (e) => player.keys.delete(e.code))
window.addEventListener('blur', () => {
  player.stop()
  drag = null
})
document.addEventListener('pointerlockchange', () => {
  locked = document.pointerLockElement === canvas
  if (!locked) player.stop()
  else if (ui.panel || !ready) return release()
  drag = null
  ui.hints()
  resize()
})
document.addEventListener('fullscreenchange', () => {
  ui.hudHTML()
  resize()
})
window.addEventListener('resize', resize)
document.addEventListener('mousemove', (e) => {
  if (!locked || ui.panel) return
  player.look(e.movementX, e.movementY, prefs.sensitivity)
  tour = null
  dirty = true
})
canvas.onpointerdown = (e) => {
  if (e.button !== 0 || !ready || ui.panel) return
  if (locked) {
    if (aim) inspect(aim)
    else if (passage) action('door', passage.id)
    return
  }
  canvas.setPointerCapture(e.pointerId)
  drag = { x: e.clientX, y: e.clientY, moved: false }
}
canvas.onpointermove = (e) => {
  if (locked || !ready) return
  if (!drag) {
    const over = hit((e.clientX * 2) / innerWidth - 1, 1 - (e.clientY * 2) / innerHeight)
    canvas.style.cursor = over && (over.action || inReach(player, over)) ? 'pointer' : 'crosshair'
    canvas.title = over?.action || over?.ref || over?.study ? over.title[prefs.lang] : ''
    return
  }
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y
  if (!drag.moved && Math.hypot(dx, dy) < 4) return
  tour = null
  if (e.pointerType === 'touch') player.turn(-dx * 0.004, -dy * 0.004)
  else player.look(dx, dy, prefs.sensitivity)
  dirty = true
  drag = { x: e.clientX, y: e.clientY, moved: true }
}
canvas.onpointercancel = () => (drag = null)
canvas.onpointerup = async (e) => {
  if (!drag || ui.panel) return
  const moved = drag.moved
  drag = null
  if (moved) return
  const w = hit((e.clientX * 2) / innerWidth - 1, 1 - (e.clientY * 2) / innerHeight)
  if (w && (w.action || inReach(player, w) || e.pointerType === 'touch')) return inspect(w)
  if (e.pointerType !== 'touch') startLook()
}
function manualLook() {
  ui.toast(ui.t('可按住鼠标拖动环视，WASD 移动', 'Drag to look around. Move with WASD.'))
}
document.addEventListener('pointerlockerror', manualLook)
async function startLook() {
  if (!ready || ui.panel || locked) return
  tour = null
  canvas.removeAttribute('title')
  try {
    await canvas.requestPointerLock()
  } catch {
    manualLook()
  }
}
$('#museum').classList.add('loading')
setup()
requestAnimationFrame(tick)
