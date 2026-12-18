// No external requests. Verify the long image sequence, shelf positions and a record known only to room.
const assert = require('node:assert/strict')
const { chromium } = require('playwright-core')
;(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
  })
  try {
    const base = process.env.URL || 'http://127.0.0.1:3000/',
      errors = []
    const p = await b.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
    p.setDefaultTimeout(90000)
    p.on('pageerror', (e) => errors.push(e.message))
    await p.route('**/*', (r) => {
      const q = r.request()
      if (q.url().startsWith(base) && (!base.includes('.html') || q.isNavigationRequest()))
        return r.continue()
      errors.push(q.url().slice(0, 160))
      return r.abort()
    })
    const wait = (s) => p.waitForSelector(s),
      click = (s) => p.locator(s).first().click(),
      key = (k) => p.keyboard.press(k)
    const shot = async (name) => {
      if (process.env.SHOT) {
        await p.waitForTimeout(420)
        await p.screenshot({ path: process.env.SHOT + name + '.jpg', quality: 94 })
      }
    }
    const see = async (path, w = 1) =>
      p.waitForFunction(
        ([path, w]) => {
          const im = document.querySelector('#stage img')
          return im?.src.endsWith(path) && im.naturalWidth >= w
        },
        [path, w],
      )
    await p.goto(base + '?room=235&archive=1', { waitUntil: 'domcontentloaded' })
    await wait('.ar-row')
    assert.match(await p.innerText('#arPages'), /^63 /)
    await p.locator('#archiveQuery').fill('穿三层簇绒裙的祈祷者')
    await p.waitForFunction(() => document.querySelectorAll('.ar-row').length === 1)
    await click('.ar-row')
    await see('cl010121507.jpg')
    assert.equal(await p.locator('.ar-views button').count(), 15)
    assert.equal(await p.locator('aside [data-do^="case:"]').count(), 0)
    await click('[data-do="archivephoto:14"]')
    await see('cl010121507-14.jpg')
    await shot('fifteen')
    console.log('All 15 views offered for AO 9060, last local view decoded')
    await key('Escape')
    await key('Escape')
    await wait('#museum:not(.loading)')
    await wait('.place')
    await shot('entrance')
    for (const [ark, c, caption] of [
      ['cl010121586', '235-8', 'bull'],
      ['cl010155654', '235-8', 'face'],
      ['cl010121585', '235-8', 'ram'],
      ['cl010155636', '235-9', 'guide'],
      ['cl010143531', '235-9', 'seal'],
    ]) {
      await key('p')
      const section = p.locator('details.vitrine').filter({ has: p.locator('[data-do="case:' + ark + '"]') })
      await section.locator('summary').click()
      const g = section.locator('svg g[data-do="case:' + ark + '"]')
      await g.scrollIntoViewIfNeeded()
      if (caption === 'guide') await shot('pins')
      await g.click()
      const target = '#target [data-do="archive:spot-' + ark + '"]'
      await wait(target)
      if (caption === 'guide' || caption === 'bull') await shot(caption)
      await key('e')
      await see(ark + '.jpg')
      if (caption === 'guide') {
        await click('[data-do="archivephoto:2"]')
        await see('sumer-guide.jpg', 3456)
        await click('.ar-tools [data-do=lang]')
        await click('[data-do="language:1"]')
        await see('sumer-guide.jpg', 3456)
        assert.match(await p.innerText('aside h2'), /Double rein guide/)
        await shot('side')
      }
      if (caption === 'seal') {
        await click('[data-do="archivephoto:1"]')
        await see('sumer-9.jpg', 3226)
        await shot('stamp')
      }
      await key('Escape')
      await wait(target)
      console.log(c, ark, caption)
    }
    assert.deepEqual(errors, [])
    console.log('63 works, shelf markers, two supplementary sources and room-only record passed offline')
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
