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
    viewport: process.env.MARIE632_PROOF ? { width: 1080, height: 648 } : { width: 960, height: 576 },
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
    if (n.startsWith('room') && process.env.MARIE632_PROOF) {
      await p.waitForFunction(
        (id) => performance.getEntriesByType('resource').some((r) => r.name.endsWith('/art/' + id + 's.jpg')),
        2663,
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
    if (process.env.MARIE632_PROOF && ['room632', 'art2661', 'art2662', 'art2666'].includes(n))
      await p.screenshot({
        path: process.env.MARIE632_PROOF + '/' + n + '.jpg',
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

    await photos(
      [46473135, 45943951, 57506895, 37213315, 46805417, 46805571, 76112269, 78945272, 129249579].map(
        (n) => 'marie632' + n,
      ),
    )
    for (const id of ids) {
      await heap.send('HeapProfiler.collectGarbage')

      await p.locator('nav [data-do=list]').click()
      await p.locator('.tile[data-do="art:' + id + '"]').click()
      await p.locator('aside [data-do="visit:' + id + '"]').click()
      await snap('art' + id)
      await p.waitForSelector('#target [data-do="art:' + id + '"]', { timeout: 60000 })
      if (id % 2) await p.locator('#target [data-do="art:' + id + '"]').click()
      else await press('e')
      await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth > 0)
      const work = require('../src/rooms/marie632/marie632Art.json').find((w) => w.id === id)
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
      const groups = { 2661: [8, 18], 2662: [3], 2665: [0], 2666: [4, 15], 2667: [5], 2668: [9] }
      if (!groups[id]) continue
      const { marie632, marie632Sets } = await import('../src/rooms/marie632/marie632.js')
      const [px, pz, yaw, pitch] = marie632[id - 2661].view
      let lastX = 0,
        lastY = 0
      for (const i of groups[id]) {
        const { x: cx, y: cy, z: cz, ref } = marie632Sets[i]
        const delta = yaw - Math.atan2(px - cx, pz - cz)
        const dx = Math.round(Math.atan2(Math.sin(delta), Math.cos(delta)) / 0.0021)
        const dy = Math.round((pitch - Math.atan2(cy - 1.65, Math.hypot(px - cx, pz - cz))) / 0.0021)
        const count = ref === 'light632' ? 4 : 2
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

        if (ref === 'baths632') await p.locator(target).click()
        else await press('e')
        await p.waitForSelector('#arPages')
        assert.equal(await p.inputValue('#archiveBay'), ref)
        assert.equal(parseInt(await p.innerText('#arPages'), 10), count)
        assert.ok(await p.isVisible('#archiveBay'))
        if (ref === 'baths632') {
          await p.selectOption('#archiveBay', '')
          assert.equal(parseInt(await p.innerText('#arPages'), 10), 33)
        }
        await press('Escape')
        await p.waitForSelector(target)
        await heap.send('HeapProfiler.collectGarbage')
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
  await verify(
    632,
    Array.from({ length: 11 }, (_, i) => 2661 + i),
  )
  console.log('632 photographic views and bilingual controls passed')
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
