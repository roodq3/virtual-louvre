import albums from '../catalog/casePhotographs.json' with { type: 'json' }
import notes from '../rooms/crafts/craftReadings.json' with { type: 'json' }
import { asset } from '../core/assets.js'

export const byObject = new Map()
for (const [id, album] of Object.entries(albums))
  for (const plate of album.plates) for (const [ark] of plate.points) byObject.set(ark, id)
export const hasAlbum = (id) => Object.hasOwn(albums, id)

export function cabinetLinks(t, button, icon) {
  return (
    '<div class="case-links">' +
    Object.entries(albums)
      .sort(([a], [b]) => Number(a.split('-')[1]) - Number(b.split('-')[1]))
      .map(([id, { plates, title }]) => {
        const n = id.split('-')[1]
        const count = plates.reduce((s, p) => s + p.points.length, 0)
        return button(
          'archive:guide-' + id,
          '<img alt="" src="' +
            asset(plates[0].file) +
            '"><span><strong>' +
            t(n + ' 号柜 · ' + title[0], 'Case ' + n + ' · ' + title[1]) +
            '</strong><small>' +
            t('实景导览 · ' + count + ' 件', 'Explore ' + count + ' objects') +
            '</small></span>' +
            icon('next', 15),
        )
      })
      .join('') +
    '</div>'
  )
}

const clamp = (n, a, b) => Math.max(a, Math.min(n, b))

// Coordinates belong only to the original photograph. Nearby objects share
// a button at fit scale, then separate as the visitor zooms in.
export function pinGroups(points, scale, ark) {
  const ordered = points.slice().sort((a, b) => Number(b[0] === ark) - Number(a[0] === ark))
  const groups = []
  for (const point of ordered) {
    const [, x, y] = point
    const group = groups.find(({ u, v }) => Math.hypot(u - x, v - y) * scale < 26)
    if (group) group.members.push(point)
    else groups.push({ u: x, v: y, members: [point] })
  }
  return groups
}

