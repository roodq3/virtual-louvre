const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
;(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
  })
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 810 }, reducedMotion: 'reduce' })
    const errors = []
    const press = (k) => p.keyboard.press(k)
    const click = (s) => p.locator(s).first().click()
    const open = async (query) => {
      await p.goto(new URL('?' + query, process.env.URL || 'http://127.0.0.1:3000/').href)
      await p.waitForSelector('#museum:not(.loading)')
    }
    const check = async (k) => {
      await p.waitForTimeout(640)
      assert.doesNotMatch(
        await p.innerText('body'),
        /±|误差|估算|代模|近似建模|未核实|挂位|推断|模型位置|快照|修订日期|跨层空间|陈列依据|placement evidence|display reference|allow ±|estimated positions|approximate plan|Historical snapshot|modelled|snapshot|unmapped/i,
      )
      if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + k + '.jpg', quality: 92 })
      console.log('Visitor copy checked', k)
    }
    p.on('pageerror', (e) => {
      errors.push(e.message)
      console.log(e.message)
    })
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 140))
    })
    p.setDefaultTimeout(60000)
    await open('room=707')
    await check('707')
    await press('p')
    await p.waitForSelector('.placement')
    await check('roomPhoto')
    await click('.placement-key [data-do="visit:534"]')
    await p.waitForSelector('#target button[data-do="art:534"]')
    await check('ceiling')
    await press('e')
    await p.waitForSelector('.essay')
    await check('essay')
    await click('.art [data-do=lang]')
    await click('[data-do="language:1"]')
    assert.match(await p.innerText('.art h2'), /Triumph/)
    await check('english')
    await press('Escape')
    await press('c')
    await p.waitForSelector('.ar-row')
    await check('archive')
    assert.equal(await p.locator('.ar-row').count(), 5)
    await click('.ar-row')
    await p.waitForSelector('.ar-intro')
    await check('record')
    await press('Escape')
    await press('Escape')
    await click('nav [data-do=help]')
    await check('help')
    await press('Escape')
    await press('p')
    await click('.placement-key [data-do="visit:532"]')
    await p.waitForSelector('#target button[data-do="art:532"]')
    await check('reverse')
    await open('ark=cl010060953')
    await p.waitForSelector('.ar-intro')
    await check('ark')
    assert.match(await p.innerText('.archive aside'), /805 × 348 cm/)
    await click('.ar-actions [data-do="visit:534"]')
    await p.waitForSelector('#target button[data-do="art:534"]')
    await open('room=635&archive=1')
    await p.waitForSelector('.ar-row')
    assert.match(await p.innerText('#arPages'), /250 records/)
    assert.deepEqual(errors, [])
    console.log('Visitor pages, room 707, direct room and ARK links passed')
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
