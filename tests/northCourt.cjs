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
  const url = new URL('?room=327', process.env.URL || 'http://127.0.0.1:3000/')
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
    if (process.env.COURT_PROOF)
      await p.screenshot({
        path: process.env.COURT_PROOF + '/' + n + '.jpg',
        quality: 93,
      })
    console.log(n, await p.locator('h1').first().innerText(), await p.locator('#target').textContent())
  }
  try {
    await p.goto(url.href, { waitUntil: 'domcontentloaded' })
    await snap('room327')
    const photos = async (names) => {
      await press('p')
      for (const name of names) {
        const sel = '.inplace img[src$="/' + name + '.jpg"]'
        await p.waitForFunction((s) => document.querySelector(s)?.naturalWidth > 0, sel)
      }
      await press('Escape')
    }
    await photos(['court327', 'stairs327', 'alcove327'])
    for (const id of [1878, 1879, 1880, 1881]) {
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
      assert.equal(count, [7, 16, 2, 7][id - 1878])

      if (id === 1881) {
        await views.selectOption('1')
        await p.waitForSelector('[data-do="arload"]')
      }
      const extra = [6, 15, 1, 5][id - 1878]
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
    await press('c')
    const count = async (n) =>
      p.waitForFunction((n) => document.querySelector('#arPages')?.innerText.startsWith(n + ' '), n)
    await count(165)
    await p.selectOption('#archiveBay', '14')
    await count(161)
    await p.selectOption('#archiveAccess', 'local')
    await count(161)
    for (const ark of ['cl010023884', 'cl010023886', 'cl010037980', 'cl010002660']) {
      await p.fill('#archiveQuery', ark)
      await count(1)
      await p.locator('.ar-row').first().click()
      await p.waitForFunction(
        (a) =>
          document.querySelector('#stage img')?.src.endsWith(a + '.jpg') &&
          document.querySelector('#stage img').naturalWidth > 0,
        ark,
      )
      assert.equal(
        await p.locator('.ar-intro').innerText(),
        require('../src/rooms/northCourt/northCourtNotes.json')[ark].description[0],
      )
      if (ark.startsWith('cl01002388')) assert.match(await p.locator('.artbody aside').innerText(), /未展出/)
      await press('Escape')
      await p.waitForSelector('#archiveQuery')
    }
    assert.deepEqual(errors, [])
    console.log(
      '327 gallery references, four E interactions, bilingual case readings, 165 offline entries and display status passed',
    )
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
