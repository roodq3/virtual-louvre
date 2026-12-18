const { chromium } = require('playwright-core')
const { readFileSync } = require('node:fs')
const assert = require('node:assert/strict')
async function verify() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage'],
  })
  try {
    const page = await browser.newPage({ offline: true, viewport: { width: 1320, height: 836 } })
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url())
    })
    await page.setContent(readFileSync('Louvre-633-study.html','utf8'))
    assert.equal(await page.locator('.tile').count(), 75)
    assert.equal(await page.locator('.pin').count(), 12)
    await page.waitForFunction(() => document.querySelector('#room').naturalWidth === 2200)
    if (process.env.NAQADA_PROOF) await page.screenshot({ path: process.env.NAQADA_PROOF, quality: 87 })
    const valid = await page.evaluate(async () => {
      const tiles = [...document.querySelectorAll('.tile')]
      for (const tile of tiles) {
        tile.click()
        const entry = data.items.find((w) => w.ark === tile.dataset.id)
        const img = document.querySelector('#large img')
        await img.decode()
        if (img.naturalWidth !== entry.size[0] || img.naturalHeight !== entry.size[1]) return false
        if (document.querySelector('#description').textContent !== entry.note[0]) return false
        if (document.querySelector('#source').href !== entry.url) return false
      }
      for (const pin of document.querySelectorAll('.pin')) {
        pin.click()
        const a = pin.getBoundingClientRect(),
          b = document.querySelector('#window').getBoundingClientRect()
        if (a.left < b.left || a.right > b.right || a.top < b.top || a.bottom > b.bottom) return false
        if (document.querySelector('.tile[aria-pressed=true]').dataset.id !== pin.dataset.id) return false
      }
      return true
    })
    assert.equal(valid, true)
    await page.fill('#query', 'e 11517')
    await page.click('#lang')
    assert.equal(await page.locator('h2').textContent(), 'Gebel el-Arak knife')
    assert.equal(await page.locator('.pin').count(), 1)
    await page.click('#large')
    await page.click('dialog img')
    assert.ok(await page.isVisible('dialog img.full'))
    await page.keyboard.press('Escape')
    await page.click('#zoom')
    await page.waitForFunction(() => document.querySelector('dialog img').naturalWidth === 2200)
    await page.click('#close')
    await page.fill('#query', '')
    await page.selectOption('#cabinet', '2')
    assert.equal(await page.locator('.tile').count(), 3)
    await page.keyboard.press('Tab')
    await page.click('#next')
    assert.equal(await page.locator('h2').innerText(), 'Four Canids Palette')
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 810 })
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    }
    await page.fill('#query', 'xyzxyz')
    assert.equal(await page.locator('.tile').count(), 0)
    assert.deepEqual(errors, [])
    console.log(
      '633: all 75 images decoded offline, 12 pins, ARKs, languages, details, search and zoom passed',
    )
  } finally {
    await browser.close()
  }
}
verify().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
