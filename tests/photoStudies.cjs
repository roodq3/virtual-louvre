// Open the generated research pages offline. Each saved point must lead
// to the matching group, even where several seats share the same records.
const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')

async function verify() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--disable-dev-shm-usage', '--no-sandbox'],
  })
  try {
    const page = await browser.newPage({ offline: true })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    for (const [room, records, photos, marks, accessions] of [
      [629, 23, 4, 35, 'OA 6112'],
      [630, 28, 7, 45, 'OA 9992'],
      [631, 39, 6, 65, 'OA 9590'],
      [632, 33, 9, 72, 'OA 5233'],
    ]) {
      const file = process.env['STUDY_' + room] || `Louvre-${room}-study.html`
      await page.goto('about:blank')
      await page.setContent(readFileSync(file, 'utf8'))
      assert.equal(await page.locator('nav button').count(), photos)
      assert.equal(await page.locator('#findings details').count(), records)
      let count = 0
      for (let i = 0; i < photos; i++) {
        await page.locator('nav button').nth(i).click()
        await page.locator('#photo').evaluate((im) => im.decode())
        const n = await page.locator('#choices button').count()
        assert.ok(n > 0)
        assert.equal(await page.locator('.pin').count(), n)
        count += n
        const verified = await page.evaluate(() => {
          const items = [...document.querySelectorAll('#choices button')]
          return items.every((b, j) => {
            b.click()
            const pin = document.querySelectorAll('.pin')[j]
            const ids = [...document.querySelectorAll('#info article a:first-of-type')].map((a) =>
              a.textContent.replace(' ↗', ''),
            )
            return (
              b.getAttribute('aria-pressed') === 'true' &&
              pin.getAttribute('aria-pressed') === 'true' &&
              ids.length > 0 &&
              ids.every((id) => pin.title.includes(id))
            )
          })
        })
        assert.ok(verified)
        await page.locator('#zoomin').click()
        await page.locator('#fit').click()
      }
      assert.equal(count, marks)
      await page.fill('#q', accessions)
      assert.equal(await page.locator('#findings details').count(), 1)
      await page.locator('#findings summary').click()
      assert.ok((await page.locator('#findings [lang=en]').innerText()).length > 80)
      if (room === 630) {
        assert.equal(await page.locator('#findings details a').count(), 1)
        assert.equal(await page.locator('#findings button').count(), 11)
      }
      if (room === 631) {
        assert.equal(await page.locator('#findings details a').count(), 2)
        assert.equal(await page.locator('#findings button').count(), 3)
        await page.locator('#findings button').last().click()
        assert.match(await page.locator('#date').innerText(), /2019-03-29/)
        assert.match(await page.locator('#info').innerText(), /美第奇式瓷瓶/)
      }
      if (room === 632) {
        assert.equal(await page.locator('#findings button').count(), 3)
        await page.locator('#findings button').last().click()
        assert.match(await page.locator('#date').innerText(), /2016-02-01/)
        assert.match(await page.locator('#info').innerText(), /1781/)
        assert.equal(await page.locator('#dialPhotos img').count(), 4)
        await page
          .locator('#dialPhotos img')
          .evaluateAll((images) => Promise.all(images.map((im) => im.decode())))
        for (const [name, source] of [
          ['OA 5493', '0000405907_OG.JPG'],
          ['OA 5494', '0001129314_OG.JPG'],
        ]) {
          await page.fill('#q', name)
          await page.locator('#findings summary').click()
          assert.ok((await page.locator('#findings a').last().getAttribute('href')).endsWith(source))
        }
        await page.fill('#q', accessions)
        await page.locator('#findings summary').click()
      }
      await page.locator('#marks').click()
      await page.locator('#findings button').first().click()
      assert.ok((await page.locator('#info').innerText()).includes(accessions))
      await page.locator('.pin[aria-pressed=true]').waitFor({ state: 'visible' })
      console.log(room, records, 'records,', photos, 'images,', count, 'pins checked')
    }
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
verify().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
