import { pixelCanvas, round, pix, mark, battleAtlas, clip } from './pixel.js'
import { coast, $, reduced } from '../ui/dom.js'

const fieldColors = [
  '#232d3a',
  '#34444f',
  '#455960',
  '#587273',
  '#748883',
  '#96a18d',
  '#b5b992',
  '#e2d4a5',
  '#d7aa68',
  '#9e6b55',
  '#ba6255',
  '#f29872',
  '#eee5c9',
  '#fff3d6',
  '#f4e5d9',
  '#dbd4ce',
  '#c7c5cd',
  '#b7bdc9',
  '#a5bacb',
  '#97aebd',
  '#73959f',
  '#63808d',
  '#617083',
  '#555b6f',
  '#414454',
  '#afa69f',
  '#837475',
  '#90b2c4',
  '#a1bfd1',
  '#b1c7d6',
  '#d3c4b9',
  '#749fae',
  '#87b0ba',
  '#99bcc1',
  '#b3c9c7',
  '#887f92',
  '#878aab',
  '#b3abc4',
  '#d9c0cc',
  '#e4d3c1',
]
const RGB = (hex) => hex.match(/[0-9a-f]{2}/gi).map((a) => parseInt(a, 16)),
  mix = (a, b, f) => a + (b - a) * f
