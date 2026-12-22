const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const { createServer } = require('node:http')
const { createReadStream } = require('node:fs')
const images = require('../src/catalog/caseImages.json')

const offline = process.argv.includes('--offline')
// SB 13827, 13992, 11838 and 14340, two objects per face.
const sample = new Set(['cl010186391', 'cl010186596', 'cl010184359', 'cl010186918'])
// SB 41, 2858 and 10221 have a case reference but no individual marker.
const catalogue = ['cl010174470', 'cl010176939', 'cl010120432']
const checked = new Set()

async function reader() {
  const server = createServer((req, res) => {
    if (!req.url.startsWith('/Louvre-reader.html?')) return res.writeHead(404).end()
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    createReadStream('Louvre-reader.html').pipe(res)
  })
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  return server
}

async function visit(sides, checkArchive) {
  const { caseTitle, caseNote } = await import('../src/catalog/caseNotes.js')
  const { caseViews } = await import('../src/catalog/caseViews.js')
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
  let server, p
  const shot = async (name) => {
    if (process.env.SUSA_SHOTS)
      await p.screenshot({
        path: process.env.SUSA_SHOTS + '/' + (offline ? 'local-' : '') + name + '.jpg',
        quality: 91,
      })
  }
  try {
    if (offline) server = await reader()
    const base = offline
      ? 'http://127.0.0.1:' + server.address().port + '/Louvre-reader.html'
      : process.env.URL || 'http://127.0.0.1:3000/'
    const url = new URL('?case=231-3', base)
    p = await b.newPage({ viewport: { width: 1060, height: 640 }, reducedMotion: 'reduce' })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 360))
    })
    await p.route('**/*', (r) => {
      const path = r.request().url()
      if (offline ? path === url.href : new URL(path).origin === url.origin) return r.continue()
      errors.push(path.slice(0, 180))
      return r.abort()
    })
    p.setDefaultTimeout(195000)
    const key = (k) => p.keyboard.press(k)
    const click = (sel) => p.locator(sel).first().click({ timeout: 30000 })
    const aim = (id) => p.waitForSelector('#target [data-do="archive:' + id + '"]', { timeout: 30000 })
    const intro = (txt) =>
      p.waitForFunction((value) => document.querySelector('.ar-intro')?.innerText === value, txt, {
        timeout: 15000,
      })
    async function record(ark, copy, bilingual) {
      await intro(copy[0])
      assert.ok((await p.innerText('aside')).includes(ark), ark)
      const plate = caseViews[ark]?.[0]
      const pixels = plate?.lead ? plate.pixels : images[ark].slice(0, 2)
      await p.waitForFunction(
        ([w, h]) => {
          const img = document.querySelector('#stage img')
          return img?.naturalWidth === w && img?.naturalHeight === h
        },
        pixels,
        { timeout: 30000 },
      )
      if (bilingual) {
        if (sample.has(ark)) await shot('detail' + ark)
        for (const lang of [1, 0]) {
          await click('.ar-tools [data-do=lang]')
          await click('[data-do="language:' + lang + '"]')
          await intro(copy[lang])
          if (lang && sample.has(ark)) await shot('english' + ark)
        }
      }
      return pixels
    }
    await p.goto(url.href, { waitUntil: 'domcontentloaded' })
    if (offline) await p.locator('#choose-guide').setInputFiles('Louvre.html')
    // In the offline reader #museum exists before the selected file has
    // been decoded. Wait for the first interactive frame, then the still.
    await p.waitForSelector('#museum:not(.loading) #target [data-do="archive:231-3"]')
    await p.waitForFunction(() => document.querySelector('#world').width === innerWidth)
    await p.waitForTimeout(3000)
    for (const c of sides) {
      if (c.back) {
        await key('p')
        await click('.casepin[data-do="case:' + c.id + '"]')
      }
      await aim(c.id)
      await p.waitForFunction(() => document.querySelector('#world').width === innerWidth)
      await p.waitForTimeout(1000)
      await shot(c.id)
      console.log('Reached', c.id)
      await key('e')
      const returnToCase = '#arPages [data-do="case:' + c.id + '"]'
      await p.waitForSelector(returnToCase)
      assert.match(await p.innerText('#arPages'), /\b63\b/)
      await click(returnToCase)
      await aim(c.id)
      const items = offline ? c.items.filter((i) => sample.has(i.ark)) : c.items
      const groups = new Set(c.items.map((i) => i.detail)).size
      assert.equal(items.length, offline ? 2 : c.back ? 31 : 29)
      for (const { ark, title, description } of items) {
        await key('p')
        const section = p
          .locator('details.vitrine')
          .filter({ has: p.locator('button[data-do="case:' + ark + '"]') })
        await section.locator('summary').click({ timeout: 30000 })
        assert.equal(await section.locator('.placement-body').count(), groups)
        const headings = await section.locator('h4').allTextContents()
        assert.equal(new Set(headings).size, groups)
        assert.ok(headings.every((h) => h.trim() && !h.includes('undefined')))
        assert.equal(await section.locator('svg g[data-do^="case:"]').count(), c.items.length)
        const marker = section.locator('svg g[data-do="case:' + ark + '"]')
        await marker.scrollIntoViewIfNeeded({ timeout: 30000 })
        assert.equal(await marker.getAttribute('aria-label'), title[0])
        if (ark === 'cl010186596') await shot('tier')
        await marker.click({ timeout: 30000 })
        await aim('spot-' + ark)
        if (sample.has(ark)) await shot(ark)
        if (ark === 'cl010186391') await p.mouse.click(530, 320)
        else await key('e')
        const pixels = await record(ark, description, sample.has(ark))
        await key('Escape')
        await aim('spot-' + ark)
        assert.ok(!checked.has(ark), ark)
        checked.add(ark)
        if (checked.size % 9 === 0) await p.requestGC?.()
        console.log(ark, pixels.join('x'))
      }
    }
    if (checkArchive) {
      await key('c')
      await p.waitForSelector('.ar-row')
      assert.match(await p.innerText('#arPages'), /\b266\b/)
      for (const ark of catalogue) {
        await p.locator('#archiveQuery').fill(ark)
        const row = p.locator('.ar-row').filter({ hasText: caseTitle(ark)[0] })
        await row.click({ timeout: 15000 })
        const pixels = await record(ark, caseNote({ ark }), true)
        assert.equal(await p.locator('aside [data-do="case:' + ark + '"]').count(), 0)
        assert.equal(
          await p.locator('aside [data-do="case:231-3"], aside [data-do="case:231-3-south"]').count(),
          1,
        )
        console.log('Catalogue', ark, pixels.join('x'))
        await click('[data-do="archiveback"]')
      }
    }
    if (offline) {
      // Follow both repaired markers in the neighbouring case. Its numbered
      // crops share coordinates with the original full photograph.
      await key('Escape')
      const { objects } = await import('../src/shared/cabinets.js')
      for (const ark of ['cl010128459', 'cl010188652', 'cl010182125']) {
        const w = objects.get(ark)
        await key('p')
        const section = p
          .locator('details.vitrine')
          .filter({ has: p.locator('button[data-do="case:' + ark + '"]') })
        await section.locator('summary').click({ timeout: 30000 })
        assert.equal(await section.locator('.placement-body').count(), 8)
        const pin = section.locator('svg g[data-do="case:' + ark + '"]')
        await pin.scrollIntoViewIfNeeded({ timeout: 30000 })
        await pin.click({ timeout: 30000 })
        await aim('spot-' + ark)
        await key('e')
        await record(ark, w.description, true)
        if (ark === 'cl010188652') {
          // The three other catalogue views precede the local shelf photo.
          const shelf = caseViews[ark].find((view) => view.file === 'susa-shelf')
          await p.getByRole('button', { name: shelf.label[0], exact: true }).click({ timeout: 15000 })
          await p.waitForFunction(
            ([w, h]) => {
              const img = document.querySelector('#stage img')
              return img?.naturalWidth === w && img?.naturalHeight === h
            },
            shelf.pixels,
            { timeout: 30000 },
          )
          console.log('Case detail', shelf.pixels.join('x'))
        }
        await key('Escape')
        await aim('spot-' + ark)
        console.log('Imports', ark)
      }
    }
    assert.deepEqual(errors, [])
  } catch (error) {
    if (p) {
      console.log(
        (
          await p
            .locator('body')
            .innerText({ timeout: 2000 })
            .catch(() => '')
        ).slice(-560),
      )
      await shot('susa-burial-error').catch(() => {})
    }
    throw error
  } finally {
    server?.close()
    await b.close()
  }
}
async function run() {
  const { panels } = await import('../src/shared/cabinets.js')
  const sides = panels.filter((c) => c.ref === 1272)
  assert.deepEqual(
    sides.map((c) => [c.id, c.items.length]),
    [
      ['231-3', 29],
      ['231-3-south', 31],
    ],
  )
  const mounted = new Set(sides.flatMap((c) => c.items.map((i) => i.ark)))
  assert.equal(mounted.size, 60)
  assert.ok(catalogue.every((id) => !mounted.has(id)))
  assert.ok([...sample].every((id) => mounted.has(id)))
  // Use fresh graphics contexts for the two full sets. The portable reader
  // must visit both sides, switch languages and search in the same session.
  if (offline) await visit(sides, true)
  else {
    await visit([sides[0]], false)
    await visit([sides[1]], true)
  }
  assert.deepEqual(checked, offline ? sample : mounted)
  console.log(
    offline ? 'Offline Susa burial passed' : 'All 60 Susa burial models passed',
    'including both views, bilingual text, restored aim, photos and three catalogue entries',
  )
}
run().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
