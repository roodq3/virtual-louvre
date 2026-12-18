const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
  })
  const p = await browser.newPage({
    viewport: { width: 1366, height: 820 },
    reducedMotion: 'reduce',
  })
  const url = new URL('?room=642', process.env.URL || 'http://127.0.0.1:3000/')
  const errors = []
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
    if (process.env.VERNET_PROOF)
      await p.screenshot({
        path: process.env.VERNET_PROOF + '/' + n + '.jpg',
        quality: 93,
      })
    console.log(n, await p.locator('h1').first().innerText(), await p.locator('#target').textContent())
  }
  try {
    await p.goto(url.href, { waitUntil: 'domcontentloaded' })
    await snap('room642')
    const photos = async (names) => {
      await press('p')
      for (const name of names) {
        const sel = '.inplace img[src$="/' + name + '.jpg"]'
        await p.waitForFunction((s) => document.querySelector(s)?.naturalWidth > 0, sel)
      }
      await press('Escape')
    }

    await photos(['vernet642', 'hall642', 'royal642', 'apis642'])
    await press('p')
    await p.locator('.inplace [data-do="archive:cl010009353"]').first().click()
    await p.waitForSelector('.ar-intro')
    assert.equal(await p.locator('aside [data-do^="visit:"]').count(), 0)
    await press('Escape')
    await press('Escape')
    const plates = require('../src/rooms/vernet/vernetViews.json')
    const ids = process.env.VERNET_IDS?.split(',').map(Number) || [
      1918, 1926, 1915, 1902, 1903, 1905, 1907, 1911, 1914, 1917, 1904, 1906, 1908, 1909, 1910, 1912, 1913,
      1916, 1919, 1920, 1921, 1922, 1923, 1924, 1925, 1927, 1928,
    ]
    for (const id of ids) {
      await p.locator('nav [data-do=list]').click()
      await p.locator('.tile[data-do="art:' + id + '"]').click()
      await p.locator('aside [data-do="visit:' + id + '"]').click()
      await snap('art' + id)
      await p.waitForSelector('#target [data-do="art:' + id + '"]')
      await press('e')
      await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth > 0)
      const work = require('../src/rooms/vernet/vernetArt.json').find((w) => w.id === id)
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
        if (!process.env.VERNET_IDS)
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
      p.waitForFunction(() => document.querySelector('#arPages')?.innerText.startsWith('151 '))
    await count()
    await p.selectOption('#archiveAccess', 'local')
    await count()
    await press('Escape')
    assert.deepEqual(errors, [])
    console.log(
      '642 reference views, historical amulet, local gallery and bilingual controls passed',
      ids.length,
    )
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
