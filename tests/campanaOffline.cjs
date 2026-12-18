const { chromium } = require('playwright-core')
const { createServer } = require('node:http')
const { createReadStream } = require('node:fs')
const assert = require('node:assert/strict')
;(async () => {
  const server = createServer((req, res) => {
    if (!req.url.startsWith('/Louvre-reader.html')) {
      res.writeHead(404).end()
      return
    }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
    createReadStream('Louvre-reader.html').pipe(res)
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const b = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: [
      '--no-sandbox',
      '--enable-unsafe-swiftshader',
      '--disable-dev-shm-usage',
      '--js-flags=--optimize-for-size',
      '--disable-gpu-rasterization',
    ],
  })
  try {
    const p = await b.newPage({
      viewport: { width: 986, height: 604 },
      reducedMotion: 'reduce',
    })
    p.setDefaultTimeout(195000)
    const url = 'http://127.0.0.1:' + server.address().port + '/Louvre-reader.html?room=651'
    const errors = []
    p.on('pageerror', (e) => {
      console.log(e.message)
      errors.push(e.message)
    })
    p.on('console', (m) => {
      if (m.type() === 'error') console.log(m.text().slice(0, 110))
    })
    await p.route('**/*', (route) => {
      if (route.request().url() === url) return route.continue()
      errors.push(route.request().url().slice(0, 100))
      return route.abort()
    })
    await p.goto(url)
    const picker = p.locator('#choose-guide')
    if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT, quality: 91 })
    await picker.setInputFiles('index.html')
    assert.ok(await p.isVisible('#guide-error'))
    // The first-floor scene consumes its textures on startup. asset() then
    // drops the index entry, so keep the bytes from that first successful read.
    await p.evaluate(() => {
      const firstRead = (window.firstRead = new Map())
      Object.defineProperty(window, 'louvreMedia', {
        configurable: true,
        set(media) {
          Object.defineProperty(window, 'louvreMedia', {
            value: media,
            writable: true,
            configurable: true,
          })
          const read = media.get.bind(media)
          // The checksum sweep itself must not populate the startup cache.
          window.verifyRead = (key) => firstRead.get(key) ?? read(key)
          media.get = (key) => {
            const bytes = read(key)
            if (bytes && key.endsWith('.jpg') && !firstRead.has(key)) firstRead.set(key, bytes)
            return bytes
          }
          window.restoreRead = () => {
            media.get = read
            firstRead.clear()
            delete window.verifyRead
            delete window.restoreRead
          }
        },
      })
    })
    await picker.setInputFiles('Louvre.html')
    if (await p.isVisible('#guide-error')) throw Error('Edition rejected')
    await p.waitForFunction(() => !document.querySelector('#choose-guide')?.disabled)
    assert.equal(await p.locator('#open-guide').count(), 0, 'A valid retry must close the file picker')
    await p.waitForSelector('#museum:not(.loading)')
    console.log('Guide loaded')
    const { readPublic } = await import('../scripts/studioViews.mjs')
    const campanaPhotos = Object.values(require('../src/rooms/campana/campanaPhotos.json'))
      .flat()
      .flatMap(({ file, marks }) => [
        '/rooms/' + file + '.jpg',
        ...marks.map(([ark]) => '/objects/' + ark + '.jpg'),
      ])
    for (const { objects, ceiling, roundel } of Object.values(require('../src/rooms/campana/campanaPlates.json')))
      for (const ark of [ceiling, roundel, ...objects])
        if (ark) campanaPhotos.push('/objects/' + ark + '.jpg')
    assert.equal(new Set(campanaPhotos).size, 60)

    for (const name of new Set(campanaPhotos)) {
      const digest = await p.evaluate(async (name) => {
        const bytes = window.verifyRead(name)
        if (!bytes) throw new Error('Missing reader resource ' + name)
        return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (v) =>
          v.toString(16).padStart(2, '0'),
        ).join('')
      }, name)
      assert.equal(
        digest,
        require('node:crypto').createHash('sha256').update(readPublic(name)).digest('hex'),
        name,
      )
    }

    await p.evaluate(() => window.restoreRead())
    console.log('All 60 new room photographs and artwork checksums verified in final local file')
    const shot = async (name) => {
      if (process.env.CAMPANA_SHOTS)
        await p.screenshot({ path: process.env.CAMPANA_SHOTS + '/' + name + '.jpg', quality: 92 })
    }
    const target = '#target [data-do="archive:spot-cl010274654"]'
    await p.waitForSelector(target)
    await p.waitForTimeout(3000)
    await shot('case651')
    await p.keyboard.press('e')
    await p.waitForFunction(() => document.querySelector('#stage img')?.naturalHeight === 583)
    assert.match(await p.innerText('aside'), /MR 2/)
    await p.keyboard.press('Escape')
    await p.waitForSelector(target)
    await p.mouse.move(625, 309)
    assert.match(await p.getAttribute('#world', 'title'), /阿佛洛狄忒/)
    await p.mouse.click(625, 309)
    await p.waitForFunction(() => document.querySelector('#stage img')?.naturalHeight === 1500)
    assert.match(await p.innerText('aside'), /MR 3/)
    await p.keyboard.press('Escape')
    await p.waitForSelector(target)
    console.log('MR 2 and MR 3 on their two plinths passed')
    await p.locator('[data-do=fps]').click()
    await p.waitForFunction(() => document.pointerLockElement?.id === 'world')
    await p.evaluate(() =>
      document.dispatchEvent(new MouseEvent('mousemove', { movementX: -267, movementY: -28 })),
    )
    // On a CPU renderer the round trip to Playwright can take several
    // rendered frames. Release W on the first frame with a visible prompt,
    // before the visitor can slide across the wall and leave the transfer.
    await p.evaluate(() => {
      const stopAtDoor = () => {
        if (!document.querySelector('#passage:not([hidden]) button')) return requestAnimationFrame(stopAtDoor)
        document.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW', key: 'w', bubbles: true }))
      }
      requestAnimationFrame(stopAtDoor)
    })
    await p.keyboard.down('w')
    await p.waitForSelector('#passage:not([hidden]) button', { timeout: 65000 })
    await p.keyboard.up('w')
    assert.ok(await p.isVisible('#passage button'))
    assert.match(await p.innerText('#passage'), /641/)
    await shot('door641')
    await p.keyboard.press('e')
    await p.waitForFunction(() => document.querySelector('.place')?.innerText.includes('641'), null, {
      timeout: 45000,
    })
    console.log('Offline forward walk, 651 → 641 via the marked transfer and no network requests passed')
    await p.keyboard.press('m')
    await p.fill('#query', '653')
    await p.locator('#query').press('Enter')
    await p.waitForSelector('#target [data-do="archive:spot-cl010281933"]')
    await p.keyboard.press('p')
    await p.locator('[data-do="vitrine:15"]').click()
    await p.waitForSelector('#target [data-do="archive:spot-cl010260929"]')
    await p.keyboard.press('e')
    await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth === 1124)
    assert.match(await p.innerText('aside'), /CA 3285/)
    await p.keyboard.press('Escape')
    await p.waitForSelector('#target [data-do="archive:spot-cl010260929"]')
    assert.deepEqual(errors, [])
    console.log('Offline map and 653 case 15, CA 3285 and return passed')
  } catch (e) {
    const page = b.contexts()[0]?.pages()[0]
    if (page && process.env.CAMPANA_SHOTS)
      await page.screenshot({ path: process.env.CAMPANA_SHOTS + '/offerr.jpg' })
    throw e
  } finally {
    await b.close()
    server.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
