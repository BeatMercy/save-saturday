// Check the actual artifacts with no test probes or game internals on window.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const root = path.resolve(__dirname, '../dist')
const server = require('../tools/server.cjs')(root)
async function release() {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--use-angle=swiftshader'],
  })
  try {
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
    const url = 'http://127.0.0.1:' + server.address().port + '/'
    const offlineURL = pathToFileURL(path.join(root, 'game.html')).href
    const errors = []
    for (const offline of [false, true]) {
      const p = await browser.newPage({ viewport: { width: 960, height: 480 }, hasTouch: true })
      p.setDefaultTimeout(20000)
      p.on('pageerror', (e) => errors.push(e.message))
      if (offline) {
        p.on('request', (r) => {
          if (/^https?:/.test(r.url())) errors.push(r.url())
        })
        await p.context().setOffline(true)
      }
      await p.goto(offline ? offlineURL : url)
      await p.waitForSelector('#waitScreen[hidden]', { state: 'attached' })
      assert.ok(
        await p.evaluate(() => ['s', 'drawBoard', 'reviewState', 'tick'].every((n) => !(n in window)))
      )
      assert.equal(await p.getAttribute('#portrait', 'data-renderer'), 'moc3')
      assert.deepEqual(await p.locator('#portrait').evaluate((c) => [c.width, c.height]), [1024, 1536])
      if (!offline) {
        await p.click('#artwork')
        await p.click('#livePreview')
        const frames = new Set()
        for (const clip of ['Idle', 'Talk', 'Nod', 'Smile']) {
          await p.click('[data-clip="' + clip + '"]')
          await p.waitForTimeout(470)
          assert.equal(await p.getAttribute('[data-clip].chosen', 'data-clip'), clip)
          const result = await p.locator('.liveCanvas').evaluate((canvas) => {
            const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
            let signature = 0,
              area = 0
            for (let i = 0; i < data.length; i += 128) {
              signature = (Math.imul(signature, 31) + data[i]) | 0
              if (data[i + 3]) area++
            }
            return { area, signature }
          })
          assert.ok(result.area > 2000, JSON.stringify(result))
          frames.add(result.signature)
        }
        assert.equal(frames.size, 4)
        await p.click('#faceZoom')
        await p.waitForSelector('.liveLens.zoom')
        await p.click('#compareArt')
        await p.waitForFunction(() => {
          const c = document.createElement('canvas')
          c.width = 1024
          c.height = 1152
          const ctx = c.getContext('2d')
          ctx.drawImage(document.querySelector('#imgHero'), 0, 0)
          const actual = document.querySelector('.liveCanvas').getContext('2d')
          const pixels = ctx.getImageData(405, 298, 238, 65).data
          const view = actual.getImageData(405, 298, 238, 65).data
          return pixels.every((v, i) => view[i] === v)
        })
        assert.equal(await p.getAttribute('#compareArt', 'aria-pressed'), 'true')
        await p.click('[data-clip="Idle"]')
        assert.equal(await p.getAttribute('#compareArt', 'aria-pressed'), 'false')
        await p.click('#faceZoom')
        assert.equal(await p.getAttribute('#faceZoom', 'aria-pressed'), 'false')
        await p.click('#dismiss')
        await p.click('#closebook')
      }
      await p.click('#quick')
      const before = await p.locator('[data-ally]').evaluateAll((nodes) => nodes.map((n) => n.dataset.ally))
      await p.tap('[data-leader="0"]')
      assert.deepEqual(
        before,
        await p.locator('[data-ally]').evaluateAll((nodes) => nodes.map((n) => n.dataset.ally))
      )
      await p.tap('#depart')
      await p.waitForSelector('#party .captain')
      assert.equal(await p.getAttribute('#party .captain', 'data-actor'), '0')
      assert.deepEqual(
        before,
        await p.locator('#party .member').evaluateAll((nodes) => nodes.map((n) => n.dataset.actor))
      )
      assert.ok(
        await p.evaluate(() =>
          [
            ...document.querySelectorAll(
              '#board,.battle-head,#party .member,.face,.support,#slots,#slots .block,#enemyinfo,#fxtext'
            ),
          ].every((el) => {
            const style = getComputedStyle(el)
            return style.backgroundColor === 'rgba(0, 0, 0, 0)' && style.backgroundImage === 'none'
          })
        )
      )
      await p.waitForFunction(() => document.querySelector('#enemyinfo').textContent.includes('/'))
      if (process.env.QA_DIR && offline) {
        await p.waitForTimeout(1250)
        await p.screenshot({ path: path.join(process.env.QA_DIR, 'battle-release.png') })
      }
      await p.tap('[data-slot="0"]')
      await p.tap('#pausebtn')
      await p.waitForSelector('#layer .popup')
      await p.close()
    }
    const fallback = await browser.newPage()
    await fallback.route('**/Jiatong.moc3', (r) => r.abort())
    await fallback.goto(url)
    await fallback.waitForSelector('#waitScreen[hidden]', { state: 'attached' })
    assert.equal(await fallback.getAttribute('#portrait', 'data-renderer'), 'portrait')
    assert.ok(
      await fallback
        .locator('#portrait')
        .evaluate((cv) => cv.getContext('2d').getImageData(510, 340, 1, 1).data[3] > 0)
    )
    await fallback.close()
    assert.deepEqual(errors, [])
    console.log(
      '✓ Production web + offline, Live2D clips, portrait fallback, stable ranks, transparent HUD, block tap and pause'
    )
  } finally {
    await browser.close()
    server.close()
  }
}
release().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
