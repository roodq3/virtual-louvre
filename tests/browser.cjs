const { chromium } = require('playwright-core')
const assert = require('node:assert')
;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
  })
  const p = await browser.newPage({
    viewport: { width: 995, height: 685 },
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(90000)
  const err = []
  p.on('pageerror', (e) => err.push(String(e)))
  p.on('console', (m) => {
    if (m.type() === 'error') err.push(m.text().slice(0, 100))
  })
  const wait = (ms) => p.waitForTimeout(ms)
  const click = (s) => p.locator(s).first().click()
  const press = (k) => p.keyboard.press(k)
  const read = (s) => p.locator(s).first().innerText()
  try {
    await p.goto(process.env.URL || 'http://localhost:3000/', {
      waitUntil: 'networkidle',
    })
    await p.waitForSelector('#museum:not(.loading)')
    await press('m')
    for (const [f, total] of [
      [1, 170],
      [-2, 1],
      [-1, 45],
      [0, 124],
      [2, 119],
    ]) {
      await click('[data-do="level:' + f + '"]')
      assert.equal(await p.locator('#results button').count(), total)
    }
    await p.locator('#query').fill('711')
    await click('#results button')
    await press('p')
    await p.waitForFunction(() => document.querySelector('#compare')?.naturalWidth > 100)
    await click('[data-do="step:1"]')
    await click('[data-do="step:-1"]')
    assert(await p.locator('#compare').isVisible())
    await press('Escape')
    const local = async () => {
      await click('nav [data-do="list"]')
      await click('[data-do="local"]')
    }
    await local()
    const ids = await p
      .locator('.points [data-do^="visit:"]')
      .evaluateAll((els) => els.map((e) => e.dataset.do.split(':')[1]))
    console.log('locations', ids)
    for (const id of ids) {
      await p.evaluate((id) => document.querySelector('.points [data-do="visit:' + id + '"]').click(), id)
      await p.waitForSelector('#target button')
      const target = await p.locator('#target button').getAttribute('data-do')
      if ('art:' + id !== target) {
        console.log('Fail location', id, target)
        err.push('target mismatch ' + id)
      }
      await press('e')
      await p.waitForSelector('#stage')
      console.log(id, await read('.art h2'))
      await p.waitForFunction(
        () =>
          document.querySelector('#stage img').complete &&
          /\d\.jpg/.test(document.querySelector('#stage img').src),
      )
      await press('Escape')
      if (id !== ids.at(-1)) await local()
    }
    await click('[data-do=list]')
    const count = await p.locator('.tile').count()
    assert.equal(count, 2208)
    await p.waitForFunction(() => document.querySelector('.tile img')?.naturalWidth > 0)
    const loaded = await p.locator('.tile img[src]').count()
    assert(loaded > 0 && loaded < 48)
    assert.equal(await p.locator('.tile img').last().getAttribute('src'), null)
    await p.locator('.tile').last().scrollIntoViewIfNeeded()
    await p.waitForFunction(() => document.querySelector('.tile:last-child img')?.naturalWidth > 0)
    console.log('Preview images on opening', loaded, 'of', count, 'and last row loaded on scroll')
    await click('[data-do="filter:seen"]')
    assert.equal(await p.locator('.tile').count(), 38)
    await click('[data-do="filter:all"]')
    await press('Escape')
    await click('[data-do=settings]')
    await click('[data-pref=spots]')
    await press('Escape')
    await wait(750)
    assert(await p.locator('#markers').isHidden())
    await click('[data-do=lang]')
    await click('[data-do="language:1"]')
    await click('[data-do=help]')
    assert.equal(await read('h2'), 'Controls')
    await press('Escape')
    await click('[data-do=home]')
    await wait(700)
    await p.mouse.click(345, 320)
    console.log('pointerlock', await p.evaluate(() => !!document.pointerLockElement))
    await p.keyboard.down('Shift')
    await p.keyboard.down('w')
    await p.waitForSelector('#target button', { timeout: 18000 })
    await p.keyboard.up('w')
    await p.keyboard.up('Shift')
    console.log('walked to', await read('#target b'))
    await press('e')
    await p.waitForSelector('#stage')
    assert.equal(await read('h2'), 'Mona Lisa')
    await click('[data-do=in]')
    assert.equal(await read('#percent'), '140%')
    await click('[data-do=expand]')
    assert(await p.locator('aside').isHidden())
    await click('[data-do=reset]')
    await press('Escape')
    await p.waitForSelector('#target button')
    console.log('back', await read('#target b'))
    const { exhibits } = await import('../src/catalog/gallery.js')
    // The long run checks every installed work. For a cross-floor smoke test
    // keep the entire 711 walkthrough, then take a representative route.
    const itinerary = process.env.TOUR_IDS?.split(',').map(Number)
    const installed = exhibits.filter((w) => w.zone)
    const stops = itinerary ? itinerary.map((id) => installed.find((w) => w.id === id)) : installed
    assert(stops.length && stops.every(Boolean), 'Unknown tour stop')
    for (const w of stops) {
      console.log('Approaching', w.id)
      await click('nav [data-do="list"]')
      await click('.tile[data-do="art:' + w.id + '"]')
      await click('aside .primary')
      await p.waitForSelector('#target button[data-do="art:' + w.id + '"]')
      await press('e')
      await p.waitForSelector('#stage')
      assert.equal(await read('.art h2'), w.title[1])
      console.log(w.id, w.title[1])
      await press('Escape')
    }
    await press('m')
    await click('.routes [data-do="room:hall"]')
    await p.waitForSelector('#museum:not(.loading)')
    assert.equal(await read('h1'), 'Hall Napoléon')
    await press('r')
    await click('[data-do="begin:0-0"]')
    await p.waitForSelector('#museum:not(.loading)')
    assert.equal(await read('h1'), 'Salle des Caryatides')
    assert(await p.locator('#inset').isVisible())
    await press('g')
    assert.equal(await p.locator('#inset').count(), 0)
    await press('g')
    await press(']')
    await p.waitForFunction(() => document.querySelector('.place')?.textContent.includes('346'))
    await press(']')
    await p.waitForSelector('#target button[data-do="art:114"]')
    await press('v')
    await p.waitForFunction(() => document.querySelector('.album img')?.naturalWidth > 100)
    assert.equal(await read('.album h2'), 'Venus de Milo')
    await press('ArrowRight')
    assert.notEqual(await read('.album h2'), 'Venus de Milo')
    await press('ArrowLeft')
    await press('p')
    await p.locator('.inplace [data-do="art:114"]').first().click()
    await p.waitForSelector('#stage')
    await press('Escape')
    await click('[data-do="leave"]')
    assert.equal(await p.locator('.routebar').count(), 0)
    await press('m')
    await click('.routes [data-do="trails"]')
    await click('[data-do="begin:3-0"]')
    await p.waitForSelector('#museum:not(.loading)')
    assert.equal(await read('h1'), 'Hall Napoléon')
    await press('[')
    await p.waitForFunction(() =>
      document.querySelector('.stopname small')?.textContent.includes('459 / 459'),
    )
    await p.waitForSelector('#museum:not(.loading)')
    await press(']')
    await p.waitForFunction(() => document.querySelector('h1')?.textContent.includes('Hall Napoléon'))
    console.log('Guided navigation, inset and room album passed')
  } catch (e) {
    err.push(String(e))
    await p.screenshot({ path: 'browser-error.jpg', timeout: 8000 }).catch(() => {})
  }
  console.log('errors:', err)
  if (err.length) process.exitCode = 1
  await browser.close()
})()
