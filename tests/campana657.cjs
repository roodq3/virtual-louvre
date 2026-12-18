const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { gunzipSync } = require('node:zlib')

async function check() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: [
      '--no-sandbox',
      '--js-flags=--optimize-for-size',
      '--disable-gpu-rasterization',
      '--enable-unsafe-swiftshader',
      '--disable-dev-shm-usage',
    ],
  })
  const p = await browser.newPage({ viewport: { width: 1120, height: 660 }, reducedMotion: 'reduce' })
  const url = new URL('?room=657&archive=1', process.env.URL || 'http://127.0.0.1:3000/')
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 280))
  })
  p.on('request', (r) => {
    if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== url.origin) errors.push(r.url())
  })
  p.setDefaultTimeout(220000)
  try {
    await p.goto(url.href, { waitUntil: 'domcontentloaded' })
    await p.waitForSelector('#arRows .ar-row')
    assert.match(await p.innerText('#arPages'), /452/)
    console.log('Room 657', await p.innerText('#arPages'))
    const snapshot = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
    const byArk = new Map(snapshot.rows.map((row) => [row.ark, row]))
    const updates = require('../src/rooms/campana/campanaUpdates.json')
    const aliases = Object.entries(updates).filter(([ark, row]) => {
      const old = byArk.get(ark)
      return old && snapshot.places[old.ref].key === '1_125' && row.inv !== old.inv.split(' / ')[0]
    })
    assert.equal(aliases.length, 5)
    for (const [ark, record] of aliases) {
      const old = byArk.get(ark)
      for (const inv of [old.inv.split(' / ')[0], record.inv]) {
        await p.locator('#archiveQuery').fill(inv)
        const entry = p.locator('.ar-row').filter({ has: p.getByText(record.inv, { exact: true }) })
        await entry.first().waitFor()
        assert.match(await entry.first().innerText(), /未展出/)
        await entry.first().click()
        await p.waitForSelector('.ar-intro')
        assert.match(await p.innerText('.ar-credit'), new RegExp(ark))
        assert.match(await p.innerText('aside'), /2025 年 6 月陈列/)
        assert.equal(await p.locator('aside [data-do^="room:"]').count(), 0)
        await p.keyboard.press('Escape')
        await p.waitForSelector('#archiveQuery')
        console.log(ark, inv, '→', record.inv)
      }
    }
    await p.keyboard.press('Escape')
    await p.waitForSelector('#target [data-do^="archive:campana657_"]')
    const expected = (await p.locator('#target button').getAttribute('data-do')).split('_').at(-1)
    await p.keyboard.press('e')
    await p.waitForSelector('#arRows .ar-row')
    assert.equal(await p.inputValue('#archiveBay'), expected)
    assert.deepEqual(errors, [])
    console.log('All 5 former and updated inventory references, 452 notices and direct case selection passed')
  } finally {
    await browser.close()
  }
}
check().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
