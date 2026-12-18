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
    await p.goto(new URL('?room=401', process.env.URL || 'http://127.0.0.1:3000/').href)
    await p.waitForSelector('#museum:not(.loading)')
    await snap('baroque')
    await p.keyboard.press('p')
    const detail = p.locator('.inplace.cropped')
    await detail.waitFor()
    assert.equal(await detail.locator('button').count(), 11)
    const icons = await detail.locator('button').evaluateAll((nodes) =>
      nodes.map((n) => {
        const r = n.getBoundingClientRect()
        return [r.x, r.y, r.width]
      }),
    )
    for (const [i, [x, y, d]] of icons.entries())
      for (const [u, v] of icons.slice(i + 1)) assert.ok(Math.hypot(x - u, y - v) >= d - 0.5)
    await detail.locator('[data-do="art:1410"]').click()
    await p.locator('.art [data-do="visit:1410"]').click()
    const target = '#target [data-do="art:1410"]'
    await p.waitForSelector(target)
    await snap('sebastian')
    await p.keyboard.press('e')
    await p.waitForFunction(() => document.querySelector('#stage img')?.naturalHeight === 1500)
    assert.match(await p.innerText('.art h2'), /圣塞巴斯蒂安/)
    const select = p.locator('.photo-select select')
    assert.equal(await select.locator('option').count(), 4)
    await select.selectOption('3')
    await p.waitForFunction(
      () =>
        document.querySelector('#stage img')?.src.endsWith('cl010094036-3.jpg') &&
        document.querySelector('#stage img').naturalHeight > 0,
    )
    await p.locator('.panel [data-do=lang]').click()
    await p.locator('[data-do="language:1"]').click()
    assert.match(await p.innerText('.art h2'), /Saint Sebastian/)
    assert.doesNotMatch(
      await p.innerText('.art aside'),
      /±|undefined|NaN|calibration|pending|placement estimate/,
    )
    await snap('sebastian-en')
    await p.keyboard.press('Escape')
    await p.waitForSelector(target)
    await p.keyboard.press('c')
    await p.waitForSelector('.ar-row')
    await p.selectOption('#archiveAccess', 'local')
    assert.match(await p.innerText('#arPages'), /^19 /)
    await p.selectOption('#archiveAccess', 'walk')
    assert.match(await p.innerText('#arPages'), /^13 /)
    assert.ok(localPhotos.has('/rooms/sculpture401.jpg'))
    assert.deepEqual(problems, [])
    console.log('Room 401, enlarged photo pins, 4 angles, bilingual details, return and filters passed')
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
