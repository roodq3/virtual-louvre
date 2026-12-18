import { local } from '../rooms/apollo/apollo.js'
import { states, unit } from '../core/palace.js'

// Match the numbered key to the world-space centre of each exhibit. The
// label can move in the diagram, never the underlying position or extent.
export function diagram(zone, items) {
  if (zone.n === '705') return apolloPlan(items)
  const [left, top, width, depth] = zone.bounds
  const scale = Math.min(510 / width, 335 / depth)
  const point = (x, z) => [
    (x / unit - left - width / 2) * scale + 300,
    (z / unit - top - depth / 2) * scale + 216,
  ]
  const path = zone.poly
    .map((ring) => {
      const points = []
      for (let j = 0; j < ring.length; j += 2) points.push(point(ring[j] * unit, ring[j + 1] * unit))
      return 'M' + points.join(' ') + 'Z'
    })
    .join('')
  const marks = []
  for (const w of items) {
    const [x, y] = point(w.x, w.z)
    const [vx, vy] = point(...w.view)
    const reach = (w.fw / 2 / unit) * scale
    const dx = w.nz * reach,
      dy = -w.nx * reach
    const shape = w.mars
      ? `<ellipse cx="${x}" cy="${y}" rx="${reach}" ry="${(w.fh * scale) / unit / 2}" stroke-width="1.4" fill-opacity=".16" stroke-dasharray="4 4"/>`
      : w.denonVault
        ? '<path d="M' +
          (x - dx) +
          ' ' +
          (y - dy) +
          'L' +
          (x + dx) +
          ' ' +
          (y + dy) +
          '" stroke-width="6" stroke-dasharray="6 3" />'
        : w.ceiling
          ? '<rect x="' +
            (x - reach) +
            '" y="' +
            (y - ((w.fh || w.height) * scale) / unit / 2) +
            '" width="' +
            2 * reach +
            '" height="' +
            ((w.fh || w.height) * scale) / unit +
            '" stroke-width="1.4" fill-opacity=".16" stroke-dasharray="4 4"/>'
          : w.radius
            ? '<circle cx="' + x + '" cy="' + y + '" r="' + Math.max(3, (w.radius * scale) / unit) + '" />'
            : '<path d="M' + (x - dx) + ' ' + (y - dy) + 'L' + (x + dx) + ' ' + (y + dy) + '" />'
    let lx = x,
      ly = y
    // Separate stacked paintings, and labels on a tightly hung wall.
    outer: for (let r = 0; r < 500; r += 17) {
      for (let i = 0; i < 16; i++) {
        const a = w.angle + (Math.PI * i) / 8
        lx = x + r * Math.sin(a)
        ly = y + r * Math.cos(a)
        if (
          lx > 15 &&
          lx < 585 &&
          ly > 15 &&
          ly < 417 &&
          marks.every((m) => Math.hypot(m.lx - lx, m.ly - ly) > 31)
        )
          break outer
      }
    }
    marks.push({ w, x, y, vx, vy, lx, ly, shape })
  }
  return { path, marks }
}
export function hangingMap(zone, works, { button, icon, t, tr, esc }) {
  const selected = works.filter((w) => w.wall)
  if (!selected.length || zone === states) return ''
  const { path, marks } = diagram(zone, selected)
  const heading = t('展位与观赏点', 'Installation plan')
  const rows = marks.map(({ w }, i) =>
    button(
      'visit:' + w.id,
      '<b>' + (i + 1) + '</b><span>' + esc(tr(w.title)) + '</span>' + icon('go', 14),
      'locate',
    ),
  )
  const points = marks.map(
    ({ w, x, y, vx, vy, lx, ly, shape }, i) =>
      '<g role="button" tabindex="0" aria-label="' +
      esc(tr(w.title)) +
      '" data-do="visit:' +
      w.id +
      '">' +
      '<title>' +
      esc(tr(w.title)) +
      '</title>' +
      '<line x1="' +
      x +
      '" y1="' +
      y +
      '" x2="' +
      vx +
      '" y2="' +
      vy +
      '" class="sightline" />' +
      '<circle cx="' +
      vx +
      '" cy="' +
      vy +
      '" r="4" fill="#99d2ee"/>' +
      '<g stroke="#efca8b" fill="#bb8a46" stroke-width="5" stroke-linecap="round">' +
      shape +
      '</g>' +
      '<line x1="' +
      x +
      '" y1="' +
      y +
      '" x2="' +
      lx +
      '" y2="' +
      ly +
      '" stroke="#efd69d" stroke-width="1.5"/>' +
      '<circle class="index-dot" cx="' +
      lx +
      '" cy="' +
      ly +
      '" r="13"/>' +
      '<text x="' +
      lx +
      '" y="' +
      (ly + 5) +
      '" text-anchor="middle">' +
      (i + 1) +
      '</text>' +
      '</g>',
  )
  return (
    '<details class="placement" open><summary>' +
    heading +
    ' · ' +
    selected.length +
    '</summary>' +
    '<div class="placement-body"><svg viewBox="0 0 600 432" aria-label="' +
    heading +
    '">' +
    '<path fill-rule="evenodd" stroke="#839098" stroke-width="2" fill="#38444e" d="' +
    path +
    '"/>' +
    (zone.n === '705'
      ? '<path fill="#c0ccd1" d="M14 21l21 -7 -5 7 5 7Z"/><text x="51" y="27" fill="#c0ccd1" text-anchor="middle">N</text>'
      : '<path fill="#c0ccd1" d="M25 9l7 20-7-4-7 4Z"/><text x="25" y="46" fill="#c0ccd1" text-anchor="middle">N</text>') +
    points.join('') +
    '</svg><div class="placement-key">' +
    rows.join('') +
    '</div></div>' +
    '<p>' +
    t(
      '选择编号或作品名即可前往。蓝点标出观赏位置。',
      'Choose a number or title to visit. Blue dots mark viewing points.',
    ) +
    '</p></details>'
  )
}

// North at left keeps the two long walls readable. Stretch the short
// axis for legibility, as in an unfolded plan of the painted vault.
function apolloPlan(items) {
  const sx = 8.6,
    sy = 17
  function point(x, z) {
    const [a, b] = local(x, z)
    return [42 + sx * b, 216 + sy * a]
  }
  const marks = items.map((w) => {
    const [x, y] = point(w.x, w.z)
    const [vx, vy] = point(...w.view)
    let lx = x,
      ly = y,
      shape
    const width = w.fw * sy
    if (w.ceiling) {
      const h = w.fh * sx
      const atEnd = w.id === 600 || w.id === 604
      shape =
        '<rect x="' +
        (x - h / 2) +
        '" y="' +
        (y - width / 2) +
        '" width="' +
        h +
        '" height="' +
        width +
        '" stroke-width="1.6" fill-opacity=".16" stroke-dasharray="4 4"/>'
      if (!atEnd && Math.abs(y - 216) > 10) ly += Math.sign(y - 216) * 44
    } else {
      if (['west', 'east'].includes(w.side)) {
        ly = w.side === 'west' ? 62 : 370
        shape = '<path d="M' + (x - (w.fw * sx) / 2) + ' ' + y + 'h' + w.fw * sx + '"/>'
      } else {
        lx = w.side === 'north' ? 18 : 582
        ly = w.gate ? 174 : y > 216 ? 308 : 124
        shape = '<path d="M' + x + ' ' + (y - width / 2) + 'v' + width + '"/>'
      }
    }
    return { w, x, y, vx, vy, lx, ly, shape }
  })
  return { path: 'M42 139.5H558V292.5H42Z', marks }
}
