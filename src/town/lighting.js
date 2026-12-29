import { pix, round, pixelCanvas, battleAtlas, PI, clip } from '../render/pixel.js'
import { reduced } from '../ui/dom.js'

// Street coordinates are 300 × 100. Bake the stationary masonry, eaves and contact
// occlusion once at six samples per street unit, independently of the viewport.
const TOWN_RES = 6

function townNoise(seed) {
  let state = seed
  return () => (state = (state * 16807) % 2147483647) / 2147483647
}
function pool(c, x, y, rx, ry, ink, strength, slant = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(slant)
  c.scale(rx, ry)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, ink)
  g.addColorStop(0.48, ink + '9c')
  g.addColorStop(1, ink + '00')
  c.globalAlpha *= strength
  c.fillStyle = g
  c.fillRect(-1, -1, 2, 2)
  c.restore()
}
function harborPaving(c, rng) {
  // Front edges get progressively deeper towards the viewer. Staggered joints,
  // chipped corners, lit back bevel and a shaded riser for each individual stone.
  c.save()
  const t = TOWN_RES
  c.scale(1 / t, 1 / t)
  const courses = [503, 514, 527, 542, 560, 580, 603],
    w = 300 * t
  const swatches = ['#eadac1', '#deceb9', '#e9d8bf', '#e1cdb4', '#efddc1', '#d8cab8', '#e6d7c2', '#ead6bd']
  pix(c, '#a59285', 0, 503, w, 99)
  for (let j = 0; j < courses.length - 1; j++) {
    let x = -round((j % 2 ? 0.47 : 0.13) * (32 + j * 5))
    while (x < w) {
      const width = round((29 + j * 5) * (0.72 + 0.62 * rng())),
        lift = rng() < 0.16 ? 2 : 0
      const top = courses[j] - lift,
        bottom = courses[j + 1] - 1 - round(rng() * 1.6) - lift
      const depth = 1 + round(rng() * 1.5) + lift,
        chip = 1 + round(2 * rng())
      const tint = swatches[Math.floor(rng() * swatches.length)]
      pix(c, '#5e485052', x + 2, bottom + 1, width, depth + 1)
      pix(c, '#aa8e7e', x + 1, bottom - 1, width - 1, depth + 1)
      pix(c, '#c6ab93', x + 2, bottom, width - chip - 2, depth - 1)
      pix(c, tint, x + chip, top, width - 2 * chip, bottom - top)
      pix(c, tint, x + 1, top + 1, width - 2, bottom - top - 2)
      pix(c, '#fff4d9', x + chip, top, width - chip * 2, 1)
      pix(c, '#fff5d9aa', x + 1, top + 1, 1, bottom - top - 3)
      pix(c, '#a9887680', x + width - 2, top + 2, 1, bottom - top - 3)
      pix(c, '#ffebcc8c', x + 2, bottom - 1, round(width * (0.25 + 0.65 * rng())), 1)
      for (let m = 0; m < 4; m++) {
        const u = round(x + 3 + rng() * (width - 10)),
          v = round(top + 2 + rng() * (bottom - top - 5))
        pix(c, m % 2 ? '#ffefcd77' : '#af918337', u, v, 1 + round(4 * rng()), rng() > 0.84 ? 2 : 1)
      }
      if (rng() < 0.13) {
        const u = x + round(width * 0.64)
        for (let i = 0; i < 4; i++) pix(c, '#9373628a', u + Math.floor(i / 2), top + i, 1, 1)
        pix(c, '#fff2d5', u + 2, top + 3, 2, 1)
      }
      x += width
    }
  }
  c.restore()
  // Cool gradation along the foot of the wall with a narrow occlusion seam.
  const ao = c.createLinearGradient(0, 83.4, 0, 88.8)
  ao.addColorStop(0, '#312d47a6')
  ao.addColorStop(0.22, '#54486054')
  ao.addColorStop(1, '#66546800')
  c.fillStyle = ao
  c.fillRect(0, 83.4, 300, 5.4)
}
function bakeStreet() {
  const cv = pixelCanvas(300 * TOWN_RES, 100 * TOWN_RES),
    c = cv.getContext('2d'),
    rng = townNoise(6238)
  c.scale(TOWN_RES, TOWN_RES)
  c.imageSmoothingEnabled = false
  c.drawImage(battleAtlas.street, 0, 0, 300, 100)
  harborPaving(c, rng)
  const shadow = '#312d50'
  // Roof overhangs, alcoves and projecting awnings. Match the actual silhouette of each shop.
  for (const [x, y, w] of [
    [40, 49, 27],
    [112, 60, 32],
    [187, 65, 24],
    [265, 51, 25],
    [31, 68, 13],
  ]) {
    pool(c, x + 0.7, y, w, 3.9, shadow, 0.24)
    pool(c, x + 2, y + 2, w * 0.92, 6.2, shadow, 0.13)
  }
  for (const [x, width] of [
    [38, 27],
    [112, 31],
    [188, 24],
    [264, 26],
  ]) {
    pool(c, x + 4, 84, width + 5, 3.8, shadow, 0.33)
    pool(c, x, 83.3, width, 1.05, shadow, 0.58)
    pool(c, x + width - 0.4, 74, 2.6, 11, shadow, 0.21)
  }
  for (const x of [12, 66, 81, 145, 162, 213, 236, 291]) {
    pool(c, x, 83.4, 4.8, 1.35, shadow, 0.64)
    pool(c, x + 2.6, 84.6, 6.2, 1.26, shadow, 0.32, 0.24)
    pool(c, x + 0.75, 79.6, 3.4, 1, shadow, 0.5)
  }
  for (const x of [48, 112, 187, 264]) {
    pool(c, x, 82.7, x === 187 ? 18 : 8, 1.4, shadow, 0.35)
    pool(c, x, 82.7, x === 187 ? 18 : 7, 3.5, shadow, 0.23)
  }
  // The buildings cast cooler shadows to the right, broken by alleys and openings.
  for (const [x, w, d] of [
    [14, 50, 4.2],
    [82, 59, 4.7],
    [165, 46, 3.6],
    [239, 50, 5.6],
  ]) {
    c.fillStyle = '#3d49732c'
    c.beginPath()
    c.moveTo(x, 83.7)
    c.lineTo(x + w, 83.7)
    c.lineTo(x + w + 7, 83.7 + d)
    c.lineTo(x + 7, 83.7 + d)
    c.fill()
  }
  // Gradual shade from the tree canopies at each end.
  for (const x of [0, 300]) {
    pool(c, x, 74, 42, 60, shadow, 0.16)
    for (let i = 0; i < 36; i++)
      pool(
        c,
        x + (x ? 1 : -1) * (-rng() * 26),
        82 + rng() * 22,
        4 + rng() * 9,
        1 + rng() * 3,
        shadow,
        0.14,
        0.25
      )
  }
  // Windblown leaves catch in the stonework. Small tufts grow at planter bases.
  for (const x of [9, 14, 68, 79, 147, 159, 211, 215, 234, 294]) {
    pool(c, x, 84.3, 2.5, 0.42, shadow, 0.5)
    for (let i = 0; i < 8; i++) {
      const u = x + rng() * 3 - 1.5,
        v = 83.9 + rng() * 0.34,
        h = 0.5 + rng() * 1.2
      c.fillStyle = '#587360'
      c.fillRect(u, v - h, 0.33, h)
      c.fillStyle = i % 3 ? '#97ab62' : '#b7c779'
      c.fillRect(u - (i % 2 ? 0.25 : -0.15), v - h - 0.15, 0.44, 0.54)
      if (i % 4 === 1) {
        c.fillStyle = '#bf8051'
        c.fillRect(u - 0.1, v - h - 0.41, 0.68, 0.54)
        c.fillStyle = '#ffedb1'
        c.fillRect(u - 0.17, v - h - 0.61, 0.58, 0.5)
      }
    }
  }
  for (let j = 0; j < 36; j++) {
    const x = rng() * 300,
      y = j % 3 === 0 ? 98 + rng() * 2 : 84 + rng() * 3
    c.fillStyle = '#67483961'
    c.fillRect(x - 0.1, y + 0.28, 0.92, 0.22)
    c.fillStyle = j % 2 ? '#afa04d' : '#adb26c'
    c.fillRect(x, y, 0.61, 0.33)
    c.fillRect(x + 0.42, y - 0.18, 0.51, 0.28)
    c.fillStyle = '#ffed9c'
    c.fillRect(x + 0.44, y - 0.16, 0.26, 0.2)
  }
  const haze = c.createLinearGradient(0, 0, 0, 100)
  haze.addColorStop(0, '#fff1b915')
  haze.addColorStop(0.36, '#fff0d310')
  haze.addColorStop(0.8, '#43517e18')
  haze.addColorStop(1, '#687d990a')
  c.fillStyle = haze
  c.fillRect(0, 0, 300, 100)
  return cv
}
const lightPaths = [
  [-26, 14, 0.18],
  [4, 7, 0.21],
  [25, 15, 0.27],
  [48, 4, 0.22],
  [61, 8, 0.14],
  [80, 15, 0.25],
  [97, 4, 0.18],
  [116, 11, 0.23],
  [137, 5, 0.15],
  [156, 14, 0.26],
  [188, 9, 0.19],
  [207, 4, 0.22],
  [223, 16, 0.25],
  [250, 7, 0.17],
  [269, 9, 0.18],
]
let rayTexture
function shaftTexture() {
  const cv = pixelCanvas(160, 300),
    c = cv.getContext('2d')
  for (let y = 0; y < 300; y++) {
    const t = y / 300,
      width = 80 * (0.32 + 0.68 * t)
    const g = c.createLinearGradient(80 - width, 0, 80 + width, 0)
    for (const [stop, col] of [
      [0, '00'],
      [0.15, '3a'],
      [0.25, '55'],
      [0.31, 'f1'],
      [0.43, 'd6'],
      [0.52, '7b'],
      [0.6, 'b9'],
      [0.68, '83'],
      [1, '00'],
    ])
      g.addColorStop(stop, '#ffe3a2' + col)
    c.globalAlpha = Math.min(0.44 + t, 1, 10 * (1 - t))
    c.fillStyle = g
    c.fillRect(0, y, 160, 1)
  }
  return cv
}
function sunRays(c, t, left, w) {
  if (!rayTexture) rayTexture = shaftTexture()
  c.save()
  c.globalCompositeOperation = 'screen'
  // A fan with a penumbra on either side of a warm bright core. The source sways
  // very slightly, leaving pools of light and floating grains in the same coordinates.
  for (const [i, [origin, r, intensity]] of lightPaths.entries()) {
    if (origin > left + w + 13 || origin + 69 < left) continue
    const x = origin + 1.4 * Math.sin(t * 0.29 + i * 31),
      a = intensity * (0.9 + 0.1 * Math.sin(0.64 * t + i))
    c.save()
    c.translate(x, 0)
    c.transform(1, 0, 0.455, 1, 0, 0)
    c.globalAlpha = a * 1.24
    c.imageSmoothingEnabled = true
    c.drawImage(rayTexture, -r, 0, r * 2, 100)
    c.fillStyle = '#fff4c4'
    c.globalAlpha = a * 0.34
    c.fillRect(-r * 0.42, 0, Math.max(0.38, r * 0.045), 97)
    c.restore()
    c.globalAlpha = 1
    pool(c, x + 40, 91, r * 1.44, 4, '#ffdb91', a * 0.92, 0.05)
    for (let j = 0; j < 8; j++) {
      const f = (t * (0.033 + j * 0.002) + i * 0.127 + j * 0.592) % 1,
        y = 94 - f * 61
      const u = x + y * 0.455 + Math.sin(i * 7 + j * 9 + t * 0.61) * r * 0.59,
        v = j % 3 === 0 ? 0.43 : 0.26
      c.globalAlpha = Math.sin(PI * f) * (0.52 + 0.36 * Math.cos(2.5 * t + i + j * 31))
      c.fillStyle = '#fff7cb'
      c.fillRect(u, y, v, v)
      if (j === 3 && c.globalAlpha > 0.72) {
        c.fillRect(u - 0.55, y + 0.07, 1.5, 0.22)
        c.fillRect(u + 0.07, y - 0.55, 0.22, 1.5)
      }
    }
  }
  c.restore()
  // Forge glow. A second pool reaches the threshold.
  const flame = 0.78 + 0.1 * Math.sin(t * 7) + 0.09 * Math.sin(12.3 * t)
  pool(c, 111.7, 71.5, 8.4, 6.7, '#ffad3d', flame * 0.44)
  pool(c, 111.7, 71.8, 3.9, 2, '#ffdf7e', flame * 0.79)
  pool(c, 112.3, 83.8, 10.8, 2, '#ffa45e', flame * 0.26)
  c.save()
  for (let j = 0; j < 9; j++) {
    const p = (t * 0.54 + j * 0.377) % 1
    c.globalAlpha = Math.sin(p * PI) * 0.74
    c.fillStyle = j % 2 ? '#ffb940' : '#fff399'
    c.fillRect(110.8 + Math.cos(j * 12 + t * 2) * 1.5 + p * 1.6, 71.8 - p * 10, 0.26, 0.43)
  }
  c.restore()
}
function movingShade(c, t, left, w) {
  for (let i = 0; i < 72; i++) {
    const x = ((i * 37.74) % 300) + 1.15 * Math.sin(i + t * 0.87)
    if (x < left - 8 || x > left + w + 8) continue
    const y = 88 + ((13 * i) % 15) + 0.51 * Math.cos(i * 1.3 + t * 0.78)
    pool(c, x, y, 3 + (i % 6), 0.7 + (i % 3) * 0.47, '#35456c', 0.16, 0.18)
    pool(c, x + 1.8, y - 1.6, 2.1, 0.64, '#42597b', 0.14, -0.24)
  }
}
function townBlur(cv, left, ratio, dt) {
  const previous = cv.lastStreet
  cv.lastStreet = { left, ratio }
  if (reduced || !dt || !previous || previous.ratio !== ratio) return 0
  const speed = (left - previous.left) / dt
  // Simulate a short 1/95 s exposure. No temporal history is blended at rest.
  const distance = (speed * ratio) / 95
  return Math.abs(distance) < 0.82 ? 0 : clip(distance, -14, 14)
}
function exposeTown(c, src, blur, w, h) {
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.imageSmoothingEnabled = false
  const steps = Math.min(7, Math.max(3, Math.ceil(Math.abs(blur) / 2)))
  let total = 0
  for (let j = steps - 1; j >= 0; j--) {
    const weight = steps - j + 1
    total += weight
    c.globalAlpha = weight / total
    c.drawImage(src, 16 - round((j * blur) / (steps - 1)), 0, w, h, 0, 0, w, h)
  }
  c.globalAlpha = 1
}

export { townNoise, pool, bakeStreet, sunRays, movingShade, townBlur, exposeTown }
