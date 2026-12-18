const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
;(async () => {
  const { panels: cabinets } = await import('../src/shared/cabinets.js')
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
  })
  try {
    const p = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
    const errors = [],
      base = process.env.URL || 'http://127.0.0.1:3000/'
    p.setDefaultTimeout(90000)
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 150))
    })
    await p.route('**/*', (r) => {
      const url = r.request().url()
      if (url.startsWith(base) && (!base.includes('.html') || r.request().isNavigationRequest()))
        return r.continue()
      errors.push('Network: ' + url.slice(0, 70))
      return r.abort()
    })
    const click = (s) => p.locator(s).first().click()
    const key = (k) => p.keyboard.press(k)
    const wait = (s) => p.waitForSelector(s)
    const snap = async (name) => {
      if (process.env.SHOT) {
        await p.waitForTimeout(900)
        await p.screenshot({ path: process.env.SHOT + name + '.jpg', quality: 94 })
      }
    }
    await p.goto(base + '?case=235-8', { waitUntil: 'domcontentloaded' })
    await wait('#museum:not(.loading)')
    await wait('#target [data-do="archive:235-8"]')
    let prev = '235'
    const image = () =>
      p.waitForFunction(() => {
        const im = document.querySelector('#stage img')
        return im && Math.max(im.naturalWidth, im.naturalHeight) >= 1000
      })
    const language = async (index) => {
      await click('.ar-tools [data-do=lang]')
      await click('[data-do="language:' + index + '"]')
      await image()
    }
    for (const c of [...cabinets].sort((a, b) => Number(b.id === '235-8') - Number(a.id === '235-8'))) {
      if (process.env.CASES && !process.env.CASES.split(',').includes(c.id)) continue
      if (prev !== c.zone.n) {
        await key('m')
        await p.locator('#query').fill(c.zone.n)
        await click('#results button')
        await wait('.place')
        prev = c.zone.n
      }
      await key('p')
      await click('.casepin[data-do="case:' + c.id + '"]')
      await wait('#target [data-do="archive:' + c.id + '"]')
      await snap(c.id)
      await key('e')
      await wait('#arPages .ar-go')
      assert.equal(await p.inputValue('#archiveBay'), String(c.ref))
      assert.match(await p.innerText('#arPages'), new RegExp('^' + c.count + ' '))
      assert.equal(await p.locator('#arRows .ar-thumb img').count(), Math.min(c.count, 20))
      await click('#arRows .ar-row')
      await image()
      await key('Escape')
      await click('#arPages [data-do="case:' + c.id + '"]')
      await wait('#target [data-do="archive:' + c.id + '"]')
      const items = process.env.QUICK ? c.items.slice(0, 1) : c.items
      for (const w of items) {
        await key('p')
        const section = p
          .locator('details.vitrine')
          .filter({ has: p.locator('[data-do="case:' + w.ark + '"]') })
        await section.locator('summary').click()
        assert.equal(await section.locator('g').count(), c.items.length)
        if (w === c.items[0] && c.id === '235-8') {
          await section.scrollIntoViewIfNeeded()
          await snap('keys')
        }
        await section.locator('button[data-do="case:' + w.ark + '"]').click()
        await wait('#target [data-do="archive:spot-' + w.ark + '"]')
        if (w === c.items[0]) await p.mouse.click(640, 400)
        else await key('e')
        if (w.ark === 'cl010143531')
          await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth === 768)
        else await image()
        assert.equal(await p.innerText('.ar-intro'), w.description[0])
        assert.equal(await p.innerText('aside h2'), w.title[0])
        assert.ok((await p.locator('#stage img').getAttribute('src')).includes('/objects/' + w.ark + '.jpg'))
        if (w === c.items[0]) {
          await language(1)
          assert.equal(await p.innerText('.ar-intro'), w.description[1])
          await language(0)
          await click('[data-do="arzoom:in"]')
          assert.notEqual(await p.innerText('#percent'), '100%')
          await click('[data-do="arzoom:reset"]')
          await snap(w.ark)
        }
        await key('Escape')
        await wait('#target [data-do="archive:spot-' + w.ark + '"]')
        assert.equal(await p.locator('.panel').count(), 0)
        console.log(c.id, w.ark, w.title[0])
      }
    }
    assert.deepEqual(errors, [])
    console.log('Cabinet links, local images, key, zoom, bilingual ARKs and return views passed')
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
