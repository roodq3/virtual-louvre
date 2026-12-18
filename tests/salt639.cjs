const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')

async function test() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage'],
  })
  try {
    const page = await browser.newPage({ offline: true, viewport: { width: 1320, height: 840 } })
    page.setDefaultTimeout(60000)
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url())
    })
    await page.setContent(
      require('node:fs').readFileSync(process.env.SALT_GUIDE || 'Louvre-639-study.html', 'utf8'),
      { timeout: 120000 },
    )
    await page.waitForFunction(() => document.querySelector('#photo').naturalWidth === 2200)
    assert.equal(await page.locator('.pin').count(), 5)
    assert.equal(await page.locator('.tile').count(), 61)
    if (process.env.SALT_PROOF) await page.screenshot({ path: process.env.SALT_PROOF, quality: 88 })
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
          if (img.naturalWidth !== photo.width || img.naturalHeight !== photo.height || img.src !== photo.data)
            return false
          if (!node('#rights').textContent.includes(photo.credit)) return false
          pictures++
        }
        articles.push(obj.ark)
      }
      return [new Set(articles).size, pictures]
    })
    assert.deepEqual(results, [61, 102])
    await page.click('#language')
    const translations = await page.evaluate(() => {
      const seen = new Set()
      for (const tile of document.querySelectorAll('.tile')) {
        tile.click()
        const obj = data.items.find((w) => w.ark === tile.dataset.ark)
        if (document.querySelector('h2').textContent !== obj.title[1]) return false
        if (document.querySelector('#reading').textContent !== obj.note[1]) return false
        seen.add(obj.ark)
      }
      return seen.size
    })
    assert.equal(translations, 61)
    await page.click('#language')
    for (const item of await page.evaluate(() =>
      data.items.filter((x) => data.points.some((p) => p.ark === x.ark)).map(({ ark, inv }) => ({ ark, inv })),
    )) {
      await page.click('.pin[data-ark="' + item.ark + '"]')
      assert.ok((await page.innerText('#meta')).includes(item.inv))
    }
    await page.click('.pin[data-ark="cl010007316"]')
    assert.match(await page.textContent('#meta'), /N 2289/)
    await page.click('#angles button:nth-child(3)')
    await page.click('#language')
    assert.equal(await page.textContent('h2'), 'The Salt Head')
    assert.equal(await page.getAttribute('#angles button:nth-child(3)', 'aria-pressed'), 'true')
    await page.click('#large')
    await page.click('dialog img')
    assert.equal(await page.locator('dialog img.native').count(), 1)
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('dialog[open]').count(), 0)
    await page.selectOption('#cases', '-1')
    assert.equal(await page.locator('.tile').count(), 55)
    assert.match(await page.locator('#cases option:checked').innerText(), /ge 1/)
    await page.fill('#search', 'E25481')
    assert.equal(await page.locator('.tile').count(), 1)
    await page.click('.tile')
    assert.match(await page.textContent('#reading'), /baboons/)
    await page.fill('#search', '')
    await page.selectOption('#cases', '1')
    await page.fill('#search', 'N2289')
    assert.equal(await page.locator('.tile').count(), 1)
    assert.equal(await page.locator('#angles button').count(), 32)
    await page.fill('#search', 'no such work')
    assert.equal(await page.locator('aside').isVisible(), false)
    await page.fill('#search', '')
    assert.equal(await page.locator('.tile').count(), 1)
    await page.selectOption('#cases', '3')
    assert.equal(await page.locator('.tile').count(), 5)
    for (const inv of ['E3028']) {
      await page.fill('#search', inv)
      assert.equal(await page.getAttribute('.tile', 'data-ark'), 'cl010013444')
    }
    await page.fill('#search', '')
    await page.setViewportSize({ width: 390, height: 812 })
    await page.click('#language')
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    for (const k of await page.evaluate(() => data.points.map((p) => p.ark))) {
      await page.click('.pin[data-ark="' + k + '"]')
      assert.equal(await page.getAttribute('.tile[aria-pressed="true"]', 'data-ark'), k)
    }
    assert.deepEqual(errors, [])
    console.log('639 offline study, 61 objects, 102 views, 5 pins, case lookup, zoom and two languages passed')
  } finally {
    await browser.close()
  }
}
test().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
