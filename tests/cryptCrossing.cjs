const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
;(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
  })
  try {
    const p = await b.newPage({ viewport: { width: 1110, height: 750 }, reducedMotion: 'reduce' })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (e) => {
      if (e.type() === 'error') errors.push(e.text().slice(0, 380))
    })
    p.setDefaultTimeout(100000)
    const visit = async (q) => {
      await p.goto(new URL(q, process.env.URL || 'http://127.0.0.1:3000/').href)
      await p.waitForSelector('#museum:not(.loading)')
    }
    const lock = async () => {
      await p.locator('[data-do=fps]').click()
      await p.waitForFunction(() => document.pointerLockElement?.id === 'world')
      await p.waitForSelector('#cross')
    }
    const yaw = async () =>
      Number((await p.getAttribute('#dial[transform]', 'transform')).split('(')[1].split(' ')[0])
    const move = (x, y) =>
      p.evaluate(
        ([movementX, movementY]) =>
          document.dispatchEvent(new MouseEvent('mousemove', { movementX, movementY })),
        [x, y],
      )
    const shot = async (n) => {
      if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/' + n + '.jpg' })
    }

    await visit('?room=338&floor=0')
    assert.match(await p.innerText('#hud .location .place'), /0 层\s+338/)
    await lock()
    const entry = await yaw()
    await p.keyboard.down('w')
    try {
      await p.waitForFunction(() =>
        document.querySelector('#hud .location .place')?.innerText.includes('-1 层'),
      )
      assert.ok(await p.evaluate(() => !!document.pointerLockElement))
      assert.ok(Math.abs((await yaw()) - entry) < 0.01)
      await move(0, 77)
      await p.waitForSelector('#target [data-do="art:118"]')
    } finally {
      await p.keyboard.up('w')
    }
    await shot('sphinx')
    await p.keyboard.press('e')
    await p.waitForFunction(
      () => !document.pointerLockElement && document.querySelector('#stage img')?.naturalWidth === 3840,
    )
    assert.equal(await p.locator('.photo-select select option').count(), 12)
    await p.keyboard.press('Escape')
    await p.waitForSelector('#target [data-do="art:118"]')
    assert.ok(Math.abs((await yaw()) - entry) < 0.01)
    assert.deepEqual(errors, [])
    console.log(
      'Crossed on foot from 0_52 to -1_13 with pointer lock, kept heading, inspected N 23 and returned at the rail.',
    )
  } finally {
    await b.close()
  }
})()
