const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')

const path = require('node:path')
async function test(n, total, pins, ark, inventory, title, cases, views) {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage'],
  })
  try {
    const page = await browser.newPage({
      offline: true,
      viewport: { width: 1320, height: 840 },
    })
    page.setDefaultTimeout(60000)
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url())
    })
    await page.setContent(
      require('node:fs').readFileSync(
        path.join(process.env.CAMPANA_DIR || '.', 'Louvre-' + n + '-study.html'),
        'utf8',
      ),
      { timeout: 120000 },
    )
    await page.waitForFunction(() => document.querySelector('#photo').naturalWidth === 2816)
    assert.equal(await page.locator('.pin').count(), pins)
    assert.equal(await page.locator('.tile').count(), total)
    for (const width of [820, 1024, 1320]) {
      await page.setViewportSize({ width, height: 840 })
      const positions = await page.evaluate(() => {
        const edge = (s) => document.querySelector(s).getBoundingClientRect()
        const pins = Array.from(document.querySelectorAll('.pin'), (node) => node.getBoundingClientRect())
        return {
          separate: edge('.gallery').right <= edge('aside').left,
          full: edge('.gallery').right <= edge('article').right + 1,
          overlap: pins.some((a, i) =>
            pins.slice(i + 1).some((b) => Math.hypot(a.x - b.x, a.y - b.y) < a.width),
          ),
        }
      })
      assert.deepEqual(positions, { separate: true, full: true, overlap: false }, String(width))
    }
    if (n >= 653) {
      await page.click('#scale')
      assert.equal(await page.locator('.pin:visible').count(), 0)
      await page.click('.focus-area')
      assert.equal(await page.locator('.pin:visible').count(), pins)
      assert.equal(
        await page.evaluate(() => {
          const rect = document.querySelector('#photo').getBoundingClientRect()
          const frame = document.querySelector('#room').getBoundingClientRect()
          return data.points.every((p) => {
            const pin = document.querySelector('.pin[data-ark="' + p.ark + '"]').getBoundingClientRect()
            const x = rect.left + (rect.width * p.x) / data.room.width
            const y = rect.top + (rect.height * p.y) / data.room.height
            return (
              Math.abs(pin.left + pin.width / 2 - x) < 1 &&
              Math.abs(pin.bottom + 10 - y) < 1 &&
              pin.left >= frame.left &&
              pin.right <= frame.right &&
              pin.top >= frame.top &&
              pin.bottom <= frame.bottom
            )
          })
        }),
        true,
      )
    }
    if (process.env.CAMPANA_PROOF)
      await page.screenshot({
        path: path.join(process.env.CAMPANA_PROOF, String(n) + '.jpg'),
        quality: 88,
      })
    if (n === 653) {
      await page.click('#other')
      assert.equal(await page.locator('.pin:visible').count(), 3)
      assert.match(await page.getAttribute('#owner', 'href'), /78589776$/)
      for (const id of ['cl010268263', 'cl010269730', 'cl010281933']) {
        await page.click('.pin[data-ark="' + id + '"]')
        assert.equal(await page.getAttribute('.tile[aria-pressed=true]', 'data-ark'), id)
      }
      await page.click('#language')
      assert.equal(await page.innerText('#other'), 'Figure vessels')
      await page.click('#language')
      await page.click('#enlarge')
      assert.ok(
        await page.evaluate(() => document.querySelector('dialog img').src === data.alternate.room.data),
      )
      await page.keyboard.press('Escape')
      if (process.env.CAMPANA_PROOF)
        await page.screenshot({ path: path.join(process.env.CAMPANA_PROOF, '653-cups.jpg'), quality: 88 })
      await page.click('#other')
      assert.equal(await page.locator('.pin').count(), 5)
      await page.selectOption('#cases', '16')
      assert.equal(await page.locator('.pin').count(), 3)
      await page.selectOption('#cases', '15')
      assert.match(await page.getAttribute('#owner', 'href'), /78590251$/)
      await page.selectOption('#cases', '')
    }
    const results = await page.evaluate(async () => {
      const articles = []
      let pictures = 0
      const node = (s) => document.querySelector(s)
      for (const tile of document.querySelectorAll('.tile')) {
        tile.click()
        const obj = data.items.find((w) => w.ark === tile.dataset.ark)
        if (node('#source').href !== obj.url || node('#reading').textContent !== obj.note[0]) return false
        for (const [i, photo] of obj.images.entries()) {
          if (obj.images.length > 1) node('#angles').children[i].click()
          const img = node('#large img')
          await img.decode()
          if (
            img.naturalWidth !== photo.width ||
            img.naturalHeight !== photo.height ||
            img.src !== photo.data
          )
            return false
          if (!node('#rights').textContent.includes(photo.credit)) return false
          pictures++
        }
        articles.push(obj.ark)
      }
      return [new Set(articles).size, pictures]
    })
    assert.deepEqual(results, [total, views])
    await page.click('#language')
    const translations = await page.evaluate(() => {
      const seen = new Set()
      for (const tile of document.querySelectorAll('.tile')) {
        tile.click()
        const obj = data.items.find((w) => w.ark === tile.dataset.ark)
        if (document.querySelector('h2').textContent !== obj.title[1]) return false
        if (document.querySelector('#reading').textContent !== obj.note[1]) return false
        seen.add(obj.ark)
      }
      return seen.size
    })
    assert.equal(translations, total)
    await page.click('#language')
    for (const item of await page.evaluate(() =>
      data.items
        .filter((x) => data.points.some((p) => p.ark === x.ark))
        .map(({ ark, inv }) => ({ ark, inv })),
    )) {
      await page.click('.pin[data-ark="' + item.ark + '"]')
      assert.ok((await page.innerText('#meta')).includes(item.inv))
    }
    await page.click('.pin[data-ark="' + ark + '"]')
    assert.ok((await page.textContent('#meta')).includes(inventory))
    await page.click('#language')
    assert.equal(await page.textContent('h2'), title)
    assert.match(await page.textContent('#wing'), /PAST DISPLAY/)
    assert.match(await page.textContent('#owner'), /March 2019/)
    assert.match(await page.textContent('#date'), /June 2025/)
    if (n === 653) {
      await page.fill('#search', 'MNC495')
      assert.equal(await page.locator('.tile').count(), 2)
      assert.deepEqual(
        await page.locator('.tile').evaluateAll((nodes) => nodes.map((el) => el.dataset.ark)),
        ['cl010250647', 'cl010383343'],
      )
      await page.fill('#search', '')
      await page.click('.pin[data-ark="' + ark + '"]')
      await page.click('#angles button:nth-child(2)')
      await page.click('#language')
      assert.equal(
        await page.locator('#large img').getAttribute('src'),
        await page.evaluate(() => current.images[1].data),
      )
      await page.click('#language')
    }
    await page.click('#large')
    await page.click('dialog img')
    assert.equal(await page.locator('dialog img.native').count(), 1)
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('dialog[open]').count(), 0)
    for (const [section, count] of cases) {
      await page.selectOption('#cases', String(section))
      assert.equal(await page.locator('.tile').count(), count)
    }
    await page.selectOption('#cases', '')
    await page.fill('#search', inventory.replaceAll(' ', ''))
    assert.equal(await page.locator('.tile').count(), 1)
    assert.equal(await page.getAttribute('.tile', 'data-ark'), ark)
    await page.fill('#search', 'no such work')
    assert.equal(await page.locator('aside').isVisible(), false)
    await page.fill('#search', '')
    await page.setViewportSize({ width: 390, height: 812 })
    await page.click('#language')
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    for (const k of await page.evaluate(() => data.points.map((p) => p.ark))) {
      await page.click('.pin[data-ark="' + k + '"]')
      assert.equal(await page.getAttribute('.tile[aria-pressed="true"]', 'data-ark'), k)
    }
    assert.deepEqual(errors, [])
    console.log(n, total, 'objects', n === 653 ? pins + 3 : pins, 'pins, case lookup, zoom and two languages passed')
  } finally {
    await browser.close()
  }
}
async function verify() {
  await test(
    651,
    10,
    2,
    'cl010274654',
    'MR 2',
    'Volute krater with the chariot of Helios',
    [
      [23, 6],
      [25, 2],
      [26, 2],
    ],
    25,
  )
  await test(
    652,
    11,
    7,
    'cl010261508',
    'CA 453',
    'Loutrophoros with a funeral scene',
    [
      [6, 7],
      [7, 4],
    ],
    18,
  )
  await test(
    653,
    43,
    5,
    'cl010260659',
    'CA 2942',
    'Vessel in the shape of a swallow',
    [
      [15, 9],
      [16, 9],
      [17, 15],
      [18, 10],
    ],
    62,
  )
  await test(
    654,
    34,
    8,
    'cl010261519',
    'CA 454',
    'Vessel in the shape of a reveller',
    [
      [13, 1],
      [14, 25],
      [15, 8],
    ],
    34,
  )
  await test(
    655,
    30,
    4,
    'cl010255529',
    'Myrina 576',
    'Amphora with a male figure',
    [
      [19, 9],
      [20, 21],
    ],
    30,
  )
}
verify().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
