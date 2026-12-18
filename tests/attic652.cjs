const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const notes = require('../src/rooms/campana/campanaNotes.json')
const T = require('three')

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
  const url = new URL('?room=652', process.env.URL || 'http://127.0.0.1:3000/')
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
    assert.match(await p.innerText('aside'), /未展出/)
    assert.match(await p.innerText('aside'), /2025 年 6 月陈列/)
    assert.equal(await p.locator('aside [data-do^="room:"]').count(), 0)
    console.log('Read', ark, await p.locator('#stage img').evaluate((img) => img.naturalWidth))
  }
  try {
    await p.goto(url.href, { waitUntil: 'domcontentloaded' })
    await p.waitForSelector('#museum:not(.loading)')
    const { vessels652 } = await import('../src/rooms/attic652/attic652.js')
    const { campanaEntry, campanaPlan } = await import('../src/rooms/campana/campana.js')
    const { unit } = await import('../src/core/palace.js')
    const target = '#target [data-do="archive:spot-cl010269688"]'
    await p.waitForSelector(target)
    await p.waitForTimeout(4200)
    await snap('shelf652')
    const camera = new T.PerspectiveCamera(68, 1060 / 640, 0.08, 80)
    const [u, v, yaw, pitch] = campanaEntry('652')
    const [west, east, north] = campanaPlan[652]
    camera.position.set((u - (west + east) / 2) * unit, 1.65, (v - north) * unit)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
    for (const {
      ark,
      inv,
      at: [x, y, z],
      cm,
    } of vessels652) {
      const point = new T.Vector3(x, 0.86 + y + cm[0] / 200, z).project(camera)
      const px = Math.round(530 * (1 + point.x)),
        py = Math.round(320 * (1 - point.y))
      await p.mouse.move(px, py)
      const title = await p.getAttribute('#world', 'title')
      assert.equal(title, notes[ark].title[0] + ' · 2019', inv + ' at ' + px + ' / ' + py)
      await p.mouse.click(px, py)
      await stage(ark)
      if (inv === 'CA 453') {
        await p.locator('.ar-tools [data-do=lang]').last().click()
        await p.locator('[data-do="language:1"]').click()
        await p.waitForFunction(
          (s) => document.querySelector('.ar-intro')?.innerText === s,
          notes[ark].description[1],
        )
        await snap('loutrophoros')
        await p.locator('.ar-tools [data-do=lang]').last().click()
        await p.locator('[data-do="language:0"]').click()
      }
      await key('Escape')
      await p.waitForSelector(target)
    }
    await key('e')
    await stage('cl010269688')
    await key('Escape')
    await p.waitForSelector(target)
    await key('p')
    await p.waitForSelector('.inplace')
    assert.equal(await p.locator('.inplace [data-do^="archive:spot-"]').count(), 7)
    await p.locator('[data-do="archive:campana652_1811"]').click()
    await p.waitForSelector('#arRows .ar-row')
    assert.equal(await p.locator('.ar-row').count(), 4)
    assert.equal(await p.inputValue('#archiveBay'), '1811')
    const readOne = async (query, ark) => {
      await p.fill('#archiveQuery', query)
      await p.waitForFunction(() => document.querySelectorAll('.ar-row').length === 1)
      await p.locator('.ar-row').click()
      await p.waitForSelector('.ar-intro')
      assert.ok((await p.innerText('.ar-credit')).includes(ark))
      assert.equal(await p.locator('aside [data-do^="room:"]').count(), 0)
      assert.match(await p.innerText('aside'), /2025 年 6 月陈列/)
      console.log('Read', query, ark)
    }
    await p.selectOption('#archiveRoom', '1_126')
    await p.waitForFunction(() => document.querySelector('#arPages').innerText.includes('563'))
    for (const inv of ['Cp 12298', 'Cp 12293.1']) {
      await readOne(inv, 'cl010252445')
      assert.match(await p.innerText('aside'), /Cp 12293\.1/)
      await key('Escape')
    }
    const plates = require('../src/rooms/campana/campanaViews.json').cl010250603
    await readOne('cl010250603', 'cl010250603')
    assert.equal(await p.locator('.ar-views button').count(), 4)
    for (const [i, view] of plates.entries()) {
      await p.locator('.ar-views button').nth(i).click()
      await p.waitForFunction(
        (u) => [...document.querySelectorAll('.ar-credit a')].some((a) => a.href === u),
        view.url,
      )
      assert.equal(await p.locator('button[data-do=arload]').count(), 1)
      assert.ok((await p.innerText('.ar-credit')).includes(view.credit))
    }
    await key('Escape')
    await p.fill('#archiveQuery', '')
    await p.selectOption('#archiveRoom', '1_127')
    await p.waitForFunction(() => document.querySelector('#arPages').innerText.includes('326'))
    await readOne('cl010267972', 'cl010267972')
    assert.match(await p.innerText('aside'), /那不勒斯国家考古博物馆/)
    await key('Escape')
    for (const inv of ['Cp FR 47', 'Cp FR 49']) {
      await readOne(inv, 'cl010270047')
      assert.match(await p.innerText('aside'), /Cp FR 49/)
      await key('Escape')
    }
    console.log('Rooms 658 and 659, four added plates, aliases and Naples passed')
    assert.deepEqual(errors, [])
    console.log('Seven vessels, bilingual text, E, Esc, the photograph and historical case 7 passed')
  } catch (e) {
    console.error((await p.locator('body').innerText()).slice(-650))
    await snap('err')
    throw e
  } finally {
    await browser.close()
  }
}
verify().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
