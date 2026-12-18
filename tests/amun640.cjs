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
      require('node:fs').readFileSync(process.env.AMUN_GUIDE || 'Louvre-640-study.html', 'utf8'),
      { timeout: 120000 },
    )
    await page.waitForFunction(() => document.querySelector('#photo').naturalWidth === 2200)
    assert.equal(await page.locator('.pin').count(), 10)
    assert.equal(await page.locator('.tile').count(), 21)
    for (const width of [820, 1024, 1320]) {
      await page.setViewportSize({ width, height: 840 })
      const positions = await page.evaluate(() => {
        const edge = (s) => document.querySelector(s).getBoundingClientRect()
        const pins = Array.from(document.querySelectorAll('.pin'), (node) => node.getBoundingClientRect())
        return {
          separate: edge('#photo').right <= edge('aside').left,
          full: edge('#photo').right <= edge('article').right + 1,
          overlap: pins.some((a, i) =>
            pins.slice(i + 1).some((b) => Math.hypot(a.x - b.x, a.y - b.y) < a.width),
          ),
        }
      })
      assert.deepEqual(positions, { separate: true, full: true, overlap: false }, String(width))
    }
    if (process.env.AMUN_PROOF) await page.screenshot({ path: process.env.AMUN_PROOF, quality: 88 })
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
    assert.deepEqual(results, [21, 21])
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
    assert.equal(translations, 21)
    await page.click('#language')
    for (const item of await page.evaluate(() =>
      data.items.filter((x) => data.points.some((p) => p.ark === x.ark)).map(({ ark, inv }) => ({ ark, inv })),
    )) {
      await page.click('.pin[data-ark="' + item.ark + '"]')
      assert.ok((await page.innerText('#meta')).includes(item.inv))
    }
    await page.click('.pin[data-ark="cl010009969"]')
    assert.match(await page.textContent('#meta'), /E 11609/)
    await page.click('#language')
    assert.equal(await page.textContent('h2'), 'Amun and Tutankhamun')
    await page.click('#large')
    await page.click('dialog img')
    assert.equal(await page.locator('dialog img.native').count(), 1)
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('dialog[open]').count(), 0)
    for (const [section, n] of [
      [0, 3],
      [4, 1],
      [5, 3],
      [6, 1],
      [7, 3],
      [8, 3],
      [-2, 6],
      [-3, 1],
    ]) {
      await page.selectOption('#cases', String(section))
      assert.equal(await page.locator('.tile').count(), n)
    }
    await page.fill('#search', 'INV6694')
    assert.equal(await page.locator('.tile').count(), 1)
    assert.match(await page.textContent('#reading'), /Jean Dubois/)
    await page.fill('#search', 'no such work')
    assert.equal(await page.locator('aside').isVisible(), false)
    await page.fill('#search', '')
    await page.selectOption('#cases', '8')
    await page.fill('#search', 'N209')
    assert.equal(await page.getAttribute('.tile', 'data-ark'), 'cl010022054')
    await page.fill('#search', '')
    await page.setViewportSize({ width: 390, height: 812 })
    await page.click('#language')
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    for (const k of await page.evaluate(() => data.points.map((p) => p.ark))) {
      await page.click('.pin[data-ark="' + k + '"]')
      assert.equal(await page.getAttribute('.tile[aria-pressed="true"]', 'data-ark'), k)
    }
    assert.deepEqual(errors, [])
    console.log('640 offline study, 21 objects, 21 views, 10 pins, case lookup, zoom and two languages passed')
  } finally {
    await browser.close()
  }
}
test().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
