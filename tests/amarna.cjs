const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
async function verify(nRoom, ids) {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: [
      '--js-flags=--optimize-for-size',
      '--disable-gpu-rasterization',
      '--no-sandbox',
      '--enable-unsafe-swiftshader',
      '--disable-dev-shm-usage',
    ],
  })
  const p = await browser.newPage({
    viewport: process.env.AMARNA_SHOTS ? { width: 1080, height: 648 } : { width: 960, height: 576 },
    reducedMotion: 'reduce',
  })
  const url = new URL('?room=' + nRoom, process.env.URL || 'http://127.0.0.1:3000/')
  const errors = []
  let distantPlate = false
  p.on('response', (response) => {
    if (new URL(response.url()).pathname === '/art/100s.jpg' && response.ok()) distantPlate = true
  })
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text())
      console.error(m.text().slice(0, 900))
    }
  })
  await p.route('**/*', (route) => {
    if (new URL(route.request().url()).origin === url.origin) return route.continue()
    errors.push(route.request().url())
    return route.abort()
  })
  p.setDefaultTimeout(220000)
  const press = (k) => p.keyboard.press(k)
  const snap = async (n) => {
    await p.waitForSelector('#museum:not(.loading)')
    if (n.startsWith('room') && process.env.AMARNA_SHOTS) {
      await p.waitForFunction(
        (id) => performance.getEntriesByType('resource').some((r) => r.name.endsWith('/art/' + id + 's.jpg')),
        2725,
      )
      // Wait for the plate texture to be uploaded and a full-resolution redraw.
      await p.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
          ),
      )
      await p.waitForTimeout(10000)
    } else if (n.startsWith('art')) await p.waitForTimeout(1600)
    if (process.env.AMARNA_SHOTS && /^(room|art)/.test(n))
      await p.screenshot({
        path: process.env.AMARNA_SHOTS + '/' + n + '.jpg',
        quality: 89,
      })
    console.log(n, await p.locator('h1').first().innerText(), await p.locator('#target').textContent())
  }
  try {
    await p.addInitScript(() => performance.setResourceTimingBufferSize(8192))
    const heap = await p.context().newCDPSession(p)
    await p.goto(url.href, { waitUntil: 'domcontentloaded' })
    await snap('room' + nRoom)
    assert.equal(distantPlate, false, 'Distant Denon work decoded at Sully arrival')
    const photos = async (names) => {
      await press('p')
      for (const name of names) {
        const sel = '.inplace img[src$="/' + name + '.jpg"]'
        await p.locator(sel).first().waitFor({ state: 'attached', timeout: 20000 })
        await p.waitForFunction((s) => document.querySelector(s)?.naturalWidth > 0, sel)
      }
      const points = p.locator('.inplace button[data-do^="art:"]')
      assert.equal(await points.count(), 7)
      const marks = await points.evaluateAll((nodes) => nodes.map((n) => n.getAttribute('data-do')))
      assert.deepEqual(marks.sort(), ids.map((n) => 'art:' + n).sort())
      assert.equal(await p.locator('.inplace.cropped').count(), 2)
      await press('Escape')
    }

    await photos(['amarnaAD100321'])
    for (const id of ids) {
      await heap.send('HeapProfiler.collectGarbage')

      await p.locator('nav [data-do=list]').click()
      await p.locator('.tile[data-do="art:' + id + '"]').click()
      await p.locator('aside [data-do="visit:' + id + '"]').click()
      await snap('art' + id)
      await p.waitForSelector('#target [data-do="art:' + id + '"]', { timeout: 60000 })
      if (id % 2) await p.locator('#target [data-do="art:' + id + '"]').click()
      else await press('e')
      await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth > 0)
      const work = (await import('../src/rooms/amarna/amarna.js')).amarna.find((w) => w.id === id)
      assert.equal((await p.locator('.essay').first().innerText()).trim(), work.description[0])
      await p.locator('.art [data-do=lang]').click()
      await p.locator('[data-do="language:1"]').click()
      assert.equal((await p.locator('.essay').first().innerText()).trim(), work.description[1])
      await p.locator('.art [data-do=lang]').click()
      await p.locator('[data-do="language:0"]').click()
      await p.waitForFunction(
        (width) => document.querySelector('#stage img')?.naturalWidth === width,
        work.pixels[0],
      )
      assert.deepEqual(
        await p.locator('#stage img').evaluate((el) => [el.naturalWidth, el.naturalHeight]),
        work.pixels,
      )
      const extra = require('../src/rooms/amarna/amarnaViews.json')[work.ark]
      if (extra?.length) {
        await p
          .locator('[data-do="angle:' + extra.length + '"]')
          .first()
          .click()
        await p.waitForFunction((file) => {
          const image = document.querySelector('#stage img')
          return image?.src.endsWith('/' + file + '.jpg') && image.naturalWidth > 0
        }, extra.at(-1).file)
      } else assert.equal(id, 2730)
      await press('Escape')
      await p.waitForSelector('#target [data-do="art:' + id + '"]', { timeout: 60000 })
      console.log('Verified', work.inv, (extra?.length || 0) + 1, 'images')
    }
    await heap.send('HeapProfiler.collectGarbage')
    await press('c')
    await p.waitForSelector('#arPages')
    assert.equal(parseInt(await p.innerText('#arPages'), 10), 22)
    for (const [ref, count] of Object.entries({
      outside: 1,
      1: 1,
      2: 11,
      3: 7,
      4: 1,
      5: 1,
      room: 22,
    })) {
      await p.selectOption('#archiveBay', 'vitrine638_' + ref)
      assert.equal(parseInt(await p.innerText('#arPages'), 10), count, ref)
    }
    await p.selectOption('#archiveAccess', 'local')
    assert.equal(parseInt(await p.innerText('#arPages'), 10), 22)
    console.log('Checked case filters, 22 records and 22 illustrated records')
    await p.fill('#archiveQuery', 'E 14323')
    await p.waitForFunction(() => document.querySelectorAll('#arRows button').length === 1)
    await p.locator('#arRows button').first().click()
    await p.waitForSelector('aside dl')
    assert.match(await p.locator('aside').innerText(), /E 14322 \+ E 14323/)
    assert.deepEqual(errors, [])
  } catch (error) {
    console.error(
      'View on failure',
      await p
        .evaluate(() => ({
          target: document.querySelector('#target')?.outerHTML?.slice(0, 350),
          open: document.querySelector('aside')?.className,
          lang: document.querySelector('.langs')?.textContent,
          room: document.querySelector('h1')?.textContent,
          menu: document.querySelector('nav')?.textContent?.slice(0, 95),
        }))
        .catch(() => null),
    )
    throw error
  } finally {
    await browser.close()
  }
}
;(async () => {
  await verify(
    638,
    Array.from({ length: 7 }, (_, i) => 2724 + i),
  )
  console.log('638 photographic views and bilingual controls passed')
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