const colors = fieldColors.map(RGB)
function grade(r, g, b, y, n) {
  let l = r * 0.28 + g * 0.54 + b * 0.18
  if (n === 0) return [r, g, b]
  if (n === 1) {
    let glow = Math.max(0, 1 - Math.abs(y - 0.49) * 2.3)
    return [r * 0.84 + l * 0.22 + glow * 26, g * 0.71 + l * 0.19 + glow * 9, b * 0.54 + l * 0.16 + 31]
  }
  let night = n === 3
  let f = Math.max(0, 1 - Math.abs(y - 0.52) * 1.85)
  return night
    ? [r * 0.21 + 5 + f * 9, g * 0.28 + 8 + f * 12, b * 0.38 + 22 + f * 14]
    : [r * 0.37 + 10 + f * 49, g * 0.36 + 15 + f * 13, b * 0.4 + 42 + f * 5]
}
function sceneBase(w, h) {
  const base = pixelCanvas(w, h),
    ctx = base.getContext('2d', { willReadFrequently: true })
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(coast, 0, 0, w, h)
  let bits = ctx.getImageData(0, 0, w, h),
    d = bits.data
  // Map each native pixel to a fixed palette for clean clusters.
  for (let i = 0; i < d.length; i += 4) {
    let a = d[i],
      b = d[i + 1],
      c = d[i + 2],
      best = Infinity,
      index = 0
    let l = 0.27 * a + 0.56 * b + 0.17 * c
    a = mix(a, l, 0.19)
    b = mix(b, l, 0.15)
    c = mix(c, l, 0.19)
    colors.forEach(([r, g, k], n) => {
      let distance = (r - a) ** 2 + 1.15 * (g - b) ** 2 + (k - c) ** 2
      if (distance < best) {
        best = distance
        index = n
      }
    })
    let color = colors[index]
    d[i] = color[0]
    d[i + 1] = color[1]
    d[i + 2] = color[2]
  }
  ctx.putImageData(bits, 0, 0)
  return base
}
let wideBase
function landscape() {
  wideBase = sceneBase(352, 198)
  for (let i = 0; i < 3; i++) createPanorama(i)
}
function glints(c, t, n, w, h) {
  let unit = w / 160
  for (let i = 0; i < 19; i++) {
    let tick = (t * 0.6 + i * 0.433) % 1
    if (tick > 0.5) continue
    let x = round((74 + ((i * 53) % 61) + tick * 4) * unit),
      y = round((0.566 + ((i * 17) % 14) / 100) * h)
    if (x < 0.62 * w && y < 0.623 * h) continue
    pix(c, n >= 2 ? '#9795bd' : n === 1 ? '#ffe3b1' : '#fff5d8', x, y, (tick < 0.28 ? 2 : 1) * unit)
    if (i % 3 === 1 && tick > 0.26 && tick < 0.4) mark(c, x, y, n >= 2 ? '#b1b1c9' : 'w', 1)
  }
  const light = t % 1.6 < 0.8 ? 0.039 : 0.113
  pix(c, n >= 2 ? '#ff9a61' : '#ee8661', light * w, 0.467 * h, 2 * unit, 2 * unit)
  if (n >= 2) pix(c, 'l', 0.565 * w, 0.55 * h)
  else
    for (let i = 0; i < 3; i++) {
      let u = ((t * 4.5 + i * 9) % (w + 90)) - 40,
        v = (0.22 + i * 0.028) * h + Math.sin(i + t * 0.6) * 2
      if (i === 2) v -= 10
      let sign = Math.sin(t * 3 + i * 2) > 0.23 ? 1 : -1
      const col = n === 1 ? '#72575e' : '#4e626e'
      pix(c, col, u, v)
      pix(c, col, u - 2, v + sign, 2)
      pix(c, col, u + 1, v + sign, 2)
    }
}
function drawMenu(t) {
  const c = $('#sky').getContext('2d')
  c.drawImage(wideBase, 0, 0)
  glints(c, t, 0, 352, 198)
  if (!reduced) train(c, t)
}
function drifting(t) {
  const cv = $('#wind'),
    c = cv.getContext('2d')
  c.clearRect(0, 0, cv.width, cv.height)
  for (let i = 0; i < 31; i++) {
    let x = cv.width + 7 - ((t * (6 + (i % 8)) + i * 117) % (cv.width + 14)),
      y = 5 + ((t * (2 + (i % 3)) + 43 * i) % cv.height) + Math.sin(t * 1.7 + i) * 4
    c.globalAlpha = 0.45 + 0.35 * Math.sin(t + i * 4)
    if (i % 4 === 1) {
      pix(c, '#f3e6b4', x, y, 2, 1)
      pix(c, '#fdf2c2', x + 1, y - 1)
    } else if (i % 5 === 2) {
      pix(c, '#899e70', x, y, 2, 1)
      pix(c, '#5f846e', x - 1, y + Math.sign(Math.sin(i + t * 2)))
    } else if (i % 3 === 1) mark(c, round(x), round(y), '#ffe7af', 1)
    else pix(c, 'w', x, y)
  }
  c.globalAlpha = 1
}
// Coastal two-car electric train, drawn behind the foreground signals.
function railcar(c, x, y) {
  c.save()
  c.translate(round(x), y)
  const box = (col, a, b, w, h) => pix(c, col, a, b, w, h)
  const dark = '#394654',
    sea = '#506e69',
    light = '#95afa0',
    cream = '#e6d9b6',
    sky = '#a3b6b8',
    rim = '#6c7a7e'
  for (let n = 0; n < 2; n++) {
    c.save()
    c.translate(115 * n, 0)
    box(dark, 0, 32, 115, 3)
    box(dark, 8, 33, 15, 5)
    box(dark, 90, 33, 15, 5)
    box(rim, 28, 34, 36, 3)
    box(rim, 5, 1, 102, 3)
    box(sky, 6, 1, 100, 1)
    for (let z of [16, 69]) {
      box(rim, z, -2, 26, 3)
      box('#c4c4b7', z, -2, 26, 1)
    }
    box(dark, 0, 5, 112, 27)
    box(dark, 2, 3, 108, 30)
    box(cream, 1, 6, 110, 24)
    box(cream, 3, 4, 106, 3)
    box(sea, 1, 22, 110, 9)
    box(light, 1, 23, 110, 1)
    for (let z of [5, 42, 79]) {
      box(rim, z, 7, 13, 23)
      box(cream, z + 1, 8, 11, 14)
      box(sea, z + 1, 22, 11, 8)
      box(dark, z + 2, 9, 9, 10)
      box(sky, z + 3, 10, 7, 7)
      box(rim, z + 6, 8, 1, 22)
      for (let dz of [15, 25]) {
        box(dark, z + dz, 9, 9, 10)
        box('#82969b', z + dz + 1, 11, 7, 7)
        box('#a3bcc5', z + dz + 1, 11, 6, 3)
        box('#d1d0bc', z + dz + 1, 11, 2, 1)
        box('#637a85', z + dz + 4, 16, 4, 2)
      }
    }
    box('#f9d597', 1, 23, 3, 2)
    box('#b97562', 108, 23, 3, 2)
    for (let i = 0; i < 7; i++) {
      box(dark, 44 + i * 2, -3 - i, 2, 1)
      box(dark, 56 - i * 2, -10 - i, 2, 1)
    }
    box(dark, 38, -17, 14, 1)
    c.restore()
  }
  c.restore()
}
function train(c, t) {
  let phase = t % 26
  if (phase < 7 || phase > 15) return
  railcar(c, 354 - (phase - 7) * 75, 125)
  c.drawImage(wideBase, 22, 96, 8, 67, 22, 96, 8, 67)
  c.drawImage(wideBase, 28, 129, 21, 35, 28, 129, 21, 35)
  c.drawImage(wideBase, 317, 80, 5, 83, 317, 80, 5, 83)
}

