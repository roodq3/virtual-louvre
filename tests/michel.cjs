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
    p.setDefaultTimeout(180000)
    p.on('pageerror', (e) => {
      console.log(e.message)
      problems.push(e.message)
    })
    p.on('console', (e) => {
      if (e.type() === 'error') {
        console.log(e.text().slice(0, 1024))
        problems.push(e.text())
      }
    })
    const snap = async (name) => {
      if (!process.env.SHOTS) return
      await p.waitForTimeout(1100)
      await p.screenshot({ path: process.env.SHOTS + '/' + name + '.jpg', quality: 90 })
      console.log(name)
    }
    await p.goto(new URL('?room=403', process.env.URL || 'http://127.0.0.1:3000/').href)
    await p.waitForSelector('#museum:not(.loading)')

    await snap('michel')
    await p.keyboard.press('p')
    const crops = p.locator('.inplace.cropped')
    await crops.first().waitFor()
    assert.equal(await crops.count(), 2)
    const extra = p.locator('.inplace [data-do^="archive:cl"]')
    assert.equal(await extra.count(), 12)
    await snap('photo')
    await extra.first().click()
    await p.waitForSelector('.ar-intro')
    assert.doesNotMatch(await p.innerText('.ar-intro'), /±|undefined|NaN|误差/)
    await snap('case04')
    await p.keyboard.press('Escape')
    await p.keyboard.press('p')
    await crops.first().locator('[data-do="art:300"]').click()
    await p.locator('.art [data-do="visit:300"]').click()
    const target = '#target [data-do="art:300"]'
    await p.waitForSelector(target)
    await snap('slave')
    await p.keyboard.press('e')
    await p.waitForFunction(() => document.querySelector('#stage img')?.naturalHeight > 0)
    assert.match(await p.innerText('.art h2'), /垂死的奴隶/)
    const select = p.locator('.photo-select select')
    assert.equal(await select.locator('option').count(), 24)
    await select.selectOption('23')
    await p.waitForFunction(
      () =>
        document.querySelector('#stage img')?.src.endsWith('cl010091872-22.jpg') &&
        document.querySelector('#stage img').naturalHeight > 0,
    )
    await p.locator('.panel [data-do=lang]').click()
    await p.locator('[data-do="language:1"]').click()
    assert.match(await p.innerText('.art h2'), /Dying Slave/)
    assert.doesNotMatch(
      await p.innerText('.art aside'),
      /±|undefined|NaN|calibration|pending|placement estimate/,
    )
    await snap('slave-en')
    await p.keyboard.press('Escape')
    await p.waitForSelector(target)
    for (const id of [1432, 1438, 1445, 1449, 302]) {
      await p.keyboard.press('p')
      await p.locator('.placement-key [data-do="visit:' + id + '"]').click()
      await p.waitForSelector('#target [data-do="art:' + id + '"]')
      await snap('art' + id)
    }
    await p.keyboard.press('c')
    await p.waitForSelector('.ar-row')
    await p.selectOption('#archiveAccess', 'local')
    assert.match(await p.innerText('#arPages'), /^112 /)
    await p.selectOption('#archiveAccess', 'walk')
    assert.match(await p.innerText('#arPages'), /^23 /)
    assert.ok(localPhotos.has('/rooms/michel13.jpg'))
    assert.deepEqual(problems, [])
    console.log(
      '403 photo pins, archive-only access, 24 views, English, return, portal, both tables and filters passed',
    )
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
