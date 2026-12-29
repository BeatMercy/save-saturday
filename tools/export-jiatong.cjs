// Small independent motion proof using the same transparent frames as the game.
const sharp = require('sharp'),
  path = require('node:path')
const W = 382,
  H = 129,
  scale = 3
const load = (key) =>
  sharp(path.join(__dirname, '../dist/assets/' + key + '.webp'))
    .ensureAlpha()
    .raw()
    .toBuffer()
async function exportProof() {
  const cast = ['feini', 'jiatong', 'miya', 'xina']
  const poses = await Promise.all(cast.map(load))
  const runs = await Promise.all(cast.map((a) => load(a + 'Walk')))
  const stroll = await load('stroll')
  const beat = [
    ['pose', 0, 920],
    ['pose', 1, 110],
    ['pose', 0, 380],
  ]
  for (let cycle = 0; cycle < 2; cycle++) for (let k = 0; k < 4; k++) beat.push(['walk', k, 240])
  for (let cycle = 0; cycle < 3; cycle++) for (let k = 0; k < 4; k++) beat.push(['run', k + 4, 110])
  beat.push(
    ['pose', 0, 330],
    ['pose', 20, 190],
    ['pose', 21, 190],
    ['pose', 22, 190],
    ['pose', 23, 360],
    ['pose', 0, 470]
  )
  for (const k of [2, 3, 15, 15, 3]) beat.push(['pose', k, 210])
  const total = beat.length
  const frames = []
  for (let i = 0; i < total; i++) {
    const raw = Buffer.alloc(W * H * 3)
    function pix(x, y, c) {
      if (x >= 0 && x < W && y >= 0 && y < H) raw.writeUIntBE(c, 3 * (x + y * W), 3)
    }
    function band(a, b, k) {
      let result = 0
      for (const shift of [16, 8, 0])
        result |= Math.round(((a >> shift) & 255) * (1 - k) + ((b >> shift) & 255) * k) << shift
      return result
    }
    function ellipse(cx, cy, w, h, col) {
      for (let x = -w; x <= w; x++)
        for (let y = -h; y <= h; y++)
          if ((x * x) / (w * w) + (y * y) / (h * h) <= 1) pix(x + cx, y + cy, col)
    }
    function star(x, y, r, c) {
      for (let u = -r; u <= r; u++) {
        pix(x + u, y, c)
        pix(x, y + u, c)
        if (r > 2 && Math.abs(u) <= 1) {
          pix(x + u, y - 1, c)
          pix(x + u, y + 1, c)
        }
      }
    }
    function cell(atlas, n, cx, baseline) {
      for (let y = 0; y < 96; y++)
        for (let x = 0; x < 96; x++) {
          const at = 4 * ((y + Math.floor(n / 4) * 96) * 384 + x + (n % 4) * 96)
          const a = atlas[at + 3] / 255
          const dx = cx + x - 48,
            dy = baseline + y - 92
          if (a > 0) pix(dx, dy, band(raw.readUIntBE((dy * W + dx) * 3, 3), atlas.readUIntBE(at, 3), a))
        }
    }
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const c =
          y < 94
            ? band(0x60899b, 0xb4d5d1, (Math.floor(y / 3) * 3) / 96)
            : y < 97
              ? 0xf3e6c8
              : band(0xdcd6c3, 0xc0c5b7, (y - 97) / 32)
        pix(x, y, c)
      }
    for (let j = 0; j < 36; j++) {
      const x = (j * 107 + 54) % W,
        y = (j * 17 + 10) % 78
      star(x, y, j % 6 ? 0 : 1, 0xcde4de)
    }
    for (let j = 0; j < 28; j++) {
      let x = (j * 53 + 11) % W,
        y = 97 + ((j * 17 + 11) % 30)
      for (let l = 0; l < 2 + (j % 5); l++) pix(x + l, y, 0xece1c9)
    }
    const [source, n] = beat[i]
    for (let k = 0; k < 4; k++) {
      const x = 53 + 92 * k
      ellipse(x, 111, 26, 4, 0xada9a9)
      ellipse(x, 111, 20, 3, 0x9f9ba4)
      if (source === 'walk') cell(stroll, k * 4 + n, x, 112)
      else cell((source === 'run' ? runs : poses)[k], n, x, 112)
    }
    const crown = [
      '......m......',
      's....mmm....s',
      'mm..mmmmm..mm',
      'mmmmmmmmmmmmm',
      '.mmmmmmmmmmm.',
      '.bbbbbbbbbbb.',
      '.............',
      '.ggggggggggg.',
    ]
    for (let y = 0; y < crown.length; y++)
      for (let x = 0; x < 13; x++) {
        const shade = { g: 0xffe8a0, b: 0xf2b763, m: 0xffdc7c, s: 0xfff8be }[crown[y][x]]
        if (shade) pix(139 + x, 9 + y, shade)
      }
    frames.push(
      await sharp(raw, { raw: { width: W, height: H, channels: 3 } })
        .resize({ width: W * scale, kernel: 'nearest' })
        .raw()
        .toBuffer()
    )
  }
  const raw = { width: W * scale, height: H * scale * total, channels: 3, pageHeight: H * scale }
  await sharp(Buffer.concat(frames), { raw })
    .gif({ delay: beat.map((b) => b[2]), loop: 0, dither: 0, effort: 5 })
    .toFile(process.argv[2] || 'Jiatong-v0.13.gif')
}
exportProof().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
