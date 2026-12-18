const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const notes = require('../src/rooms/campana/campanaNotes.json')

async function verify() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: [
      '--no-sandbox',
      '--js-flags=--optimize-for-size',
      '--disable-gpu-rasterization',
      '--enable-unsafe-swiftshader',
      '--disable-dev-shm-usage',
    ],
  })
  const p = await browser.newPage({ viewport: { width: 1060, height: 640 }, reducedMotion: 'reduce' })
  const errors = []
  const url = new URL('?room=653&vitrine=15', process.env.URL || 'http://127.0.0.1:3000/')
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message.slice(0, 700))
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text())
      console.error(m.text().slice(0, 700))
    }
  })
  p.on('request', (r) => {
    if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== url.origin) errors.push(r.url())
  })
  p.setDefaultTimeout(165000)
  const key = (k) => p.keyboard.press(k)
  const snap = async (name) => {
    if (process.env.CAMPANA_SHOTS)
      await p.screenshot({ path: process.env.CAMPANA_SHOTS + '/' + name + '.jpg', quality: 89 })
  }
  const stage = async (ark) => {
    await p.waitForFunction((ark) => {
      const a = document.querySelector('#stage img')
      return a?.naturalWidth > 0 && a.src.endsWith(ark + '.jpg')
    }, ark)
    assert.equal(await p.innerText('.ar-intro'), notes[ark].description[0])
    const location = await p.innerText('aside')
    if (ark === 'cl010273955') {
      assert.match(location, /阿尔勒古代博物馆/)
      assert.match(location, /Musée départemental de l'Arles Antique/)
    } else assert.match(location, /未展出/)
    assert.match(await p.innerText('aside'), /2025 年 6 月陈列/)
    assert.equal(await p.locator('aside [data-do^="room:"]').count(), 0)
    console.log('Read', ark, await p.locator('#stage img').evaluate((img) => img.naturalWidth))
  }
  try {
    await p.goto(url.href, { waitUntil: 'domcontentloaded' })
    const T = require('three')
    const { islands, caseView } = await import('../src/rooms/campana/campanaCases.js')
    const { unit } = await import('../src/core/palace.js')
    const camera = new T.PerspectiveCamera(68, 1060 / 640, 0.08, 80)
    const picked = new Set()
    const landing = (ark) => '#target:not([hidden]) [data-do="archive:spot-' + ark + '"]'
    const focus = ['cl010260929', 'cl010281933', 'cl010274833', 'cl010268385', 'cl010255530']
    let last = 653
    await p.waitForSelector('#museum:not(.loading)')
    await p.waitForSelector(landing(focus[0]))
    await p.waitForTimeout(4600)
    for (const [i, c] of islands.entries()) {
      if (c.room !== last) {
        await key('m')
        await p.fill('#query', String(c.room))
        await p.locator('#query').press('Enter')
        await p.waitForFunction(
          (n) => document.querySelector('.place')?.innerText.includes(n),
          String(c.room),
        )
        await p.waitForTimeout(2800)
        await snap('enter' + c.room)
      }
      if (i > 0) {
        await key('p')
        await p.locator('[data-do="vitrine:' + c.bay + '"]').click()
      }
      last = c.room
      await p.waitForSelector(landing(focus[i]))
      await p.waitForTimeout(1400)
      console.log('Case', c.room, c.bay, await p.innerText('#target'))
      await snap('stand' + c.room + '-' + c.bay)
      const [x, z, yaw, pitch] = caseView(c.room, c.bay, unit)
      camera.position.set(x, 1.65, z)
      camera.rotation.set(pitch, yaw, 0, 'YXZ')
      camera.updateMatrixWorld()
      for (const k of c.items) {
        const [u, rise, v] = k.at
        const y = (k.plaque ? 0 : k.upper ? c.shelf : 0.894) + rise + (k.form === 'cup' ? 0.102 : k.h / 200)
        const point = new T.Vector3(c.x * unit + u, y, c.z * unit + v).project(camera)
        const a = Math.round(530 * (point.x + 1)),
          b = Math.round(320 * (1 - point.y))
        if (k.ark === focus[i]) await key('e')
        else {
          await p.mouse.move(a, b)
          assert.equal(
            await p.getAttribute('#world', 'title'),
            notes[k.ark].title[0] + ' · 2019',
            k.inv + ' at ' + a + '/' + b,
          )
          await p.mouse.click(a, b)
        }
        await stage(k.ark)
        if (k.form === 'bird') {
          await p.locator('.ar-tools [data-do=lang]').last().click()
          await p.locator('[data-do="language:1"]').click()
          await p.waitForFunction(
            (s) => document.querySelector('.ar-intro')?.innerText === s,
            notes[k.ark].description[1],
          )
          await p.locator('.ar-tools [data-do=lang]').last().click()
          await p.locator('[data-do="language:0"]').click()
        }
        picked.add(k.ark)
        await key('Escape')
        await p.waitForSelector(landing(focus[i]))
      }
    }
    assert.equal(picked.size, 20)
    assert.deepEqual(errors, [])
    console.log('All 20 island models, five 2019 case views, direct link, map, language and return passed')
  } catch (e) {
    await snap('islanderr')
    throw e
  } finally {
    await browser.close()
  }
}
verify().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
