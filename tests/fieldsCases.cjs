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
    await p.goto(new URL('?case=333-1', process.env.URL || 'http://127.0.0.1:3000/').href)
    const count = async (n) =>
      p.waitForFunction((n) => document.querySelector('#arPages')?.innerText.startsWith(n + ' '), n)
    await count(5)
    assert.equal(await p.inputValue('#archiveBay'), '226')
    assert.equal(await p.inputValue('#archiveRoom'), '0_47')
    await p.keyboard.press('Escape')
    await p.waitForSelector('#target [data-do="archive:333-1"]')
    await p.keyboard.press('e')
    await count(5)
    for (const [ref, n] of [
      [205, 1],
      [17, 4],
      [32, 3],
      [219, 3],
      [261, 2],
      [235, 2],
      [97, 8],
      [214, 2],
      ['', 30],
    ]) {
      await p.selectOption('#archiveBay', String(ref))
      await count(n)
    }
    await p.selectOption('#archiveAccess', 'walk')
    await count(7)
    await p.selectOption('#archiveAccess', 'local')
    await count(30)
    await p.fill('#archiveQuery', 'cl010008682')
    await count(1)
    await p.locator('#arRows .ar-row').first().click()
    const loaded = async (suffix) =>
      p.waitForFunction((suffix) => {
        const img = document.querySelector('#stage img')
        return img?.naturalWidth && img.src.endsWith(suffix)
      }, suffix)
    await loaded('/objects/cl010008682.jpg')
    assert.equal(await p.locator('.ar-views [data-do^="archivephoto:"]').count(), 5)
    await p.locator('.ar-views [data-do="archivephoto:4"]').click()
    await loaded('/views/cl010008682-4.jpg')
    assert.ok((await p.innerText('.ar-credit')).includes('Musée du Louvre'))
    await p.keyboard.press('Escape')
    await p.keyboard.press('Escape')
    await p.keyboard.press('p')
    await p.locator('.placement-key [data-do="visit:1758"]').click()
    await p.waitForSelector('#target [data-do="art:1758"]')
    await p.keyboard.press('e')
    await p.locator('.art [data-do="archive:333-4"]').click()
    await count(3)
    assert.equal(await p.inputValue('#archiveBay'), '32')
    assert.deepEqual(errors, [])
    console.log(
      '333 case 1 and E, all cases, seven placements, 30 offline, E 3203 and both sections of E 3226 passed.',
    )
  } finally {
    await b.close()
  }
})()
