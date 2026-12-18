const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
;(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
  })
  try {
    const p = await b.newPage({ viewport: { width: 1100, height: 745 }, reducedMotion: 'reduce' })
    p.setDefaultTimeout(60000)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    const press = (k) => p.keyboard.press(k)
    const open = async (query) => {
      await p.goto(new URL('?' + query, process.env.URL || 'http://127.0.0.1:3000/').href)
      await p.waitForSelector('#museum:not(.loading)')
    }
    const detail = async (title, width) => {
      await p.waitForFunction((w) => document.querySelector('#stage img')?.naturalWidth >= w, width)
      assert.equal(await p.locator('aside h2').innerText(), title)
      await press('Escape')
    }
    await open('room=825')
    await press('p')
    await p.waitForFunction(() => document.querySelector('#compare')?.naturalWidth > 100)
    await p.locator('.placement g[data-do="visit:505"]').focus()
    await press('Enter')
    await p.waitForSelector('#target [data-do="art:505"]')
    await press('e')
    await detail('四季·春，伊甸园', 1500)
    await press('p')
    await p.locator('.inplace [data-do="art:508"]').click()
    await detail('四季·冬，大洪水', 1500)
    await press('r')
    await p.locator('[data-do="begin:4-0"]').click()
    await p.waitForFunction(() => document.querySelector('.stopname')?.textContent.includes('824'))
    await press(']')
    await p.waitForFunction(() => document.querySelector('.stopname')?.textContent.includes('825'))
    await press(']')
    await p.waitForFunction(() => document.querySelector('h1')?.textContent.includes('拉图尔'))
    await press('p')
    await p.locator('.inplace button[data-do="art:512"]').click()
    await detail('伊雷娜照料圣塞巴斯蒂安', 1900)
    await open('art=525')
    await p.waitForSelector('#target button[data-do="art:525"]')
    await press('e')
    await detail('伊昂特和克利梅娜向维纳斯献祭', 1900)
    await open('room=700')
    await press('p')
    await p.locator('details .inplace button[data-do="art:126"]').click()
    await detail('萨丹纳帕勒之死', 1000)
    const { byId } = await import('../src/catalog/gallery.js')
    for (const [room, ids] of [
      [701, [551, 552, 553, 554, 555, 556, 557, 559, 560, 561, 562, 563, 564, 565]],
      [832, [570, 574, 578]],
      [833, [581]],
      [834, [592]],
      [914, [540, 541, 542, 543, 546, 547]],
      [705, [600, 604, 610, 614, 627, 629]],
    ]) {
      await open('room=' + room)
      for (const id of ids) {
        await press('p')
        const marker = p.locator('.placement g[data-do="visit:' + id + '"]')
        await marker.focus()
        await press('Enter')
        await p.waitForSelector('#target button[data-do="art:' + id + '"]')
        await press('e')
        const work = byId(id)
        if (work.reverse) {
          const flip = p.locator('button[data-do=flip]')
          await p.waitForFunction(
            (id) => document.querySelector('#stage img')?.src.endsWith('/' + id + '.jpg'),
            id,
          )
          await p.locator('button[data-do="in"]').click()
          await flip.click()
          await p.waitForFunction(
            (id) => document.querySelector('#stage img')?.src.endsWith('/' + id + 'r.jpg'),
            id,
          )
          assert.equal(await p.locator('#percent').textContent(), '100%')
          assert.equal(await p.locator('.credit a').last().getAttribute('href'), work.reverse.source)
          assert.equal(await flip.innerText(), '查看正面')
          await p.locator('.art [data-do=lang]').click()
          await p.locator('[data-do="language:1"]').click()
          assert.equal(await flip.innerText(), 'Show front')
          assert.equal(await p.locator('.essay').innerText(), work.description[1])
          await p.locator('.art [data-do=lang]').click()
          await p.locator('[data-do="language:0"]').click()
          await flip.click()
          assert.equal(await p.locator('.credit a').last().getAttribute('href'), work.source)
        }
        await detail(work.title[0], work.pixels[0])
      }
    }
    assert.deepEqual(errors, [])
    console.log('Gallery diagrams, photo pins, tour and direct links passed')
  } finally {
    await b.close()
  }
})().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
