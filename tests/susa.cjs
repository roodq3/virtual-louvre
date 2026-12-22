// Verify every credited local view, including angle switching, language and Esc.
const assert = require('node:assert/strict')
const { chromium } = require('playwright-core')
;(async () => {
  const { susa } = await import('../src/rooms/susa/susa.js')
  const b = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
  })
  try {
    const url = process.env.URL || 'http://127.0.0.1:3000/'
    const p = await b.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
    p.setDefaultTimeout(90000)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 180))
    })
    await p.route('**/*', (r) => {
      if (r.request().url().startsWith(url) && (!url.includes('.html') || r.request().isNavigationRequest()))
        return r.continue()
      errors.push(r.request().url().slice(0, 120))
      return r.abort()
    })
    const key = (k) => p.keyboard.press(k)
    const click = (q) => p.locator(q).first().click()
    const wait = (s) => p.waitForSelector(s)
    const snap = async (k) => {
      if (process.env.SHOT) {
        await p.waitForTimeout(640)
        await p.screenshot({ path: process.env.SHOT + k + '.jpg', quality: 94 })
      }
    }
    await p.goto(url + '?room=231', { waitUntil: 'domcontentloaded' })
    await wait('#museum:not(.loading)')
    await p.waitForTimeout(1050)
    await snap('231')
    for (const w of susa) {
      await key('p')
      assert.deepEqual(
        await p.locator('.cabinet-strip button').evaluateAll((buttons) => buttons.map((b) => b.dataset.do)),
        ['231-1', '231-1-south', '231-2', '231-2-south', '231-3', '231-3-south', '231-4'].map(
          (id) => 'case:' + id,
        ),
      )
      await click('.placement-key [data-do="visit:' + w.id + '"]')
      const focus = '#target button[data-do="art:' + w.id + '"]'
      await wait(focus)
      await snap(w.id)
      await key('e')
      await wait('.art-angles')
      assert.equal(await p.innerText('.essay'), w.description[0])
      for (const [i, v] of [w, ...w.other].entries()) {
        if (i) await click('.art-angles [data-do="angle:' + i + '"]')
        await p.waitForFunction(({ file, pixels }) => {
          const photo = document.querySelector('#stage img')
          return (
            photo?.src.endsWith('/' + file + '.jpg') &&
            photo.naturalWidth === pixels[0] &&
            photo.naturalHeight === pixels[1]
          )
        }, v)
        assert.equal(await p.innerText('.art-angles [aria-pressed=true]'), v.label[0])
        assert.equal(await p.getAttribute('.credit a:last-of-type', 'href'), v.source)
        if (w.id === 652 && i === 2) {
          await snap('Narundi')
          for (const lang of [1, 0]) {
            await click('.art [data-do=lang]')
            await click('[data-do="language:' + lang + '"]')
            assert.equal(await p.innerText('.essay'), w.description[lang])
            assert.equal(await p.innerText('.art-angles [aria-pressed=true]'), v.label[lang])
          }
        }
      }
      await click('[data-do=in]')
      assert.notEqual(await p.innerText('#percent'), '100%')
      await key('Escape')
      await wait(focus)
      console.log(w.inv, 1 + w.other.length)
    }
    assert.deepEqual(errors, [])
    console.log('All 30 local images passed')
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
