const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
  })
  try {
    const p = await browser.newPage({ viewport: { width: 1220, height: 730 }, reducedMotion: 'reduce' })
    const problems = []
    const localPhotos = new Set()
    p.on('response', (r) => {
      if (r.ok()) localPhotos.add(new URL(r.url()).pathname)
    })
    p.setDefaultTimeout(90000)
    p.on('pageerror', (e) => {
      console.log(e.message)
      problems.push(e.message)
    })
    p.on('console', (e) => {
      if (e.type() === 'error') {
        console.log(e.text().slice(0, 320))
        problems.push(e.text())
      }
    })
    const snap = async (name) => {
      if (!process.env.SHOTS) return
      await p.waitForTimeout(1100)
      await p.screenshot({ path: process.env.SHOTS + '/' + name + '.jpg', quality: 90 })
      console.log(name)
    }
    await p.goto(new URL('?room=408', process.env.URL || 'http://127.0.0.1:3000/').href)
    await p.waitForSelector('#museum:not(.loading)')
    assert.match(await p.locator('h1').first().innerText(), /战神圆厅/)
    await snap('mars')
    await p.keyboard.press('p')
    await p.locator('.placement-key [data-do="visit:1377"]').click()
    const target = '#target [data-do="art:1377"]'
    await p.waitForSelector(target)
    await snap('dome')
    await p.keyboard.press('e')
    await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth > 1000)
    const select = p.locator('.photo-select select')
    assert.equal(await select.locator('option').count(), 7)
    await select.selectOption('6')
    await p.waitForFunction(
      () =>
        document.querySelector('#stage img')?.src.endsWith('cl010065941-6.jpg') &&
        document.querySelector('#stage img').naturalWidth === 1500,
    )
    await p.locator('.panel [data-do=lang]').click()
    await p.locator('[data-do="language:1"]').click()
    assert.match(await p.innerText('.art h2'), /Prometheus/)
    assert.doesNotMatch(await p.innerText('.art aside'), /±|undefined|NaN|calibration/)
    await snap('prometheus')
    await p.keyboard.press('Escape')
    await p.waitForSelector(target)
    await p.keyboard.press('c')
    await p.waitForSelector('.ar-row')
    await p.selectOption('#archiveAccess', 'local')
    assert.equal(await p.locator('.ar-row').count(), 1)
    await p.locator('.ar-row').first().click()
    await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth > 1000)
    assert.match(await p.innerText('.ar-intro'), /Minerva/)
    assert.equal(await p.locator('.ar-views select option').count(), 7)
    await p.goto(new URL('?room=408&floor=0', process.env.URL || 'http://127.0.0.1:3000/').href)
    await p.waitForSelector('#museum:not(.loading)')
    await p.keyboard.down('w')
    await p.waitForTimeout(3090)
    await p.keyboard.up('w')
    await p.mouse.move(244, 370)
    await p.mouse.down()
    await p.mouse.move(1029, 418)
    await p.mouse.up()
    await snap('northwalk')
    assert.match(await p.locator('h1').first().innerText(), /Mars Rotunda/)
    await p.keyboard.press('p')
    await p.waitForSelector('.placement-key [data-do="visit:1377"]')
    for (const plate of ['north', 'west']) assert.ok(localPhotos.has('/rooms/mars-' + plate + '.jpg'))
    await p.goto(new URL('?room=347&archive=1', process.env.URL || 'http://127.0.0.1:3000/').href)
    await p.waitForSelector('.ar-row')
    await p.selectOption('#archiveAccess', 'local')
    assert.match(await p.innerText('#arPages'), /^15 /)
    await p.locator('#archiveQuery').fill('索西诺斯')
    await p.waitForFunction(() => document.querySelectorAll('.ar-row').length === 1)
    await p.locator('.ar-row').first().click()
    await p.waitForFunction(
      () =>
        document.querySelector('#stage img')?.src.endsWith('/cl010252241.jpg') &&
        document.querySelector('#stage img').naturalWidth > 0,
    )
    assert.match(await p.innerText('.ar-intro'), /bellows/)
    await p.locator('.panel [data-do=lang]').click()
    await p.locator('[data-do="language:0"]').click()
    await p.waitForFunction(() => document.querySelector('.ar-intro')?.innerText.includes('风箱'))
    await snap('stele')
    assert.deepEqual(problems, [])
    console.log('Rotunda passages, photos, ceiling, bilingual guide and room 347 search passed')
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
