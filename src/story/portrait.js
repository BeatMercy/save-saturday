import { runtime, dialogue } from '../app/state.js'
import { script } from './lines.js'
import { reduced, face, illustration, portrait, message, $, overlay, $$ } from '../ui/dom.js'
import { PI } from '../render/pixel.js'
import { createLive } from '../live2d/renderer.js'
import { ART, LIVE } from '../app/assets.js'

let lastFace = ''
function fallbackPortrait() {
  const speaking =
    runtime.view === 'story'
      ? script[dialogue.page][0] === '嘉潼' && dialogue.talking > 0
      : runtime.clock < dialogue.chatUntil - 1
  const warm = dialogue.expression === 'smile'
  const blink = (runtime.clock % 4.7 > 4.53 || runtime.clock % 7.31 > 7.18) && !reduced
  const m = speaking ? 1 + (Math.floor(runtime.clock * 10) % 3) : 0
  const key = [m, blink, warm].join()
  if (key !== lastFace) {
    lastFace = key
    face.clearRect(0, 0, 1024, 1536)
    face.drawImage(illustration, 0, 0, 1024, 1536)
    if (blink) {
      // Eyelid and lash strokes are drawn in the original portrait coordinates.
      for (let side of [0, 1]) {
        face.save()
        if (side) {
          face.translate(1057, -2)
          face.scale(-1, 1)
        }
        let paint = face.createLinearGradient(0, 295, 0, 353)
        paint.addColorStop(0, '#f9ceb9')
        paint.addColorStop(0.52, '#ffe2cd')
        paint.addColorStop(1, '#ffe5d4')
        face.fillStyle = paint
        face.fill(new Path2D('M420 322 Q437 296 468 298 Q498 300 502 324 L494 344 Q472 355 441 344 Z'))
        face.fillStyle = '#482e2a'
        face.fill(new Path2D('M419 323 Q456 346 496 325 Q463 336 427 320 L431 325Z'))
        face.restore()
      }
    }
    if (m || !warm) {
      face.fillStyle = '#ffe5d6'
      face.beginPath()
      face.ellipse(533, 411, 26, 8, 0, 0, 2 * PI)
      face.fill()
      face.fillStyle = '#a84f47'
      face.strokeStyle = '#81382f'
      face.lineWidth = 1.9
      face.beginPath()
      face.moveTo(512, 408)
      face.quadraticCurveTo(532, 410 + (warm ? 4 : 0), 554, 408)
      if (m) {
        face.quadraticCurveTo(533, 417 + m * 10, 512, 408)
        face.fill()
        face.fillStyle = '#f39a88'
        face.beginPath()
        face.ellipse(533, 413 + 3 * m, 10, 1.25 * m, 0, 0, PI * 2)
        face.fill()
      } else face.stroke()
    }
  }
  if (!reduced)
    portrait.style.transform =
      'translateY(' +
      0.39 * Math.sin(runtime.clock * 1.65) +
      '%) rotate(' +
      (0.38 * Math.sin(runtime.clock * 0.91) + (speaking ? 0.48 : 0)) +
      'deg)'
}
let livePlayer = null,
  selectedMotion = 'Idle',
  motionStart = 0
async function preparePortrait() {
  try {
    livePlayer = await createLive({ ...LIVE, texture: ART.liveTexture })
  } catch (e) {
    console.warn('Live2D 无法启用，已切换到原画', e)
  }
  portrait.dataset.renderer = livePlayer && !reduced ? 'moc3' : 'portrait'
}
function look() {
  const speaking =
    runtime.view === 'story'
      ? script[dialogue.page][0] === '嘉潼' && dialogue.talking > 0
      : runtime.clock < dialogue.chatUntil - 1
  const mode = speaking
    ? 'Talk'
    : runtime.view === 'home' && runtime.clock < dialogue.chatUntil
      ? 'Smile'
      : runtime.view === 'story' && dialogue.expression === 'serious'
        ? 'Nod'
        : 'Idle'
  const frame = !reduced && livePlayer?.(mode, runtime.clock)
  if (!frame) {
    if (portrait.dataset.renderer !== 'portrait') portrait.dataset.renderer = 'portrait'
    fallbackPortrait()
    return
  }
  portrait.dataset.motion = mode
  lastFace = ''
  face.clearRect(0, 0, 1024, 1536)
  face.drawImage(frame, 0, 0, 1024, 1229)
}
function openLivePreview() {
  if (!livePlayer) {
    message('当前浏览器无法启用 WebGL，显示原版立绘')
    $('#fullportrait').click()
    return
  }
  selectedMotion = 'Idle'
  motionStart = runtime.clock
  overlay(
    '<div class="liveReview"><canvas class="liveCanvas" width="720" height="864" aria-label="嘉潼 Live2D 半身模型"></canvas><div class="chips">' +
      ['待机', '说话', '点头', '微笑']
        .map(
          (label, i) =>
            '<button data-clip="' +
            ['Idle', 'Talk', 'Nod', 'Smile'][i] +
            '" class="' +
            (i === 0 ? 'chosen' : '') +
            '">' +
            label +
            '</button>'
        )
        .join('') +
      '</div></div>',
    true
  )
  for (const b of $$('[data-clip]'))
    b.onclick = () => {
      selectedMotion = b.dataset.clip
      motionStart = runtime.clock
      for (const c of $$('[data-clip]')) c.classList.toggle('chosen', c === b)
    }
  drawLivePreview()
}
function drawLivePreview() {
  const canvas = $('.liveCanvas'),
    ctx = canvas.getContext('2d')
  const frame = livePlayer(selectedMotion, runtime.clock - motionStart)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  if (frame) ctx.drawImage(frame, 0, 0)
  else ctx.drawImage(illustration, 0, 0, 720, 1080)
}

export { preparePortrait, look, openLivePreview, drawLivePreview }
