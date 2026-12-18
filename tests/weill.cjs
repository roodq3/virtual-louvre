const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
async function verify(nRoom, ids) {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: [
      '--js-flags=--optimize-for-size',
      '--disable-gpu-rasterization',
      '--no-sandbox',
      '--enable-unsafe-swiftshader',
      '--disable-dev-shm-usage',
    ],
  })
  const p = await browser.newPage({
    viewport: process.env.WEILL_PROOF ? { width: 1280, height: 768 } : { width: 960, height: 576 },
    reducedMotion: 'reduce',
  })
  const url = new URL('?room=' + nRoom, process.env.URL || 'http://127.0.0.1:3000/')
  const errors = []
  let distantPlate = false
  p.on('response', (response) => {
    if (new URL(response.url()).pathname === '/art/100s.jpg' && response.ok()) distantPlate = true
  })
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text())
      console.error(m.text().slice(0, 900))
    }
  })
  await p.route('**/*', (route) => {
    if (new URL(route.request().url()).origin === url.origin) return route.continue()
    errors.push(route.request().url())
    return route.abort()
  })
  p.setDefaultTimeout(220000)
  const press = (k) => p.keyboard.press(k)
  const snap = async (n) => {
    await p.waitForSelector('#museum:not(.loading)')
    if (n.startsWith('room') && process.env.WEILL_PROOF) {
      await p.waitForFunction(
        (id) => performance.getEntriesByType('resource').some((r) => r.name.endsWith('/art/' + id + 's.jpg')),
        2572,
      )
      // Wait for the plate texture to be uploaded and a full-resolution redraw.
      await p.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
          ),
      )
      await p.waitForTimeout(10000)
    } else if (n.startsWith('art')) await p.waitForTimeout(1600)
    if (process.env.WEILL_PROOF)
      await p.screenshot({
        path: process.env.WEILL_PROOF + '/' + n + '.jpg',
        quality: 89,
      })
    console.log(n, await p.locator('h1').first().innerText(), await p.locator('#target').textContent())
  }
  try {
    await p.addInitScript(() => performance.setResourceTimingBufferSize(8192))
    const heap = await p.context().newCDPSession(p)
    await p.goto(url.href, { waitUntil: 'domcontentloaded' })
    await snap('room' + nRoom)
    assert.equal(distantPlate, false, 'Distant Denon work decoded at Sully arrival')
    const photos = async (names) => {
      await press('p')
      for (const name of names) {
        const sel = '.inplace img[src$="/' + name + '.jpg"]'
        await p.locator(sel).first().waitFor({ state: 'attached', timeout: 20000 })
        await p.waitForFunction((s) => document.querySelector(s)?.naturalWidth > 0, sel)
      }
      await press('Escape')
    }

    await photos(['291813', ...[67238521, 67238549, 68366291, 68366515, 145051360].map((n) => 'weill' + n)])
    for (const id of ids) {
      if (id % 4 === 0) await heap.send('HeapProfiler.collectGarbage')

      await p.locator('nav [data-do=list]').click()
      await p.locator('.tile[data-do="art:' + id + '"]').click()
      await p.locator('aside [data-do="visit:' + id + '"]').click()
      await snap('art' + id)
      await p.waitForSelector('#target [data-do="art:' + id + '"]', { timeout: 60000 })
      if (id % 2) await p.locator('#target [data-do="art:' + id + '"]').click()
      else await press('e')
      await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth > 0)
      const work = require('../src/rooms/weill/weillArt.json').find((w) => w.id === id)
      assert.equal((await p.locator('.essay').first().innerText()).trim(), work.description[0])
      await p.locator('.art [data-do=lang]').click()
      await p.locator('[data-do="language:1"]').click()
      assert.equal((await p.locator('.essay').first().innerText()).trim(), work.description[1])
      await p.locator('.art [data-do=lang]').click()
      await p.locator('[data-do="language:0"]').click()
      assert.deepEqual(
        await p.locator('#stage img').evaluate((el) => [el.naturalWidth, el.naturalHeight]),
        work.pixels,
      )
      await press('Escape')
      await p.waitForSelector('#target [data-do="art:' + id + '"]', { timeout: 60000 })
      if (id !== 2572 && id !== 2575) continue
      const { weill, weillPairs } = await import('../src/rooms/weill/weill.js')
      const [px, pz, yaw, pitch] = weill[id - 2572].view
      let lastX = 0,
        lastY = 0
      for (const i of id === 2572 ? [2, 0] : [4]) {
        const { x: cx, y: cy, z: cz, ref } = weillPairs[i]
        const delta = yaw - Math.atan2(px - cx, pz - cz)
        const dx = Math.round(Math.atan2(Math.sin(delta), Math.cos(delta)) / 0.0021)
        const dy = Math.round((pitch - Math.atan2(cy - 1.65, Math.hypot(px - cx, pz - cz))) / 0.0021)
        const count = 2
        const { width, height } = p.viewportSize()
        const x = width * 0.5,
          y = height * 0.225
        await p.mouse.move(x, y)
        await p.mouse.down()
        await p.mouse.move(x + dx - lastX, y + dy - lastY)
        await p.mouse.up()
        lastX = dx
        lastY = dy
        const target = '#target [data-do="archive:' + ref + '"]'
        await p.waitForSelector(target, { timeout: 20000 })

        if (ref === 'pedestal626') await p.locator(target).click()
        else await press('e')
        await p.waitForSelector('#arPages')
        assert.equal(await p.inputValue('#archiveBay'), ref)
        assert.equal(parseInt(await p.innerText('#arPages'), 10), count)
        assert.ok(await p.isVisible('#archiveBay'))
        if (ref === 'celadon626') {
          const second = p.locator('.ar-row').filter({ hasText: 'OA 5497 2' })
          await second.click()
          await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth === 950)
          assert.equal(
            await p.locator('.ar-intro').innerText(),
            require('../src/rooms/weill/weillNotes.json').cl010114787.description[0],
          )
          await p.locator('[data-do=archiveback]').click()
          await p.waitForSelector('#arPages')
        }
        if (ref === 'corner626') {
          await p.selectOption('#archiveBay', '')
          assert.equal(parseInt(await p.innerText('#arPages')), 25)
        }
        await press('Escape')
        await p.waitForSelector(target)
        console.log('Selected', ref, count)
      }
    }
    assert.deepEqual(errors, [])
  } catch (error) {
    console.error(
      'View on failure',
      await p
        .evaluate(() => ({
          target: document.querySelector('#target')?.outerHTML?.slice(0, 350),
          open: document.querySelector('aside')?.className,
          lang: document.querySelector('.langs')?.textContent,
          room: document.querySelector('h1')?.textContent,
          menu: document.querySelector('nav')?.textContent?.slice(0, 95),
        }))
        .catch(() => null),
    )
    throw error
  } finally {
    await browser.close()
  }
}
;(async () => {
  await verify(626, [2572, 2573, 2574, 2575, 2576, 2577, 2578, 2579, 2580])
  console.log('626 photographic views and bilingual controls passed')
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
