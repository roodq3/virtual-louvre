const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const { createServer } = require('node:http')
const { createReadStream } = require('node:fs')
const images = require('../src/catalog/caseImages.json')

async function run() {
  const offline = process.argv.includes('--offline')
  let server,
    base = process.env.URL || 'http://127.0.0.1:3000/'
  if (offline) {
    server = createServer((req, res) => {
      if (!req.url.startsWith('/Louvre-reader.html?')) return res.writeHead(404).end()
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      createReadStream('Louvre-reader.html').pipe(res)
    })
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
    base = 'http://127.0.0.1:' + server.address().port + '/Louvre-reader.html'
  }
  const url = new URL('?case=232-3', base)
  const b = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: [
      '--no-sandbox',
      '--enable-unsafe-swiftshader',
      '--js-flags=--optimize-for-size',
      '--disable-dev-shm-usage',
      '--disable-gpu-rasterization',
    ],
  })
  const p = await b.newPage({
    viewport: { width: 1060, height: 640 },
    reducedMotion: 'reduce',
  })
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text())
      console.log(m.text().slice(0, 360))
    }
  })
  p.setDefaultTimeout(195000)
  const shot = async (k) => {
    if (process.env.SUSA_SHOTS)
      await p.screenshot({
        path: process.env.SUSA_SHOTS + '/' + (offline ? 'local-' : '') + k + '.jpg',
        quality: 91,
      })
  }
  const key = (k) => p.keyboard.press(k)
  const aim = (id) =>
    p.waitForSelector('#target [data-do="archive:' + id + '"]', {
      timeout: 30000,
    })
  const click = (sel) => p.locator(sel).first().click()
  try {
    const { panels } = await import('../src/shared/cabinets.js')
    await p.route('**/*', (r) => {
      const path = r.request().url()
      if (offline ? path === url.href : new URL(path).origin === url.origin) return r.continue()
      errors.push(path.slice(0, 180))
      return r.abort()
    })
    await p.goto(url.href, { waitUntil: 'domcontentloaded' })
    if (offline) await p.locator('#choose-guide').setInputFiles('Louvre.html')
    await p.waitForSelector('#museum:not(.loading)')
    await p.waitForTimeout(3000)
    const checked = new Set()
    for (const c of panels.filter((c) => c.ref === 1296)) {
      // Offline file selection replaces the shell before the scene has
      // started. The first actionable target signals that the walk is ready.
      await p.waitForSelector('#target [data-do="archive:' + c.id + '"]')
      await p.waitForTimeout(1000)
      await shot(c.id)
      console.log('Reached', c.id)
      await key('e')
      await p.waitForSelector('#arPages [data-do="case:' + c.id + '"]')
      assert.match(await p.innerText('#arPages'), /161/)
      await click('#arPages [data-do="case:' + c.id + '"]')
      await aim(c.id)
      const sample = offline
        ? c.items.filter((i) => ['cl010191275', 'cl010178758', 'cl010176941', 'cl010122992'].includes(i.ark))
        : c.items
      for (const item of sample) {
        const ark = item.ark
        await key('p')
        const section = p
          .locator('details.vitrine')
          .filter({ has: p.locator('button[data-do="case:' + ark + '"]') })
        await section.locator('summary').click()
        assert.equal(await section.locator('.placement-body').count(), 20)
        const marker = section.locator('svg g[data-do="case:' + ark + '"]')
        await marker.scrollIntoViewIfNeeded()
        if (ark === 'cl010191275') await shot('tier')
        await marker.click()
        await aim('spot-' + ark)
        if (
          [
            'cl010191275',
            'cl010176941',
            'cl010122992',
            'cl010189973',
            'cl010174495',
            'cl010178758',
            'cl010182942',
            'cl010178752',
          ].includes(ark)
        )
          await shot(ark)
        if (ark === 'cl010191275') await p.mouse.click(530, 320)
        else await key('e')
        await p.waitForSelector('.ar-intro', { timeout: 15000 })
        await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth > 0)
        assert.equal(await p.innerText('.ar-intro'), item.description[0])
        const pixels = await p.locator('#stage img').evaluate((i) => [i.naturalWidth, i.naturalHeight])
        assert.deepEqual(pixels, images[ark].slice(0, 2))
        assert.ok((await p.innerText('aside')).includes(ark), ark)
        if (['cl010191275', 'cl010176941'].includes(ark)) {
          await click('.ar-tools [data-do=lang]')
          await click('[data-do="language:1"]')
          await p.waitForFunction(
            (s) => document.querySelector('.ar-intro')?.innerText === s,
            item.description[1],
          )
          await shot('english' + ark)
          await click('.ar-tools [data-do=lang]')
          await click('[data-do="language:0"]')
        }
        await key('Escape')
        await aim('spot-' + ark)
        checked.add(ark)
        console.log(ark, pixels.join('x'))
      }
    }
    await key('c')
    await p.waitForSelector('.ar-row')
    assert.match(await p.innerText('#arPages'), /526/)
    await p.locator('#archiveQuery').fill('cl010122790')
    await p.waitForFunction(() => document.querySelectorAll('.ar-row').length === 1)
    await click('.ar-row')
    await p.waitForSelector('.ar-intro')
    assert.match(await p.innerText('.ar-intro'), /四条并行折线/)
    assert.equal(await p.locator('aside [data-do="case:cl010122790"]').count(), 0)
    assert.equal(checked.size, offline ? 4 : 65)
    assert.deepEqual(errors, [])
    console.log(
      offline ? 'Offline Susa daily passed' : 'All 65 Susa daily models passed',
      'including all three levels, bilingual text, photos, pins and return',
    )
  } catch (e) {
    console.log(
      (
        await p
          .locator('body')
          .innerText({ timeout: 2000 })
          .catch(() => '')
      ).slice(-560),
    )
    await shot('daily-error')
    throw e
  } finally {
    await b.close()
    server?.close()
  }
}
run().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
