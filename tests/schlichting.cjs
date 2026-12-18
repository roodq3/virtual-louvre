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
    viewport: process.env.SCHLICHTING_PROOF ? { width: 1280, height: 768 } : { width: 960, height: 576 },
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
    if (n.startsWith('room') && process.env.SCHLICHTING_PROOF) {
      await p.waitForFunction(
        (id) => performance.getEntriesByType('resource').some((r) => r.name.endsWith('/art/' + id + 's.jpg')),
        2557,
      )
      // Wait for the plate texture to be uploaded and a full-resolution redraw.
      await p.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
          ),
      )
      await p.waitForTimeout(10000)
    } else if (
      ['art2557', 'art2558', 'art2559', 'art2560', 'art2561', 'art2562', 'art2563', 'art2564'].includes(n)
    )
      await p.waitForTimeout(820)
    if (
      process.env.SCHLICHTING_PROOF &&
      [
        'room623',
        'art2557',
        'art2558',
        'art2559',
        'art2560',
        'art2561',
        'art2562',
        'art2563',
        'art2564',
      ].includes(n)
    )
      await p.screenshot({
        path: process.env.SCHLICHTING_PROOF + '/' + n + '.jpg',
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
      await press('Escape')
    }

    await photos(['291810', 'schlichting78757368', 'schlichting46427437'])
    for (const id of ids) {
      if (id % 4 === 0) await heap.send('HeapProfiler.collectGarbage')

      await p.locator('nav [data-do=list]').click()
      await p.locator('.tile[data-do="art:' + id + '"]').click()
      await p.locator('aside [data-do="visit:' + id + '"]').click()
      await snap('art' + id)
      await p.waitForSelector('#target [data-do="art:' + id + '"]', { timeout: 60000 })
      if (id % 2) await p.locator('#target [data-do="art:' + id + '"]').click()
      else await press('e')
      await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth > 0)
      const work = require('../src/rooms/schlichting/schlichtingArt.json').find((w) => w.id === id)
      assert.equal((await p.locator('.essay').first().innerText()).trim(), work.description[0])
      await p.locator('.art [data-do=lang]').click()
      await p.locator('[data-do="language:1"]').click()
      assert.equal((await p.locator('.essay').first().innerText()).trim(), work.description[1])
      await p.locator('.art [data-do=lang]').click()
      await p.locator('[data-do="language:0"]').click()
      assert.deepEqual(
        await p.locator('#stage img').evaluate((el) => [el.naturalWidth, el.naturalHeight]),
        work.pixels,
      )
      await press('Escape')
      await p.waitForSelector('#target [data-do="art:' + id + '"]', { timeout: 60000 })
      if (id === 2558) {
        // From the paired figures, turn towards the left-hand mid-level plate.
        const { width, height } = p.viewportSize()
        const x = width * 0.64,
          y = height * 0.58
        await p.mouse.move(x, y)
        await p.mouse.down()
        await p.mouse.move(x - 74, y - 102)
        await p.mouse.up()
        await p.waitForSelector('#target [data-do="archive:rohan623"]', { timeout: 25000 })
        await press('e')
        await p.waitForSelector('#arPages')
        assert.equal(await p.inputValue('#archiveBay'), 'rohan623')
        assert.match(await p.innerText('#arPages'), /^7\s/)
        await press('Escape')
        await p.waitForSelector('#target [data-do="archive:rohan623"]')
        console.log('All seven Rohan service records on one display group, back to the same orientation.')
      }
    }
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
  const ids =
    process.env.SCHLICHTING_IDS?.split(',').map(Number) || Array.from({ length: 8 }, (_, i) => 2557 + i)
  for (let i = 0; i < ids.length; i += 4) await verify(623, ids.slice(i, i + 4))
  console.log('623 photographic views and bilingual controls passed', ids.length)
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
