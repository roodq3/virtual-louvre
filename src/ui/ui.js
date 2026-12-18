import { dimensionsLabel } from '../core/dimensions.js'
import { studies, studyById } from '../rooms/italian/italianDetails.js'
import { photoChooser, bindChooser } from '../catalog/photographs.js'
import { caseViews } from '../catalog/caseViews.js'
import { archiveBrowser, archiveTotal } from '../catalog/archive.js'
import { drawInset } from './minimap.js'
import { trails } from './trails.js'
import { guide } from './guide.js'
import { states, label, code } from '../core/palace.js'
import { asset } from '../core/assets.js'
import {
  createElement,
  Map as MapIcon,
  LayoutGrid,
  CircleHelp,
  Settings,
  Globe,
  ChevronDown,
  Maximize,
  Minimize,
  X,
  MoveUpRight,
  ChevronLeft,
  ChevronRight,
  Mouse,
  Check,
  MapPin,
  MousePointer2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Expand,
  Shrink,
  Navigation,
  Eye,
  Scan,
  Info,
  ArrowUp,
  Footprints,
  LocateFixed,
  ChevronsUp,
  BookOpen,
  Focus,
  ExternalLink,
} from 'lucide'
import { works, exhibits, byId, room } from '../catalog/gallery.js'
import { visible, travel } from '../core/walk.js'

