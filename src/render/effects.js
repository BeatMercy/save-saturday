import { pix, PI, mark, round } from './pixel.js'
import { mix } from './scene.js'

function shadows(c, x, y, w) {
  pix(c, '#1e253952', x - w, y - 1, w * 2, 2)
  pix(c, '#1e253963', x - w + 3, y, w * 2 - 6, 1)
}
function bolt(c, x1, y1, x2, y2, amt, kind) {
  let clr = kind === 'fire' ? 'r' : kind === 'enemy' ? 'Q' : kind === 'deer' ? 'l' : 'g'
  for (let i = 5; i >= 0; i--) {
    let p = amt - 0.033 * i
    if (p < 0 || p > 1) continue
    let x = mix(x1, x2, p),
      y = mix(y1, y2, p) - Math.sin(p * PI) * 5
    pix(c, clr, x, y - 1, 2, 2)
    if (i === 0) mark(c, round(x), round(y), clr, kind === 'auto' ? 2 : 3)
  }
}
export { shadows, bolt }
