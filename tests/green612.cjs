const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
;(async () => {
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
    viewport: { width: 1280, height: 768 },
    reducedMotion: 'reduce',
  })
  const url = new URL('?room=612', process.env.URL || 'http://127.0.0.1:3000/')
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
    if (n === 'room612' && process.env.GREEN612_PROOF) {
      await p.waitForFunction(() =>
        performance.getEntriesByType('resource').some((r) => r.name.endsWith('/art/2298.jpg')),
      )
      // Wait for the plate texture to be uploaded and a full-resolution redraw.
      await p.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
          ),
      )
      await p.waitForTimeout(10000)
    } else await p.waitForTimeout(820)
    if (
      process.env.GREEN612_PROOF &&
      [
        'room612',
        'art2298',
        'art2301',
        'art2307',
        'art2311',
        'art2319',
        'art2323',
        'art2304',
        'art2310',
      ].includes(n)
    )
      await p.screenshot({
        path: process.env.GREEN612_PROOF + '/' + n + '.jpg',
        quality: 89,
      })
    console.log(n, await p.locator('h1').first().innerText(), await p.locator('#target').textContent())
  }
  try {
    await p.goto(url.href, { waitUntil: 'domcontentloaded' })
    await snap('room612')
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

    await photos(['291800', 'hearth612', 'ball612', 'chair612', 'salon612'])
    const plates = require('../src/rooms/green612/green612Views.json')
    const ids =
      process.env.GREEN612_IDS?.split(',').map(Number) || Array.from({ length: 26 }, (_, i) => 2298 + i)
    for (const id of ids) {
      if (ids.indexOf(id) > 0 && ids.indexOf(id) % 12 === 0) {
        await p.goto(url.href, { waitUntil: 'domcontentloaded' })
        await p.waitForSelector('#museum:not(.loading)')
      }
      await p.locator('nav [data-do=list]').click()
      await p.locator('.tile[data-do="art:' + id + '"]').click()
      await p.locator('aside [data-do="visit:' + id + '"]').click()
      await snap('art' + id)
      await p.waitForSelector('#target [data-do="art:' + id + '"]')
      await press('e')
      await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth > 0)
      const work = require('../src/rooms/green612/green612Art.json').find((w) => w.id === id)
      assert.equal((await p.locator('.essay').first().innerText()).trim(), work.description[0])
      await p.locator('.art [data-do=lang]').click()
      await p.locator('[data-do="language:1"]').click()
      assert.equal((await p.locator('.essay').first().innerText()).trim(), work.description[1])
      await p.locator('.art [data-do=lang]').click()
      await p.locator('[data-do="language:0"]').click()
      await p.locator('aside [data-do^="archive:cl"]').click()
      const views = p.locator('.ar-views select')

      const extra = plates[work.ark] || []
      await p.waitForSelector('#stage img')
      if (extra.length) {
        await views.waitFor()
        assert.ok((await views.locator('option').count()) >= 1 + extra.length)
        for (const img of extra) {
          const index = await views.evaluate(
            (v, label) => [...v.options].findIndex((op) => op.textContent.includes(label)),
            img.label[0],
          )
          assert.ok(index >= 0, img.file)
          const value = String(index)
          await views.selectOption(value)
          await p.waitForFunction(
            (key) => {
              const el = document.querySelector('#stage img')
              return el?.naturalWidth > 0 && el.src.endsWith(key)
            },
            '/views/' + img.file + '.jpg',
          )
        }
      }
      console.log(id, 1 + extra.length, 'plates')
      await press('Escape')
      await p.waitForSelector('#arRows .ar-row')
      await press('Escape')
      await p.waitForSelector('#target [data-do="art:' + id + '"]')
    }
    assert.deepEqual(errors, [])
    console.log('612 reference views, local gallery and bilingual controls passed', ids.length)
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
