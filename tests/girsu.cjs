// Follow the gallery route, open both stele faces and inspect four case objects with external access blocked.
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
    await p.goto(base + '?room=236', { waitUntil: 'domcontentloaded' })
    await wait('#museum:not(.loading)')
    await wait('#target')
    await shot('entrance')
    await key('e')
    await see('660.jpg', 968)
    assert.match(await p.innerText('aside h2'), /秃鹫碑/)
    await shot('stele')
    await click('[data-do=flip]')
    await see('660r.jpg', 995)
    await shot('reverse')
    await key('Escape')
    await key('c')
    await wait('.ar-row')
    assert.match(await p.innerText('#arPages'), /^239 /)
    const query = async (q) => {
      await p.locator('#archiveQuery').fill(q)
      await p.waitForFunction(
        (inv) =>
          document.querySelectorAll('.ar-row').length === 1 &&
          document.querySelector('.ar-number')?.textContent.includes(inv),
        q.endsWith('794') ? 'AO 50' : 'MNB 1418',
      )
      await click('.ar-row')
    }
    await shot('catalogue')
    await query('cl010121794')
    await see('660.jpg', 968)
    assert.equal(await p.locator('.ar-views button').count(), 20)
    await click('[data-do="archivephoto:19"]')
    await see('cl010121794-19.jpg')
    await shot('twenty')
    await key('Escape')
    await query('cl010171542')
    await see('cl010171542.jpg')
    assert.equal(await p.locator('aside [data-do^="case:"]').count(), 0)
    assert.equal(await p.locator('.ar-views button').count(), 3)
    await key('Escape')
    await key('Escape')
    console.log('Two faces, twenty local views, room-only socket and 239 records passed')
    for (const [ark, caption] of [
      ['cl010169540', 'byre'],
      ['cl010120683', 'barley'],
      ['cl010159622', 'brick'],
      ['cl010120706', 'silver'],
    ]) {
      await key('p')
      const section = p.locator('details.vitrine').filter({ has: p.locator('[data-do="case:' + ark + '"]') })
      await section.locator('summary').click()
      const g = section.locator('svg g[data-do="case:' + ark + '"]')
      await g.scrollIntoViewIfNeeded()
      if (caption === 'barley') await shot('pins')
      await g.click()
      const target = '#target [data-do="archive:spot-' + ark + '"]'
      await wait(target)
      await shot(caption + '-scene')
      await key('e')
      await see(ark + '.jpg')
      await shot(caption)
      await key('Escape')
      await wait(target)
      console.log(caption, ark, 'returned to object')
    }
    assert.deepEqual(errors, [])
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
