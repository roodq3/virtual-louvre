const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
async function verify(ids) {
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
  const url = new URL('?room=617', process.env.URL || 'http://127.0.0.1:3000/')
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
    if (n === 'room617' && process.env.ROTHSCHILD_PROOF) {
      await p.waitForFunction(() =>
        performance.getEntriesByType('resource').some((r) => r.name.endsWith('/art/2420.jpg')),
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
      process.env.ROTHSCHILD_PROOF &&
      ['room617', 'art2420', 'art2440', 'art2433', 'art2456', 'art2427'].includes(n)
    )
      await p.screenshot({
        path: process.env.ROTHSCHILD_PROOF + '/' + n + '.jpg',
        quality: 89,
      })
    console.log(n, await p.locator('h1').first().innerText(), await p.locator('#target').textContent())
  }
  try {
    await p.addInitScript(() => performance.setResourceTimingBufferSize(8192))
    await p.goto(url.href, { waitUntil: 'domcontentloaded' })
    await snap('room617')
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

    await photos([
      '343009',
      's617_80288946',
      's617_80288992',
      's617_80289021',
      's617_80289223',
      's617_80289286',
      's617_67238094',
      's617_67238116',
      's617_61657491',
      's617_67238045',
      's617_67228303',
    ])
    const plates = require('../src/rooms/rothschild/rothschildViews.json')
    for (const id of ids) {
      if (id === 2422) await p.setViewportSize({ width: 960, height: 576 })
      await p.locator('nav [data-do=list]').click()
      await p.locator('.tile[data-do="art:' + id + '"]').click()
      await p.locator('aside [data-do="visit:' + id + '"]').click()
      await snap('art' + id)
      await p.waitForSelector('#target [data-do="art:' + id + '"]')
      await press('e')
      await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth > 0)
      const work = require('../src/rooms/rothschild/rothschildArt.json').find((w) => w.id === id)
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
  } finally {
    await browser.close()
  }
}
;(async () => {
  const ids =
    process.env.ROTHSCHILD_IDS?.split(',').map(Number) || Array.from({ length: 51 }, (_, i) => 2420 + i)
  await verify(ids)
  console.log('617 reference views, local gallery and bilingual controls passed', ids.length)
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
