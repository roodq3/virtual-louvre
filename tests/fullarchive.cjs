const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
;(async () => {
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
      viewport: { width: 1280, height: 780 },
      reducedMotion: 'reduce',
    })
    p.setDefaultTimeout(90000)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 120))
    })
    const open = (s) => p.goto(new URL('?' + s, process.env.URL || 'http://127.0.0.1:3000/').href)
    await open('archive=all')
    await p.waitForSelector('.ar-row')
    assert.match(await p.innerText('#arPages'), /250,769/)
    await p.selectOption('#archiveAccess', 'local')
    assert.match(await p.innerText('#arPages'), /13,908/)
    await p.selectOption('#archiveAccess', 'walk')
    assert.match(await p.innerText('#arPages'), /^2,357 /)
    await p.selectOption('#archiveAccess', '')
    await p.check('#illustrated')
    assert.match(await p.innerText('#arPages'), /243,163/)
    await p.locator('#archiveQuery').fill('cl010000738')
    await p.waitForFunction(() => document.querySelectorAll('.ar-row').length === 1)
    await p.locator('.ar-row').first().click()
    await p.waitForSelector('.ar-intro')
    assert.match(await p.innerText('aside'), /Champollion/)
    await p.keyboard.press('Escape')
    await p.keyboard.press('Escape')
    console.log('All archive and illustrated filter passed')
    await open('ark=cl010533481')
    await p.waitForSelector('.ar-intro')
    assert.match(await p.innerText('aside'), /E 12742/)
    await p.keyboard.press('Escape')
    await p.waitForSelector('.ar-row')
    assert.match(await p.innerText('#arPages'), /200,851/)
    console.log('Direct object outside exhibition and return passed')
    await open('ark=cl010060658')
    await p.waitForSelector('.ar-intro')
    assert.equal(await p.locator('.ar-views button').count(), 8)
    await p.locator('[data-do="archivephoto:1"]').click()
    await p.waitForFunction(() => document.querySelector('#stage img')?.src.endsWith('570r.jpg'))
    assert.equal(await p.locator('aside h2').innerText(), '朝拜圣婴')
    console.log('Double-sided painting in full archive passed')
    await open('ark=cl010067107')
    await p.waitForSelector('.ar-intro')
    const slate = p.locator('.ar-views select')
    assert.equal(await slate.locator('option').count(), 14)
    await slate.selectOption('1')
    await p.waitForFunction(
      () =>
        document.querySelector('#stage img')?.src.endsWith('/986r.jpg') &&
        document.querySelector('#stage img').naturalWidth > 0,
    )
    await slate.selectOption('13')
    await p.waitForFunction(
      () =>
        document.querySelector('#stage img')?.src.endsWith('/cl010067107-13.jpg') &&
        document.querySelector('#stage img').naturalWidth > 0,
    )
    console.log('Room 712, both faces and 12 additional views in one record passed')
    await open('ark=cl010103561')
    await p.waitForSelector('.ar-intro')
    assert.match(await p.innerText('.ar-intro'), /大理石/)
    assert.equal(await p.locator('.ar-views select').count(), 0)
    await open('ark=cl010060754')
    await p.waitForSelector('.ar-intro')
    const garden = p.locator('.ar-views select')
    assert.equal(await garden.locator('option').count(), 26)
    await garden.selectOption('25')
    await p.waitForFunction(
      () =>
        document.querySelector('#stage img')?.src.endsWith('cl010060754-25.jpg') &&
        document.querySelector('#stage img')?.naturalHeight > 0,
    )
    assert.equal(await p.locator('aside [data-do="visit:1091"]').count(), 0)
    console.log('710 text-only marble column and all 26 views of Raphael’s painting passed')
    await open('ark=cl010060766')
    await p.waitForSelector('.ar-intro')
    const copper = p.locator('.ar-views select')
    assert.equal(await copper.locator('option').count(), 5)
    await copper.selectOption('4')
    await p.waitForFunction(() => {
      const im = document.querySelector('#stage img')
      return im?.naturalWidth > 0 && im.src.endsWith('cl010060766-4.jpg')
    })
    assert.equal(await p.locator('aside [data-do="visit:1011"]').count(), 0)
    await open('ark=cl010062421')
    await p.locator('aside [data-do="visit:1059"]').click()
    await p.waitForSelector('#target [data-do="art:1059"]')
    console.log('716 catalogue-only copper panel and walkable oval passed')
    await open('ark=cl010064459')
    await p.waitForSelector('.ar-intro')
    const photos = p.locator('.ar-views select')
    assert.equal(await photos.locator('option').count(), 23)
    await photos.selectOption('22')
    await p.waitForFunction(() => {
      const im = document.querySelector('#stage img')
      return im?.naturalWidth > 0 && im.src.endsWith('cl010064459-22.jpg')
    })
    await p.locator('aside [data-do="visit:494"]').click()
    await p.waitForSelector('#target [data-do="art:494"]')
    console.log('Giotto photographs and updated Salon Carré location passed')
    await open('archive=walk')
    await p.waitForSelector('.ar-row')
    assert.match(await p.innerText('#arPages'), /^2,357 /)
    await p.locator('#archiveQuery').fill('cl010062279')
    await p.waitForFunction(() => document.querySelectorAll('.ar-row').length === 1)
    await p.locator('.ar-row').click()
    await p.locator('aside [data-do="visit:13"]').click()
    await p.waitForSelector('#target [data-do="art:13"]')
    console.log('Direct visit to a historical hanging outside the gallery subset passed')
    assert.deepEqual(errors, [])
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
