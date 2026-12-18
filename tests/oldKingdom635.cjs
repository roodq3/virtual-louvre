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
    await page.setContent(readFileSync('Louvre-635-study.html', 'utf8'))
    await page.waitForFunction(() => document.querySelector('#photo').naturalWidth === 2200)
    assert.equal(await page.locator('.pin').count(), 7)
    assert.equal(await page.locator('.tile').count(), 63)
    if (process.env.KINGDOM_PROOF) await page.screenshot({ path: process.env.KINGDOM_PROOF, quality: 88 })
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
    assert.deepEqual(results, [63, 106])
    for (const item of await page.evaluate(() =>
      data.items
        .filter((x) => data.points.some((p) => p.ark === x.ark))
        .map(({ ark, inv }) => ({ ark, inv })),
    )) {
      await page.click('.pin[data-ark="' + item.ark + '"]')
      assert.ok((await page.innerText('#meta')).includes(item.inv))
    }
    await page.click('.pin[data-ark="cl010006582"]')
    assert.match(await page.textContent('#meta'), /E 3023/)
    await page.click('#angles button:nth-child(3)')
    await page.click('#language')
    assert.equal(await page.textContent('h2'), 'The Seated Scribe')
    assert.equal(await page.getAttribute('#angles button:nth-child(3)', 'aria-pressed'), 'true')
    await page.click('#large')
    await page.click('dialog img')
    assert.equal(await page.locator('dialog img.native').count(), 1)
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('dialog[open]').count(), 0)
    await page.selectOption('#cases', '8')
    await page.fill('#search', 'N45')
    assert.equal(await page.locator('.tile').count(), 1)
    assert.equal(await page.locator('#angles button').count(), 5)
    await page.fill('#search', 'no such work')
    assert.equal(await page.locator('aside').isVisible(), false)
    await page.fill('#search', '')
    assert.equal(await page.locator('.tile').count(), 4)
    await page.selectOption('#cases', '14')
    assert.equal(await page.locator('.tile').count(), 1)
    await page.setViewportSize({ width: 390, height: 812 })
    await page.click('#language')
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    for (const k of ['cl010010190', 'cl010007882', 'cl010010060', 'cl010010167']) {
      await page.click('.pin[data-ark="' + k + '"]')
      assert.equal(await page.getAttribute('.tile[aria-pressed="true"]', 'data-ark'), k)
    }
    assert.deepEqual(errors, [])
    console.log(
      '635 offline study, 63 objects, 106 views, 7 pins, case lookup, zoom and two languages passed',
    )
  } finally {
    await browser.close()
  }
}
test().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
