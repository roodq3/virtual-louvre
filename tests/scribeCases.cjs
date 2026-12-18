const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
  })
  try {
    const p = await browser.newPage({ viewport: { width: 1220, height: 730 }, reducedMotion: 'reduce' })
    p.setDefaultTimeout(90000)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 140))
    })
    const url = new URL('?case=335-6', process.env.URL || 'http://127.0.0.1:3000/')
    await p.route('**/*', (route) => {
      if (new URL(route.request().url()).origin === url.origin) return route.continue()
      errors.push('Not local ' + route.request().url().slice(0, 98))
      return route.abort()
    })
    await p.goto(url.href, { waitUntil: 'domcontentloaded' })
    const count = async (n) =>
      p.waitForFunction((n) => document.querySelector('#arPages')?.innerText.startsWith(n + ' '), n)
    const key = (k) => p.keyboard.press(k)
    await count(33)
    assert.equal(await p.inputValue('#archiveBay'), '94')
    assert.equal(await p.inputValue('#archiveRoom'), '0_49')
    await key('Escape')
    await p.waitForSelector('#target [data-do="archive:335-6"]')
    await key('e')
    await count(33)
    const locations = await p.locator('#archiveBay option').allTextContents()
    assert.equal(new Set(locations).size, 10)
    for (const [ref, n] of [
      [125, 4],
      [86, 37],
      [91, 8],
      [4, 8],
      [2, 6],
      [0, 5],
      [55, 7],
      [269, 4],
      [94, 33],
      ['', 112],
    ]) {
      await p.selectOption('#archiveBay', String(ref))
      await count(n)
    }
    for (const [q, n] of [
      ['展柜 3.1', 8],
      ['case 3.2', 8],
      ['vitrine 3.3', 6],
      ['', 112],
    ]) {
      await p.fill('#archiveQuery', q)
      await count(n)
    }
    await p.selectOption('#archiveAccess', 'walk')
    await count(14)
    await p.selectOption('#archiveAccess', 'local')
    await count(112)
    const loaded = async (suffix) =>
      p.waitForFunction((s) => {
        const im = document.querySelector('#stage img')
        return im?.naturalWidth > 0 && im.src.endsWith(s)
      }, suffix)
    for (const [a, n] of [
      ['cl010007834', 6],
      ['cl010004408', 9],
    ]) {
      await p.fill('#archiveQuery', a)
      await count(1)
      await p.locator('#arRows .ar-row').first().click()
      await loaded('/objects/' + a + '.jpg')
      const selector = p.locator('.ar-views button')
      assert.equal(await selector.count(), n)
      for (let i = 1; i < n; i++) {
        await selector.nth(i).click()
        await loaded('/views/' + a + '-' + i + '.jpg')
      }
      await key('Escape')
      await p.waitForSelector('#archiveQuery')
    }
    await key('Escape')
    await key('p')
    const album = p.locator('.inplace:has(img[src$="/writing335.jpg"])')
    await album.first().waitFor()
    const frames = await album.evaluateAll((areas) =>
      areas.map((frame) => {
        const r = frame.getBoundingClientRect()
        return [...frame.querySelectorAll('button')].map((btn) => {
          const b = btn.getBoundingClientRect()
          return { id: btn.dataset.do, x: b.x - r.x, y: b.y - r.y, d: b.width, w: r.width, h: r.height }
        })
      }),
    )
    assert.deepEqual(
      frames.map((f) => f.length),
      [1, 7, 2, 4],
    )
    assert.deepEqual(
      frames
        .flat()
        .map((b) => b.id)
        .sort(),
      Array.from({ length: 14 }, (_, i) => 'art:' + (1760 + i)),
    )
    for (const list of frames)
      for (const [i, { id, x, y, d, w, h }] of list.entries()) {
        assert.ok(x >= 0 && y >= 0 && x + d <= w && y + d <= h, id + ' in frame')
        for (const b of list.slice(i + 1))
          assert.ok(Math.hypot(x - b.x, y - b.y) >= d - 0.5, id + ' overlaps ' + b.id)
      }
    await p.locator('.placement-key [data-do="visit:1760"]').click()
    await p.waitForSelector('#target [data-do="art:1760"]')
    await key('e')
    await loaded('/art/1760.jpg')
    await key('Escape')
    await p.waitForSelector('#target [data-do="art:1760"]')
    assert.deepEqual(errors, [])
    console.log(
      '335: nine case references, three separate 3.x searches, 14 selections, 112 offline, new cover, historical plates, E and return passed',
    )
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
