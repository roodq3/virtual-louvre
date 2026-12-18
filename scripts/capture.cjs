const fs = require('node:fs')
const { resolve } = require('node:path')
const directory = resolve(process.argv[2] || 'proof')
fs.mkdirSync(directory, { recursive: true })
const { chromium } = require('playwright-core')
;(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
  })
  const p = await b.newPage({
    viewport: { width: 1220, height: 730 },
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(300000)
  // In a file-based run, collect the previous room's temporary buffers before switching images.
  const session = process.env.READER ? await p.context().newCDPSession(p) : null
  p.on('crash', () => {
    throw Error('Capture renderer stopped')
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 150))
  })
  // A single-room proof can open the reader at that gallery. Avoid keeping
  // two floors' decoded plates in memory during long runs on small machines.
  const direct = process.env.DIRECT_ROOM
  if (
    direct &&
    (!process.env.READER || direct !== process.env.ROOMS || !/^\d{3}$/.test(direct) || direct === '711')
  )
    throw Error('Expected a single non-711 reader room')
  const url =
    process.env.URL || 'http://127.0.0.1:3612/' + (process.env.READER ? 'Louvre-reader.html' : 'Louvre.html')
  const start = direct ? url + '?room=' + direct : url
  await p.route('**/*', (route) => {
    if (route.request().url() === start) return route.continue()
    errors.push('External request ' + route.request().url().slice(0, 72))
    return route.abort()
  })
  await p.goto(start, { waitUntil: 'domcontentloaded' })
  if (process.env.READER) {
    await p.locator('#choose-guide').setInputFiles('Louvre.html')
    await p.waitForSelector('#open-guide', { state: 'detached' })
  }
  const wait = (ms) => p.waitForTimeout(ms)
  const snap = async (k) => {
    await p.waitForSelector('#museum:not(.loading)')
    await wait(1350)
    await p.screenshot({
      path: resolve(directory, 'proof' + k + '.jpg'),
      quality: 93,
    })
    console.log(k, await p.locator('h1').first().innerText())
  }
  if (!direct) await snap(711)
  else await p.waitForSelector('#museum:not(.loading)')
  if (!process.env.ROOMS || process.env.ROOMS.split(',').includes('711')) {
    const key = (k) => p.keyboard.press(k)
    const photo = (suffix) =>
      p.waitForFunction((suffix) => {
        const img = document.querySelector('#stage img')
        return img?.naturalWidth > 0 && img.src.endsWith(suffix)
      }, suffix)
    const choose = async (n, ix, suffix) => {
      const select = p.locator('.photo-select select')
      await select.waitFor()
      const size = await select.locator('option').count()
      if (size !== n) throw Error('Unexpected Room 711 view count ' + size + ' instead of ' + n)
      await select.selectOption(String(ix))
      await photo(suffix)
    }
    await key('g')
    await p.waitForSelector('.plan button')
    const positions = await p
      .locator('.plan button')
      .evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect().toJSON()))
    if (positions.length !== 38) throw Error('711 locations ' + positions.length)
    for (const [i, a] of positions.entries())
      for (const b of positions.slice(i + 1)) {
        if (Math.hypot(a.x - b.x, a.y - b.y) < a.width - 0.5)
          throw Error('Map pins overlap ' + (i + 1) + ' ' + (positions.indexOf(b) + 1))
      }
    await snap('711-map')
    await p.locator('.plan [data-do="visit:51"]').click()
    await p.waitForSelector('#target [data-do="art:51"]')
    await snap('711-right')
    await key('e')
    await photo('/51.jpg')
    await choose(6, 1, '/cl010064381-1.jpg')
    await key('Escape')
    await p.waitForSelector('#target [data-do="art:51"]')
    await key('p')
    await p.locator('.inplace [data-do="art:2"]').first().click()
    await photo('/2.jpg')
    await p.locator('aside [data-do="visit:2"]').click()
    await p.waitForSelector('#target [data-do="art:2"]')
    await snap('711-reverse')
    await key('c')
    await p.waitForSelector('#arRows .ar-row')
    if (!/^44 /.test(await p.innerText('#arPages'))) throw Error('Room 711 record count')
    const access = p.locator('#archiveAccess')
    await access.selectOption('walk')
    if (!/^34 /.test(await p.innerText('#arPages'))) throw Error('Room 711 positioned records')
    await access.selectOption('local')
    if (!/^44 /.test(await p.innerText('#arPages'))) throw Error('Room 711 offline images')
    for (const [ark, id, count, ix, proof] of [
      ['cl010062370', 0, 14, 7, 'smile'],
      ['cl010064382', 1, 89, 76, 'music'],
      ['cl010066647', 55, 6, 1, 'tondo'],
      ['cl010420203', 73, 3, 1, 'manet'],
    ]) {
      await p.locator('#archiveQuery').fill(ark)
      await p.waitForFunction(() => document.querySelectorAll('.ar-row').length === 1)
      await p.locator('#arRows .ar-row').first().click()
      await photo('/' + id + '.jpg')
      await choose(count, ix, '/' + ark + '-' + (id < 30 ? ix - 1 : ix) + '.jpg')
      await snap('711-' + proof)
      if (id === 73) {
        await choose(3, 2, '/states-rabbit.jpg')
        await snap('711-pair')
      }
      await key('Escape')
      await p.waitForSelector('.ar-row')
    }
    await p.locator('#archiveQuery').fill('')
    await p.waitForFunction(() => document.querySelector('#arPages').innerText.startsWith('44 '))
    await p.selectOption('#archiveRoom', '')
    await p.waitForFunction(() => document.querySelector('#arPages').innerText.startsWith('13,908 '))
    await snap('local')
    await access.selectOption('walk')
    if (!/^2,357 /.test(await p.innerText('#arPages'))) throw Error('Full archive exhibit count')
    await snap('walk')
    await key('Escape')
    await p.waitForSelector('.panel', { state: 'detached' })
    await p.waitForSelector('#target [data-do="art:2"]')
    await key('p')
    await p.locator('.inplace [data-do="art:73"]').click()
    await photo('/73.jpg')
    await p.locator('aside [data-do="visit:73"]').click()
    await p.waitForSelector('#target [data-do="art:73"]')
    await snap('711-rabbit')
    await key('e')
    await photo('/73.jpg')
    await key('Escape')
    await p.waitForSelector('#target [data-do="art:73"]')
    console.log('Offline 711 locations, upper register, reverse, Mona Lisa, Cana, Ecce Homo and Manet passed')
  }
  await p.keyboard.press('v')
  await p.waitForSelector('.album')
  await p.waitForFunction(() => document.querySelector('.album img')?.naturalWidth > 100)
  await p.screenshot({ path: resolve(directory, 'proof-album.jpg') })
  await p.keyboard.press('Escape')
  await p.keyboard.press('r')
  await p.screenshot({ path: resolve(directory, 'proof-tours.jpg') })
  await p.keyboard.press('Escape')
  for (const z of [
    '661',
    '709',
    '710',
    '403',
    '169',
    '185',
    '187',
    '186-Islam',
    '170',
    '171',
    '186',
    '160',
    '161',
    '162',
    '167',
    '163',
    '164',
    '165',
    '166',
    '168',
    '172',
    '227 bis',
    '228',
    '229',
    'a305',
    'a304',
    '231',
    '232',
    '233',
    '234',
    '235',
    '236',
    '230',
    '701',
    '832',
    '833',
    '834',
    '704',
    '705',
    '400',
    '401',
    '402',
    '405',
    '407',
    '347',
    '344',
    '339',
    '340',
    '341',
    '342',
    '343',
    '346',
    '348',
    '408',
    '706',
    '707',
    '708',
    '801',
    '700',
    '702',
    '712',
    '713',
    '714',
    '715',
    '716',
    '717',
    '718',
    '719',
    '345',
    '703',
    '227',
    '334',
    '335',
    '333',
    '336',
    '338',
    '337',
    '635',
    '824',
    '825',
    '912',
    '914',
    '917',
    '940',
  ]) {
    if (process.env.ROOMS && !process.env.ROOMS.split(',').includes(z)) continue
    if (z.startsWith('a')) {
      await p.locator('nav [data-do=list]').click()
      await p.locator('.tile[data-do="art:' + z.slice(1) + '"]').click()
      await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth >= 1000)
      await p.locator('aside .primary').click()
    } else if (z !== direct) {
      await p.keyboard.press('m')
      await p.locator('#query').fill(z === '186' ? '马赛克与织物' : z === '186-Islam' ? '1250–1800' : z)
      await p.locator('#results button').first().click()
    }
    await snap(z)
    if (session) await session.send('HeapProfiler.collectGarbage')
    if (z === '346') {
      for (const room of ['343', '342', '341', '340', '339', '346']) {
        await p.keyboard.press('m')
        await p.locator('#query').fill(room)
        await p.locator('#results button').first().click()
        await p.waitForSelector('#museum:not(.loading)')
        await p.waitForFunction((n) => document.querySelector('#hud .location')?.innerText.includes(n), room)
        if (room !== '346') await snap(room)
      }
    }
    if (z === '187' || z === '186-Islam') {
      const ceramic = z !== '187'
      const detail = ceramic ? 'ceramic27' : 'vessel4'
      await p.keyboard.press('p')
      await p.waitForFunction(
        (w) => document.querySelector('#compare')?.naturalWidth === w,
        ceramic ? 2000 : 2200,
      )
      const entries = p.locator('.placement [data-do^="findDetail:"]')
      if ((await entries.count()) !== (ceramic ? 40 : 17)) throw Error('Wrong number of observations')
      await p.locator('.placement [data-do="findDetail:' + detail + '"]').click()
      const target = '#target [data-do="detail:' + detail + '"]'
      await p.waitForSelector(target)
      await snap(z + '-near')
      await p.keyboard.press('e')
      await p.waitForFunction(
        (w) => document.querySelector('#stage img')?.naturalWidth === w,
        ceramic ? 2000 : 2200,
      )
      await snap(z + '-detail')
      await p.keyboard.press('Escape')
      await p.waitForSelector(target)
      console.log('Offline gallery details verified', z)
      continue
    }
    const lower = [
      '169',
      '185',
      '170',
      '171',
      '186',
      '160',
      '162',
      '167',
      '163',
      '164',
      '165',
      '166',
      '168',
      '172',
    ].includes(z)
    const red = ['700', '702'].includes(z)
    const portrait = {
      661: [57, 36],
      709: [108, 93],
      710: [113, 82],
      716: [66, 44],
      334: [100, 0],
      335: [14, 0],
      333: [7, 0],
      336: [13, 0],
      337: [1, 0],
      338: [3, 0],
      345: [5, 0],
      344: [6, 0],
      339: [4, 0],
      340: [10, 0],
      341: [18, 0],
      342: [5, 0],
      343: [13, 0],
      346: [18, 8],
      348: [34, 20],
      717: [22, 7],
      718: [20, 8],
      719: [6, 2],
      712: [57, 39],
      713: [24, 8],
      714: [21, 8],
      715: [2, 0],
    }[z]
    if (z === '708' || red || portrait) {
      const [total, without] = z === '700' ? [31, 8] : z === '702' ? [42, 22] : portrait || [26, 7]
      await p.locator('nav [data-do=list]').click()
      await p.locator('[data-do="filter:nearby"]').click()
      if (
        (await p.locator('.tiles .tile').count()) !== total ||
        (await p.locator('.tiles .tile small').count()) !== without
      )
        throw Error('Incorrect selection in ' + z)
      await p.locator('[data-do="filter:all"]').click()
      await p.keyboard.press('Escape')
    }
    if (
      red ||
      portrait ||
      ['400', '401', '402'].includes(z) ||
      lower ||
      z === '403' ||
      z === '405' ||
      z === '407' ||
      z === '347' ||
      z === '408' ||
      z === '705' ||
      z === '704' ||
      z === '706' ||
      z === '708'
    ) {
      const { byId, exhibits } = await import('../src/catalog/gallery.js')
      const { caseViews } = await import('../src/catalog/caseViews.js')
      const { dimensionsLabel } = await import('../src/core/dimensions.js')
      const classical =
        z === '334' ||
        z === '335' ||
        z === '333' ||
        z === '336' ||
        z === '337' ||
        z === '338' ||
        z === '345' ||
        z === '344' ||
        z === '339' ||
        z === '340' ||
        z === '341' ||
        z === '342' ||
        z === '343' ||
        z === '346' ||
        z === '348' ||
        z === '407' ||
        z === '347'
      const baroque = ['400', '401', '402'].includes(z)
      const ridingHall = z === '405'
      const michel = z === '403'
      const ids = lower
        ? exhibits.filter((w) => w.lower && w.n === z).map((w) => w.id)
        : michel
          ? exhibits.filter((w) => w.michel).map((w) => w.id)
          : ridingHall
            ? exhibits.filter((w) => w.manege).map((w) => w.id)
            : baroque
              ? exhibits.filter((w) => w.sculpture && w.n === z).map((w) => w.id)
              : classical
                ? exhibits
                    .filter(
                      (w) =>
                        (w.greek ||
                          w.caryatid ||
                          w.attic ||
                          w.monument ||
                          w.apulia ||
                          w.aigai ||
                          w.craft ||
                          w.scribe ||
                          w.field ||
                          w.nile ||
                          w.crypt ||
                          w.melos ||
                          w.athena ||
                          w.lagide ||
                          w.pergamon) &&
                        w.n === z,
                    )
                    .map((w) => w.id)
                : z === '408'
                  ? [1377]
                  : z === '705'
                    ? [639]
                    : portrait
                      ? exhibits
                          .filter(
                            (w) =>
                              (w.portraitBay ||
                                w.grande ||
                                w.west ||
                                w.italian ||
                                w.goya ||
                                w.east ||
                                w.sept ||
                                w.glass) &&
                              w.n === z,
                          )
                          .map((w) => w.id)
                      : red
                        ? exhibits.filter((w) => w.redWall && w.n === z).map((w) => w.id)
                        : z === '708'
                          ? [
                              479, 489, 471, 474, 486, 470, 483, 482, 478, 490, 473, 491, 475, 494, 477, 488,
                              484, 485, 495,
                            ]
                          : z === '704'
                            ? [330, 331, 332, 333, 334, 335, 336, 337, 338, 339, 340, 341]
                            : [307, 342, 343, 345, 346, 350, 351]
      const selectedIds = process.env.CAPTURE_IDS
        ? ids.filter((id) => process.env.CAPTURE_IDS.split(',').includes(String(id)))
        : ids
      if (!selectedIds.length) throw Error('No selected works in room ' + z)
      for (const id of selectedIds) {
        const work = byId(id)
        console.log('Testing', id)
        await p.keyboard.press('p')
        if (
          (red || portrait || classical || baroque || ridingHall || michel || lower) &&
          id === selectedIds[0]
        ) {
          const crops = p.locator('.inplace.cropped')
          if (
            (await crops.count()) !==
            (lower
              ? z === '170'
                ? 2
                : z === '162'
                  ? 3
                  : ['169', '185', '160', '186', '167', '163', '165', '166'].includes(z)
                    ? 1
                    : 0
              : z === '340' || z === '341'
                ? 6
                : z === '334'
                  ? 17
                  : z === '335'
                    ? 3
                    : z === '333' || z === '337'
                      ? 1
                      : z === '345' || z === '344' || z === '339' || z === '712' || z === '343'
                        ? 4
                        : z === '709'
                          ? 3
                          : ['402', '718', '719'].includes(z)
                            ? 0
                            : z === '347' || baroque || ridingHall
                              ? 1
                              : 2)
          )
            throw Error('Missing enlarged wall details ' + z)
          const pairs = await crops.evaluateAll((areas) =>
            areas.map((el) => {
              const frame = el.getBoundingClientRect()
              return [...el.querySelectorAll('button')].map((b) => {
                const r = b.getBoundingClientRect()
                return [r.x - frame.x, r.y - frame.y, r.width, frame.width, frame.height]
              })
            }),
          )
          for (const list of pairs)
            for (const [i, [x, y, d, w, h]] of list.entries()) {
              if (x < 0 || y < 0 || x + d > w || y + d > h) throw Error('Clipped detail marker ' + z)
              for (const [u, v] of list.slice(i + 1))
                if (Math.hypot(x - u, y - v) < d - 0.5) throw Error('Overlap in photo ' + z)
            }
        }
        await p.locator('.placement-key [data-do="visit:' + id + '"]').click()
        const target = '#target button[data-do="art:' + (work.pair ? 1430 : id) + '"]'
        await p.waitForSelector(target, {
          timeout: process.env.READER ? 120000 : 25000,
        })
        if (
          [
            1550, 1551, 1552, 1553, 1554, 1555, 1556, 1557, 1558, 1559, 1560, 1561, 1562, 1563, 1564, 1565,
            1566, 1567, 1568, 1569, 1570, 1571, 1572, 1573, 1574, 1575, 1576, 1577, 1578, 1579, 1580, 1581,
            1584, 1585, 1586, 1587, 1588, 1589, 1590, 1591, 1594, 1595, 1596, 1600, 1601, 1602, 1604, 1605,
            1607, 1608, 1609, 1610, 1611, 1612, 1613, 1614, 1615, 1618, 1623, 1625, 1626, 1627, 1628, 1629,
            1760, 1761, 1762, 1763, 1764, 1765, 1766, 1767, 1768, 1769, 1770, 1771, 1772, 1773, 1753, 1754,
            1755, 1756, 1757, 1758, 1759, 1740, 1741, 1742, 1743, 1744, 1745, 1746, 1747, 1748, 1749, 1750,
            1751, 1752, 118, 1737, 1738, 1739, 114, 1733, 1734, 1735, 1736, 1727, 1728, 1729, 1730, 1731,
            1732, 1723, 1724, 1725, 1726, 1713, 1714, 1715, 1716, 1717, 1718, 1719, 1720, 1721, 1722, 1695,
            1696, 1697, 1698, 1699, 1700, 1701, 1702, 1703, 1704, 1705, 1706, 1707, 1708, 1709, 1710, 1711,
            1712, 1690, 1691, 1692, 1693, 1694, 1677, 1678, 1679, 1680, 1681, 1682, 1683, 1684, 1685, 1686,
            1687, 1688, 1689, 1659, 1661, 1665, 1667, 1669, 1671, 1673, 1674, 1675, 1676, 1630, 1634, 1638,
            1646, 1650, 1651, 1658, 1652, 1653, 1528, 1529, 1530, 1531, 1532, 1533, 1535, 1537, 1539, 1540,
            1541, 1542, 1543, 1544, 1546, 1549, 1488, 1494, 1496, 1498, 1501, 1502, 1504, 1507, 1509, 1513,
            1517, 1520, 1524, 1527, 1452, 1453, 1454, 1456, 1458, 1462, 1466, 1470, 1472, 1478, 1481, 1484,
            1485, 300, 301, 302, 1432, 1435, 1437, 1438, 1440, 1441, 1445, 1449, 1451, 1423, 1424, 1425, 1426,
            1427, 1428, 1429, 1430, 1405, 1406, 1408, 1411, 1413, 1418, 1419, 1422, 1386, 1392, 1396, 1398,
            1401, 1402, 1403, 1377, 639, 331, 342, 336, 346, 343, 483, 491, 494, 485, 495, 125, 865, 102, 804,
            126, 830, 838, 101, 904, 908, 918, 931, 938, 942, 945, 946, 950, 955, 970, 977, 983, 986, 1000,
            1003, 1030, 1031, 1032, 1037, 1041, 1055, 1059, 1063, 1065, 105, 104, 108, 1093, 1106, 1118, 1146,
            1157, 1168, 1174, 1184, 1201, 1202, 1221, 1226, 1239, 1251, 1257, 1261, 1275, 1276, 1277, 1284,
            1288, 1294, 1296, 1320, 1321, 1322, 1323, 1324, 1325, 1326, 1327, 1328, 1329, 1330, 1331, 1332,
            1346, 1354, 1355, 1356, 1357, 1363, 1364, 1365,
          ].includes(id) ||
          work.craft
        )
          await snap('art' + id)
        await p.keyboard.press('e')
        if (id === 1431) await p.locator('.twin-columns [data-do="art:1431"]').click()
        await p.waitForFunction((id) => {
          const img = document.querySelector('#stage img')
          return img?.naturalWidth > 0 && img.src.endsWith('/' + id + '.jpg')
        }, id)
        if ((await p.innerText('.art h2')) !== work.title[0]) throw Error('Incorrect object ' + id)
        if (/NaN|undefined|±/.test(await p.innerText('.art aside'))) throw Error('Unexpected metadata ' + id)
        if (
          [
            1843, 1785, 1760, 1753, 1740, 118, 1739, 114, 1727, 1723, 1713, 1698, 1690, 1677, 1676, 1625,
            1586, 1594, 1581, 1576, 1573, 1550, 1529, 1543, 1496, 1507, 1527, 1454, 1458, 1466, 1472, 1481,
            1485, 1386, 1401, 1405, 1419, 1422, 1426, 300,
          ].includes(id)
        )
          await snap(z + '-close')
        if (
          [
            1595, 1602, 1605, 1607, 1608, 1609, 1610, 1611, 1612, 1613, 1614, 1615, 1618, 1623, 1625, 1627,
            1652, 1651, 1646, 1676, 1665, 1760, 1761, 1762, 1763, 1764, 1765, 1766, 1767, 1768, 1769, 1770,
            1771, 1772, 1773, 1753, 1754, 1755, 1756, 1757, 1758, 1759, 1740, 1741, 1742, 1743, 1744, 1745,
            1746, 1747, 1748, 1749, 1750, 1751, 1752, 118, 1737, 1738, 1739, 114, 1733, 1734, 1735, 1736,
            1727, 1728, 1729, 1730, 1731, 1732, 1723, 1724, 1725, 1726, 1713, 1715, 1716, 1717, 1719, 1720,
            1722, 1696, 1698, 1703, 1706, 1708, 1709, 1711, 1690, 1692, 1694, 1677, 1680, 1683,
          ].includes(id) ||
          work.craft
        )
          await snap('art' + id + '-close')
        if (id === 1377) await snap('408-close')
        if (work.slate) {
          await p.locator('[data-do=flip]').click()
          await p.waitForFunction(
            () =>
              document.querySelector('#stage img')?.src.endsWith('/986r.jpg') &&
              document.querySelector('#stage img').naturalWidth > 0,
          )
          await p.screenshot({
            path: resolve(directory, 'proof712-reverse.jpg'),
            quality: 93,
          })
          await p.locator('[data-do=flip]').click()
          await p.waitForFunction(() => document.querySelector('#stage img')?.src.endsWith('/986.jpg'))
        }
        if (
          z === '334' ||
          z === '335' ||
          z === '333' ||
          z === '336' ||
          z === '337' ||
          z === '338' ||
          z === '345' ||
          z === '344' ||
          z === '339' ||
          z === '340' ||
          z === '341' ||
          z === '342' ||
          z === '343' ||
          z === '346' ||
          z === '348'
        ) {
          for (const lang of [0, 1, 0]) {
            if ((await p.innerText('.art h2')) !== work.title[lang]) {
              await p.locator('.art [data-do=lang]').click()
              await p.locator('[data-do="language:' + lang + '"]').click()
            }
            if (work.measuredCm) {
              const size = dimensionsLabel(work, (zh, en) => (lang ? en : zh))
              const label = (await p.innerText('.art .meta')).split('\n').at(-1).split('·')[0].trim()
              if (label !== (size || work.inv))
                throw Error('Dimension mismatch on ' + work.inv + ' ' + JSON.stringify({ size, label }))
            }
            const essay = (await p.innerText('.art .essay')).trim()
            if ((await p.innerText('.art h2')) !== work.title[lang] || essay !== work.description[lang])
              throw Error('Language mismatch in ' + work.inv)
          }
        }
        const views = caseViews[work.ark]
        if (views) {
          const select = p.locator('.photo-select select')
          if ((await select.locator('option').count()) !== views.length + (work.slate ? 2 : 1))
            throw Error('Photo count ' + id)
          await select.selectOption(String(views.length + Number(!!work.slate)))
          await p.waitForFunction((file) => {
            const img = document.querySelector('#stage img')
            return img?.naturalWidth > 0 && img.src.endsWith('/' + file + '.jpg')
          }, views.at(-1).file)
        }
        await p.keyboard.press('Escape')
        await p.waitForSelector(target)
        if (session) await session.send('HeapProfiler.collectGarbage')
      }
      if (z === '705') {
        await p.keyboard.press('c')
        await p.waitForSelector('.ar-row')
        await p.selectOption('#archiveAccess', 'local')
        if (!/^376 /.test(await p.innerText('#arPages'))) throw Error('Missing 705 local records')
        await p.locator('#archiveQuery').fill('桑西钻石')
        await p.waitForFunction(() => document.querySelectorAll('.ar-row').length === 1)
        await p.locator('#arRows .ar-row').first().click()
        await p.waitForFunction(() => {
          const image = document.querySelector('#stage img')
          return image?.naturalWidth && image.src.endsWith('/cl010100996.jpg')
        })
        if (!(await p.innerText('body')).includes('55.232')) throw Error('Sancy description')
        await snap('705-sancy')
        await p.keyboard.press('Escape')
        await p.waitForSelector('.ar-row')
        await p.locator('#archiveQuery').fill('')
        await p.selectOption('#archiveAccess', '')
        await p.keyboard.press('Escape')
        await p.waitForSelector('#target [data-do="art:639"]')
      }
      if (z === '718') {
        await p.keyboard.press('p')
        await p.locator('.placement').first().waitFor()
        if (await p.locator('.placement [data-do^="findDetail:"]').count())
          throw Error('Unexpected study in 718')
        await p.keyboard.press('Escape')
      }
      if (z === '717') {
        const detail = 'wall717-6'
        await p.keyboard.press('p')
        const entries = p.locator('.placement [data-do^="findDetail:"]')
        await entries.first().waitFor()
        if ((await entries.count()) !== 1) throw Error('Observation count ' + z)
        await p.locator('.placement [data-do="findDetail:' + detail + '"]').click()
        const target = '#target [data-do="detail:' + detail + '"]'
        await p.waitForSelector(target)
        await p.keyboard.press('e')
        await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth === 1500)
        await p.keyboard.press('Escape')
        await p.waitForSelector(target)
        console.log('Offline gallery details verified', z)
      }
      console.log('Verified room', z, selectedIds.length, selectedIds.join(','))
    }
    if (z === '832' || z === '701' || z === '231') {
      await p.keyboard.press('p')
      const id = z === '231' ? 652 : z === '832' ? 570 : 551
      await p.locator('.placement-key [data-do="visit:' + id + '"]').click()
      await p.waitForSelector('#target button[data-do="art:' + id + '"]')
      await snap('art' + id)
      await p.keyboard.press('e')
      await p.waitForFunction(
        (id) => document.querySelector('#stage img')?.src.endsWith('/' + id + '.jpg'),
        id,
      )
      if (id === 652) {
        await p.locator('[data-do="angle:2"]').click()
        await p.waitForFunction(() => document.querySelector('#stage img')?.src.endsWith('/652-1.jpg'))
        await p.screenshot({
          path: resolve(directory, 'proofNarundi.jpg'),
          quality: 93,
        })
      }
      if (id === 570) {
        await p.locator('[data-do=flip]').click()
        await p.waitForFunction(() => document.querySelector('#stage img')?.src.endsWith('/570r.jpg'))
        await p.screenshot({
          path: resolve(directory, 'proofverso.jpg'),
          quality: 93,
        })
      }
      await p.keyboard.press('Escape')
    }
    if (z === '234') {
      const key = (k) => p.keyboard.press(k)
      const photo = (suffix) =>
        p.waitForFunction((suffix) => {
          const img = document.querySelector('#stage img')
          return img?.naturalWidth > 0 && img.src.endsWith(suffix)
        }, suffix)
      await key('c')
      await p.waitForSelector('#arRows .ar-row')
      if (!/^417 /.test(await p.innerText('#arPages'))) throw Error('Mari record count')
      await p.locator('#archiveQuery').fill('cl010120528')
      await p.waitForFunction(() => document.querySelectorAll('.ar-row').length === 1)
      await p.locator('.ar-row').first().click()
      await photo('/304.jpg')
      if ((await p.locator('.photo-select option').count()) !== 28) throw Error('Missing views of Ebih-Il')
      await p.locator('.photo-shortcuts [data-do="archivephoto:16"]').click()
      await photo('/cl010120528-15.jpg')
      await snap('234-inscription')
      await key('Escape')
      await key('Escape')
      await p.waitForSelector('.panel', { state: 'detached' })
      for (const [num, count] of [
        [6, 2],
        [7, 89],
        [2, 54],
      ]) {
        await key('p')
        await p.locator('[data-do="archive:234-' + num + '"]').click()
        await p.waitForSelector('.ar-row')
        if (!(await p.innerText('#arPages')).startsWith(count + ' ')) throw Error('Mari case ' + num)
        if (num === 2) {
          await p.locator('#archiveQuery').fill('cl010212030')
          await p.waitForFunction(() => document.querySelectorAll('.ar-row').length === 1)
          await p.locator('.ar-row').first().click()
          await photo('/cl010212030.jpg')
          await snap('234-inlay')
          await p.locator('[data-do="archivephoto:11"]').click()
          await photo('/cl010212030-11.jpg')
          await key('Escape')
        }
        await key('Escape')
      }
    }
    if (z === '227') {
      const key = (k) => p.keyboard.press(k)
      const photo = (suffix) =>
        p.waitForFunction((suffix) => {
          const img = document.querySelector('#stage img')
          return img?.naturalWidth > 0 && img.src.endsWith(suffix)
        }, suffix)
      const choose = async (index, suffix) => {
        const select = p.locator('.photo-select select')
        await select.waitFor()
        const size = await select.locator('option').count()
        if (size !== 106) throw Error('Hammurabi view count ' + size)
        await select.selectOption(String(index))
        await photo(suffix)
      }
      await key('p')
      await p.locator('.placement-key [data-do="visit:116"]').click()
      await p.waitForSelector('#target [data-do="art:116"]')
      await key('e')
      await photo('/116.jpg')
      await choose(93, '/cl010174436-92.jpg')
      await snap('227-relief')
      await p.locator('.photo-shortcuts [data-do="angle:8"]').click()
      await photo('/cl010174436-7.jpg')
      await key('Escape')
      await p.waitForSelector('#target [data-do="art:116"]')
      await key('c')
      await p.waitForSelector('#arRows .ar-row')
      if (!/^385 /.test(await p.innerText('#arPages'))) throw Error('Room 227 record count')
      await p.locator('#archiveQuery').fill('cl010174436')
      await p.waitForFunction(() => document.querySelectorAll('.ar-row').length === 1)
      await p.locator('#arRows .ar-row').first().click()
      await photo('/116.jpg')
      await choose(2, '/cl010174436-1.jpg')
      await snap('227-reverse')
      await key('Escape')
      await key('Escape')
      await p.waitForSelector('.panel', { state: 'detached' })
      for (const [no, num] of [
        ['5b', 23],
        ['8b', 3],
      ]) {
        await key('p')
        await p.locator('[data-do="archive:227-' + no + '"]').click()
        await p.waitForSelector('.ar-row')
        if (!(await p.innerText('#arPages')).startsWith(num + ' ')) throw Error('Wrong case count ' + no)
        await key('Escape')
      }
      for (const ark of ['cl010121494', 'cl010120502']) {
        await key('p')
        const c = p.locator('details.vitrine').filter({ has: p.locator('[data-do="case:' + ark + '"]') })
        await c.locator('summary').click()
        const pin = c.locator('button[data-do="case:' + ark + '"]')
        await pin.scrollIntoViewIfNeeded()
        await pin.click()
        const target = '#target [data-do="archive:spot-' + ark + '"]'
        await p.waitForSelector(target)
        if (ark === 'cl010121494') await snap('227-case')
        await key('e')
        await photo('/' + ark + '.jpg')
        console.log('Offline', ark, await p.innerText('aside h2'))
        if (ark === 'cl010120502') await snap('227-mould')
        await key('Escape')
        await p.waitForSelector(target)
        if (session) await session.send('HeapProfiler.collectGarbage')
      }
    }
    if (z === '227 bis') {
      const key = (k) => p.keyboard.press(k)
      await key('c')
      await p.waitForSelector('.ar-row')
      if (!/^49 /.test(await p.innerText('#arPages'))) throw Error('Wrong special exhibition total')
      await key('Escape')
      for (const [n, num] of [
        [1, 10],
        [2, 6],
        [3, 7],
        [4, 18],
      ]) {
        await key('p')
        await p.locator('[data-do="archive:227bis-' + n + '"]').click()
        await p.waitForSelector('.ar-row')
        if (!(await p.innerText('#arPages')).startsWith(num + ' ')) throw Error('Wrong 227 bis cabinet ' + n)
        if (n === 4) {
          await p.locator('#archiveQuery').fill('cl010121651')
          await p.waitForFunction(() => document.querySelectorAll('.ar-row').length === 1)
          await p.locator('.ar-row').first().click()
          await p.locator('[data-do="archivephoto:3"]').click()
          await p.waitForFunction(() => {
            const a = document.querySelector('#stage img')
            return a?.naturalWidth > 500 && a.src.endsWith('/cl010121651-3.jpg')
          })
          await snap('227-bis-lion')
          await key('Escape')
        }
        await key('Escape')
      }
    }
    if (z === '228') {
      const key = (k) => p.keyboard.press(k)
      const photo = (suffix) =>
        p.waitForFunction((suffix) => {
          const img = document.querySelector('#stage img')
          return img?.naturalWidth > 0 && img.src.endsWith(suffix)
        }, suffix)
      await key('c')
      await p.waitForSelector('#arRows .ar-row')
      if (!/^252 /.test(await p.innerText('#arPages'))) throw Error('Room 228 record count')
      await p.locator('#archiveQuery').fill('cl010119540')
      await p.waitForFunction(() => document.querySelectorAll('.ar-row').length === 1)
      await p.locator('#arRows .ar-row').first().click()
      await photo('/711.jpg')
      if ((await p.locator('.ar-views button').count()) !== 28) throw Error('Missing Gudea photograph')
      await p.locator('[data-do="archivephoto:27"]').click()
      await photo('/cl010119540-27.jpg')
      await snap('228-archive')
      await key('Escape')
      await key('Escape')
      await p.waitForSelector('.panel', { state: 'detached' })
      await key('p')
      await p.locator('.placement-key [data-do="visit:722"]').click()
      await p.waitForSelector('#target [data-do="art:722"]')
      await snap('228-statue')
      await key('e')
      await photo('/722.jpg')
      await p.locator('.art-steps button:last-child').click()
      await photo('/cl010119623-1.jpg')
      await p.locator('.art-steps button:first-child').click()
      await photo('/722.jpg')
      await key('Escape')
      for (const [no, num] of [
        [1, 25],
        [6, 18],
      ]) {
        await key('p')
        await p.locator('[data-do="archive:228-' + no + '"]').click()
        await p.waitForSelector('.ar-row')
        if (!(await p.innerText('#arPages')).startsWith(num + ' ')) throw Error('Wrong case count ' + no)
        await key('Escape')
      }
      for (const ark of ['cl010119652', 'cl010124631']) {
        await key('p')
        const c = p.locator('details.vitrine').filter({ has: p.locator('[data-do="case:' + ark + '"]') })
        await c.locator('summary').click()
        const pin = c.locator('button[data-do="case:' + ark + '"]')
        await pin.scrollIntoViewIfNeeded()
        await pin.click()
        const target = '#target [data-do="archive:spot-' + ark + '"]'
        await p.waitForSelector(target)
        await key('e')
        await photo('/' + ark + '.jpg')
        console.log('Offline', ark, await p.innerText('aside h2'))
        if (ark === 'cl010124631') await snap('228-cylinder')
        await key('Escape')
        await p.waitForSelector(target)
        if (session) await session.send('HeapProfiler.collectGarbage')
      }
    }
    if (z === '229') {
      const key = (k) => p.keyboard.press(k)
      const photo = (suffix) =>
        p.waitForFunction((suffix) => {
          const img = document.querySelector('#stage img')
          return img?.naturalWidth > 0 && img.src.endsWith(suffix)
        }, suffix)
      await key('c')
      await p.waitForSelector('#arRows .ar-row')
      if (!/^126 /.test(await p.innerText('#arPages'))) throw Error('Room 229 record count')
      await p.locator('#archiveQuery').fill('cl010122557')
      await p.waitForFunction(() => document.querySelectorAll('.ar-row').length === 1)
      await p.locator('#arRows .ar-row').first().click()
      await photo('/402.jpg')
      if ((await p.locator('.ar-views button').count()) !== 14) throw Error('Missing bull photograph')
      await p.locator('[data-do="archivephoto:13"]').click()
      await photo('/cl010122557-13.jpg')
      await snap('229-archive')
      await key('Escape')
      await key('Escape')
      await p.waitForSelector('.panel', { state: 'detached' })
      await key('p')
      await p.locator('.placement-key [data-do="visit:450"]').click()
      await p.waitForSelector('#target [data-do="art:450"]')
      await snap('229-altar')
      await key('e')
      await photo('/450.jpg')
      await key('Escape')
      for (const ark of ['cl010146084', 'cl010120057']) {
        await key('p')
        const c = p.locator('details.vitrine').filter({ has: p.locator('[data-do="case:' + ark + '"]') })
        await c.locator('summary').click()
        const pin = c.locator('button[data-do="case:' + ark + '"]')
        await pin.scrollIntoViewIfNeeded()
        await pin.click()
        const target = '#target [data-do="archive:spot-' + ark + '"]'
        await p.waitForSelector(target)
        await key('e')
        await photo('/' + ark + '.jpg')
        console.log('Offline', ark, await p.innerText('aside h2'))
        if (ark === 'cl010120057') await snap('229-figurine')
        await key('Escape')
        await p.waitForSelector(target)
        if (session) await session.send('HeapProfiler.collectGarbage')
      }
    }
    if (z === '230') {
      const key = (k) => p.keyboard.press(k)
      const photo = (suffix) =>
        p.waitForFunction((suffix) => {
          const img = document.querySelector('#stage img')
          return img?.naturalWidth > 0 && img.src.endsWith(suffix)
        }, suffix)
      await key('c')
      await p.waitForSelector('#arRows .ar-row')
      if (!/^307 /.test(await p.innerText('#arPages'))) throw Error('Room 230 record count')
      await p.locator('#archiveQuery').fill('cl010120228')
      await p.waitForFunction(() => document.querySelectorAll('.ar-row').length === 1)
      await p.locator('#arRows .ar-row').first().click()
      await photo('/670.jpg')
      if ((await p.locator('.ar-views button').count()) !== 7) throw Error('Missing bull photograph')
      await p.locator('[data-do="archivephoto:6"]').click()
      await photo('/cl010120228-6.jpg')
      await snap('230-archive')
      await key('Escape')
      await key('Escape')
      await p.waitForSelector('.panel', { state: 'detached' })
      await key('p')
      await p.locator('.placement-key [data-do="visit:692"]').click()
      await p.waitForSelector('#target [data-do="art:692"]')
      await snap('230-threshold')
      await key('e')
      await photo('/692.jpg')
      await key('Escape')
      for (const ark of ['cl010139834', 'cl010136194']) {
        await key('p')
        const c = p.locator('details.vitrine').filter({ has: p.locator('[data-do="case:' + ark + '"]') })
        await c.locator('summary').click()
        const pin = c.locator('button[data-do="case:' + ark + '"]')
        await pin.scrollIntoViewIfNeeded()
        await pin.click()
        const target = '#target [data-do="archive:spot-' + ark + '"]'
        await p.waitForSelector(target)
        await key('e')
        await photo('/' + ark + '.jpg')
        console.log('Offline', ark, await p.innerText('aside h2'))
        if (ark === 'cl010136194') await snap('230-ivory')
        await key('Escape')
        await p.waitForSelector(target)
        if (session) await session.send('HeapProfiler.collectGarbage')
      }
    }
    if (z === '236') {
      await p.waitForSelector('#target [data-do="art:660"]')
      await p.keyboard.press('e')
      await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth === 968)
      await p.locator('[data-do="flip"]').click()
      await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth === 995)
      await p.keyboard.press('Escape')
      await p.keyboard.press('p')
      await p.locator('.casepin[data-do="case:236-2"]').click()
      await p.waitForSelector('#target [data-do="archive:236-2"]')
      await snap('236-2')
      await p.keyboard.press('p')
      await p
        .locator('.vitrine')
        .filter({ has: p.locator('[data-do="case:cl010169540"]') })
        .locator('summary')
        .click()
      await p.locator('.vitrine .locate[data-do="case:cl010169540"]').click()
      const target = '#target [data-do="archive:spot-cl010169540"]'
      await p.waitForSelector(target)
      await snap('236-byre')
      await p.keyboard.press('e')
      await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth >= 1000)
      console.log('Offline AO 8842', await p.locator('aside h2').innerText())
      await p.keyboard.press('Escape')
      await p.waitForSelector(target)
    }
    if (z === '235') {
      await p.keyboard.press('p')
      await p
        .locator('.vitrine')
        .filter({ has: p.locator('[data-do="case:cl010121503"]') })
        .locator('summary')
        .click()
      await p.locator('.vitrine .locate[data-do="case:cl010121503"]').click()
      await p.waitForSelector('#target [data-do="archive:spot-cl010121503"]')
      await p.keyboard.press('e')
      await p.waitForFunction(() => document.querySelector('#stage img')?.naturalHeight >= 1000)
      await p.screenshot({
        path: resolve(directory, 'proofSatam.jpg'),
        quality: 93,
      })
      console.log('Offline Satam', await p.locator('aside h2').innerText())
      await p.keyboard.press('Escape')
      await p.waitForSelector('#target [data-do="archive:spot-cl010121503"]')
    }
    if (z === '710') {
      await p.keyboard.press('p')
      await p.waitForFunction(() => document.querySelector('.inplace img')?.naturalWidth > 100)
      await p.locator('[data-do="art:104"]').first().click()
      await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth > 1200)
      console.log('Offline detail', await p.locator('.art h2').innerText())
      await p.keyboard.press('Escape')
    }
  }
  console.log('Issues', errors)
  await b.close()
  if (errors.length) process.exitCode = 1
})().catch((e) => {
  console.log(e)
  process.exit(1)
})
