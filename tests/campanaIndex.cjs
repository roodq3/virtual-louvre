const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const { resolve } = require('node:path')
const { readFileSync } = require('node:fs')

async function run() {
  const web = process.env.CAMPANA_SERVER
  const src = new URL('Louvre-Campana.html', web || 'https://offline.test/').href
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
  })
  try {
    const page = await browser.newPage({
      offline: !web,
      viewport: { width: 1380, height: 850 },
    })
    page.setDefaultTimeout(45000)
    const errors = []
    page.on('pageerror', (err) => errors.push(err.message))
    // Serve just the six local documents from memory. All external traffic stays offline.
    if (!web)
      await page.route('**/*', (route) => {
        const url = new URL(route.request().url())
        if (
          url.origin === 'https://offline.test' &&
          /^\/Louvre-(?:Campana|65[1-5]-study)\.html$/.test(url.pathname)
        )
          return route.fulfill({
            body: readFileSync(resolve(process.env.CAMPANA_DIR || '.', url.pathname.slice(1))),
            contentType: 'text/html; charset=utf-8',
          })
        errors.push(url.href)
        return route.abort()
      })
    await page.goto(src)
    assert.equal(await page.locator('.hall').count(), 5)
    assert.equal(await page.locator('.row').count(), 128)
    assert.equal(
      await page.evaluate(async () => {
        await Promise.all(Array.from(document.images, (img) => img.decode()))
        return new Set(Array.from(document.querySelectorAll('.row'), (a) => a.href)).size
      }),
      128,
    )
    if (process.env.DIRECTORY_PROOF) await page.screenshot({ path: process.env.DIRECTORY_PROOF })
    await page.fill('#q', 'MNC 495')
    assert.equal(await page.locator('.row').count(), 2)
    await page.click('#language')
    for (const [i, ark] of ['cl010250647', 'cl010383343'].entries()) {
      await page.locator('.row').nth(i).click()
      await page.waitForSelector('#directory')
      assert.equal(await page.locator('.tile[aria-pressed=true]').getAttribute('data-ark'), ark)
      assert.equal(await page.locator('html').getAttribute('lang'), 'en')
      assert.equal(await page.locator('#archive').isVisible(), true)
      await page.click('#directory')
      await page.waitForSelector('#q')
      assert.equal(await page.inputValue('#q'), 'MNC 495')
      assert.equal(await page.locator('.row').count(), 2)
      assert.equal(await page.locator('html').getAttribute('lang'), 'en')
    }
    await page.fill('#q', '无此项')
    assert.equal(await page.isVisible('#none'), true)
    await page.fill('#q', '')
    await page.click('#language')
    const records = [
      [651, 222],
      [652, 216],
      [653, 178],
      [654, 169],
      [655, 228],
    ]
    for (const [n, count] of records) {
      await page.fill('#q', String(n))
      const link = page.locator('.hall[href*="-' + n + '-"]')
      await link.click()
      await page.waitForSelector('#directory')
      assert.match(await page.innerText('h1'), new RegExp('^' + n))
      assert.equal(
        await page.getAttribute('#archive', 'href'),
        './?room=' + (291185 + n) + '&floor=1&archive=1',
      )
      if (web) {
        await page.click('#archive')
        await page.waitForSelector('#museum:not(.loading)')
        await page.waitForSelector('.ar-row')
        assert.ok((await page.innerText('#arPages')).includes(String(count)), String(n))
        await page.keyboard.press('Escape')
        await page.waitForSelector('.ar-row', { state: 'hidden' })
        console.log('3D room and catalogue checked', n, count)
        await page.goto(src)
      } else {
        await page.click('#directory')
        await page.waitForSelector('#q')
      }
    }
    await page.setViewportSize({ width: 390, height: 812 })
    await page.fill('#q', '')
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.fill('#q', '公羊头形')
    assert.equal(await page.locator('.row').count(), 1)
    await page.click('.row')
    await page.waitForSelector('aside h2')
    assert.equal(await page.innerText('aside h2'), '公羊头形油瓶')
    assert.deepEqual(errors, [])
    console.log(
      '128 unique links, inventory twins, retained query and language, five rooms, responsive navigation passed',
    )
  } finally {
    await browser.close()
  }
}
run().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
