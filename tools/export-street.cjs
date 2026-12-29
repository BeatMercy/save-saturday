// Render a deterministic 8-second town animation from the game canvas only (no UI).
// Requires the same Playwright/Chromium pair as the tests and ffmpeg on PATH.
const { chromium } = require('playwright')
const { spawn } = require('node:child_process')
const { once } = require('node:events')
const path = require('node:path'),
  { pathToFileURL } = require('node:url')
async function tour() {
  const b = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROMIUM_PATH || undefined,
  })
  let ff
  try {
    const page = await b.newPage({
      viewport: { width: 1280, height: 720 },
      deviceScaleFactor: 1,
      reducedMotion: 'no-preference',
    })
    await page.goto(pathToFileURL(path.join(require('./test-build.cjs'), 'game.html')).href)
    await page.waitForSelector('#waitScreen[hidden]', { state: 'attached' })
    await page.evaluate(() => {
      // This exporter controls the simulation clock so a slow encoder cannot drop frames.
      window.requestAnimationFrame = () => 0
      view = 'export'
    })
    await page.waitForTimeout(100)
    await page.evaluate(() => {
      Math.random = townNoise(129)
      townCamera = townGoal = 104
      clock = 0
      openTown()
      const cv = $('#townCanvas')
      cv.style.width = '1280px'
      cv.style.height = '720px'
      townPeople = arriveInTown(formation(), 135, measureTown(cv).w, [])
      townCamera = townGoal = 90
      townLast = 0
      delete cv.lastStreet
    })
    const target = process.argv[2] || 'Save-Saturday-Town-v0.13.mp4'
    ff = spawn(
      'ffmpeg',
      [
        '-v',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-c:v',
        'mjpeg',
        '-r',
        '30',
        '-i',
        'pipe:0',
        '-an',
        '-pix_fmt',
        'yuv420p',
        '-c:v',
        'libx264',
        '-threads',
        '4',
        '-preset',
        'fast',
        '-crf',
        '15',
        '-movflags',
        '+faststart',
        target,
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] }
    )
    const status = once(ff, 'close')
    for (let i = 0; i < 240; i++) {
      const url = await page.evaluate((i) => {
        clock = i / 30
        const ease = (start, span) => {
          const p = clip((clock - start) / span, 0, 1)
          return p * p * (3 - 2 * p)
        }
        if (i < 183) townGoal = townCamera = 90 + 121 * ease(1.7, 1.72) - 76 * ease(4.48, 1.35)
        if (i === 183) gatherParty()
        if (rally) advanceRally()
        drawTown()
        return $('#townCanvas').toDataURL('image/jpeg', 0.975)
      }, i)
      if (!ff.stdin.write(Buffer.from(url.split(',')[1], 'base64'))) await once(ff.stdin, 'drain')
    }
    ff.stdin.end()
    const [code] = await status
    if (code) throw Error('Encoding error ' + code)
    console.log(target)
  } finally {
    if (ff && !ff.stdin.writableEnded) ff.stdin.end()
    await b.close()
  }
}
tour().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
