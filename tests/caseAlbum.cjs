const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const albums = require('../src/catalog/casePhotographs.json')
const notes = require('../src/rooms/crafts/craftReadings.json')
;(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
  })
  try {
    const p = await b.newPage({ viewport: { width: 1320, height: 866 }, reducedMotion: 'reduce' })
    p.setDefaultTimeout(60000)
    const errors = []
    const url = new URL('?case=334-11&photo=1', process.env.URL || 'http://127.0.0.1:3000/')
    p.on('pageerror', (e) => errors.push(e.message))
    await p.route('**/*', (r) => {
      if (new URL(r.request().url()).origin === url.origin) return r.continue()
      errors.push(r.request().url())
      return r.abort()
    })
    const act = (a) => p.click('.panel [data-do="' + a + '"]')
    const esc = () => p.keyboard.press('Escape')
    const ready = () =>
      p.waitForFunction(
        () =>
          document.querySelector('.case-stage img')?.naturalWidth > 1800 &&
          [...document.querySelectorAll('.case-plates img')].every((i) => i.naturalWidth > 1800),
      )
    const active = () => p.getAttribute('.case-index [aria-current]', 'data-do')
    const scale = async () => parseInt(await p.innerText('.case-tools output'))
    const transform = () => p.locator('.case-stage img').evaluate((i) => i.style.transform)
    const record = async (ark, lang) => {
      await act('plateread')
      await p.waitForSelector('.ar-intro')
      assert.equal(await p.innerText('.ar-intro'), notes[ark].description[lang])
      assert.equal(await p.locator('[data-do="arload"]').count(), 1)
      assert.equal(await p.locator('.ar-actions [data-do^="installation:"]').count(), 0)
      await esc()
      await ready()
      assert.equal(await active(), 'locatepin:' + ark)
    }
    await p.goto(url.href, { waitUntil: 'domcontentloaded' })
    await ready()
    const first = albums['334-11'].first
    assert.equal(await active(), 'locatepin:' + first)
    await p.mouse.move(17, 500)
    const save = async (name) => {
      if (process.env.ALBUM_PROOF)
        await p.screenshot({ path: process.env.ALBUM_PROOF + '/' + name + '.jpg', type: 'jpeg', quality: 92 })
    }
    await save('glass')
    await p.locator('.case-pins .cluster').first().click()
    assert.ok((await scale()) > 100)
    await act('platezoom:reset')
    await act('platefocus')
    const stage = await p.locator('.case-stage').boundingBox()
    const x = stage.x + stage.width * 0.46,
      y = stage.y + stage.height * 0.54
    await p.mouse.move(x, y)
    const before = await scale()
    await p.mouse.wheel(0, -160)
    await p.waitForFunction(
      (v) => parseInt(document.querySelector('.case-tools output').textContent) > v,
      before,
    )
    const start = await transform()
    await p.mouse.down()
    await p.mouse.move(x - 71, y - 57, { steps: 4 })
    await p.mouse.up()
    const final = await transform()
    assert.notEqual(start, final)
    await record(first, 0)
    assert.equal(await transform(), final)
    await act('platepins')
    assert.equal(await p.isVisible('.case-frame'), false)
    await act('platepins')
    await act('lang')
    await act('language:1')
    await ready()
    assert.equal(await p.innerText('.case-info p'), notes[first].description[1])
    assert.equal(await transform(), final)
    await p.keyboard.press('ArrowRight')
    assert.notEqual(await active(), 'locatepin:' + first)
    await p.keyboard.press('ArrowLeft')
    assert.equal(await active(), 'locatepin:' + first)
    await record(first, 1)
    let total = 0
    const refs = { '334-2': 113, '334-3': 83, '334-4': 128, '334-6': 126, '334-11': 60, '334-12': 34 }
    let previous = 60
    for (const [id, { plates, first: lead }] of Object.entries(albums)) {
      if (id !== '334-11') {
        await esc()
        await p.waitForSelector('#archiveBay')
        assert.equal(await p.inputValue('#archiveBay'), String(previous))
        previous = refs[id]
        await p.selectOption('#archiveBay', String(previous))
        await p.waitForSelector('[data-do="installation:' + id + '"]')
        if (id === '334-12') assert.ok((await p.innerText('#arPages')).startsWith('100 '))
        await act('installation:' + id)
        await ready()
        if (id === '334-2') {
          await act('lang')
          await act('language:0')
          await ready()
        }
        assert.equal(await active(), 'locatepin:' + lead)
        if (id === '334-12' || id === '334-3') {
          await act('platefocus')
          await p.mouse.move(20, 440)
          await save(id === '334-12' ? 'metal' : 'figures')
        }
        await record(lead, 0)
      }
      for (const [idx, plate] of plates.entries()) {
        await act('plate:' + idx)
        await ready()
        assert.ok((await p.getAttribute('.case-stage img', 'src')).endsWith(plate.file))
        assert.equal(await p.getAttribute('.case-credit a:first-child', 'href'), plate.source)
        const seen = await p.evaluate(() => {
          const q = (s) => document.querySelector(s)
          const rows = [...document.querySelectorAll('.case-index button')]
          const stage = q('.case-stage').getBoundingClientRect()
          return rows.map((row) => {
            row.click()
            const ark = row.dataset.do.split(':')[1]
            const bounds = q('.case-frame').getBoundingClientRect()
            const img = q('.case-stage img').getBoundingClientRect()
            if (
              bounds.left < stage.left - 1 ||
              bounds.top < stage.top - 1 ||
              bounds.right > stage.right + 1 ||
              bounds.bottom > stage.bottom + 1
            )
              throw Error(ark + ' extends beyond the photograph viewer')
            const pin = q('.case-pins .chosen')
            const pt = pin.getBoundingClientRect()
            const hit = document.elementFromPoint(pt.x + pt.width / 2, pt.y + pt.height / 2)
            if (hit !== pin) throw Error(ark + ' obscured')
            return [
              ark,
              q('.case-info h2').textContent,
              q('.case-info p').textContent,
              (pt.x + pt.width / 2 - img.x) / img.width,
              (pt.y + pt.height / 2 - img.y) / img.height,
            ]
          })
        })
        assert.equal(seen.length, plate.points.length)
        for (const [i, [ark, title, text, u, v]] of seen.entries()) {
          const [key, x, y] = plate.points[i]
          assert.equal(ark, key)
          assert.ok(Math.abs(u * plate.size[0] - x) < 0.1 && Math.abs(v * plate.size[1] - y) < 0.1)
          assert.equal(title, notes[ark].title[id === '334-11' ? 1 : 0])
          assert.equal(text, notes[ark].description[id === '334-11' ? 1 : 0])
          total++
        }
        await act('platezoom:reset')
        const pin = p.locator('.case-pins [data-do^="pin:"]:not(.chosen)').first()
        const key = (await pin.getAttribute('data-do')).split(':')[1]
        await pin.click()
        assert.equal(await active(), 'locatepin:' + key)
        await record(key, id === '334-11' ? 1 : 0)
        console.log(id, plate.file, seen.length)
      }
    }
    assert.equal(total, 165)
    await esc()
    const second = albums['334-12'].first
    await p.fill('#archiveQuery', second)
    await p.waitForFunction(() => document.querySelectorAll('.ar-row').length === 1)
    await p.click('.ar-row')
    await act('installation:334-12')
    await ready()
    assert.equal(await active(), 'locatepin:' + second)
    assert.ok((await scale()) > 100)
    await esc()
    await p.waitForSelector('.ar-intro')
    assert.equal(await p.innerText('.ar-intro'), notes[second].description[0])
    await esc()
    assert.equal(await p.inputValue('#archiveQuery'), second)
    await esc()
    await p.keyboard.press('p')
    await act('archive:guide-334-11')
    await ready()
    await esc()
    await p.waitForSelector('.case-links')
    await act('archive:guide-334-12')
    await ready()
    await p.setViewportSize({ width: 410, height: 860 })
    await p.waitForFunction(() => document.querySelector('.case-stage').clientWidth < 410)
    await act('platefocus')
    assert.equal(await active(), 'locatepin:' + second)
    await esc()
    await p.waitForSelector('.case-links')
    assert.deepEqual(errors, [])
    console.log('All 165 links, image coordinates, language, zoom, drag, returns and offline access passed')
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
