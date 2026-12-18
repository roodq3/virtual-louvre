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
    p.setDefaultTimeout(60000)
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
    await visit('?art=0')
    await p.waitForSelector('#target [data-do="art:0"]')
    await lock()
    const start = await yaw()
    await move(180, -33)
    await p.waitForFunction(
      (a) =>
        Number(document.querySelector('#dial').getAttribute('transform').split('(')[1].split(' ')[0]) <
        a - 20,
      start,
    )
    assert.ok(Math.abs((await yaw()) - start + (0.0021 * 180 * 180) / Math.PI) < 0.002)
    await move(-180, 33)
    await p.waitForFunction(
      (a) =>
        Math.abs(
          Number(document.querySelector('#dial').getAttribute('transform').split('(')[1].split(' ')[0]) - a,
        ) < 0.01,
      start,
    )
    await shot('aim')
    await p.mouse.down()
    await p.mouse.up()
    await p.waitForFunction(
      () => !document.pointerLockElement && document.querySelector('#stage img')?.naturalWidth > 1000,
    )
    await p.keyboard.press('Escape')
    await p.waitForSelector('#target [data-do="art:0"]')
    assert.ok(Math.abs((await yaw()) - start) < 0.01)
    console.log('Pointer lock, relative yaw, aiming, click inspection, release and Esc return passed.')
    await visit('?art=13')
    await lock()
    await p.keyboard.down('s')
    await p.waitForFunction(() => document.querySelector('.place')?.innerText.includes('701'))
    await p.keyboard.up('s')
    await shot('701')
    assert.ok(await p.evaluate(() => !!document.pointerLockElement))
    await p.keyboard.down('w')
    await p.waitForFunction(() => document.querySelector('.place')?.innerText.includes('711'))
    await p.keyboard.up('w')
    await p.waitForSelector('#dial[transform]', { state: 'attached' })
    assert.ok(Math.abs(Math.abs(await yaw()) - 180) < 0.01)
    console.log(
      'Walked from the reverse of the island to 701 and back through the central opening without a turn.',
    )
    await p.evaluate(() => document.exitPointerLock())
    await p.waitForSelector('#cross', { state: 'hidden' })
    await p.mouse.move(433, 343)
    await p.mouse.down()
    const a = await yaw()
    await p.mouse.move(543, 345)
    await p.mouse.up()
    await p.waitForFunction(
      (a) =>
        Number(document.querySelector('#dial').getAttribute('transform').split('(')[1].split(' ')[0]) < a - 8,
      a,
    )
    assert.deepEqual(errors, [])
    console.log('Unlocked mouse drag turns in the same direction.')
  } finally {
    await b.close()
  }
})()
