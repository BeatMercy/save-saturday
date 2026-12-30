// Rebuild the v0.13 art from the new drawings. Keep every pose on the 96 x 96 gameplay grid.
const sharp = require('sharp'),
  path = require('node:path'),
  fs = require('node:fs')
const art = (p) => path.resolve(__dirname, '../art', p)
const empty = (w, h) => sharp({ create: { width: w, height: h, channels: 4, background: '#00000000' } })
const indexed = { palette: true, colours: 256, dither: 0, effort: 8 }
// Match the same animation beats as Feini. Standing sprites are 86 px from crown to sole.
const frameHeights = {
  actions: [86, 86, 85, 86, 86, 86, 79, 68, 84, 84, 75, 69, 82, 67, 78, 86, 86, 83, 80, 79, 83, 86, 84, 84],
  motion: [80, 75, 80, 81, 77, 80, 78, 81, 77, 80, 76, 80, 79, 68, 67, 80, 84, 86, 84, 86],
}
// The new sheets have nonuniform horizontal gutters between rows.
const cuts = { actions: [0, 255, 507, 757, 1004, 1260, 1536], motion: [0, 279, 555, 828, 1110, 1402] }
const bearing = {
  actions: [0, 0, 0, -1, 0, 0, -2, 0, 0, 0, -2, 0, 0, 0, 0, -1, 0, 0, 0, 0, 0, 0, 2, 1],
  motion: [0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0],
}
async function pack(set) {
  const {
    data: raw,
    info: { width: W, height: H },
  } = await sharp(art('jiatong/jiatong-' + set + '.png'))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const heights = frameHeights[set],
    rows = heights.length / 4,
    layers = []
  for (let n = 0; n < heights.length; n++) {
    const col = n % 4,
      row = Math.floor(n / 4)
    const x0 = Math.round((col * W) / 4),
      x1 = Math.round(((col + 1) * W) / 4)
    const y0 = cuts[set][row],
      y1 = cuts[set][row + 1]
    let R = x0,
      B = y0,
      L = x1,
      T = y1
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        if (raw[4 * (y * W + x) + 3] < 150) continue
        L = Math.min(x, L)
        R = Math.max(x, R)
        T = Math.min(y, T)
        B = Math.max(y, B)
      }
    if (L >= R || T >= B || L <= x0 || R >= x1 - 1 || T <= y0 || B >= y1 - 1)
      throw Error('Invalid gutter ' + set + '-' + n)
    const h = heights[n],
      w = Math.min(90, Math.round((h * 1.2 * (R - L + 1)) / (B - T + 1)))
    if (w < 36 || (h * (R - L + 1)) / (B - T + 1) > 92)
      throw Error('Unexpected sprite aspect ' + set + '-' + n)
    const rgba = await sharp(raw, { raw: { width: W, height: H, channels: 4 } })
      .extract({ left: L, top: T, width: R - L + 1, height: B - T + 1 })
      .resize(w, h, { fit: 'fill', kernel: 'lanczos3' })
      .sharpen({ sigma: 0.7, m1: 1.1, m2: 2.1 })
      .raw()
      .toBuffer()
    for (let i = 0; i < rgba.length; i += 4) {
      if (rgba[i + 3] < 112) {
        rgba.fill(0, i, i + 4)
        continue
      }
      rgba[i + 3] = 255
    }
    layers.push({
      input: rgba,
      raw: { width: w, height: h, channels: 4 },
      left: 96 * col + Math.floor((96 - w) / 2) + bearing[set][n],
      top: 96 * row + 92 - h,
    })
  }
  return layers
}
async function build() {
  const actions = await pack('actions'),
    motion = await pack('motion')
  await empty(384, 576).composite(actions).png(indexed).toFile(art('sprites/jiatong.png'))
  await empty(384, 384)
    .composite(motion.slice(0, 16))
    .png(indexed)
    .toFile(art('characters/motion/jiatong.png'))
  // Only the second row changes. Copy each companion byte-for-byte from the prior game.
  const walk = motion.slice(16).map((layer) => ({ ...layer, top: layer.top - 384 }))
  const stride = await empty(384, 96).composite(walk).png(indexed).toBuffer()
  fs.writeFileSync(art('jiatong/jiatong-stroll.png'), stride)
  const base = await sharp(art('sprites/stroll-base.png')).ensureAlpha().raw().toBuffer()
  const replacement = await sharp(stride).ensureAlpha().raw().toBuffer()
  replacement.copy(base, 384 * 96 * 4)
  await sharp(base, { raw: { width: 384, height: 384, channels: 4 } })
    .png()
    .toFile(art('sprites/stroll.png'))
  const cast = ['feini', 'jiatong', 'miya', 'xina']
  for (const actor of cast) {
    const idle = await sharp(art('sprites/' + actor + '.png'))
      .extract({ left: 0, top: 0, width: 96, height: 96 })
      .png()
      .toBuffer()
    fs.writeFileSync(art('characters/sprites/' + actor + '.png'), idle)
  }
  await empty(384, 96)
    .composite(
      cast.map((id, i) => ({
        input: art('characters/sprites/' + id + '.png'),
        left: 96 * i,
        top: 0,
      }))
    )
    .png()
    .toFile(art('characters/idle.png'))
}
if (require.main === module)
  build().catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
module.exports = build
