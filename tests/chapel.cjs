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

    await visit('?art=1759')
    await lock()
    const facing = await yaw()
    // Accumulate motion time using the same 250 ms cap as the FPS loop.
    // This keeps the visitor inside the small chamber on slow CPU renderers.
    await p.keyboard.down('w')
    try {
      await p.evaluate(
        () =>
          new Promise((done) => {
            let t = 0,
              previous
            function step(now) {
              if (previous != null) t += Math.min(250, now - previous)
              previous = now
              if (t >= 1280) done()
              else requestAnimationFrame(step)
            }
            requestAnimationFrame(step)
          }),
      )
    } finally {
      await p.keyboard.up('w')
    }
    await p.waitForSelector('#target [data-do="art:1759"]')
    assert.ok(Math.abs((await yaw()) - facing) < 0.01)
    await shot('chapel')
    await move(716, 46)
    await p.waitForFunction(
      () => Math.abs(parseFloat(document.querySelector('#dial').getAttribute('transform').split('(')[1])) < 9,
    )
    await p.waitForSelector('#target [data-do="art:1759"]')
    await shot('chapelSide')
    await p.keyboard.press('e')
    await p.waitForFunction(
      () => !document.pointerLockElement && document.querySelector('#stage img')?.naturalWidth > 0,
    )
    assert.equal(await p.locator('.photo-select select option').count(), 66)
    await p.keyboard.press('Escape')
    await p.waitForSelector('#target [data-do="art:1759"]')
    assert.deepEqual(errors, [])
    console.log(
      'Entered E 10958 A on foot, inspected a side wall, opened 66 views and returned to the chamber.',
    )
  } finally {
    await b.close()
  }
})()
