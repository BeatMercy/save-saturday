// Rebuild the review PNGs and motion proof directly from the cached gameplay cells.
const { chromium } = require('playwright')
const sharp = require('sharp'),
  path = require('node:path'),
  fs = require('node:fs')
const { pathToFileURL } = require('node:url')
const root = path.join(__dirname, '../art/v13')
const bytes = (url) => Buffer.from(url.slice(url.indexOf(',') + 1), 'base64')
async function exportCasts() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    headless: true,
  })
  try {
    const p = await browser.newPage()
    await p.goto(pathToFileURL(path.join(require('./test-build.cjs'), 'game.html')).href)
    await p.waitForSelector('#waitScreen[hidden]', { state: 'attached' })
    const { sheet, frames, actors, clips, beat } = await p.evaluate(() => {
      const sheet = pixelCanvas(CAST_CELS * CAST_CELL, supports.length * CAST_CELL)
      const ctx = sheet.getContext('2d'),
        frames = [],
        beat = []
      for (let i = 0; i < CAST_CELS; i++) {
        for (let k = 0; k < 4; k++) ctx.drawImage(castCell(k, i), i * CAST_CELL, k * CAST_CELL)
      }
      // Start on an action frame, hold the resting pose between full casts.
      for (let n = 0; n < CAST_CELS; n++) {
        const f = (n + 5) % CAST_CELS
        const cv = pixelCanvas(608, 560),
          c = cv.getContext('2d')
        c.imageSmoothingEnabled = false
        c.fillStyle = '#112f3d'
        c.fillRect(0, 0, 608, 560)
        for (let k = 0; k < 4; k++) {
          const d = supports[k]
          c.save()
          c.translate((k % 2) * 304, Math.floor(k / 2) * 280)
          const grad = c.createLinearGradient(0, 0, 0, 224)
          grad.addColorStop(0, ['#513646', '#284556', '#27494b', '#353054'][k])
          grad.addColorStop(1, ['#976153', '#547e85', '#508276', '#705b93'][k])
          c.fillStyle = grad
          c.fillRect(1, 1, 302, 223)
          for (let m = 0; m < 28; m++) {
            const x = round((m * 77.3 + 31) % 301),
              y = (m * 137 + 52) % 210
            pix(c, '#fff1cd70', x, y, 2, 2)
          }
          for (const [x, y] of [
            [30, 122],
            [275, 53],
            [58, 38],
            [253, 181],
          ]) {
            pix(c, d.color, x - 3, y, 8, 2)
            pix(c, d.color, x, y - 3, 2, 8)
            pix(c, '#fffde1', x, y, 2, 2)
          }
          pix(c, '#ceedda60', 1, 213, 302, 2)
          pix(c, '#163b4560', 1, 216, 302, 12)
          pool(c, 152, 221, 84, 9, '#092235', 0.8)
          c.drawImage(castCell(k, f), 24, 0, 256, 256)
          pix(c, d.color, 1, 232, 302, 2)
          c.textAlign = 'center'
          c.textBaseline = 'middle'
          c.font = 'bold 21px "Noto Sans CJK SC",sans-serif'
          c.fillStyle = d.color
          c.fillText(d.owner, 79, 256)
          c.fillStyle = '#f9f4df'
          c.font = '19px "Noto Sans CJK SC",sans-serif'
          c.fillText(d.name, 188, 256)
          c.restore()
        }
        frames.push(cv.toDataURL())
        beat.push(f === 11 ? 520 : Math.round((CAST_DURATION / CAST_CELS) * 1000))
      }
      return {
        sheet: sheet.toDataURL(),
        frames,
        beat,
        actors: supports.map((d) => d.actor),
        clips: supports.map((d, k) => ({
          name: d.owner,
          actor: d.actor,
          spell: d.name,
          row: k,
          version: '0.13',
          use: 'combat and gallery',
          status: 'experimental',
          supersededBy: null,
          ...castTracks[k],
        })),
      }
    })
    fs.mkdirSync(root, { recursive: true })
    const atlas = bytes(sheet)
    fs.writeFileSync(path.join(root, 'spells.png'), atlas)
    fs.writeFileSync(
      path.join(root, 'spells.json'),
      JSON.stringify(
        { cell: [128, 128], pivot: [64, 112], frames: 12, msPerFrame: 60, hitMs: 340, clips },
        null,
        2
      ) + '\n'
    )
    for (const [i, actor] of actors.entries()) {
      await sharp(atlas)
        .extract({ left: 0, top: 128 * i, width: 1536, height: 128 })
        .png()
        .toFile(path.join(root, actor + '-cast.png'))
    }
    const all = await Promise.all(frames.map((item) => sharp(bytes(item)).removeAlpha().raw().toBuffer()))
    const raw = { width: 608, height: 560 * all.length, channels: 3, pageHeight: 560 }
    await sharp(Buffer.concat(all), { raw })
      .gif({ delay: beat, loop: 0, dither: 0, effort: 5 })
      .toFile(path.join(root, 'Save-Saturday-Casts-v0.13.gif'))
    console.log('Exported 4 × 12 transparent battle cells and an animated proof')
  } finally {
    await browser.close()
  }
}
exportCasts().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