export const $ = (sel) => document.querySelector(sel)
const tools = {
  map: MapIcon,
  list: LayoutGrid,
  help: CircleHelp,
  settings: Settings,
  lang: Globe,
  down: ChevronDown,
  full: Maximize,
  exit: Minimize,
  close: X,
  go: MoveUpRight,
  prev: ChevronLeft,
  next: ChevronRight,
  mouse: Mouse,
  check: Check,
  pin: MapPin,
  cursor: MousePointer2,
  in: ZoomIn,
  out: ZoomOut,
  reset: RotateCcw,
  expand: Expand,
  shrink: Shrink,
  nav: Navigation,
  eye: Eye,
  look: Scan,
  info: Info,
  up: ArrowUp,
  walk: Footprints,
  center: LocateFixed,
  forward: ChevronsUp,
  book: BookOpen,
  focus: Focus,
  link: ExternalLink,
}
export function icon(name, size = 20) {
  const el = createElement(tools[name])
  el.setAttribute('stroke-width', '1.65')
  el.setAttribute('width', size)
  el.setAttribute('height', size)
  return el.outerHTML
}
export function createUI({ player, prefs, seen, onAction }) {
  const hud = $('#hud'),
    layer = $('#layer')
  const t = (zh, en) => (prefs.lang === 0 ? zh : en)
  const tr = (pair) => pair[prefs.lang]
  let panel = '',
    current = 0,
    filter = 'all',
    toastTimer,
    zoom,
    expanded = false
  const names = () => ({
    trails: t('参观路线', 'Tours'),
    map: t('全馆地图', 'Museum map'),
    album: t('全馆实景相册', 'Room photographs'),
    photo: t('实景与资料', 'Room reference'),
    local: t('作品定位', 'Art locations'),
    archive: t('馆藏档案', 'Collection archive'),
    list: t('藏品目录', 'Collection'),
    help: t('操作指南', 'Controls'),
    settings: t('漫游设置', 'Settings'),
    full: t('全屏', 'Fullscreen'),
    exit: t('退出全屏', 'Exit fullscreen'),
    close: t('关闭', 'Close'),
    lang: t('语言', 'Language'),
    prev: t('上一件', 'Previous'),
    next: t('下一件', 'Next'),
    in: t('放大', 'Zoom in'),
    out: t('缩小', 'Zoom out'),
    reset: t('复原', 'Reset zoom'),
    expand: t('全屏赏画', 'Expand image'),
    shrink: t('显示介绍', 'Show details'),
    home: t('返回初始视角', 'Return to starting view'),
  })
  const button = (a, content, cls = '', title = names()[a] || '') =>
    `<button type="button" data-do="${a}" class="${cls}" ${title ? 'aria-label="' + title + '" title="' + title + '"' : ''}>${content}</button>`
  const circ = (a) => button(a, icon(a), 'circle')
  const language = () =>
    button(
      'lang',
      icon('lang', 18) + '<span>' + t('简体中文', 'English') + '</span>' + icon('down', 15),
      'language glass',
    )
  const routes = trails({ player, button, t, tr, icon, pageHeading, onAction })
  const archive = archiveBrowser({
    player,
    t,
    tr,
    button,
    icon,
    language,
    circ,
    viewer,
    backToPhoto: () => show('photo', atlas.currentPhoto()),
  })
  const atlas = guide({ player, tr, t, icon, button, pageHeading })
  function toast(s) {
    $('#notice').textContent = s
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => ($('#notice').textContent = ''), 2700)
  }
  function compass() {
    let ticks = ''
    for (let i = 0; i < 60; i++)
      ticks += `<line x1="50" x2="50" y1="4" y2="${i % 5 ? 7 : 11}" opacity="${i % 5 ? 0.45 : 0.92}" transform="rotate(${i * 6} 50 50)"/>`
    return button(
      'home',
      `<svg viewBox="0 0 100 100" width="100" height="100" fill="none"><g id="dial">
      <g stroke="currentColor">${ticks}</g>
      <g text-anchor="middle" fill="currentColor" font-size="11" font-family="Georgia,serif"><text x="50" y="23">N</text><text x="50" y="85">S</text><text x="19" y="54">W</text><text x="81" y="54">E</text></g></g>
      <path fill="#ffdfa1" d="M50 30 59 62 50 56 41 62Z"/><path fill="#d4a865" d="M50 30 59 62 50 56Z"/></svg>`,
      'compass',
    )
  }
  function hudHTML() {
    document.documentElement.lang = t('zh-CN', 'en')
    document.title = t('卢浮宫 · ', 'Louvre · ') + tr(label(player.zone || states))
    const full = document.fullscreenElement ? 'exit' : 'full'
    hud.innerHTML = `<div class="brand"><img src="${asset('/pyramid.svg')}" alt=""><div><b>${t('卢浮宫', 'LOUVRE')}</b><small>MUSÉE DU LOUVRE</small></div></div>
    <div class="tools">${language()}${circ('settings')}${circ(full)}</div>
    ${routes.bar()}<div id="markers"></div>
    <div id="cross"></div><div id="target"></div>
    <div class="location">${atlas.hudLocation()}</div>
    <div id="passage"></div>
    ${atlas.peek()}
    ${prefs.inset && player.floor !== null ? button('map', '<canvas id="inset" width="360" height="240"></canvas><small><i></i>' + t('作品', 'Art') + '<i></i>' + t('通道', 'Transfer') + '<kbd>G</kbd></small>', 'minimap glass') : ''}
    <div class="bottom">
      <div id="hints"></div><nav class="glass">${['map', 'list', 'photo', 'help'].map((a) => button(a, icon(a === 'photo' ? 'look' : a, 19) + names()[a])).join('')}</nav>
    </div>${compass()}`
    const markers = $('#markers')
    markers.hidden = !prefs.spots
    for (const w of exhibits) {
      const node = document.createElement('button')
      node.hidden = true
      node.className = 'spot'
      node.dataset.do = 'visit:' + w.id
      node.setAttribute('aria-label', tr(w.title))
      node.id = 'spot' + w.id
      node.innerHTML = '<span></span><strong>' + tr(w.title) + '</strong>'
      markers.append(node)
    }
    hints()
  }
  function hints() {
    const locked = !!document.pointerLockElement
    hud.classList.toggle('locked', locked)
    $('#hints').innerHTML =
      (locked
        ? '<kbd>Esc</kbd>' + t('释放鼠标', 'Release mouse')
        : button('fps', icon('mouse', 17) + t('进入漫游', 'Start walking'), 'fps glass')) +
      '<span></span><kbd>W A S D</kbd>' +
      t('移动', 'Move') +
      '<span></span><kbd>E</kbd>' +
      t('查看作品', 'Inspect')
  }
  const priority = [
    0,
    8,
    14,
    1,
    ...exhibits.map((w) => w.id).filter((id) => ![0, 8, 14, 1].includes(id)),
  ].map(byId)
  function update(project, aim, passage) {
    const mini = $('#inset')
    if (mini) drawInset(mini, player)
    const dest = passage?.zone
    const hint = $('#passage')
    hint.hidden = !!aim || !passage
    if (dest && !aim && hint.dataset.door !== String(passage.id)) {
      hint.dataset.door = passage.id
      hint.innerHTML = button(
        'door:' + passage.id,
        '<kbd>E</kbd>' +
          icon('nav', 16) +
          tr(label(dest)) +
          ' · ' +
          (dest.n ? code(dest) : t(dest.level + ' 层', 'Level ' + dest.level)),
        'glass',
      )
    }
    if (panel) return
    $('#dial').setAttribute('transform', 'rotate(' + (player.yaw * 180) / Math.PI + ' 50 50)')
    const lock = !!document.pointerLockElement
    const spots = []
    $('#markers').hidden = !prefs.spots
    if ($('.room-peek')) $('.room-peek').hidden = !!aim || !prefs.spots
    for (const w of priority) {
      const el = $('#spot' + w.id)
      const dist = travel(player, w)
      let ok =
        prefs.spots &&
        !lock &&
        !aim &&
        dist > 3.3 &&
        dist < 78 &&
        spots.length < 3 &&
        (!/^65[1-9]$/.test(player.zone?.n) && !['633', '634', '635', '636', '637', '638', '639', '640'].includes(player.zone?.n) ||
          player.zone === w.zone) &&
        visible(player, w)
      // Limit the number of waypoints in view so the paintings stay clear.
      if (ok) {
        const v = project(w)
        ok =
          v.z < 1 &&
          v.z > 0 &&
          v.x > 45 &&
          v.x < innerWidth - 45 &&
          v.y > 102 &&
          v.y < innerHeight - 150 &&
          !spots.some((s) => Math.hypot(v.x - s.x, v.y - s.y) < 145) &&
          spots.length < 3
        if (ok) {
          spots.push(v)
          el.style.left = v.x + 'px'
          el.style.top = v.y + 'px'
        }
      }
      el.hidden = !ok
    }
    const target = $('#target')
    target.hidden = !aim
    if (aim && target.dataset.work !== String(aim.id)) {
      target.dataset.work = aim.id
      const title = aim.columnSet
        ? t('粉红花岗岩柱 · 四件藏品', 'Pink granite columns · 4 objects')
        : tr(aim.title)
      target.innerHTML = button(
        aim.action || (aim.study ? 'detail:' : aim.ref ? 'archive:' : 'art:') + (aim.cabinet ? 'spot-' + aim.ark : aim.id),
        '<b>' +
          title +
          '</b><span><kbd>E</kbd>' +
          (aim.action === 'photo' ? t('查看本厅', 'Explore gallery') : aim.auguste && aim.ref
            ? t('查看藏品', 'View objects')
            : aim.ref && !aim.ark
              ? t('查看展柜', 'Browse case')
              : t('查看详情', 'Inspect')) +
          '</span>',
        'glass',
      )
    }
    hud.classList.toggle('aim', !!aim)
  }
  function pageHeading(a, desc) {
    return `<div class="heading"><div><div class="eyebrow">LOUVRE &nbsp; / &nbsp; ${code(player.zone || states)}</div><h2>${names()[a]}</h2></div>${circ('close')}</div><p class="desc">${desc}</p>`
  }
  function collection() {
    const nearby = works.filter((w) => (w.zone || states).id === player.zone.id)
    const list =
      filter === 'nearby'
        ? nearby
        : filter === 'room'
          ? exhibits
          : filter === 'seen'
            ? works.filter((w) => seen.has(w.id))
            : works
    return (
      pageHeading(
        'list',
        t(
          '点击藏品欣赏高清图，或前往它在展厅中的位置。',
          'View a work in detail or locate it in the gallery.',
        ),
      ) +
      '<div class="filters">' +
      button(
        'archive:all',
        icon('book', 16) + t('全馆档案 ', 'Archive ') + archiveTotal.toLocaleString('en-US'),
        'ar-go',
      ) +
      (player.zone === states ? button('local', icon('pin', 15) + t('711 作品定位', '711 Art map')) : '') +
      [
        ['all', t('全部', 'All'), works.length],
        ['nearby', t('本厅', 'In this room'), nearby.length],
        ['room', t('展厅内', 'On view'), exhibits.length],
        ['seen', t('已看过', 'Viewed'), seen.size],
      ]
        .map(([a, v, n]) => button('filter:' + a, v + ' ' + n, filter === a ? 'active' : ''))
        .join('') +
      '</div>' +
      '<section class="tiles">' +
      list
        .map((w) =>
          button(
            'art:' + w.id,
            `<div class="image"><img decoding="async" data-preview="${w.id}" alt="">${w.wall ? '' : '<small>' + t('图录', 'Catalogue') + '</small>'}</div><b>${tr(w.title)}</b><span>${tr(w.artist)} · ${code(w.zone || states)}</span>`,
            'tile',
          ),
        )
        .join('') +
      (list.length
        ? ''
        : '<p>' +
          (filter === 'nearby'
            ? t(
                '本厅尚无精选作品，可查看实景与馆方资料。',
                'No selections in this room yet. See Room reference.',
              )
            : t('还没有看过的作品。', 'No works viewed yet.')) +
          '</p>') +
      '</section>'
    )
  }
  function local() {
    const exhibits = works.filter((w) => w.wall && !w.zone)
    const loc = (x, z) => [160 + x * 14, 245 + (z - 7.8) * 14]
    const [x, y] = loc(player.x, player.z)
    return (
      pageHeading(
        'local',
        t(
          '德农馆 · 1 层 · 国家厅。选择作品即可前往。',
          'Denon Wing · Level 1 · Salle des États. Select a work to visit.',
        ),
      ) +
      `<div class="mapbody"><div class="plan"><svg viewBox="0 0 320 490"><path d="M35 30H285V460H35Z" fill="#1f2935" stroke="#d1be9d" stroke-width="3"/>
    <path d="M85 132H235" stroke="#ddc8a7" stroke-width="8"/><path d="M114 143Q160 165 206 143" stroke="#af9774" stroke-width="3" fill="none"/>
    <g transform="translate(${x} ${y}) rotate(${(-player.yaw * 180) / Math.PI})"><path d="M0 0 -24 -37Q0 -51 24 -37Z" fill="#eebe6d" opacity=".28"/><circle r="7" fill="#e7b56e" stroke="white" stroke-width="2"/></g></svg>
    ${exhibits
      .map((w, i) => {
        let [a, b] = loc(w.x + w.nx * 0.62, w.z + w.nz * 0.62)
        // Stack the upper and lower registers in separate lanes on the plan.
        if (w.wall === 'left' && w.y > 3 && w.id !== 8) a += 35
        if (w.wall === 'right' && w.y > 3) a -= 35
        const offsets = {
          0: [0, 9],
          9: [0, -8],
          73: [-35, 0],
          21: [0, 2],
          60: [-35, -10],
          45: [0, -6],
          14: [0, 4],
          16: [0, -7],
          43: [0, -5],
          4: [0, 10],
          47: [0, 10],
          23: [0, 12],
          10: [0, -6],
          49: [0, -6],
          24: [0, -6],
          64: [-23, 35],
          65: [-33, 0],
          66: [-42, 0],
          67: [-25, 0],
          32: [0, 6],
          51: [0, 6],
        }
        const [dx, dy] = offsets[w.id] || [0, 0]
        a += dx
        b += dy
        return `<button data-do="visit:${w.id}" title="${tr(w.title)}" style="left:${a / 3.2}%;top:${b / 4.9}%">${i + 1}</button>`
      })
      .join(
        '',
      )}</div><div class="points">${button('home', icon('center', 17) + t('返回初始视角', 'Starting view'))}${exhibits.map((w, i) => button('visit:' + w.id, '<small>' + String(i + 1).padStart(2, '0') + '</small>' + tr(w.title))).join('')}</div></div>`
    )
  }
  function help() {
    const rows = [
      [
        'mouse',
        t('进入漫游 · 移动鼠标', 'Start walking · Move mouse'),
        t('锁定鼠标后直接环视，也可按住左键环视', 'Lock the pointer to look freely, or drag to look'),
      ],
      ['walk', 'W A S D  /  Shift', t('前后左右移动 / 按住加速', 'Move / Hold to move faster')],
      ['eye', '← ↑ ↓ →', t('用方向键调整视角', 'Look around with the arrow keys')],
      [
        'focus',
        t('单击作品 / E', 'Click a work / E'),
        t(
          '走近后对准作品查看，远处可点白色圆标走近',
          'Aim at nearby art to inspect it. Click a white marker to approach.',
        ),
      ],
      ['in', t('滚轮 / 拖动', 'Wheel / Drag'), t('鉴赏时缩放和移动图片', 'Zoom and pan artwork')],
      ['pin', 'G', t('显示或隐藏楼层小地图（711 厅使用作品定位）', 'Floor inset (use Art locations in 711)')],
      ['map', 'M  /  F', t('全馆地图 / 切换全屏', 'Map / Toggle fullscreen')],
      ['walk', 'R  /  [  ]', t('参观路线 / 上一站、下一站', 'Tours / Previous and next stop')],
      ['book', 'C', t('按展厅、展柜或馆藏号查找档案', 'Search records by room, case or inventory number')],
      ['look', 'P / V', t('实景资料 / 全馆实景相册', 'Room details / Photo album')],
      ['nav', 'E', t('在门口和楼梯提示处切换空间', 'Use marked doors and stairs')],
      ['close', 'Esc', t('关闭窗口或释放鼠标', 'Close or release the mouse')],
    ]
    return (
      pageHeading('help', t('自由漫游 · 使用键盘和鼠标参观', 'Explore with your keyboard and mouse')) +
      rows.map(([a, b, c]) => `<div class="row">${icon(a)} <b>${b}</b><span>${c}</span></div>`).join('') +
      '<p class="note">' +
      t(
        '按 M 打开地图，选择想去的展厅。按 C 可浏览本厅作品，也可搜索全馆藏品。',
        'Press M to choose a room on the map. Press C to browse this gallery or search the full collection.',
      ) +
      '</p>'
    )
  }
  function settings() {
    return (
      pageHeading('settings', t('设置会自动保存在此浏览器。', 'Saved automatically in this browser.')) +
      [
        ['speed', t('行走速度', 'Walking speed')],
        ['sensitivity', t('鼠标灵敏度', 'Sensitivity')],
      ]
        .map(
          ([a, b]) =>
            `<label class="row"><b>${b}</b><input type="range" data-pref="${a}" min="0.5" max="2" value="${prefs[a]}" step=".1"><output>${prefs[a]}×</output></label>`,
        )
        .join('') +
      `<label class="row"><b>${t('地板实时反射', 'Live floor reflections')}</b><input type="checkbox" data-pref="reflect" ${prefs.reflect ? 'checked' : ''}></label>
      <label class="row"><b>${t('楼层小地图（711 厅外）', 'Floor inset outside 711')}</b><input type="checkbox" data-pref="inset" ${prefs.inset ? 'checked' : ''}></label>
      <label class="row"><b>${t('显示作品定位点和实景预览', 'Show markers and room previews')}</b><input type="checkbox" data-pref="spots" ${prefs.spots ? 'checked' : ''}></label>` +
      button('defaults', icon('reset', 16) + t('恢复默认设置', 'Restore defaults'), 'secondary')
    )
  }
  let angleIndex = 0
  function angles(w) {
    if (w.slate)
      return photoChooser(
        [w, { ...w.reverse, label: ['背面高清图', 'High resolution reverse'] }, ...caseViews[w.ark]],
        angleIndex,
        'angle',
        button,
        tr,
        t,
        icon,
      )
    const extra = !w.reverse && !w.other && caseViews[w.ark]
    if (extra) {
      if (
        !w.zone ||
        w.lower ||
        [116, 304].includes(w.id) ||
        [
          '700',
          '701',
          '702',
          '703',
          '704',
          '403',
          '400',
          '401',
          '402',
          '405',
          '407',
          '347',
          '325',
          '600',
          '232197',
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
          '663',
          '662',
          '660',
          '649',
          '648',
          '647',
          '646',
          '645',
          '644',
          '643',
          '642',
          '641',
          '165624',
          '327',
          '328',
          '333',
          '334',
          '335',
          '336',
          '337',
          '338',
          '339',
          '340',
          '341',
          '342',
          '343',
          '344',
          '345',
          '346',
          '348',
          '408',
          '705',
          '706',
          '707',
          '708',
          '661',
          '709',
          '710',
          '712',
          '713',
          '714',
          '715',
          '716',
          '717',
          '718',
          '719',
        ].includes(w.zone?.n)
      )
        return photoChooser([w, ...extra], angleIndex, 'angle', button, tr, t, icon)
      const n = extra.length + 1
      return (
        '<div class="art-steps" role="group" aria-label="' +
        t('作品照片', 'Object photographs') +
        '">' +
        button('angle:' + ((angleIndex + n - 1) % n), icon('prev', 16), '', t('上一张', 'Previous photo')) +
        '<span>' +
        t('馆图 ', 'View ') +
        (angleIndex + 1) +
        ' / ' +
        n +
        '</span>' +
        button('angle:' + ((angleIndex + 1) % n), icon('next', 16), '', t('下一张', 'Next photo')) +
        '</div>'
      )
    }
    if (!w.other) return ''
    const images = [w, ...w.other]
    return (
      '<div class="art-angles" role="group" aria-label="' +
      t('作品视图', 'Object photographs') +
      '">' +
      images
        .map(
          (v, i) =>
            '<button type="button" data-do="angle:' +
            i +
            '" aria-pressed="' +
            (angleIndex === i) +
            '">' +
            tr(v.label) +
            '</button>',
        )
        .join('') +
      '</div>'
    )
  }
  let verso = false
  function shownSide(w) {
    if (angleIndex && w.other) return { ...w, ...w.other[angleIndex - 1] }
    const extraIndex = angleIndex - (w.slate ? 2 : 1)
    if (extraIndex >= 0 && caseViews[w.ark]) {
      const view = caseViews[w.ark][extraIndex]
      return {
        ...w,
        ...view,
        external: true,
        lic: view.roomPhoto
          ? ''
          : view.source.startsWith('https://collections.louvre.fr/')
            ? 'Musée du Louvre'
            : w.lic,
        localView: asset((view.roomPhoto ? '/rooms/' : '/views/') + view.file + '.jpg'),
      }
    }
    return w.reverse && verso ? { ...w, ...w.reverse, file: w.id + 'r' } : w
  }
  function detail(w) {
    const list = studies.filter((it) => it.zone === w.zone)
    const [x, y, rx, ry] = w.point,
      [width, height] = w.room.pixels
    const photoRoom = w.room.zone || w.zone
    const src = photoRoom.img.replace('cache/resolve/room_image_style/', '')
    return `<header><span class="count">${w.italian ? t('展墙细节', 'Wall details') : t('展柜细节', 'Display details')}　${list.indexOf(w) + 1} <i>/</i> ${list.length}</span><div>${language()}${circ('close')}</div></header>
     <div class="artbody"><div class="viewer"><div id="stage"><div style="position:relative;flex:none">
     <img alt="${tr(w.title)}" draggable="false" style="width:100%;height:100%;display:block" src="${asset('/rooms/' + w.room.file + '.jpg')}">
     <svg viewBox="0 0 ${width} ${height}" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" aria-hidden="true">
      <ellipse cx="${x}" cy="${y}" rx="${rx + 8}" ry="${ry + 7}" fill="none" stroke="#201400aa" stroke-width="3" vector-effect="non-scaling-stroke"/>
      <ellipse cx="${x}" cy="${y}" rx="${rx + 8}" ry="${ry + 7}" fill="none" stroke="#ffe4a6" stroke-width="1.5" vector-effect="non-scaling-stroke"/>
     </svg></div></div>
     <div class="zoom glass">${button('out', icon('out'))}<output id="percent">100%</output>${button('in', icon('in'))}${button('reset', icon('reset', 18))}${button(expanded ? 'shrink' : 'expand', icon(expanded ? 'shrink' : 'expand', 18))}</div></div>
     <aside><div class="eyebrow">${atlas.position(w.zone)}</div>
      <h2>${tr(w.title)}</h2><h3>${w.italian ? t('意大利绘画', 'Italian paintings') : t('伊斯兰艺术', 'Islamic Art')}</h3>
      <p class="essay">${tr(w.description)}</p>
      ${button('findDetail:' + w.id, icon('nav', 17) + t('前往展位', 'Visit display'), 'primary')}
      <div class="credit">${t('展厅实景', 'Installation view')} · ${w.room.year} · ${width} × ${height}<br>
      <a href="${src}" target="_blank" rel="noopener">${photoRoom.credit}</a></div>
     </aside></div><footer>${button('prev', icon('prev', 18) + names().prev)}${button('photo', icon('list', 18) + t('展厅实景', 'Room view'))}${button('next', names().next + icon('next', 18))}</footer>`
  }
  function art(work) {
    const pos = works.indexOf(work),
      w = shownSide(work),
      dimensions = dimensionsLabel(w, t)
    return `<header><span class="count">${String(pos + 1).padStart(2, '0')} <i>/</i> ${works.length}</span><div>${language()}${circ('close')}</div></header>
      <div class="artbody"><div class="viewer"><div id="stage"><img alt="${tr(w.title)}" draggable="false" src="${w.localView || asset('/art/' + (w.file ?? w.id) + 's.jpg')}"></div>
      <div class="zoom glass">${button('out', icon('out'))}<output id="percent">100%</output>${button('in', icon('in'))}${button('reset', icon('reset', 18))}${button(expanded ? 'shrink' : 'expand', icon(expanded ? 'shrink' : 'expand', 18))}</div></div>
      <aside><div class="eyebrow">${w.wall ? atlas.position(w.zone || states) : t('卢浮宫馆藏', 'Musée du Louvre')}</div>
      ${w.cohort ? '<div class="art-steps twin-columns" role="group" style="display:grid;grid-template-columns:1fr 1fr" aria-label="' + t('同组作品', 'Works in this set') + '">' + w.cohort.map((id) => '<button data-do="art:' + id + '" aria-pressed="' + (id === w.id) + '">' + byId(id).inv + '</button>').join('') + '</div>' : ''}
      ${w.columnSet ? '<div class="art-steps twin-columns" role="group" style="display:grid;grid-template-columns:1fr 1fr" aria-label="' + t('粉红花岗岩柱', 'Pink granite columns') + '">' + w.columnSet.map((id) => '<button data-do="art:' + id + '" aria-pressed="' + (id === w.id) + '">' + byId(id).inv + '</button>').join('') + '</div>' : ''}
      ${w.pair ? '<div class="art-steps twin-columns" aria-label="' + t('成对斑岩柱', 'Pair of porphyry columns') + '">' + [1430, 1431].map((id) => '<button data-do="art:' + id + '" aria-pressed="' + (id === w.id) + '">' + byId(id).inv + '</button>').join('') + '</div>' : ''}
      <h2>${tr(w.title)}</h2><h3>${tr(w.artist)}</h3>
      <p class="meta">${tr(w.date)} &nbsp; · &nbsp; ${tr(w.medium)}<br>${dimensions ? dimensions + ' &nbsp; · &nbsp; ' : ''}${w.inv}</p>
      ${w.reverse ? button('flip', icon('reset', 16) + (verso ? t('查看正面', 'Show front') : t('查看背面', 'Show reverse')), 'secondary flip') : ''}
      ${angles(work)}
      ${w.chapel || w.northCourt || w.ramesside || w.midi || w.kingdom || w.amun || w.salt || w.amarna || w.earlyNew || w.middle || w.thinite || w.naqada || w.marie632 || w.louisXVI || w.turkish || w.grog || w.boudoir || w.antoinette || w.weill || w.guerrand || w.auguste || w.schlichting || w.chevreuse || w.luynes || w.riahiTea || w.porcelain || (w.breteuil && w.id !== 2472) || w.rothschild || w.piranesi || w.abondant || w.louis614 || w.cabinet613 || w.green612 || w.oeben || w.queen610 || w.landau || w.histoire || w.louis || w.bavaria || w.cressent || w.niarchos || w.chagoury || w.dange || w.camondo || w.pavillon ? button('archive:' + w.ark, icon('book', 16) + (w.landau ? t('图片与档案', 'Images and record') : t('全部馆藏照片', 'All museum images')), 'secondary flip') : ''}
      ${w.id === 1758 ? button('archive:333-4', icon('book', 16) + t('整卷与两幅分段', 'Full roll and both sections'), 'secondary flip') : ''}
      <p class="essay">${tr(w.description)}</p>
      ${w.wall ? button('visit:' + w.id, icon('nav', 17) + t('前往作品', 'Visit in gallery'), 'primary') : w.zone ? button('room:' + w.zone.key, icon('nav', 17) + t('前往所属展厅', 'Visit room'), 'primary') : ''}
      <div class="credit"><a target="_blank" rel="noopener" href="https://collections.louvre.fr/en/ark:/53355/${w.ark}">${t('卢浮宫馆藏档案', 'Louvre record')} ${icon('link', 12)}</a><br>
      <a target="_blank" rel="noopener" href="${w.source}">${w.credit}${w.lic ? ' · ' + w.lic : ''}</a></div>
      </aside></div><footer>${button('prev', icon('prev', 18) + names().prev)}${button('list', icon('list', 18) + names().list)}${button('next', names().next + icon('next', 18))}</footer>`
  }
  // Defer asset() as well as image decoding. In the offline reader even
  // resolving a URL can fetch the full photograph from the selected file.
  let previews
  function mountPreviews() {
    const grid = $('.tiles')
    const load = (image) => {
      image.src = asset('/art/' + image.dataset.preview + 's.jpg')
    }
    if (typeof IntersectionObserver !== 'undefined') {
      previews = new IntersectionObserver(
        (entries, observer) => {
          for (const { target, isIntersecting } of entries) {
            if (!isIntersecting || !target.isConnected) continue
            observer.unobserve(target)
            load(target)
          }
        },
        { root: grid, rootMargin: '240px 0px' },
      )
    }
    for (const image of grid.querySelectorAll('img[data-preview]')) {
      if (previews) previews.observe(image)
      else load(image)
    }
  }
  function show(name, id = current, retain = false) {
    previews?.disconnect()
    previews = null
    if (panel === 'archive') archive.unmount()
    panel = name
    if (name === 'archive' && !retain) archive.begin(id)
    if (name === 'art') current = Number(id)
    if (name === 'detail') current = id
    if (!retain) {
      expanded = false
      const w = name === 'art' && byId(current)
      angleIndex = 0
      verso = !!(
        w?.reverse &&
        player.zone === w.zone &&
        (player.x - w.x) * w.nx + (player.z - w.z) * w.nz < 0
      )
      if (verso && w.slate) angleIndex = 1
    }
    if (panel === 'art') {
      seen.add(current)
      onAction('save')
    }
    if (!name) {
      filter = 'all'
      layer.innerHTML = ''
      hudHTML()
      return
    }
    const content = {
      local,
      archive: archive.header,
      trails: routes.panel,
      map: atlas.map,
      album: () => atlas.reference(typeof id === 'object' ? id : null, true),
      photo: () => atlas.reference(typeof id === 'object' ? id : null),
      list: collection,
      settings,
      help,
      detail: () => detail(studyById(current)),
      art: () => art(byId(current)),
    }[name]()
    layer.innerHTML = `<div class="shade"><div class="panel ${name === 'detail' ? 'art detail' : name} ${expanded ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${name === 'detail' ? tr(studyById(current).title) : name === 'art' ? tr(byId(current).title) : names()[name]}">${content}</div></div>`
    if (name === 'list') mountPreviews()
    if (name === 'art') bindChooser(layer, (i) => handle('angle', i))
    if (name === 'archive') archive.mount()
    if (name === 'map') atlas.mount()
    if ((name === 'photo' || name === 'album') && $('#compare')) {
      const img = $('#compare')
      img.onerror = () =>
        img.replaceWith(
          document.createTextNode(
            t('本地照片未能加载，可通过馆方链接查看。', 'Photo unavailable. Open the museum link below.'),
          ),
        )
      if (img.complete && !img.naturalWidth) img.onerror()
    }
    if (name === 'detail') {
      const w = studyById(current)
      zoom = viewer({ external: true, pixels: w.room.pixels, focus: w.point }, retain ? zoom?.state : null)
    }
    if (name === 'art') zoom = viewer(shownSide(byId(current)), retain ? zoom?.state : null)
    $('.panel [data-do="close"]').focus({ preventScroll: true })
  }
  function handle(a, arg) {
    const menu = $('.langs')
    menu?.remove()
    if (panel === 'archive' && archive.handle(a, arg)) return
    if (['begin', 'skip', 'leave'].includes(a)) return routes.command(a, arg)
    if (a === 'slide') return show('album', atlas.slide(+arg))
    if (a === 'backref') return show('photo', atlas.currentPhoto())
    if (a === 'album' && panel === 'photo') return show('album', atlas.currentPhoto())
    if (a === 'step') return show('photo', atlas.stepPhoto(+arg))
    if (['wing', 'level'].includes(a)) return atlas.tab(a, arg)
    if (a === 'lang') {
      if (menu) return
      const el = panel ? $('.panel .language') : $('.tools .language')
      el.insertAdjacentHTML(
        'afterend',
        '<div class="langs glass">' +
          ['简体中文', 'English']
            .map((s, i) => button('language:' + i, s + (prefs.lang === i ? icon('check', 16) : '')))
            .join('') +
          '</div>',
      )
    } else if (a === 'language') {
      prefs.lang = Number(arg)
      hudHTML()
      if (panel) show(panel, current, true)
      onAction('preferences', 'language')
    } else if (a === 'filter') {
      filter = arg
      show('list')
    } else if (a === 'prev' || a === 'next') {
      if (panel === 'detail') {
        const w = studyById(current),
          list = studies.filter((it) => it.zone === w.zone)
        return show(
          'detail',
          list[(list.indexOf(w) + (a === 'next' ? 1 : -1) + list.length) % list.length].id,
        )
      }
      const i = works.indexOf(byId(current))
      show('art', works[(i + (a === 'next' ? 1 : -1) + works.length) % works.length].id)
    } else if (a === 'angle') {
      angleIndex = Number(arg)
      if (byId(current)?.slate) verso = angleIndex === 1
      zoom = null
      show('art', current, true)
      const nextButton = $('[data-do="angle:' + arg + '"]') || $('.art-steps button:last-child')
      nextButton?.focus({ preventScroll: true })
    } else if (a === 'flip') {
      verso = !verso
      if (byId(current)?.slate) angleIndex = verso ? 1 : 0
      zoom = null
      show('art', current, true)
      $('[data-do="flip"]').focus({ preventScroll: true })
    } else if (a === 'expand' || a === 'shrink') {
      expanded = !expanded
      show(panel, current, true)
    } else if (['reset', 'in', 'out'].includes(a)) zoom.action(a)
    else onAction(a, arg)
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-do]')
    if (b) handle(...b.dataset.do.split(':'))
    else if (e.target.classList.contains('shade')) handle('close')
    else $('.langs')?.remove()
  })
  layer.addEventListener('keydown', (e) => {
    if (e.target.matches('.placement g[role="button"]') && ['Enter', ' '].includes(e.key)) {
      e.preventDefault()
      e.stopPropagation()
      handle(...e.target.dataset.do.split(':'))
    }
  })
  layer.oninput = (e) => {
    const k = e.target.dataset.pref
    if (!k) return
    prefs[k] = e.target.type === 'checkbox' ? e.target.checked : Number(e.target.value)
    if (e.target.nextElementSibling) e.target.nextElementSibling.textContent = prefs[k] + '×'
    onAction('preferences')
  }
  hudHTML()
  return {
    update,
    show,
    toast,
    t,
    hints,
    hudHTML,
    handle,
    archive,
    get panel() {
      return panel
    },
  }
}

