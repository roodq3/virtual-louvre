const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const { createServer } = require('node:http')
const { createReadStream } = require('node:fs')
const images = require('../src/catalog/caseImages.json')

const offline = process.argv.includes('--offline')
const checked = new Set()
async function visit(batch) {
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
  const { caseViews } = await import('../src/catalog/caseViews.js')
  const url = new URL('?case=231-2', base)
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
  const p = await b.newPage({ viewport: { width: 1060, height: 640 }, reducedMotion: 'reduce' })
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
  const aim = (id) => p.waitForSelector('#target [data-do="archive:' + id + '"]', { timeout: 30000 })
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
    for (const c of panels.filter((c) => c.ref === 1298)) {
      if (!offline && (batch === 2) !== !!c.back) continue
      if (c.back) {
        await key('p')
        await click('.casepin[data-do="case:' + c.id + '"]')
      }
      await p.waitForSelector('#target [data-do="archive:' + c.id + '"]')
      await p.waitForTimeout(1000)
      await shot(c.id)
      console.log('Reached', c.id)
      await key('e')
      await p.waitForSelector('#arPages [data-do="case:' + c.id + '"]')
      assert.match(await p.innerText('#arPages'), /70/)
      await click('#arPages [data-do="case:' + c.id + '"]')
      await aim(c.id)
      const sample = offline
        ? c.items.filter((i) => ['cl010120874', 'cl010176815', 'cl010176813', 'cl010176781'].includes(i.ark))
        : c.back
          ? c.items
          : c.items.slice(23 * batch, 23 * (batch + 1))
      for (const item of sample) {
        const ark = item.ark
        await key('p')
        const section = p
          .locator('details.vitrine')
          .filter({ has: p.locator('button[data-do="case:' + ark + '"]') })
        await section.locator('summary').click()
        assert.equal(await section.locator('.placement-body').count(), c.back ? 7 : 12)
        const headings = await section.locator('h4').allTextContents()
        assert.equal(new Set(headings).size, c.back ? 7 : 12)
        const marker = section.locator('svg g[data-do="case:' + ark + '"]')
        await marker.scrollIntoViewIfNeeded()
        if (ark === 'cl010120874') await shot('tier')
        await marker.click()
        await aim('spot-' + ark)
        if (
          [
            'cl010120874',
            'cl010176813',
            'cl010176781',
            'cl010176774',
            'cl010176767',
            'cl010176790',
            'cl010176760',
            'cl010176780',
            'cl010176806',
            'cl010176817',
            'cl010176815',
          ].includes(ark)
        )
          await shot(ark)
        if (ark === 'cl010120874') await p.mouse.click(530, 320)
        else await key('e')
        await p.waitForSelector('.ar-intro', { timeout: 15000 })
        await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth > 0)
        assert.equal(await p.innerText('.ar-intro'), item.description[0])
        const pixels = await p.locator('#stage img').evaluate((i) => [i.naturalWidth, i.naturalHeight])
        const plate = caseViews[ark]?.[0]
        assert.deepEqual(pixels, plate?.lead ? plate.pixels : images[ark].slice(0, 2))
        if (plate?.lead) {
          await shot('detail' + ark)
          assert.ok((await p.innerText('aside')).includes('Gérard Blot'))
          await click('[data-do="archivephoto:1"]')
          await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth === 1500)
          await click('[data-do="archivephoto:0"]')
          await p.waitForFunction(
            (width) => document.querySelector('#stage img')?.naturalWidth === width,
            plate.pixels[0],
          )
        }
        assert.ok((await p.innerText('aside')).includes(ark), ark)
        if (['cl010120874', 'cl010176813'].includes(ark)) {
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
        assert.ok(!checked.has(ark))
        checked.add(ark)
        if (checked.size % 9 === 0) await p.requestGC?.()
        console.log(ark, pixels.join('x'))
      }
    }
    await key('c')
    await p.waitForSelector('.ar-row')
    assert.match(await p.innerText('#arPages'), /266/)
    await p.locator('#archiveQuery').fill('cl010176786')
    await p.waitForFunction(() => document.querySelectorAll('.ar-row').length === 1)
    await click('.ar-row')
    await p.waitForSelector('.ar-intro')
    assert.match(await p.innerText('.ar-intro'), /六点五厘米/)
    assert.equal(await p.locator('aside [data-do="case:cl010176786"]').count(), 0)
    if (offline) {
      const { caseNote, caseTitle } = await import('../src/catalog/caseNotes.js')
      for (const [q, ark] of [
        ['羊首形雪花石膏杯', 'cl010178008'],
        ['SB 13831', 'cl010186395'],
        ['Three-pronged copper object', 'cl010186918'],
      ]) {
        await click('[data-do="archiveback"]')
        await p.locator('#archiveQuery').fill(q)
        const title = caseTitle(ark)
        const row = p.locator('.ar-row').filter({ hasText: title[0] })
        await row.first().click({ timeout: 15000 })
        const desc = caseNote({ ark })
        await p.waitForFunction((txt) => document.querySelector('.ar-intro')?.innerText === txt, desc[0], {
          timeout: 15000,
        })
        await p.waitForFunction(
          ([w, h]) => {
            const img = document.querySelector('#stage img')
            return img?.naturalWidth === w && img?.naturalHeight === h
          },
          images[ark].slice(0, 2),
          { timeout: 15000 },
        )
        assert.equal(await p.locator('aside [data-do="case:231-3"]').count(), 1)
        assert.equal(await p.locator('aside [data-do="case:' + ark + '"]').count(), 0)
        await shot('burial-' + ark)
        await click('.ar-tools [data-do=lang]')
        await click('[data-do="language:1"]')
        await p.waitForFunction((txt) => document.querySelector('.ar-intro')?.innerText === txt, desc[1], {
          timeout: 15000,
        })
        await click('.ar-tools [data-do=lang]')
        await click('[data-do="language:0"]')
        await p.waitForFunction((txt) => document.querySelector('.ar-intro')?.innerText === txt, desc[0])
        console.log('Catalogue', ark, images[ark].slice(0, 2).join('x'))
      }
    }
    assert.deepEqual(errors, [])
  } catch (e) {
    console.log(
      (
        await p
          .locator('body')
          .innerText({ timeout: 2000 })
          .catch(() => '')
      ).slice(-560),
    )
    await shot('susa-error').catch(() => {})
    throw e
  } finally {
    await b.close()
    server?.close()
  }
}
// Reopen the large collection between groups to bound WebGL and image cache use.
async function run() {
  for (const batch of offline ? [0] : [0, 1, 2]) await visit(batch)
  assert.equal(checked.size, offline ? 4 : 68)
  console.log(
    offline ? 'Offline Susa hoard passed' : 'All 68 Susa hoard models passed',
    'including both views, bilingual text, photos, pins and return',
  )
}
run().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
