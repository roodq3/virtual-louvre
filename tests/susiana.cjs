// Check all six pendants without allowing a remote image request.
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
    const key = (k) => p.keyboard.press(k)
    await p.goto(base + '?room=232&archive=1', { waitUntil: 'domcontentloaded' })
    await p.waitForSelector('.ar-row')
    assert.match(await p.innerText('#arPages'), /526/)
    for (const [ark, [view]] of Object.entries(caseViews).filter(([_, images]) =>
      images[0].file.endsWith('-detail'),
    )) {
      await p.locator('#archiveQuery').fill(ark)
      await p.waitForFunction(() => document.querySelectorAll('.ar-row').length === 1)
      await click('.ar-row')
      await check([1500, 1288])
      assert.equal(await p.locator('.ar-views button').count(), 2)
      assert.ok((await p.innerText('aside')).includes(ark))
      await click('[data-do="archivephoto:1"]')
      await check(view.pixels)
      assert.ok((await p.innerText('aside')).includes(view.credit))
      assert.match(await p.innerText('.ar-views'), /整串项链/)
      if (ark === 'cl010181986' && process.env.SHOT)
        await p.screenshot({ path: process.env.SHOT + 'pendant.jpg', quality: 94 })
      await key('Escape')
      await p.waitForSelector('.ar-row')
      await p.locator('#archiveQuery').fill('')
      await p.waitForFunction(() => document.querySelectorAll('.ar-row').length > 1)
    }
    await key('Escape')
    await p.waitForSelector('#museum:not(.loading)')
    for (const id of ['232-1', '232-2', '232-2-north']) {
      await key('p')
      await click('.casepin[data-do="case:' + id + '"]')
      await p.waitForSelector('#target [data-do="archive:' + id + '"]')
      if (process.env.SHOT) {
        await p.waitForTimeout(620)
        await p.screenshot({ path: process.env.SHOT + id + '.jpg', quality: 94 })
      }
      await key('e')
      await click('#arPages [data-do="case:' + id + '"]')
      await p.waitForSelector('#target [data-do="archive:' + id + '"]')
    }
    assert.deepEqual(errors, [])
    console.log('All six necklace details and return to both sides of case 2 passed')
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