function viewer(w, preserved) {
  const stage = $('#stage'),
    img = stage.firstElementChild
  const state = preserved || { scale: 1, x: 0, y: 0 }
  let drag,
    focus = !preserved && w.focus
  function render() {
    const { width, height } = stage.getBoundingClientRect()
    const k = Math.min(width / w.pixels[0], height / w.pixels[1])
    const [iw, ih] = w.pixels.map((v) => v * k)
    if (focus && k) {
      const [u, v, rx, ry] = focus
      state.scale = Math.min(5.5, Math.max(1, Math.min(width / (rx * k * 5), height / (ry * k * 5))))
      state.x = (w.pixels[0] * 0.5 - u) * k * state.scale
      state.y = (w.pixels[1] * 0.5 - v) * k * state.scale
      focus = null
    }
    const mx = Math.max(0, (iw * state.scale - width) / 2),
      my = Math.max(0, (ih * state.scale - height) / 2)
    state.x = Math.min(mx, Math.max(-mx, state.x))
    state.y = Math.min(my, Math.max(-my, state.y))
    Object.assign(img.style, {
      width: iw + 'px',
      height: ih + 'px',
      transform: 'translate(' + state.x + 'px,' + state.y + 'px) scale(' + state.scale + ')',
    })
    $('#percent').textContent = Math.round(state.scale * 100) + '%'
  }
  if (!w.external) {
    const hd = new Image()
    hd.onload = () => (img.src = hd.src)
    hd.onerror = () => {
      if (stage.isConnected)
        $('#percent').textContent = document.documentElement.lang === 'en' ? 'Preview' : '预览图'
    }
    hd.src = asset('/art/' + (w.file ?? w.id) + '.jpg')
  }
  function scale(next, x = 0, y = 0) {
    next = Math.max(1, Math.min(12, next))
    state.x = x + ((state.x - x) * next) / state.scale
    state.y = y + ((state.y - y) * next) / state.scale
    state.scale = next
    render()
  }
  stage.onwheel = (e) => {
    e.preventDefault()
    const b = stage.getBoundingClientRect()
    scale(
      state.scale * Math.exp(-0.0018 * e.deltaY),
      e.clientX - b.x - b.width / 2,
      e.clientY - b.y - b.height / 2,
    )
  }
  stage.ondblclick = () => scale(state.scale > 1 ? 1 : 2.5)
  stage.onpointerdown = (e) => {
    drag = [e.clientX - state.x, e.clientY - state.y]
    stage.setPointerCapture(e.pointerId)
  }
  stage.onpointermove = (e) => {
    if (drag) {
      state.x = e.clientX - drag[0]
      state.y = e.clientY - drag[1]
      render()
    }
  }
  stage.onlostpointercapture = () => {
    drag = null
  }
  const ro = new ResizeObserver(() => {
    if (stage.isConnected) render()
    else ro.disconnect()
  })
  ro.observe(stage)
  render()
  return {
    state,
    action(a) {
      scale(a === 'reset' ? 1 : state.scale * (a === 'in' ? 1.4 : 1 / 1.4))
    },
  }
}
