const test = require('node:test'),
  assert = require('node:assert/strict')
const path = require('node:path'),
  sharp = require('sharp')
const file = (p) => path.resolve(__dirname, '..', p)
async function rgba(p) {
  return sharp(file(p)).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
}
for (const [atlas, web, count] of [
  ['sprites/jiatong', 'jiatong', 24],
  ['characters/motion/jiatong', 'jiatongWalk', 16],
  ['v13/stroll', 'stroll', 16],
]) {
  test(
    atlas + ' uses 96px aligned cells, a solid edge and the same exact colors after web packing',
    async () => {
      const { data, info } = await rgba('art/' + atlas + '.png')
      assert.equal(info.width, 384)
      assert.equal(info.height, count * 24)
      const palette = new Set()
      for (let n = 0; n < count; n++) {
        if (web === 'stroll' && n % 4 === 0) palette.clear()
        let opaque = 0,
          foot = 0
        for (let y = 0; y < 96; y++)
          for (let x = 0; x < 96; x++) {
            const offset = 4 * ((y + 96 * Math.floor(n / 4)) * info.width + x + 96 * (n % 4))
            const alpha = data[offset + 3]
            if (alpha === 0) continue
            assert.equal(alpha, 255)
            assert.ok(x >= 2 && x <= 93 && y > 0)
            palette.add(data.readUInt32BE(offset))
            opaque++
            foot = y
          }
        assert.equal(foot, 91)
        assert.ok(opaque > 1400)
        assert.ok(palette.size <= 255)
      }
      const { data: packed } = await rgba('dist/assets/' + web + '.webp')
      assert.equal(data.length, packed.length)
      for (let i = 0; i < data.length; i += 4) {
        assert.equal(packed[i + 3], data[i + 3])
        if (data[i + 3]) assert.equal(data.readUInt32BE(i), packed.readUInt32BE(i))
      }
    }
  )
}

test('All four actors share the same baseline, 86px idle height and near two-head proportions', async () => {
  const { data } = await rgba('art/characters/idle.png')
  for (let k = 0; k < 4; k++) {
    const xs = [],
      ys = [],
      cheeks = []
    for (let y = 0; y < 96; y++) {
      let faceWidth = 0
      for (let x = 0; x < 96; x++) {
        const off = 4 * (y * 384 + 96 * k + x)
        const [r, g, b, a] = data.subarray(off, off + 4)
        if (a < 128) continue
        xs.push(x)
        ys.push(y)
        // Detect the lower edge of the skin cluster below the eyes.
        if (x >= 39 && x < 67 && r >= 225 && g >= 160 && r - g > 15 && g > b + 3) faceWidth++
      }
      if (faceWidth >= 5 && y < 56) cheeks.push(y)
    }
    assert.equal(Math.min(...ys), 6)
    assert.equal(Math.max(...ys), 91)
    const width = Math.max(...xs) - Math.min(...xs) + 1
    assert.ok(width >= 59 && width <= 66)
    const headHeight = Math.max(...cheeks) - Math.min(...ys) + 2
    assert.ok(headHeight >= 42 && headHeight <= 45)
    assert.ok(xs.length >= 3400 && xs.length <= 3750)
  }
})
test('The archived sheet preserves every visible pixel of all 44 archived ponytail frames in order', async () => {
  const { data: packed, info } = await rgba('dist/assets/jiatongBackup.webp')
  assert.equal(info.width, 384)
  assert.equal(info.height, 96 * 11)
  let pos = 0
  for (const part of ['packed/actions', 'packed/motion', 'packed/stroll']) {
    const { data: old } = await rgba('art/archive/ponytail-v0.12/' + part + '.png')
    for (let i = 0; i < old.length; i += 4, pos += 4) {
      assert.equal(packed[pos + 3], old[i + 3])
      if (old[i + 3]) assert.equal(packed.readUInt32BE(pos), old.readUInt32BE(i))
    }
  }
  assert.equal(pos, packed.length)
})
test('Town walk sheet only replaces Jiatong and uses all four of her new frames', async () => {
  const { data: old } = await rgba('art/v09/stroll.png')
  const { data: current } = await rgba('art/v13/stroll.png')
  const { data: newWalk } = await rgba('art/v13/jiatong-stroll.png')
  const stride = 384 * 96 * 4
  for (let i = 0; i < 4; i++) {
    const row = (b) => b.subarray(i * stride, (i + 1) * stride)
    assert.ok(row(current).equals(i === 1 ? newWalk : row(old)))
  }
})

test('The original portrait, model and four motion curves survive both builds', () => {
  const fs = require('node:fs')
  const bytes = (p) => fs.readFileSync(file(p))
  const json = (buf) => JSON.parse(buf.toString())
  const model = 'art/characters/motion/live/'
  assert.ok(bytes('src/jiatong.png').equals(bytes('art/v08/jiatong-portrait.png')))
  assert.ok(!bytes('src/jiatong.png').equals(bytes('art/archive/ponytail-v0.12/portrait.png')))
  for (const target of ['index', 'game']) {
    const html = bytes('dist/' + target + '.html').toString()
    const { LIVE, ART } = JSON.parse(html.split('id="assets">')[1].split('</script>')[0])
    const unpack = (src) =>
      src.startsWith('data:') ? Buffer.from(src.split(',')[1], 'base64') : bytes('dist/' + src)
    assert.ok(unpack(LIVE.moc).equals(bytes(model + 'Jiatong.moc3')))
    assert.ok(unpack(ART.liveTexture).equals(bytes('dist/assets/liveTexture.webp')))
    for (const clip of ['Idle', 'Talk', 'Nod', 'Smile'])
      assert.deepEqual(LIVE.clips[clip], json(bytes(model + clip + '.motion3.json')))
    assert.equal(html.includes('Only bundled by the automated browser tests'), false)
  }
})