// Backdrops live on their own layer, so distant lighting never affects the sprite palette.
const panoramas = []
const terrainByStage = [1, 1, 1, 0, 0, 0, 1, 0, 2, 2]
const stone = [
  ['#bdcbbd', '#e3e4d2', '#d5d8c8', '#c2ccbe', '#98aba5', '#8a9e9a'],
  ['#b7c9cb', '#ede6d4', '#dfd9c9', '#d1ccbf', '#a3b2b2', '#91a3a7'],
  ['#c2c4d9', '#e8e4ee', '#dad9e9', '#c6c9df', '#a3a8c5', '#8f98b4'],
]
function createPanorama(row) {
  const cv = pixelCanvas(400, 200),
    c = cv.getContext('2d')
  c.imageSmoothingQuality = 'high'
  c.drawImage(battleAtlas.landscapes, 0, row * 512 + 2, 1024, 508, 0, 0, 400, 200)
  panoramas[row] = cv
}
// Extra portrait height reveals the arches below the road. World and UI share this anchor.
function underpass(h) {
  return Math.max(0, round((h - 162) * 0.3))
}
function seaSurface(c, y0, y1, t, dist, region) {
  const height = y1 - y0
  if (height < 7 || region === 2) return
  const lake = region === 0
  const shade = c.createLinearGradient(0, y0, 0, y1)
  shade.addColorStop(0, lake ? '#52968d00' : '#4e97ab00')
  shade.addColorStop(1, lake ? '#3e8b8587' : '#4085ab87')
  c.fillStyle = shade
  c.fillRect(0, y0, 280, height)
  for (let j = 0; j < Math.min(145, round(height * 1.8)); j++) {
    const depth = ((j * 37) % 149) / 149,
      x = (j * 29.46 + 285 - dist * 0.014 + Math.sin(t * 0.62 + j) * 2) % 285
    const y = y0 + depth * height,
      col = j % 2 ? '#effefd66' : '#468daa33'
    pix(c, col, x, y, 2 + (j % 7) * depth, 1)
    if (Math.sin(t * 2 + j * 7) > 0.62 && Math.abs(x - 81) < 16 + depth * 37)
      pix(c, '#fffdebc9', x + 2, y, 3, 1)
  }
  if (!lake && height > 56) {
    const x = round(199 - ((t * 1.24 + dist * 0.034) % 250)),
      y = round(y0 + height * 0.24 + Math.sin(t))
    pix(c, '#6d8894', x - 8, y, 17, 2)
    pix(c, '#698493', x - 6, y + 2, 12, 1)
    pix(c, '#759299', x, y - 19, 1, 19)
    for (let i = 0; i < 16; i++) {
      const w = 1 + ((i * 0.4) | 0)
      pix(c, '#fef2d9', x - w, y - 17 + i, w, 1)
      if (i > 5) pix(c, '#e6eee9', x + 1, y - 17 + i, w - 1, 1)
    }
    pix(c, '#fff8e4', x - 10, y + 3, 22, 1)
    pix(c, '#e7eee7a1', x - 2, y + 5, 7, 1)
  }
}
function bridgeFoot(c, h, y, road, dist, t, region) {
  if (y >= h) return
  const night = region === 2,
    outline = night ? '#637393' : '#557985',
    rim = night ? '#b7b2d6' : '#c1c2ad'
  const g = c.createLinearGradient(0, y, 0, h)
  g.addColorStop(0, night ? '#6868a1' : '#5d9daa')
  g.addColorStop(1, night ? '#303556' : '#235469')
  c.fillStyle = g
  c.fillRect(0, y, 280, h - y)
  for (let i = 0; i < 60; i++) {
    const x = ((i * 37.1 + 630 - dist * 0.13 + Math.cos(t * 0.8 + i) * 2) % 307) - 13
    pix(c, '#c5ffff44', x, y + 3 + ((i * 0.37) % 1) * (h - y), 3 + (i % 13), 1)
  }
  for (let j = -1; j < 4; j++) {
    const x = round(j * 112 - (dist % 112))
    // Squared piers and a stepped stone arch with a recessed inner edge.
    pix(c, outline, x - 12, y, 24, h - y)
    for (let i = 0; i < 44; i++) {
      const offset = round(46 - Math.sqrt(44 ** 2 - (44 - i) ** 2))
      for (const side of [x + 12 + i, x + 99 - i]) {
        pix(c, outline, side, y, 1, offset + 13)
        pix(c, road[5], side, y, 1, offset + 7)
        pix(c, rim, side, y, 1, offset + 4)
        pix(c, road[4], side, y, 1, offset + 2)
      }
    }
    for (let v = 0; v < h - y; v += 9) {
      pix(c, road[5], x - 11, y + v, 19, 8)
      pix(c, road[4], x - 11, y + v, 3, 8)
      pix(c, '#2e415a5e', x + 4, y + v, 4, 8)
    }
    pix(c, outline, x - 14, y + 37, 28, 5)
    pix(c, rim, x - 14, y + 37, 28, 2)
    // Persistent climbing vines, fixed to the same pier as the ground scrolls.
    for (let i = 0; i < 9; i++) {
      const ox = x - 18 + i * 5,
        v = 10 + round(17 * (1 + Math.sin(i * 9 + j * 3 + Math.floor(dist / 112) * 3)) * 0.5)
      for (let n = 0; n < v; n += 3) {
        const xx = ox + round(Math.sin(n * 0.72 + t * 1.5 + i) * (1 + n * 0.067))
        pix(c, night ? '#414a75' : '#365965', xx - 2, y + n, 5, 5)
        pix(c, night ? '#69669c' : '#538278', xx - 1, y + n, 4, 3)
        if ((n + i) % 3 === 2) pix(c, night ? '#9993c9' : '#96b782', xx - 2, y + n, 3, 2)
        if ((n + i) % 13 === 1) pix(c, night ? '#eaa6d7' : '#ffde99', xx - 1, y + n + 1, 2, 2)
      }
    }
  }
  const dim = c.createLinearGradient(0, y, 0, h)
  dim.addColorStop(0, '#112e4022')
  dim.addColorStop(1, '#0c263b87')
  c.fillStyle = dim
  c.fillRect(0, y, 280, h - y)
}
function drawField(c, h, stage, t, dist, deck = underpass(h)) {
  const region = terrainByStage[stage],
    bgHeight = h - 30 - deck
  const sky = panoramas[region],
    road = stone[region]
  // Preserve the actual aspect ratio in every crop, including 20:9 portrait.
  const srcH = Math.min(200, round((400 * bgHeight) / 280)),
    srcW = Math.min(400, round((280 * srcH) / bgHeight))
  const focus = [0.8, stage % 2 ? 0.72 : 0.26, 0.26][region]
  const shift = clip(
    400 * focus - srcW / 2 + (400 - srcW) * 0.24 * Math.sin(dist / 470 + stage),
    0,
    400 - srcW
  )
  const sy = round((200 - srcH) * 0.54)
  c.drawImage(sky, round(shift), sy, srcW, srcH, 0, 0, 280, bgHeight)
  if (reduced) t = 0
  const horizon = round(((134 - sy) * bgHeight) / srcH)
  seaSurface(c, horizon, bgHeight, t, dist, region)
  if (!reduced) {
    // Only a few birds / stars high above the action, away from hit points and faces.
    if (region === 2) {
      for (let i = 0; i < 4; i++) {
        const k = (t * 0.52 + i * 0.31) % 1
        if (k < 0.28) mark(c, 45 + 55 * i, 8 + ((i * 19 + 3) % Math.max(8, bgHeight - 55)), '#fff6e3', 1)
      }
    } else
      for (let j = 0; j < 2; j++) {
        const x = round((t * 4.5 + 86 + j * 9) % 294) - 6,
          y = round(bgHeight * 0.21 + j * 3 + Math.sin(t + j))
        const flap = Math.sin(t * 4 + j) > 0.1 ? 1 : -1
        pix(c, '#7b939e', x, y)
        pix(c, '#7b939e', x - 2, y + flap, 2)
        pix(c, '#7b939e', x + 1, y + flap, 2)
      }
  }
  // A continuous, quiet walking strip. The only fast scroll cues sit below the actors' feet.
  const y = bgHeight
  pix(c, road[0], 0, y, 280, 2)
  pix(c, road[1], 0, y + 2, 280, 3)
  pix(c, road[2], 0, y + 5, 280, 12)
  pix(c, road[3], 0, y + 17, 280, 1)
  pix(c, road[1], 0, y + 18, 280, 2)
  pix(c, road[4], 0, y + 20, 280, 10)
  pix(c, road[5], 0, y + 20, 280, 1)
  pix(c, road[5], 0, y + 29, 280, 1)
  for (let j = -1; j < 8; j++) {
    const x = round(j * 42 - (dist % 42))
    pix(c, road[5], x, y + 21, 1, 8)
    pix(c, road[3], x + 6, y + 15, 11, 1)
    pix(c, road[2], x + 26, y + 18, 1, 2)
  }
  bridgeFoot(c, h, y + 30, road, dist, t, region)
}

export { mix, grade, wideBase, landscape, drawMenu, drifting, train, terrainByStage, underpass, drawField }
