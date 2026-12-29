import { pix, battleAtlas, drawBattleFrame, mark, PI, round, pixelCanvas, clip } from '../render/pixel.js'
import { mix } from '../render/scene.js'
import { supports } from '../core/characters.js'

// 12 cels × 60 ms. Pose indices 24–39 address the motion sheet, just as in the archive.
// Offsets move the gesture within its own slot. The simulation still resolves a single hit at .34 s.
const castTracks = [
  {
    pose: [20, 21, 21, 14, 22, 22, 23, 14, 22, 23, 3, 0],
    dx: [0, -2, -4, -2, 3, 5, 0, 1, 5, 2, 0, 0],
    up: [0, 0, 0, 2, 6, 7, 4, 2, 3, 1, 0, 0],
  },
  {
    pose: [0, 2, 2, 21, 12, 22, 22, 22, 23, 23, 2, 0],
    dx: [0, 0, 0, -1, -1, 0, 0, 0, 0, 0, 0, 0],
    up: [0, 0, 1, 3, 6, 8, 8, 7, 6, 4, 1, 0],
  },
  {
    pose: [0, 21, 21, 8, 12, 12, 9, 12, 8, 9, 8, 0],
    dx: [0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0],
    up: [0, 0, 0, 1, 10, 16, 17, 13, 5, 0, 0, 0],
  },
  {
    pose: [14, 32, 32, 29, 33, 34, 22, 23, 34, 30, 14, 0],
    dx: [0, -2, -4, -4, 1, 6, 5, 1, 4, 1, 0, 0],
    up: [0, 0, 0, 2, 8, 8, 4, 2, 2, 0, 0, 0],
  },
]
const CAST_CELS = 12,
  CAST_CELL = 128,
  CAST_FOOT = 112
