import { $, reduced, $$ } from '../ui/dom.js'
import { runtime, town } from '../app/state.js'
import { townLeader, measureTown, drawResidents } from './residents.js'
import { round, clip, pixelCanvas, PI } from '../render/pixel.js'
import { mix } from '../render/scene.js'
import { townBlur, bakeStreet, movingShade, sunRays, exposeTown } from './lighting.js'

let streetPlate, streetExposure
function drawTown() {
  const cv = $('#townCanvas')
  if (!cv) return
  const panel = cv.getContext('2d'),
    dt = Math.max(0, Math.min(0.1, runtime.clock - town.last))
  town.last = runtime.clock
  const { scale, w, h } = measureTown(cv)
  if (!w || !h) return
  if (cv.dataset.mode !== (w < 110 ? 'narrow' : 'wide')) {
    cv.dataset.mode = w < 110 ? 'narrow' : 'wide'
    if (w < 110 && !town.rally)
      town.goal = town.goal === 150 ? 112.5 : 37.5 + 75 * Math.round((town.goal - 37.5) / 75)
  }
  const dpr = Math.min(2, devicePixelRatio || 1),
    W = round(cv.clientWidth * dpr),
    H = round(cv.clientHeight * dpr)
  if (cv.width !== W || cv.height !== H) {
    cv.width = W
    cv.height = H
  }
  const ratio = scale * dpr
  town.goal = clip(town.goal, w / 2, 300 - w / 2)
  town.camera = clip(mix(town.camera, town.goal, reduced ? 1 : Math.min(1, dt * 8)), w / 2, 300 - w / 2)
  if (Math.abs(town.goal - town.camera) < 0.06) town.camera = town.goal
  const left = town.camera - w / 2,
    blur = townBlur(cv, left, ratio, dt)
  const t = reduced ? 0 : runtime.clock
  if (!streetPlate) streetPlate = bakeStreet()
  if (blur && (!streetExposure || streetExposure.width !== W + 32 || streetExposure.height !== H)) {
    streetExposure = pixelCanvas(W + 32, H)
  }
  const c = blur ? streetExposure.getContext('2d') : panel,
    offset = blur ? 16 : 0
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.imageSmoothingEnabled = false
  if (blur) {
    // Extend the end pixels when the shutter overlaps the edge of the map.
    c.drawImage(streetPlate, 0, 0, 1, streetPlate.height, 0, H - 100 * ratio, 18, 100 * ratio)
    c.drawImage(
      streetPlate,
      streetPlate.width - 1,
      0,
      1,
      streetPlate.height,
      W + 14,
      H - 100 * ratio,
      18,
      100 * ratio
    )
  }
  c.drawImage(
    streetPlate,
    round(-left * ratio) + offset,
    round(H - ratio * 100),
    round(300 * ratio),
    round(100 * ratio)
  )
  c.setTransform(ratio, 0, 0, ratio, offset - left * ratio, H - ratio * 100)
  movingShade(c, t, left, w)
  // Small reflected glints, forge light and passing birds above the roofs.
  for (let i = 0; i < 8; i++) {
    const u = (t * 0.75 + i * 0.17) % 1,
      xx = [72, 152, 158, 228, 153, 222, 144, 155][i]
    if (u < 0.5) {
      c.fillStyle = '#fffbd9'
      c.globalAlpha = Math.sin(u * 2 * PI)
      c.fillRect(xx + u, 37 + (i % 4) * 1.6, 0.8, 0.34)
    }
  }
  c.globalAlpha = 1
  if (!reduced)
    for (let i = 0; i < 3; i++) {
      const x = (t * 5 + i * 5) % 325,
        y = 11 + i * 1.8 + Math.sin(t * 0.85 + i),
        dy = Math.sin(t * 4 + i) * 0.77
      c.beginPath()
      c.moveTo(x - 1.2, y - dy)
      c.lineTo(x, y)
      c.lineTo(x + 1.2, y - dy)
      c.lineWidth = 0.32
      c.strokeStyle = '#36566f'
      c.stroke()
    }
  sunRays(c, t, left, w)
  drawResidents(c, w, t, dt)
  if (blur) exposeTown(panel, streetExposure, blur, W, H)
  const locate = $('#findParty'),
    leader = townLeader()
  locate.hidden = !!town.rally || Math.abs(leader.x - town.camera) < w * 0.47
  if (!locate.hidden) locate.classList.toggle('onLeft', leader.x < town.camera)
  for (const [i, pin] of [...$$('.pin')].entries()) {
    const x = (37.5 + i * 75 - left) * scale,
      r = pin.offsetWidth / 2 + 5
    pin.style.visibility = x < r * 0.7 || x > cv.clientWidth - r * 0.7 ? 'hidden' : 'visible'
    pin.style.left = clip(x, r, cv.clientWidth - r) + 'px'
    pin.style.top = Math.max(56, cv.clientHeight - scale * (i === 3 ? 89 : 77) - pin.offsetHeight) + 'px'
  }
  const bar = $('#track span')
  bar.style.width = w / 3 + '%'
  bar.style.left = left / 3 + '%'
  $('#townLeft').disabled = town.goal === w / 2
  $('#townRight').disabled = town.goal === 300 - w / 2
}
export { streetPlate, streetExposure, drawTown }
