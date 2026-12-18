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
  const url = new URL('?room=325', process.env.URL || 'http://127.0.0.1:3000/')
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
  p.setDefaultTimeout(45000)
  const press = (k) => p.keyboard.press(k)
  const snap = async (n) => {
    await p.waitForSelector('#museum:not(.loading)')
    await p.waitForTimeout(1420)
    if (process.env.CHAPEL_PROOF)
      await p.screenshot({
        path: process.env.CHAPEL_PROOF + '/' + n + '.jpg',
        quality: 93,
      })
    console.log(n, await p.locator('h1').first().innerText(), await p.locator('#target').textContent())
  }
  try {
    await p.goto(url.href, { waitUntil: 'domcontentloaded' })
    await snap('room325')
    const photos = async (names) => {
      await press('p')
      for (const name of names) {
        const sel = '.inplace img[src$="/' + name + '.jpg"]'
        await p.waitForFunction((s) => document.querySelector(s)?.naturalWidth > 0, sel)
      }
      await press('Escape')
    }
    await photos(['chapels325', 'ancestors325'])
    for (const id of [1874, 1875, 1876, 1877]) {
      if (id === 1877) {
        await press('m')
        await p.fill('#query', '328')
        await p.locator('#results button').first().click()
        await snap('room328')
        await photos(['court328'])
      }
      await p.locator('nav [data-do=list]').click()
      await p.locator('.tile[data-do="art:' + id + '"]').click()
      await p.locator('aside [data-do="visit:' + id + '"]').click()
      await snap('art' + id)
      await p.waitForSelector('#target [data-do="art:' + id + '"]')
      await press('e')
      await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth >= 900)
      assert.ok((await p.locator('.essay').first().innerText()).length > 40)
      await p.locator('aside [data-do^="archive:cl"]').click()
      const views = p.locator('.ar-views select')
      await views.waitFor()
      const count = await views.locator('option').count()
      console.log(id, count, 'plates')
      assert.equal(count, [25, 5, 76, 3][id - 1874])
      if (id !== 1877) {
        await views.selectOption('1')
        await p.waitForSelector('[data-do="arload"]')
      }
      const extra = [0, 1, 3, 2][id - 1874]
      for (let j = count - extra; j < count; j++) {
        await views.selectOption(String(j))
        await p.waitForFunction(
          () =>
            document.querySelector('#stage img')?.naturalWidth > 0 &&
            document.querySelector('#stage img').src.includes('/views/'),
        )
      }
      await press('Escape')
      await p.waitForSelector('#arRows .ar-row')
      await press('Escape')
      await p.waitForSelector('#target [data-do="art:' + id + '"]')
    }
    await press('m')
    await p.fill('#query', '325')
    await p.locator('#results button').first().click()
    await p.waitForFunction(() => document.querySelector('#hud .location')?.innerText.includes('325'))
    await press('c')
    await p.selectOption('#archiveBay', '223')
    await p.waitForFunction(() => document.querySelector('#arPages')?.innerText.startsWith('2 '))
    let total = 0
    for (let j = 0; j < 2; j++) {
      await p.locator('#arRows .ar-row').nth(j).click()
      await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth > 0)
      total += await p.locator('.ar-views button').count()
      await press('Escape')
    }
    assert.equal(total, 11)
    assert.deepEqual(errors, [])
    console.log(
      '325 and 328 passages, gallery photos, four E interactions, 120 museum image entries and six local readings passed',
    )
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
