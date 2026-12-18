const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
  })
  const p = await browser.newPage({
    viewport: { width: 1366, height: 820 },
    reducedMotion: 'reduce',
  })
  const url = new URL('?room=165624', process.env.URL || 'http://127.0.0.1:3000/')
  const errors = []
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
  p.setDefaultTimeout(45000)
  const press = (k) => p.keyboard.press(k)
  const snap = async (n) => {
    await p.waitForSelector('#museum:not(.loading)')
    await p.waitForTimeout(1420)
    if (process.env.MIDI_PROOF)
      await p.screenshot({
        path: process.env.MIDI_PROOF + '/' + n + '.jpg',
        quality: 93,
      })
    console.log(n, await p.locator('h1').first().innerText(), await p.locator('#target').textContent())
  }
  try {
    await p.goto(url.href, { waitUntil: 'domcontentloaded' })
    await snap('room165624')
    const photos = async (names) => {
      await press('p')
      for (const name of names) {
        const sel = '.inplace img[src$="/' + name + '.jpg"]'
        await p.waitForFunction((s) => document.querySelector(s)?.naturalWidth > 0, sel)
      }
      await press('Escape')
    }
    await photos(['midiAxis', 'midiSide', 'midiWest', 'midiVault'])
    for (const id of [1882, 1883, 1884]) {
      await p.locator('nav [data-do=list]').click()
      await p.locator('.tile[data-do="art:' + id + '"]').click()
      await p.locator('aside [data-do="visit:' + id + '"]').click()
      await snap('art' + id)
      await p.waitForSelector('#target [data-do="art:' + id + '"]')
      await press('e')
      await p.waitForFunction(() => document.querySelector('#stage img')?.naturalWidth >= 800)
      const work = require('../src/rooms/midi/midiArt.json').find((w) => w.id === id)
      assert.equal((await p.locator('.essay').first().innerText()).trim(), work.description[0])
      await p.locator('.art [data-do=lang]').click()
      await p.locator('[data-do="language:1"]').click()
      assert.equal((await p.locator('.essay').first().innerText()).trim(), work.description[1])
      await p.locator('.art [data-do=lang]').click()
      await p.locator('[data-do="language:0"]').click()
      await p.locator('aside [data-do^="archive:cl"]').click()
      const views = p.locator('.ar-views select')
      await views.waitFor()
      const count = await views.locator('option').count()
      console.log(id, count, 'plates')
      assert.equal(count, [11, 6, 9][id - 1882])

      const extra = count - 1
      for (let j = count - extra; j < count; j++) {
        await views.selectOption(String(j))
        await p.waitForFunction(
          () =>
            document.querySelector('#stage img')?.naturalWidth > 0 &&
            document.querySelector('#stage img').src.includes('/views/'),
        )
      }
      await press('Escape')
      await p.waitForSelector('#arRows .ar-row')
      await press('Escape')
      await p.waitForSelector('#target [data-do="art:' + id + '"]')
    }
    await press('c')
    const count = async (n) =>
      p.waitForFunction((n) => document.querySelector('#arPages')?.innerText.startsWith(n + ' '), n)
    await count(3)
    await p.selectOption('#archiveAccess', 'local')
    await count(3)
    assert.equal(await p.locator('#arRows .ar-row').count(), 3)
    await press('Escape')
    await p.waitForSelector('#target [data-do="art:1884"]')
    const panel = { x: 601, y: 111, width: 162, height: 158 }
    const before = await p.screenshot({ clip: panel })
    await p.emulateMedia({ reducedMotion: 'no-preference' })
    await p.waitForTimeout(2100)
    const after = await p.screenshot({ clip: panel })
    assert.ok(!before.equals(after), 'The hanging tubes should be moving')
    await p.emulateMedia({ reducedMotion: 'reduce' })
    assert.deepEqual(errors, [])
    console.log(
      'South landing, four historical views, three E interactions and 26 offline photographs passed',
    )
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
