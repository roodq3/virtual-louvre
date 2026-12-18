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
  const url = new URL('?room=645', process.env.URL || 'http://127.0.0.1:3000/')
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
  p.setDefaultTimeout(65000)
  const press = (k) => p.keyboard.press(k)
  const snap = async (n) => {
    await p.waitForSelector('#museum:not(.loading)')
    await p.waitForTimeout(820)
    if (process.env.COLUMNS_PROOF)
      await p.screenshot({
        path: process.env.COLUMNS_PROOF + '/' + n + '.jpg',
        quality: 93,
      })
    console.log(n, await p.locator('h1').first().innerText(), await p.locator('#target').textContent())
  }
  try {
    await p.goto(url.href, { waitUntil: 'domcontentloaded' })
    await snap('room645')
    assert.equal(distantPlate, false, 'Distant Denon work decoded at Sully arrival')
    // From the north entrance click the near tray without capturing the pointer.
    await p.mouse.click(681, 552)
    await p.waitForFunction(() => document.querySelector('#arPages')?.innerText.startsWith('209 '))
    assert.equal(await p.locator('#archiveBay').inputValue(), 'octagon')
    await press('Escape')
    const photos = async (names) => {
      await press('p')
      for (const name of names) {
        const sel = '.inplace img[src$="/' + name + '.jpg"]'
        await p.waitForFunction((s) => document.querySelector(s)?.naturalWidth > 0, sel)
      }
      await press('Escape')
    }

    await photos([
      'columns645',
      'east645',
      'west645',
      'southeast645',
      'fortuna645',
      'jewels645-727',
      'jewels645-728',
      'jewels645-729',
      'jewels645-730',
      'jewels645-733',
      'jewels645-737',
      'jewels645-739',
      'jewels645-744',
    ])
    const plates = require('../src/rooms/columns/columnsViews.json')
    const ids =
      process.env.COLUMNS_IDS?.split(',').map(Number) || Array.from({ length: 4 }, (_, i) => 1974 + i)
    for (const id of ids) {
      await p.locator('nav [data-do=list]').click()
      await p.locator('.tile[data-do="art:' + id + '"]').click()
      await p.locator('aside [data-do="visit:' + id + '"]').click()
      await snap('art' + id)
      await p.waitForSelector('#target [data-do="art:' + id + '"]')
      await press('e')
      await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth > 0)
      const work = require('../src/rooms/columns/columnsArt.json').find((w) => w.id === id)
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
      p.waitForFunction(() => document.querySelector('#arPages')?.innerText.startsWith('775 '))
    await count()
    await p.selectOption('#archiveBay', 'octagon')
    await p.waitForFunction(() => document.querySelector('#arPages')?.innerText.startsWith('209 '))
    await p.selectOption('#archiveBay', '')
    await count()
    await p.selectOption('#archiveAccess', 'local')
    await count()
    await press('Escape')
    // Following a map or catalogue link must also wake the delayed plates.
    await p.locator('nav [data-do=list]').click()
    await p.locator('.tile[data-do="art:100"]').click()
    await p.locator('aside [data-do="visit:100"]').click()
    await p.waitForSelector('#target [data-do="art:100"]')
    assert.ok(distantPlate, 'Denon work not loaded on arrival')
    assert.deepEqual(errors, [])
    console.log('645 reference views, local gallery and bilingual controls passed', ids.length)
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
