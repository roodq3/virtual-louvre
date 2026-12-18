const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const notes = require('../src/rooms/campana/campanaNotes.json')
const photos = require('../src/rooms/campana/campanaPhotos.json')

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
  const url = new URL('?room=653', process.env.URL || 'http://127.0.0.1:3000/')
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
    await p.waitForSelector('#target [data-do="archive:spot-cl010281933"]')
    await p.waitForTimeout(6300)
    await snap('room653')
    console.log('Landing', await p.innerText('#target'))
    const ark = photos[653][1].marks[0][0]
    await key('e')
    await stage('cl010281933')
    await key('Escape')
    await p.waitForSelector('#target [data-do="archive:spot-cl010281933"]')
    await key('p')
    await p.waitForSelector('.inplace')
    assert.equal(await p.locator('.inplace img').count(), 2)
    assert.equal(await p.locator('.inplace [data-do^="archive:spot-"]').count(), 8)
    assert.equal(await p.locator('.campana-key button').count(), 8)
    for (const { marks } of photos[653])
      for (const [id] of marks)
        assert.equal(
          await p.locator('.campana-key [data-do="archive:spot-' + id + '"]').innerText(),
          notes[id].title[0],
        )
    await p.locator('.inplace [data-do="archive:spot-' + ark + '"]').click()
    await stage(ark)
    await snap('detail653')
    p.setDefaultTimeout(55000)
    await p.locator('.ar-tools [data-do=lang]').last().click()
    await p.locator('[data-do="language:1"]').click()
    await p.waitForFunction(
      (s) => document.querySelector('.ar-intro')?.innerText === s,
      notes[ark].description[1],
    )
    await p.locator('.ar-tools [data-do=lang]').last().click()
    await p.locator('[data-do="language:0"]').click()
    await key('Escape')
    await p.waitForSelector('#target [data-do="archive:spot-cl010281933"]')
    await key('p')
    await p.locator('[data-do="archive:campana653_1679"]').click()
    await p.waitForSelector('#arRows .ar-row')
    assert.equal(await p.locator('#arRows .ar-row').count(), 9)
    assert.equal(await p.inputValue('#archiveBay'), '1679')
    await key('Escape')
    await p.waitForSelector('#target [data-do="archive:spot-cl010281933"]')
    console.log('Language and case selection passed')
    // Start beside the E button so pointer capture belongs to the scene.
    // Point straight up with two drags, without changing the standing position.
    for (const d of [446, 160]) {
      await p.mouse.move(792, 487)
      await p.mouse.down()
      await p.mouse.move(792, 487 - d, { steps: 2 })
      await p.mouse.up()
    }
    await p.waitForSelector('#target [data-do="archive:spot-cl010062456"]')
    await snap('vault653')
    await key('e')
    await stage('cl010062456')
    await key('Escape')
    await p.waitForSelector('#target [data-do="archive:spot-cl010062456"]')
    assert.deepEqual(errors, [])
    console.log('Campana photographs, languages, cases, ceiling and return passed')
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
