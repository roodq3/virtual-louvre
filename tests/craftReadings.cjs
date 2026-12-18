const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const entries = require('../src/rooms/crafts/craftReadings.json')
;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
  })
  try {
    const page = await browser.newPage({ viewport: { width: 1250, height: 760 }, reducedMotion: 'reduce' })
    page.setDefaultTimeout(60000)
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    const url = new URL('?case=334-11', process.env.URL || 'http://127.0.0.1:3000/')
    await page.route('**/*', (route) => {
      if (new URL(route.request().url()).origin === url.origin) return route.continue()
      errors.push(route.request().url())
      return route.abort()
    })
    await page.goto(url.href, { waitUntil: 'domcontentloaded' })
    const count = (n) =>
      page.waitForFunction((n) => document.querySelector('#arPages')?.innerText.startsWith(n + ' '), n)
    await count(259)
    assert.equal(await page.inputValue('#archiveBay'), '60')
    assert.equal(await page.inputValue('#archiveRoom'), '0_48')
    for (const ark of ['cl010031211', 'cl010013247', 'cl010011344']) {
      const entry = entries[ark]
      await page.fill('#archiveQuery', entry.title[0])
      await count(1)
      await page.locator('.ar-row').click()
      await page.waitForSelector('.ar-intro')
      assert.equal(await page.innerText('.ar-intro'), entry.description[0])
      assert.equal(await page.locator('[data-do="arload"]').count(), 1)
      assert.equal(await page.locator('.ar-actions [data-do^="case:"]').count(), 0)
      if (entry.images) {
        assert.equal(await page.locator('.ar-views button').count(), 2)
        await page.locator('.ar-views button').last().click()
        await page.waitForFunction(
          (s) => document.querySelector('.ar-credit')?.innerText.includes(s),
          entry.images[0].credit,
        )
      }
      await page.keyboard.press('Escape')
      await page.waitForSelector('#archiveQuery')
      await page.fill('#archiveQuery', '')
      await count(259)
    }
    for (const [ref, n] of [
      [113, 14],
      [83, 8],
      [128, 15],
      [126, 20],
    ]) {
      await page.selectOption('#archiveBay', String(ref))
      await count(n)
    }
    assert.deepEqual(errors, [])
    console.log(
      '334 bilingual archive links, Chinese title searches, credits and no external image requests passed',
    )
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
