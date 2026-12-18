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
    viewport: { width: 1366, height: 820 },
    reducedMotion: 'reduce',
  })
  const url = new URL('?room=663', process.env.URL || 'http://127.0.0.1:3000/')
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
  p.setDefaultTimeout(100000)
  const press = (k) => p.keyboard.press(k)
  const snap = async (n) => {
    await p.waitForSelector('#museum:not(.loading)')
    await p.waitForTimeout(820)
    if (process.env.SEANCES_PROOF)
      await p.screenshot({
        path: process.env.SEANCES_PROOF + '/' + n + '.jpg',
        quality: 93,
      })
    console.log(n, await p.locator('h1').first().innerText(), await p.locator('#target').textContent())
  }
  try {
    await p.goto(url.href, { waitUntil: 'domcontentloaded' })
    await snap('room663')
    assert.equal(distantPlate, false, 'Distant Denon work decoded at Sully arrival')
    const photos = async (names) => {
      await press('p')
      for (const name of names) {
        const sel = '.inplace img[src$="/' + name + '.jpg"]'
        await p.waitForFunction((s) => document.querySelector(s)?.naturalWidth > 0, sel)
      }
      await press('Escape')
    }

    await photos(['axis663', 'caere663', 'banquet663', 'frontal663'])
    const plates = require('../src/rooms/seances/seancesViews.json')
    const ids =
      process.env.SEANCES_IDS?.split(',').map(Number) || Array.from({ length: 17 }, (_, i) => 2035 + i)
    for (const id of ids) {
      await p.locator('nav [data-do=list]').click()
      await p.locator('.tile[data-do="art:' + id + '"]').click()
      await p.locator('aside [data-do="visit:' + id + '"]').click()
      await snap('art' + id)
      await p.waitForSelector('#target [data-do="art:' + id + '"]')
      await press('e')
      await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth > 0)
      const work = require('../src/rooms/seances/seancesArt.json').find((w) => w.id === id)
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
    await press('c')
    const count = () =>
      p.waitForFunction(() => document.querySelector('#arPages')?.innerText.startsWith('634 '))
    await count()
    for (const [key, total] of [
      ['floor663', 632],
      ['shelf663_26', 23],
      ['shelf663_27', 20],
      ['shelf663_28', 14],
      ['shelf663_29', 15],
      ['shelf663_30', 1],
      ['shelf663_31', 5],
      ['shelf663_32', 10],
      ['shelf663_33', 21],
      ['shelf663_34', 29],
      ['shelf663_35', 38],
      ['shelf663_36', 60],
      ['shelf663_37', 6],
      ['shelf663_38', 134],
      ['shelf663_39', 9],
      ['shelf663_40', 4],
      ['shelf663_41', 21],
      ['shelf663_42', 1],
      ['shelf663_43', 31],
      ['shelf663_44', 21],
      ['shelf663_45', 26],
      ['shelf663_46', 78],
      ['shelf663_47', 1],
      ['shelf663_48', 34],
      ['shelf663_49', 18],
      ['shelf663_50', 12],
    ]) {
      await p.selectOption('#archiveBay', key)
      await p.waitForFunction((n) => document.querySelector('#arPages')?.innerText.startsWith(n + ' '), total)
    }
    await p.selectOption('#archiveBay', '')
    await count()
    await p.selectOption('#archiveAccess', 'local')
    await p.waitForFunction(() => document.querySelector('#arPages')?.innerText.startsWith('632 '))
    await press('Escape')
    // Following a map or catalogue link must also wake the delayed plates.
    await p.locator('nav [data-do=list]').click()
    await p.locator('.tile[data-do="art:100"]').click()
    await p.locator('aside [data-do="visit:100"]').click()
    await p.waitForSelector('#target [data-do="art:100"]')
    assert.ok(distantPlate, 'Denon work not loaded on arrival')
    assert.deepEqual(errors, [])
    console.log('663 reference views, local gallery and bilingual controls passed', ids.length)
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
