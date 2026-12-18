import { byId, exhibits } from '../catalog/gallery.js'
import { code, findRoom, hall, label, states, zones } from '../core/palace.js'
import { masterpieces, richelieu } from './links.js'

// A stop can designate a space, or a documented piece and its safe viewpoint.
const room = (n, level) => ({ zone: findRoom(n, level) })
const work = (id) => {
  const w = byId(id)
  return { zone: w.zone || states, work: w }
}
const tourOrder = (a, b) =>
  a.level - b.level ||
  ['Denon', 'Sully', 'Richelieu'].indexOf(a.wing) - ['Denon', 'Sully', 'Richelieu'].indexOf(b.wing) ||
  +a.n - +b.n ||
  a.at[0] - b.at[0]
const all = [...zones].sort(tourOrder)
export const itineraries = [
  {
    name: ['卢浮宫杰作', 'Louvre masterpieces'],
    source: masterpieces,
    description: [
      '从女像柱厅出发，经过胜利女神和蒙娜丽莎，沿莫利安楼梯下到米开朗基罗长廊。',
      'From the Caryatids past Winged Victory and the Mona Lisa, then down the Mollien Staircase to the Galerie Michel-Ange.',
    ],
    stops: [
      room(348),
      room(346),
      work(114),
      work(115),
      work(307),
      room(708),
      work(105),
      work(0),
      work(101),
      work(301),
      work(300),
      work(302),
      room(404),
    ],
  },
  {
    name: ['黎塞留馆寻宝', 'Treasures of Richelieu'],
    source: richelieu,
    description: [
      '从皮热庭院的米隆到马里与巴比伦，再沿装饰艺术展厅前往拿破仑三世套房。',
      'From Milo in the Cour Puget to Mari and Babylon, then up through the decorative arts galleries to the Napoleon III Apartments.',
    ],
    stops: [
      room(105, -1),
      work(305),
      room(105, 0),
      room(236),
      work(304),
      room(228),
      work(116),
      work(402),
      room(500),
      room(535),
      room(536),
      room(539),
      room(544),
    ],
  },
  {
    name: ['走近每件作品', 'Visit every exhibit'],
    description: [
      '按楼层和馆翼依次欣赏各厅作品。到达后按 E 鉴赏。',
      'Visit each work by level and wing. Press E to inspect it.',
    ],
    stops: exhibits.map((w) => work(w.id)).sort((a, b) => tourOrder(a.zone, b.zone)),
  },
  {
    allRooms: true,
    name: ['全馆逐厅游', 'Every room'],
    description: [
      '从拿破仑大厅开始，按楼层和馆翼逐区参观。按 P 对照厅内照片和资料。',
      'Start at the Hall Napoléon and visit each space by level and wing. Press P for photographs and sources.',
    ],
    stops: all.map((zone) => ({ zone })),
  },
  {
    name: ['法国绘画之旅', 'A journey through French painting'],
    description: [
      '从枫丹白露画派到普桑的四季，沿途看拉图尔、华托和安格尔，最后前往德农馆的两座红厅。按 P 欣赏展厅实景。',
      'From Fontainebleau to Poussin’s Seasons, then La Tour, Watteau and Ingres before the two red galleries in Denon. Press P to view the gallery photographs.',
    ],
    stops: [824, 825, 912, 917, 940, 702, 700].map((n) => room(n)),
  },
]
export function trails({ player, button, t, tr, icon, pageHeading, onAction }) {
  let route,
    index = 0
  const caption = (stop) =>
    (stop.zone === hall ? '' : code(stop.zone) + ' · ') + tr(stop.work?.title || label(stop.zone))
  const active = () => itineraries[route]
  function bar() {
    const a = active()
    if (!a) return ''
    const stop = a.stops[index]
    const step = (dir, name) =>
      button(
        'skip:' + dir,
        icon(name, 18),
        '',
        t(dir > 0 ? '下一站 ]' : '上一站 [', dir > 0 ? 'Next ]' : 'Previous ['),
      )
    return (
      '<div class="routebar glass">' +
      step(-1, 'prev') +
      button(
        'trails',
        '<small>' +
          tr(a.name) +
          ' · ' +
          (index + 1) +
          ' / ' +
          a.stops.length +
          '</small><b>' +
          caption(stop) +
          '</b>',
        'stopname',
      ) +
      step(1, 'next') +
      button('leave', icon('close', 15), '', t('结束导览', 'End tour')) +
      '</div>'
    )
  }
  function panel() {
    return (
      pageHeading(
        'trails',
        t(
          '按 [ 和 ] 切换站点。站间直接跳转，到站后可自由行走。',
          'Use [ and ] to jump between stops. Walk freely at each destination.',
        ),
      ) +
      (active()
        ? '<div class="routechoice">' +
          button(
            'skip:0',
            icon('nav', 16) + t('回到本次导览 · ', 'Resume · ') + caption(active().stops[index]),
          ) +
          button('leave', t('结束导览', 'End tour')) +
          '</div>'
        : '') +
      itineraries
        .map((a, i) => {
          const common = a.stops.findIndex((s) => s.zone === player.zone)
          const jump = (j, text) => button('begin:' + i + '-' + j, text + icon('next', 16), 'jump')
          return (
            '<section><h3>' +
            tr(a.name) +
            '<small>' +
            a.stops.length +
            t(' 站', ' stops') +
            '</small></h3><p>' +
            tr(a.description) +
            '</p><div class="routechoice">' +
            jump(0, t('从头开始', 'Start')) +
            (common > 0 ? jump(common, t('从本厅开始', 'From this room')) : '') +
            (a.source
              ? '<a href="' +
                a.source +
                '" target="_blank" rel="noopener">' +
                t('馆方路线', 'Museum trail') +
                ' ' +
                icon('link', 13) +
                '</a>'
              : '') +
            '</div></section>'
          )
        })
        .join('')
    )
  }
  function command(a, arg) {
    if (a === 'begin') {
      ;[route, index] = arg.split('-').map(Number)
    } else if (a === 'leave') {
      route = undefined
      return onAction('close')
    } else if (a === 'skip') {
      if (!active()) return onAction('trails')
      index = (index + Number(arg) + active().stops.length) % active().stops.length
    } else return
    const stop = active().stops[index]
    if (stop.work) onAction('visit', stop.work.id)
    else onAction('room', stop.zone.key)
  }
  return { bar, panel, command }
}
