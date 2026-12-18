const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
;(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
  })
  try {
    const p = await b.newPage({ viewport: { width: 1200, height: 820 }, reducedMotion: 'reduce' })
    p.setDefaultTimeout(100000)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (e) => {
      if (e.type() === 'error') errors.push(e.text().slice(0, 120))
    })
    await p.goto(new URL('?case=336-7', process.env.URL || 'http://127.0.0.1:3000/').href)
    const count = async (n) =>
      p.waitForFunction((n) => document.querySelector('#arPages')?.innerText.startsWith(n + ' '), n)
    await count(64)
    assert.equal(await p.inputValue('#archiveBay'), '19')
    assert.equal(await p.inputValue('#archiveRoom'), '0_50')
    await p.keyboard.press('Escape')
    await p.waitForSelector('#target [data-do="archive:336-7"]')
    await p.keyboard.press('e')
    await count(64)
    for (const [ref, n] of [
      [1906, 1],
      [66, 2],
      [140, 4],
      [102, 4],
      [266, 1],
      [52, 62],
      ['', 138],
    ]) {
      await p.selectOption('#archiveBay', String(ref))
      await count(n)
    }
    await p.selectOption('#archiveAccess', 'walk')
    await count(13)
    await p.selectOption('#archiveAccess', 'local')
    await count(138)
    await p.fill('#archiveQuery', 'cl010372584')
    await count(1)
    await p.locator('#arRows .ar-row').first().click()
    const loaded = async (suffix) =>
      p.waitForFunction((suffix) => {
        const img = document.querySelector('#stage img')
        return img?.naturalWidth && img.src.endsWith(suffix)
      }, suffix)
    await loaded('/objects/cl010372584.jpg')
    assert.equal(await p.locator('.ar-views [data-do^="archivephoto:"]').count(), 3)
    assert.ok((await p.innerText('.ar-credit')).includes('© 2025'))
    await p.locator('.ar-views [data-do="archivephoto:2"]').click()
    await loaded('/views/cl010372584-2.jpg')
    assert.ok((await p.innerText('.ar-credit')).includes('© 2013'))
    assert.deepEqual(errors, [])
    console.log(
      '336: case 7 and E, all case totals, 13 in 3D, 138 offline and three views for N 1536 E passed.',
    )
  } finally {
    await b.close()
  }
})()
