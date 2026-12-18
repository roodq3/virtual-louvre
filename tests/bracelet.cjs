// Shared shelf and close-ups, including the original small catalogue photograph.
const assert = require('node:assert/strict')
const { chromium } = require('playwright-core')
;(async () => {
  const { caseViews } = await import('../src/catalog/caseViews.js')
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
  })
  try {
    const p = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
    const errors = []
    const base = process.env.URL || 'http://127.0.0.1:3000/'
    p.setDefaultTimeout(90000)
    p.on('pageerror', (e) => errors.push(e.message))
    await p.route('**/*', (r) => {
      const url = r.request().url()
      if (url.startsWith(base) && (!base.includes('.html') || r.request().isNavigationRequest()))
        return r.continue()
      errors.push(url.slice(0, 150))
      return r.abort()
    })
    const click = (s) => p.locator(s).first().click()
    const check = async (pixels) => {
      await p.waitForSelector('.zoom:not([hidden])')
      assert.deepEqual(
        await p.locator('#stage img').evaluate((im) => [im.naturalWidth, im.naturalHeight]),
        pixels,
      )
      console.log(pixels.join(' × '))
    }
    await p.goto(base + '?ark=cl010187029', { waitUntil: 'domcontentloaded' })
    await p.waitForSelector('.ar-intro')
    await check([447, 557])
    assert.equal(await p.locator('.ar-views button').count(), 4)
    for (const [i, v] of caseViews.cl010187029.entries()) {
      await click('[data-do="archivephoto:' + (i + 1) + '"]')
      await check(v.pixels)
      assert.match(await p.innerText('.ar-views'), new RegExp(v.label[0]))
      await click('[data-do="arzoom:in"]')
      assert.equal(await p.innerText('#percent'), '140%')
      await click('[data-do="arzoom:reset"]')
      if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + v.file + '.jpg', quality: 93 })
    }
    await click('.ar-tools [data-do=lang]')
    await click('[data-do="language:1"]')
    assert.match(await p.innerText('.ar-views'), /Side detail/)
    assert.match(await p.innerText('.ar-views'), /Case detail/)
    await p.keyboard.press('Escape')
    await p.waitForSelector('.ar-row')
    assert.deepEqual(errors, [])
    console.log('Bracelet views, zoom, language and return passed')
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
