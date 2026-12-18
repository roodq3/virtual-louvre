// The fifth Carthage case has a catalogue but no trustworthy physical position.
const assert = require('node:assert/strict')
const { chromium } = require('playwright-core')
;(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
  })
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
    p.setDefaultTimeout(120000)
    const base = process.env.URL || 'http://127.0.0.1:3000/',
      errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.route('**/*', (r) => {
      if (
        r.request().url().startsWith(base) &&
        (!base.includes('.html') || r.request().isNavigationRequest())
      )
        return r.continue()
      errors.push(r.request().url().slice(0, 110))
      return r.abort()
    })
    const click = (s) => p.locator(s).first().click()
    const press = (k) => p.keyboard.press(k)
    const wait = (s) => p.waitForSelector(s)
    const capture = async (name) => {
      if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + name + '.jpg', quality: 92 })
    }
    await p.goto(base + '?case=233-5', { waitUntil: 'domcontentloaded' })
    const fifth = async () => {
      await wait('#arRows .ar-row')
      assert.equal(await p.locator('#arRows .ar-row').count(), 19)
      assert.equal(await p.locator('#arRows img').count(), 19)
      assert.equal(await p.inputValue('#archiveBay'), '1388')
      assert.equal(await p.locator('#arPages [data-do="case:233-5"]').count(), 0)
      await wait('#arPages [data-do="room:0_62"]')
    }
    await fifth()
    await capture('five')
    await click('#arRows .ar-row')
    await p.waitForFunction(() => {
      const i = document.querySelector('#stage img')
      return i && Math.max(i.naturalWidth, i.naturalHeight) >= 1500
    })
    await wait('aside [data-do="room:0_62"]')
    assert.ok((await p.innerText('.ar-intro')).length > 20)
    await press('Escape')
    await press('Escape')
    await wait('.place')
    assert.match(await p.innerText('.place'), /233/)
    await press('p')
    await click('[data-do="archive:233-5"]')
    await fifth()
    await press('Escape')
    await press('c')
    await wait('#arRows .ar-row')
    assert.match(await p.innerText('#arPages'), /^83 /)
    await p.locator('#archiveQuery').fill('椰枣树纹奉献碑')
    await p.waitForFunction(() => document.querySelectorAll('#arRows .ar-row').length === 1)
    await click('#arRows .ar-row')
    await wait('aside [data-do="case:cl010148111"]')
    assert.match(await p.innerText('aside'), /AO 23323/)
    await click('aside [data-do="case:cl010148111"]')
    await wait('#target [data-do="archive:spot-cl010148111"]')
    await press('e')
    await wait('#stage img')
    await click('.ar-tools [data-do=lang]')
    await click('[data-do="language:1"]')
    await p.waitForFunction(() => document.querySelector('aside h2')?.innerText.includes('date palm'))
    await p.waitForFunction(() => document.querySelector('#stage img')?.naturalHeight >= 1000)
    await capture('datepalm')
    await press('Escape')
    await wait('#target [data-do="archive:spot-cl010148111"]')
    await press('p')
    await click('.casepin[data-do="case:233-3-north"]')
    await wait('#target [data-do="archive:233-3-north"]')
    await press('e')
    await wait('#arPages [data-do="case:233-3-north"]')
    assert.equal(await p.inputValue('#archiveBay'), '1303')
    await click('#arPages [data-do="case:233-3-north"]')
    await wait('#target [data-do="archive:233-3-north"]')
    for (const [ark, name] of [
      ['cl010147807', 'profile'],
      ['cl010147899', 'gable'],
      ['cl010156249', 'amphora'],
    ]) {
      await press('p')
      const section = p.locator('details.vitrine').filter({ has: p.locator('[data-do="case:' + ark + '"]') })
      await section.locator('summary').click()
      const graphic = section.locator('svg g[data-do="case:' + ark + '"]')
      await graphic.scrollIntoViewIfNeeded()
      if (name === 'profile') {
        assert.equal(await section.locator('svg image').getAttribute('height'), '1760')
        await capture('guide')
      }
      if (name === 'gable') assert.equal(await section.locator('svg image').count(), 2)
      await graphic.click()
      await wait('#target [data-do="archive:spot-' + ark + '"]')
      await p.waitForTimeout(450)
      await capture(name)
      await press('e')
      await wait('.zoom:not([hidden])')
      await p.waitForFunction(() => {
        const i = document.querySelector('#stage img')
        return i && Math.max(i.naturalWidth, i.naturalHeight) >= 1500
      })
      assert.ok((await p.innerText('aside')).includes(ark))
      await press('Escape')
    }
    assert.deepEqual(errors, [])
    console.log(
      '83 objects, 19 catalogue-only entries, local images, bilingual search, shelf selection and return passed',
    )
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