export function caseAlbum(options) {
  const { id, ark, t, tr, button, icon, esc, linked, records } = options
  const { first, plates } = albums[id]
  const inventory = new Map(records.map((r) => [r.ark, r.inv]))
  let root, observer, plate, picked, canvas, image, layer, viewport
  let zoom = 1,
    cx,
    cy,
    hidden = false,
    pending = !!ark,
    drag
  const title = (a) => esc(tr(notes[a].title))
  const inv = (a) => esc(inventory.get(a).split(' / ')[0])
  const pinName = (a) => title(a) + ' · ' + inv(a)
  function select(a) {
    plate = plates.find((p) => p.points.some(([key]) => a === key))
    picked = plate.points.find(([key]) => a === key)
  }
  select(ark || first)
  function reset() {
    zoom = 1
    cx = plate.size[0] / 2
    cy = plate.size[1] / 2
  }
  reset()
  function focus() {
    const [, , , l, top, r, bottom] = picked
    const { width, height, fit, max } = viewport
    // A pin can sit near a figure's face. Frame its entire silhouette, including the base.
    const limit = Math.min(width / (r - l), height / (bottom - top)) / fit
    zoom = clamp(limit * 0.52, Math.max(1, Math.min(2, limit * 0.86)), max)
    cx = (l + r) / 2
    cy = (top + bottom) / 2
  }
  function project() {
    const { width, height, fit } = viewport
    const [w, h] = plate.size
    const scale = fit * zoom
    const dx = Math.min(w / 2, width / scale / 2),
      dy = Math.min(h / 2, height / scale / 2)
    cx = clamp(cx, dx, w - dx)
    cy = clamp(cy, dy, h - dy)
    const x = width / 2 - cx * scale,
      y = height / 2 - cy * scale
    image.style.width = w * scale + 'px'
    image.style.height = h * scale + 'px'
    image.style.transform = `translate3d(${x}px,${y}px,0)`
    layer.style.transform = image.style.transform
    root.querySelector('.case-tools output').textContent = Math.round(zoom * 100) + '%'
    root.querySelector('[data-do="platezoom:out"]').disabled = zoom <= 1
    root.querySelector('[data-do="platezoom:in"]').disabled = zoom >= viewport.max
  }
  function pins() {
    layer.hidden = hidden
    if (hidden) return
    const scale = viewport.fit * zoom
    const [a, , , l, top, r, b] = picked
    const groups = pinGroups(plate.points, scale, a)
    const style = (x, y) => `left:${x * scale}px;top:${y * scale}px;`
    layer.innerHTML =
      `<i class="case-frame" style="${style(l, top)}width:${(r - l) * scale}px;height:${(b - top) * scale}px"></i>` +
      groups
        .map(({ u, v, members }) => {
          const key = members[0][0],
            n = members.length
          const name = n > 1 ? t('放大查看 ' + n + ' 件', 'Zoom to ' + n + ' objects') : pinName(key)
          return `<button type="button" tabindex="-1" style="${style(u, v)}" title="${name}" aria-label="${name}" data-do="${n > 1 ? 'cluster' : 'pin'}:${key}" class="${n > 1 ? 'cluster ' : ''}${a === key ? 'chosen' : ''}">${n > 1 ? n : ''}</button>`
        })
        .join('')
  }
  function redraw() {
    if (!canvas.clientWidth || !canvas.clientHeight) return
    const [w, h] = plate.size
    const width = canvas.clientWidth,
      height = canvas.clientHeight,
      fit = Math.min(width / w, height / h)
    viewport = { width, height, fit, max: Math.max(6, 4 / fit) }
    if (pending) {
      focus()
      pending = false
    }
    zoom = clamp(zoom, 1, viewport.max)
    project()
    pins()
  }
  function magnify(factor, dx = 0, dy = 0) {
    const next = clamp(zoom * factor, 1, viewport.max)
    const delta = (1 / zoom - 1 / next) / viewport.fit
    cx += dx * delta
    cy += dy * delta
    zoom = next
    redraw()
  }
  function bindStage() {
    canvas = root.querySelector('.case-stage')
    image = canvas.querySelector('img')
    layer = canvas.querySelector('.case-pins')
    drag = null
    canvas.onwheel = (e) => {
      e.preventDefault()
      const rect = canvas.getBoundingClientRect()
      magnify(
        Math.exp(-clamp(e.deltaY * (e.deltaMode === 1 ? 16 : 1), -240, 240) * 0.0025),
        e.clientX - rect.left - rect.width / 2,
        e.clientY - rect.top - rect.height / 2,
      )
    }
    canvas.onpointerdown = (e) => {
      if (e.button !== 0 || !e.isPrimary) return
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, cx, cy }
    }
    canvas.onpointermove = (e) => {
      if (e.pointerId !== drag?.id || !e.buttons) return
      const x = e.clientX - drag.x,
        y = e.clientY - drag.y
      if (!canvas.hasPointerCapture(e.pointerId)) {
        if (Math.hypot(x, y) < 4) return
        canvas.setPointerCapture(e.pointerId)
      }
      cx = drag.cx - x / (zoom * viewport.fit)
      cy = drag.cy - y / (zoom * viewport.fit)
      project()
    }
    canvas.onpointerup = canvas.onpointercancel = () => {
      drag = null
    }
    observer = new ResizeObserver(redraw)
    observer.observe(canvas)
    redraw()
  }
  function summary() {
    const key = picked[0],
      pos = plate.points.indexOf(picked)
    const info = root.querySelector('.case-info')
    info.innerHTML = `<div class="case-count"><span>${inv(key)}</span><small>${pos + 1} / ${plate.points.length}</small></div>
      <h2>${title(key)}</h2><p>${esc(tr(notes[key].description))}</p>
      <div class="case-actions">${
        button('plateread', icon('book', 16) + t('馆藏图与详情', 'Images and details'), 'primary') +
        button('platefocus', icon('expand', 16), 'circle', t('定位作品', 'Focus on object'))
      }</div>`
    info.scrollTop = 0
    const list = root.querySelector('.case-index')
    list.querySelector('[aria-current]')?.removeAttribute('aria-current')
    const row = list.querySelector('[data-do="locatepin:' + key + '"]')
    row.setAttribute('aria-current', 'true')
    if (
      row.offsetTop < list.scrollTop ||
      row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight
    )
      list.scrollTop = row.offsetTop - (list.clientHeight - row.offsetHeight) / 2
  }
  function unmount() {
    observer?.disconnect()
    observer = null
  }
  function render(container) {
    unmount()
    root = container
    const n = id.split('-')[1]
    const subtitle = t('334 厅 · ' + n + ' 号展柜', 'Room 334 · Case ' + n)
    const tools = (cmd, tag, caption) => button('platezoom:' + cmd, icon(tag, 17), '', caption)
    root.innerHTML = `<div class="case-top">
      ${button('archiveback', icon('prev', 16) + options.back, 'case-back')}
      <strong>${subtitle}</strong>
      <div>${button('archivestep:-1', icon('prev', 17), '', t('上一件', 'Previous object'))}${button('archivestep:1', icon('next', 17), '', t('下一件', 'Next object'))}</div>
    </div>
    <div class="case-layout">
      <div class="case-left">
        <div class="case-stage">
          <img alt="${subtitle} · ${tr(plate.title)}" src="${asset(plate.file)}" draggable="false">
          <div class="case-pins"></div>
        </div>
        <div class="case-tools">
          ${tools('out', 'out', t('缩小', 'Zoom out'))}<output></output>${tools('in', 'in', t('放大', 'Zoom in'))}
          ${tools('reset', 'reset', t('还原全图', 'Fit photograph'))}
          ${button('platepins', hidden ? t('显示标记', 'Show markers') : t('隐藏标记', 'Hide markers'))}
        </div>
        <div class="case-credit">${linked(plate.source, plate.author)}${plate.date ? ' · ' + plate.date : ''} · ${linked(plate.terms, plate.license)}</div>
      </div>
      <div class="case-rail">
        <div class="case-info" aria-live="polite"></div>
        <div class="case-index">${plate.points.map(([a]) => button('locatepin:' + a, '<span>' + title(a) + '</span><small>' + inv(a) + '</small>')).join('')}</div>
      </div>
    </div>
    <div class="case-plates">${plates
      .map((p, i) =>
        button(
          'plate:' + i,
          '<img alt="" src="' +
            asset(p.file) +
            '"><span>' +
            tr(p.title) +
            '<small>' +
            t(p.points.length + ' 件', p.points.length + ' objects') +
            '</small></span>',
          plate === p ? 'current' : '',
        ),
      )
      .join('')}</div>`
    bindStage()
    summary()
    const tabs = root.querySelector('.case-plates')
    const active = tabs.querySelector('.current')
    tabs.scrollLeft = active.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - active.offsetWidth) / 2
  }
  function pick(key, locate) {
    picked = plate.points.find(([a]) => key === a)
    if (locate) {
      focus()
      hidden = false
      root.querySelector('[data-do="platepins"]').textContent = t('隐藏标记', 'Hide markers')
    }
    redraw()
    summary()
  }
  function handle(a, arg) {
    if (a === 'plate') {
      plate = plates[+arg]
      picked = plate.points.find(([a]) => a === first) || plate.points[0]
      reset()
      render(root)
    } else if (a === 'cluster') {
      const [, x, y] = plate.points.find(([key]) => key === arg)
      cx = x
      cy = y
      magnify(2.2)
    } else if (a === 'pin' || a === 'locatepin') pick(arg, a === 'locatepin' || arg === picked[0])
    else if (a === 'platezoom') {
      if (arg === 'reset') {
        reset()
        redraw()
      } else magnify(arg === 'in' ? 1.55 : 1 / 1.55)
    } else if (a === 'platefocus') pick(picked[0], true)
    else if (a === 'platepins') {
      hidden = !hidden
      root.querySelector('[data-do="platepins"]').textContent = hidden
        ? t('显示标记', 'Show markers')
        : t('隐藏标记', 'Hide markers')
      pins()
    } else if (a === 'archivestep') {
      const { points } = plate
      pick(points[(points.indexOf(picked) + Number(arg) + points.length) % points.length][0], true)
    } else return false
    return true
  }
  return {
    render,
    unmount,
    handle,
    get ark() {
      return picked[0]
    },
    get keys() {
      return plate.points.map(([key]) => key)
    },
    resume(key) {
      if (key !== picked[0]) {
        select(key)
        pending = true
      }
    },
  }
}
