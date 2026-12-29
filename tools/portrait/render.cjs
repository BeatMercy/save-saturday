// Frame-accurate render from the production player, without any game UI.
const { chromium } = require('playwright')
const fs = require('node:fs'),
  path = require('node:path')
const root = path.resolve(__dirname, '../..')
const dir = path.resolve(process.env.QA_DIR || path.join(root, '.qa/live'))
const video = process.argv.includes('--video')
async function run() {
  fs.mkdirSync(dir, { recursive: true })
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
  })
  try {
    const page = await browser.newPage()
    page.on('console', (v) => {
      if (v.type() === 'error') console.error(v.text().slice(0, 260))
    })
    const code = require('esbuild').buildSync({
      entryPoints: [path.join(root, 'src/live2d/renderer.js')],
      bundle: true,
      format: 'iife',
      globalName: 'Rig',
      write: false,
    }).outputFiles[0].text
    await page.addScriptTag({ content: code })
    const { ART, LIVE } = JSON.parse(
      fs
        .readFileSync(path.join(root, 'dist/game.html'), 'utf8')
        .split('id="assets">')[1]
        .split('</script>')[0]
    )
    await page.evaluate(
      async (model) => {
        const render = await Rig.createLive(model)
        const canvas = document.createElement('canvas')
        const c = canvas.getContext('2d', { willReadFrequently: true })
        const art = new Image()
        art.src = model.original
        await art.decode()
        const sky = new Image()
        sky.src = model.sky
        await sky.decode()
        const backdrop = document.createElement('canvas')
        const W = (backdrop.width = 960),
          H = (backdrop.height = 1200)
        const bg = backdrop.getContext('2d')
        const scale = Math.max((W + 100) / sky.width, (H + 100) / sky.height)
        bg.filter = 'blur(21px) saturate(65%)'
        bg.drawImage(
          sky,
          W * 0.5 - sky.width * scale * 0.5,
          H * 0.5 - sky.height * scale * 0.5,
          sky.width * scale,
          sky.height * scale
        )
        bg.filter = 'none'
        bg.fillStyle = '#a8c3cf60'
        bg.fillRect(0, 0, W, H)
        const sun = bg.createRadialGradient(110, 120, 0, 100, 180, 1080)
        sun.addColorStop(0, '#fff2c89c')
        sun.addColorStop(0.62, '#c9f1eb18')
        sun.addColorStop(1, '#0b3d5c22')
        bg.fillStyle = sun
        bg.fillRect(0, 0, W, H)
        window.capture = (mode, t, clock, kind) => {
          const view = mode === 'Original' ? art : render(mode, t, clock)
          if (kind === 'video') {
            if (canvas.width !== W) {
              canvas.width = W
              canvas.height = H
            }
            c.drawImage(backdrop, 0, 0)
            c.imageSmoothingQuality = 'high'
            c.drawImage(view, -52, 32)
            return canvas.toDataURL('image/jpeg', 0.985).split(',')[1]
          }
          const [x, y, w, h] =
            kind === 'face' ? [270, 0, 524, 640] : kind === 'eye' ? [370, 260, 320, 214] : [0, 0, 1024, 1536]
          canvas.width = w
          canvas.height = h
          if (kind !== 'clear') {
            c.fillStyle = '#98b7c0'
            c.fillRect(0, 0, w, h)
          }
          c.drawImage(view, -x, -y)
          return canvas.toDataURL().split(',')[1]
        }
      },
      { ...LIVE, texture: ART.liveTexture, original: ART.hero, sky: ART.map }
    )
    async function take(name, mode, sec, kind = 'face', clock = sec) {
      const base = await page.evaluate((args) => window.capture(...args), [mode, sec, clock, kind])
      fs.writeFileSync(
        path.join(dir, name + (kind === 'video' ? '.jpg' : '.png')),
        Buffer.from(base, 'base64')
      )
    }
    if (!video) {
      for (const [m, t] of [
        ['Idle', 0],
        ['Idle', 1.25],
        ['Idle', 1.27],
        ['Idle', 1.29],
        ['Idle', 1.39],
        ['Idle', 1.41],
        ['Idle', 1.33],
        ['Idle', 2.1],
        ['Smile', 0],
        ['Smile', 0.86],
        ['Smile', 1.54],
        ['Talk', 0],
        ['Talk', 0.49],
        ['Talk', 1.2],
        ['Nod', 0],
        ['Nod', 0.85],
        ['Original', 0],
      ]) {
        await take(m + t, m, t)
      }
      await take('neutral', 'Idle', 0, 'clear', 1)
      await take('neutral', 'Idle', 0, 'clear', 2)
    } else {
      const clips = [
        ['Idle', 2.4],
        ['Talk', 4],
        ['Nod', 2.5],
        ['Smile', 3.4],
        ['Idle', 0.7],
      ]
      let frame = 0
      for (const [mode, length] of clips) {
        for (let i = 0; i < Math.round(length * 30); i++) {
          await take('frame' + String(frame).padStart(4, '0'), mode, i / 30, 'video', frame / 30)
          frame++
        }
        console.log(mode, frame)
      }
    }
  } finally {
    await browser.close()
  }
}
run().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
