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
    await p.goto(new URL('?room=405', process.env.URL || 'http://127.0.0.1:3000/').href)
    await p.waitForSelector('#museum:not(.loading)')
    await snap('manege')
    await p.keyboard.press('p')
    const detail = p.locator('.inplace.cropped')
    await detail.waitFor()
    await snap('photo')
    assert.equal(await detail.locator('button').count(), 8)
    const icons = await detail.locator('button').evaluateAll((nodes) =>
      nodes.map((n) => {
        const r = n.getBoundingClientRect()
        return [r.x, r.y, r.width]
      }),
    )
    for (const [i, [x, y, d]] of icons.entries())
      for (const [u, v] of icons.slice(i + 1)) assert.ok(Math.hypot(x - u, y - v) >= d - 0.5)
    await detail.locator('[data-do="art:1426"]').click()
    await p.locator('.art [data-do="visit:1426"]').click()
    const target = '#target [data-do="art:1426"]'
    await p.waitForSelector(target)
    await snap('isis')
    await p.keyboard.press('e')
    await p.waitForFunction(() => document.querySelector('#stage img')?.naturalHeight === 1500)
    assert.match(await p.innerText('.art h2'), /伊西斯/)
    const select = p.locator('.photo-select select')
    assert.equal(await select.locator('option').count(), 5)
    await select.selectOption('3')
    await p.waitForFunction(
      () =>
        document.querySelector('#stage img')?.src.endsWith('cl010091869-3.jpg') &&
        document.querySelector('#stage img').naturalHeight > 0,
    )
    await p.locator('.panel [data-do=lang]').click()
    await p.locator('[data-do="language:1"]').click()
    assert.match(await p.innerText('.art h2'), /Isis/)
    assert.doesNotMatch(
      await p.innerText('.art aside'),
      /±|undefined|NaN|calibration|pending|placement estimate/,
    )
    await snap('isis-en')
    await p.keyboard.press('Escape')
    await p.waitForSelector(target)
    await p.keyboard.press('p')
    await detail.locator('[data-do="art:1430"]').click()
    const pair = p.locator('.art-steps')
    assert.equal(await pair.locator('button').count(), 2)
    await pair.locator('[data-do="art:1431"]').click()
    await p.waitForSelector('.art [data-do="visit:1431"]')
    await snap('pair')
    await p.locator('.art [data-do="visit:1431"]').click()
    await p.waitForSelector('#target [data-do="art:1430"]')
    await snap('pair-view')
    await p.keyboard.press('c')
    await p.waitForSelector('.ar-row')
    await p.selectOption('#archiveAccess', 'local')
    assert.match(await p.innerText('#arPages'), /^33 /)
    await p.selectOption('#archiveAccess', 'walk')
    assert.match(await p.innerText('#arPages'), /^7 /)
    assert.ok(localPhotos.has('/rooms/manege21.jpg'))
    assert.deepEqual(problems, [])
    console.log('Room 405, enlarged photo pins, 5 angles, bilingual details, return and filters passed')
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