const castCache = new Map()
function stampLine(c, x, y, u, v, col, width = 2) {
  const count = Math.max(1, Math.ceil(Math.max(Math.abs(u - x), Math.abs(v - y))))
  for (let n = 0; n <= count; n++) pix(c, col, mix(x, u, n / count), mix(y, v, n / count), width, width)
}
function castBody(c, k, f, backup, dx = 0) {
  const track = castTracks[k],
    pose = track.pose[f],
    actor = supports[k].actor
  const source = backup || battleAtlas[actor + (pose >= 24 ? 'Walk' : '')]
  drawBattleFrame(c, source, backup ? pose : pose % 24, 64 + track.dx[f] + dx, CAST_FOOT - track.up[f], 96)
}
function mailCast(c, f) {
  // Twin wind trails. The second letter catches up on the follow-through.
  for (let i = 0; i < 2; i++) {
    const t = (f - i * 2 - 1) / 5
    if (t < 0 || t >= 1) continue
    const px = (p) => 12 + 105 * Math.sin(p * 1.27),
      py = (p) => 95 - i * 9 - 61 * p * p * p
    for (let j = 12; j >= 0; j--) {
      const p = t - j * 0.022
      if (p < 0) continue
      const x = px(p),
        y = py(p)
      pix(c, '#de624a', x, y + 2, 5, 3)
      pix(c, '#ffb447', x, y - 1, 5, 4)
      if (j < 10) pix(c, '#fff4bf', x, y - 2, 5, 3)
      if (j % 6 === 3) pix(c, '#fff3a5', x - 2, y + 7, 3, 2)
    }
    const x = px(t),
      y = py(t)
    pix(c, '#883d37', x - 9, y - 6, 19, 13)
    pix(c, '#ffdd87', x - 8, y - 5, 17, 11)
    pix(c, '#fff7d7', x - 7, y - 5, 15, 8)
    for (const d of [-1, 1]) stampLine(c, x, y, x + d * 7, y - 5, '#ea8743')
    pix(c, '#e45343', x - 1, y - 1, 4, 4)
    mark(c, x + 8, y - 6, '#fff3a1', 3)
  }
}
function crystalCast(c, f, front) {
  const a = Math.sin((PI * f) / 11)
  if (a < 0.05) return
  if (!front) {
    // Edge-lit panes open upward from the floor.
    for (let i = -2; i <= 2; i++) {
      const x = 64 + i * 22,
        y = 107 - (104 - Math.abs(i) * 12) * a
      c.fillStyle = '#6fdcf054'
      c.beginPath()
      c.moveTo(x - 10, 107)
      c.lineTo(x - 10, y + 13)
      c.lineTo(x, y)
      c.lineTo(x + 10, y + 13)
      c.lineTo(x + 10, 107)
      c.fill()
      for (const d of [-1, 1]) {
        stampLine(c, x, y, x + 10 * d, y + 13, '#e0fff9')
        pix(c, d === 1 ? '#67ede6' : '#c0fafa', x + d * 10, y + 13, 2, Math.max(0, 94 - y))
      }
    }
    return
  }
  for (let i = 0; i < 3; i++) {
    const x = [19, 105, 115][i],
      y = 104 - a * [38, 52, 25][i],
      h = round(a * (i === 1 ? 18 : 12))
    for (let v = -h; v <= h; v++) {
      const half = round((h - Math.abs(v)) * 0.55)
      pix(c, '#196472', x - half - 2, y + v, half * 2 + 5)
      pix(c, v > 0 ? '#229a90' : '#53e6c8', x - half, y + v, half * 2 + 1)
      pix(c, v > 0 ? '#a1ffe6' : '#f3fff0', x, y + v, half + 1)
    }
    mark(c, x + 2, y - h, '#fff8b1', 4)
  }
  for (let j = 0; j < 16; j++) {
    const t = (j * PI) / 16
    pix(c, '#adfff3', 64 + Math.cos(t) * 52, 105 + Math.sin(t) * 8, 5, 2)
  }
}
function flowerCast(c, f) {
  const t = f / 11
  if (f === 0 || f === 11) return
  const bloom = Math.sin(t * PI)
  for (let i = 0; i < 7; i++) {
    const q = i * 2.399 + t * 3.4,
      x = 64 + Math.cos(q) * (45 + bloom * 8),
      y = 98 + Math.sin(q) * 15 - t * (53 + (i % 3) * 16)
    if (x > 34 && x < 96 && y < 76) continue
    const r = bloom * (i % 2 ? 3 : 5)
    pix(c, '#328969', x - 6, y + 4, 8, 4)
    pix(c, '#aaf0a0', x - 8, y + 3, 6, 3)
    for (let j = 0; j < 5; j++) {
      const u = q + (j * 2 * PI) / 5,
        xx = x + Math.cos(u) * r,
        yy = y + Math.sin(u) * r
      pix(c, i % 2 ? '#8b72b8' : '#d77593', xx - r * 0.5, yy - r * 0.5 + 2, r + 2, r + 2)
      pix(c, i % 2 ? '#e6d6ff' : '#ffcbd8', xx - r * 0.5, yy - r * 0.5, r + 2, r + 2)
    }
    pix(c, '#fffbb5', x - 1, y - 1, 4, 4)
  }
  for (let j = 0; j < 3; j++) {
    const x = [29, 102, 65][j] + Math.sin(t * 7 + j) * 4,
      y = 109 - ((t + j * 0.28) % 1) * (j === 2 ? 25 : 49)
    pix(c, '#5cd998', x - 5, y - 1, 12, 5)
    pix(c, '#5cd998', x - 1, y - 5, 5, 12)
    pix(c, '#faffd2', x - 4, y, 10, 3)
    pix(c, '#faffd2', x, y - 4, 3, 10)
  }
}
function timeCast(c, f, front) {
  if (f < 1 || f > 10) return
  if (!front) {
    // The dial runs backwards while the cat crouches. Keep its hands behind the face.
    const r = 38 + 13 * Math.sin((f * PI) / 11)
    for (let i = 0; i < 60; i++) {
      const a = (i * PI) / 30
      const x = 64 + Math.sin(a) * r,
        y = 59 - Math.cos(a) * r
      if (i % 5 === 0) stampLine(c, x, y, x - 6 * Math.sin(a), y + 6 * Math.cos(a), '#ffde95', 3)
      else pix(c, '#cab2ff', x, y, 3, 3)
    }
    stampLine(c, 64, 59, 64 + Math.cos(f) * r, 59 - Math.sin(f) * r, '#fff2b5', 2)
    if (f >= 4 && f <= 8) {
      c.save()
      c.globalAlpha = 0.32
      castBody(c, 3, f - 1, null, -11)
      c.restore()
    }
  } else if (f >= 4 && f <= 9) {
    const p = (f - 4) / 5
    for (let j = 0; j < 3; j++) {
      const end = Math.min(1, p * 2.7 + 0.25 - j * 0.13),
        start = Math.max(0, p * 2.2 - 1.25)
      for (let n = start; n < end; n += 0.018) {
        const x = 98 + j * 9 + 10 * Math.sin(n * PI) - 26 * n,
          y = 32 + j * 4 + 67 * n
        pix(c, '#7047a0', x - 2, y, 8, 3)
        pix(c, '#d4a4ff', x - 1, y, 6, 3)
        if (n > 0.08 && n < 0.95) pix(c, '#fff9f1', x, y, 3, 2)
      }
      mark(c, 98 + j * 9 + 10 * Math.sin(end * PI) - 26 * end, 32 + j * 4 + 67 * end, '#ffdda1', 4)
    }
  }
}
function castCell(k, f, backup = null) {
  const key = (backup ? 'old' : 'new') + ':' + k + ':' + f
  if (castCache.has(key)) return castCache.get(key)
  const cv = pixelCanvas(CAST_CELL, CAST_CELL),
    c = cv.getContext('2d')
  c.imageSmoothingEnabled = false
  if (k === 1) crystalCast(c, f, false)
  if (k === 3) timeCast(c, f, false)
  castBody(c, k, f, backup)
  if (k === 0) mailCast(c, f)
  if (k === 1) crystalCast(c, f, true)
  if (k === 2) flowerCast(c, f)
  if (k === 3) timeCast(c, f, true)
  castCache.set(key, cv)
  return cv
}
function paintCast(c, k, x, y, size, phase, backup = null) {
  const f = clip(Math.floor(phase * CAST_CELS), 0, CAST_CELS - 1),
    scale = size / 96
  c.save()
  c.imageSmoothingEnabled = false
  c.drawImage(
    castCell(k, f, backup),
    round(x - 64 * scale),
    round(y - CAST_FOOT * scale),
    round(CAST_CELL * scale),
    round(CAST_CELL * scale)
  )
  c.restore()
}

export { castTracks, CAST_CELS, CAST_CELL, castCell, paintCast }
