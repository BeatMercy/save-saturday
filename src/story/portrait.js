import { runtime, dialogue } from '../app/state.js'
import { script } from './lines.js'
import { reduced, face, illustration, portrait, message, $, overlay, $$ } from '../ui/dom.js'
import { createLive } from '../live2d/renderer.js'
import { ART, LIVE } from '../app/assets.js'

let livePlayer = null,
  selectedMotion,
  motionStart,
  active,
  started,
  comparing = false
async function preparePortrait() {
  try {
    livePlayer = await createLive({ ...LIVE, texture: ART.liveTexture })
  } catch (e) {
    console.warn('Live2D 无法启用，已切换到原画', e)
  }
  portrait.dataset.renderer = livePlayer && !reduced ? 'moc3' : 'portrait'
}
function look() {
  const { clock, view } = runtime
  const speaking =
    view === 'story'
      ? script[dialogue.page][0] === '嘉潼' && dialogue.talking > 0
      : clock < dialogue.chatUntil - 1
  const mode = speaking
    ? 'Talk'
    : (view === 'home' && clock < dialogue.chatUntil) || (view === 'story' && dialogue.expression === 'smile')
      ? 'Smile'
      : view === 'story' && dialogue.expression === 'serious'
        ? 'Nod'
        : 'Idle'
  if (active !== mode) {
    active = mode
    started = clock
  }
  const frame = !reduced && livePlayer?.(mode, clock - started, clock)
  if (!frame && portrait.dataset.motion === 'Still') return
  portrait.dataset.renderer = frame ? 'moc3' : 'portrait'
  portrait.dataset.motion = frame ? mode : 'Still'
  face.clearRect(0, 0, portrait.width, portrait.height)
  face.drawImage(frame || illustration, 0, 0)
}
function openLivePreview() {
  if (!livePlayer) {
    message('当前浏览器无法启用 WebGL，显示原版立绘')
    $('#fullportrait').click()
    return
  }
  selectedMotion = 'Idle'
  motionStart = runtime.clock
  comparing = false
  overlay(
    `<div class="liveReview">
      <div class="liveLens">
        <canvas class="liveCanvas" width="1024" height="1152" aria-label="嘉潼的动态立绘"></canvas>
      </div>
      <div class="liveTools">
        <div class="chips" role="group" aria-label="动作">
        ${Object.entries({ Idle: '待机', Talk: '说话', Nod: '点头', Smile: '微笑' })
          .map(
            ([key, label]) =>
              `<button data-clip="${key}" class="${key === 'Idle' ? 'chosen' : ''}" aria-pressed="${key === 'Idle'}">${label}</button>`
          )
          .join('')}
        </div>
        <div class="lensOptions">
          <button id="faceZoom" aria-pressed="false">面部特写</button>
          <button id="compareArt" aria-pressed="false">对照原画</button>
        </div>
      </div>
    </div>`,
    true
  )
  function compare(on) {
    comparing = on
    const btn = $('#compareArt')
    btn.setAttribute('aria-pressed', String(on))
    btn.textContent = on ? '返回动画' : '对照原画'
  }
  $('#compareArt').onclick = () => compare(!comparing)
  $('#faceZoom').onclick = (e) => {
    const on = $('.liveLens').classList.toggle('zoom')
    e.currentTarget.setAttribute('aria-pressed', String(on))
    e.currentTarget.textContent = on ? '查看半身' : '面部特写'
  }
  for (const b of $$('[data-clip]')) {
    b.onclick = () => {
      compare(false)
      selectedMotion = b.dataset.clip
      motionStart = runtime.clock
      for (const c of $$('[data-clip]')) {
        c.classList.toggle('chosen', c === b)
        c.setAttribute('aria-pressed', String(c === b))
      }
    }
  }
  drawLivePreview()
}
function drawLivePreview() {
  const canvas = $('.liveCanvas'),
    ctx = canvas.getContext('2d')
  const frame = !comparing && livePlayer(selectedMotion, runtime.clock - motionStart, runtime.clock)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(frame || illustration, 0, 0)
}

export { preparePortrait, look, openLivePreview, drawLivePreview }
