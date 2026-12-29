// Build the web version (individually cacheable artwork) and a single-file travel copy.
const fs = require('node:fs'),
  sharp = require('sharp'),
  path = require('node:path')
process.chdir(__dirname)
const read = (f) => fs.readFileSync(f, 'utf8')
const uri = (buf, ext) => 'data:image/' + ext + ';base64,' + buf.toString('base64')
const dist = '../dist/',
  base = 'assets/'
const pack = {},
  online = {}
function add(key, buf, ext = 'webp') {
  const file = base + key + '.' + ext
  fs.writeFileSync(dist + file, buf)
  pack[key] = uri(buf, ext)
  online[key] = file
}
async function creatures() {
  // Per-sheet gutters. Snap each transparent drawing to the common baseline in a 96px grid.
  const layers = []
  for (let page = 0; page < 2; page++) {
    const file = '../art/v07/creatures-' + (page ? 'b' : 'a') + '.png'
    const ys = page ? [0, 360, 646, 958, 1263, 1620] : [0, 370, 679, 970, 1280, 1619]
    const xs = page ? [0, 317, 637, 971] : [0, 300, 630, 971]
    for (let y = 0; y < 5; y++)
      for (let x = 0; x < 3; x++) {
        const width = xs[x + 1] - xs[x],
          height = ys[y + 1] - ys[y]
        const cell = await sharp(file)
          .extract({ left: xs[x], top: ys[y], width, height })
          .ensureAlpha()
          .raw()
          .toBuffer()
        let l = width,
          t = height,
          r = 0,
          b = 0
        for (let j = 0; j < height; j++)
          for (let i = 0; i < width; i++) {
            const a = 4 * (i + j * width) + 3
            if (cell[a] < 96) {
              cell[a] = 0
              continue
            }
            l = Math.min(l, i)
            r = Math.max(r, i)
            t = Math.min(t, j)
            b = Math.max(b, j)
          }
        if (r - l < 120 || b - t < 120) throw Error('Missing monster ' + [page, y, x])
        const { data, info } = await sharp(cell, { raw: { width, height, channels: 4 } })
          .extract({ left: l, top: t, width: 1 + r - l, height: 1 + b - t })
          .resize(90, 90, { fit: 'inside' })
          .png()
          .toBuffer({ resolveWithObject: true })
        layers.push({
          input: data,
          left: x * 96 + Math.floor((96 - info.width) / 2),
          top: (y + page * 5) * 96 + 92 - info.height,
        })
      }
  }
  const atlas = await sharp({ create: { width: 288, height: 960, channels: 4, background: '#00000000' } })
    .composite(layers)
    .png()
    .toBuffer()
  fs.writeFileSync('../art/v07/encounters.png', atlas)
  add('creatures', await sharp(atlas).webp({ quality: 94, alphaQuality: 100 }).toBuffer())
}
async function build() {
  fs.mkdirSync(dist + base, { recursive: true })
  await require('./pack-actors.cjs')()
  add('stroll', await sharp('../art/v13/stroll.png').webp({ lossless: true }).toBuffer())
  // The v0.12 ponytail alternate is lazy-loaded in the review panel only. Keep it outside the gameplay atlas.
  const backup = await sharp({ create: { width: 384, height: 1056, channels: 4, background: '#00000000' } })
    .composite([
      { input: '../art/archive/ponytail-v0.12/packed/actions.png', left: 0, top: 0 },
      { input: '../art/archive/ponytail-v0.12/packed/motion.png', left: 0, top: 576 },
      { input: '../art/archive/ponytail-v0.12/packed/stroll.png', left: 0, top: 960 },
    ])
    .webp({ lossless: true })
    .toBuffer()
  add('jiatongBackup', backup)
  await creatures()
  const mini = []
  for (const name of ['town', 'workshop']) {
    const src = '../art/loading/' + name + '.png'
    mini.push(uri(await sharp(src).resize(360).webp({ quality: 54 }).toBuffer(), 'webp'))
    add(
      name,
      await sharp(src).resize({ width: 1536, withoutEnlargement: true }).webp({ quality: 81 }).toBuffer()
    )
  }
  add('landscapes', await sharp('../art/v07/landscapes.png').webp({ quality: 92 }).toBuffer())
  add(
    'street',
    await sharp('../art/v07/street.png').modulate({ saturation: 0.83 }).webp({ quality: 91 }).toBuffer()
  )
  for (const actor of ['feini', 'jiatong', 'xina', 'miya']) {
    for (const [key, dir] of [
      [actor, 'sprites'],
      [actor + 'Walk', 'characters/motion'],
    ]) {
      add(
        key,
        await sharp('../art/' + dir + '/' + actor + '.png')
          .webp({ lossless: true })
          .toBuffer()
      )
    }
  }
  add('skills', fs.readFileSync('../art/sprites/skills.png'), 'png')
  for (const [k, src, q] of [
    ['hero', 'jiatong.png', 93],
    ['map', 'coast.png', 90],
    ['portraitX', 'xina.png', 88],
  ]) {
    add(
      k,
      await sharp('../src/' + src)
        .webp({ quality: q, alphaQuality: 98 })
        .toBuffer()
    )
  }
  add('cardSky', fs.readFileSync('../sar-cards/xina-bg.webp'))
  add('cardFrame', fs.readFileSync('../sar-cards/xina-frame.png'), 'png')
  const modelDir = '../art/characters/motion/'
  const refs = JSON.parse(read(modelDir + 'live/Jiatong.model3.json')).FileReferences
  const clips = Object.fromEntries(
    Object.entries(refs.Motions).map(([k, [clip]]) => [k, JSON.parse(read(modelDir + 'live/' + clip.File))])
  )
  const layout = JSON.parse(read(modelDir + 'layout.json'))
  const moc = fs.readFileSync(modelDir + 'live/' + refs.Moc)
  fs.writeFileSync(dist + base + refs.Moc, moc)
  add(
    'liveTexture',
    await sharp('../art/v13/texture-source.png')
      .resize(1024, 512, { fit: 'fill' })
      .webp({ quality: 96, alphaQuality: 100 })
      .toBuffer()
  )
  const common = {
    PREVIEW_DATA: mini,
    SAR_CARD_DATA: JSON.parse(read('../sar-cards/xina-starlight.sarcard.json')),
  }
  const render = () => writePages({ common, clips, layout, moc, refs })
  render()
  return render
}
function writePages({ common, clips, layout, moc, refs }) {
  const src = '../src/'
  const css = ['loader', 'base', 'battle', 'sar-demo', 'world']
    .map((f) => read(src + 'styles/' + f + '.css'))
    .join('\n')
  const js = require('esbuild').buildSync({
    entryPoints: [src + 'app/main.js'],
    bundle: true,
    format: 'iife',
    charset: 'utf8',
    write: false,
    target: 'es2020',
  }).outputFiles[0].text
  const template = (k) => read(src + 'templates/' + k + '.html')
  const shell = template('shell')
    .replace('<!--WAIT-->', () => template('loader'))
    .replace('<!--SAR_DIALOG-->', () => template('sar-dialog'))
  fs.writeFileSync(dist + 'app.js', js)
  fs.writeFileSync(dist + 'style.css', css)
  for (const [name, manifest] of [
    ['index', online],
    ['game', pack],
  ]) {
    const offline = name === 'game'
    const LIVE = {
      clips,
      layout,
      moc: offline ? 'data:application/octet-stream;base64,' + moc.toString('base64') : base + refs.Moc,
    }
    const config = JSON.stringify({ ...common, ART: manifest, LIVE }).replaceAll('<', '\\u003c')
    const styles = offline ? '<style>' + css + '</style>' : '<link rel="stylesheet" href="style.css">'
    const app = offline
      ? '<script>' + js.replace(/<\/script/gi, '<\\/script') + '</script>'
      : '<script src="app.js"></script>'
    const html = shell
      .replace('<!--STYLES-->', () => styles)
      .replace('<!--ASSETS-->', () => '<script type="application/json" id="assets">' + config + '</script>')
      .replace('<!--APP-->', () => '<!--APP-->' + app + '<!--END-->')
    fs.writeFileSync(dist + name + '.html', html)
    console.log(name, Buffer.byteLength(html), 'bytes')
  }
}
module.exports = build
if (require.main === module)
  build().catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
