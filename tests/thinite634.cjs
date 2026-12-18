const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')

async function test() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage'],
  })
  try {
    const page = await browser.newPage({ offline: true, viewport: { width: 1320, height: 840 } })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url())
    })
    await page.setContent(readFileSync('Louvre-634-study.html', 'utf8'))
    await page.waitForFunction(() => document.querySelector('#photo').naturalWidth === 2200)
    assert.equal(await page.locator('.pin').count(), 3)
    assert.equal(await page.locator('.tile').count(), 42)
    if (process.env.THINITE_PROOF) await page.screenshot({ path: process.env.THINITE_PROOF, quality: 88 })
    const results = await page.evaluate(async () => {
      const articles = []
      let pictures = 0
      const node = (s) => document.querySelector(s)
      for (const tile of document.querySelectorAll('.tile')) {
        tile.click()
        const obj = data.items.find((w) => w.ark === tile.dataset.ark)
        if (node('#source').href !== obj.url || node('#reading').textContent !== obj.note[0]) return false
        for (const [i, photo] of obj.images.entries()) {
          if (obj.images.length > 1) node('#angles').children[i].click()
          const img = node('#large img')
          await img.decode()
          if (
            img.naturalWidth !== photo.width ||
            img.naturalHeight !== photo.height ||
            img.src !== photo.data
          )
            return false
          if (!node('#rights').textContent.includes(photo.credit)) return false
          pictures++
        }
        articles.push(obj.ark)
      }
      return [new Set(articles).size, pictures]
    })
    assert.deepEqual(results, [42, 104])
    await page.click('.pin:not([data-ark])')
    assert.equal(await page.locator('.tile').count(), 15)
    await page.click('.pin[data-ark="cl010017400"]')
    assert.match(await page.textContent('#meta'), /E 27157/)
    await page.click('.pin[data-ark="cl010012035"]')
    assert.match(await page.textContent('#meta'), /E 11007/)
    await page.click('#angles button:nth-child(3)')
    await page.click('#language')
    assert.equal(await page.textContent('h2'), 'Stele of King Djet')
    assert.equal(await page.getAttribute('#angles button:nth-child(3)', 'aria-pressed'), 'true')
    await page.click('#large')
    await page.click('dialog img')
    assert.equal(await page.locator('dialog img.native').count(), 1)
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('dialog[open]').count(), 0)
    await page.selectOption('#cases', '3')
    await page.fill('#search', 'af9149')
    assert.equal(await page.locator('.tile').count(), 1)
    assert.equal(await page.locator('#angles button').count(), 5)
    await page.fill('#search', 'no such work')
    assert.equal(await page.locator('aside').isVisible(), false)
    await page.fill('#search', '')
    assert.equal(await page.locator('.tile').count(), 23)
    await page.selectOption('#cases', '-1')
    assert.equal(await page.locator('.tile').count(), 2)
    await page.setViewportSize({ width: 390, height: 812 })
    await page.click('#language')
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    assert.deepEqual(errors, [])
    console.log(
      '634 offline study: 42 objects, 104 views, 2 pins, case lookup, zoom and two languages passed',
    )
  } finally {
    await browser.close()
  }
}
test().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
