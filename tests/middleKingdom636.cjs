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
    page.setDefaultTimeout(30000)
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url())
    })
    await page.setContent(readFileSync('Louvre-636-study.html', 'utf8'), { timeout: 120000 })
    await page.waitForFunction(() => document.querySelector('#photo').naturalWidth === 2200)
    assert.equal(await page.locator('.pin').count(), 13)
    assert.equal(await page.locator('.tile').count(), 20)
    if (process.env.MIDDLE_PROOF) await page.screenshot({ path: process.env.MIDDLE_PROOF, quality: 88 })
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
    assert.deepEqual(results, [20, 126])
    for (const item of await page.evaluate(() =>
      data.items
        .filter((x) => data.points.some((p) => p.ark === x.ark))
        .map(({ ark, inv }) => ({ ark, inv })),
    )) {
      await page.click('.pin[data-ark="' + item.ark + '"]')
      assert.ok((await page.innerText('#meta')).includes(item.inv))
    }
    await page.click('.pin[data-ark="cl010017679"]')
    assert.match(await page.textContent('#meta'), /E 10299/)
    await page.click('#angles button:nth-child(3)')
    await page.click('#language')
    assert.equal(await page.textContent('h2'), 'Head of a king wearing the nemes')
    assert.equal(await page.getAttribute('#angles button:nth-child(3)', 'aria-pressed'), 'true')
    await page.click('#large')
    await page.click('dialog img')
    assert.equal(await page.locator('dialog img.native').count(), 1)
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('dialog[open]').count(), 0)
    await page.selectOption('#cases', '8')
    await page.fill('#search', 'E11937')
    assert.equal(await page.locator('.tile').count(), 1)
    assert.equal(await page.locator('#angles button').count(), 3)
    await page.fill('#search', 'no such work')
    assert.equal(await page.locator('aside').isVisible(), false)
    await page.fill('#search', '')
    assert.equal(await page.locator('.tile').count(), 1)
    await page.selectOption('#cases', '2')
    assert.equal(await page.locator('.tile').count(), 7)
    await page.setViewportSize({ width: 390, height: 812 })
    await page.click('#language')
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    for (const k of [
      'cl010004690',
      'cl010011896',
      'cl010006751',
      'cl010005698',
      'cl010010164',
      'cl010010139',
      'cl010036572',
      'cl010009688',
    ]) {
      await page.click('.pin[data-ark="' + k + '"]')
      assert.equal(await page.getAttribute('.tile[aria-pressed="true"]', 'data-ark'), k)
    }
    assert.deepEqual(errors, [])
    console.log(
      '636 offline study, 20 objects, 126 views, 13 pins, case lookup, zoom and two languages passed',
    )
  } finally {
    await browser.close()
  }
}
test().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
