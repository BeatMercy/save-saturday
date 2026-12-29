import { CAST_CELS, CAST_CELL, castCell } from '../battle/spells.js'
import { CAST_DURATION } from '../core/battle.js'
import { ART } from '../app/assets.js'
import { $, reduced, overlay, icon, $$ } from './dom.js'
import { runtime } from '../app/state.js'
import { supports } from '../core/characters.js'
import { entry } from '../battle/hud.js'
import { battleAtlas, drawBattleFrame, pixelCanvas } from '../render/pixel.js'
import { strollRow } from '../town/residents.js'

// Inspect the exact play atlases at a common scale without changing the saved party.
const loops = [
  ['待机', 'pose', [0, 0, 0, 0, 0, 0, 1, 0], 0.19],
  ['散步', 'stroll', [0, 1, 2, 3], 0.25],
  ['跑步', 'motion', [4, 5, 6, 7], 0.11],
  ['挥手', 'pose', [2, 3, 15, 15, 3, 0], 0.23],
  ['施法', 'cast', Array.from({ length: CAST_CELS }, (_, i) => i), CAST_DURATION / CAST_CELS],
  ['受击', 'motion', [12, 13, 14, 15], 0.21],
]
let reviewState = null,
  backupLoad = null
// The optional v0.12 sheet is independent of all gameplay canvases and saved team data.
function loadBackup() {
  if (!backupLoad) {
    const img = new Image()
    img.src = ART.jiatongBackup
    backupLoad = img
      .decode()
      .then(() => img)
      .catch((error) => {
        backupLoad = null
        throw error
      })
  }
  return backupLoad
}
async function switchJiatong(archived) {
  const state = reviewState,
    button = $('#backupSprite')
  const request = ++state.request
  if (archived && !state.backup) {
    button.textContent = '读取中…'
    try {
      state.backup = await loadBackup()
    } catch {
      if (request === state.request && state === reviewState) button.textContent = '重新读取'
      return
    }
  }
  if (request !== state.request || state !== reviewState || !button.isConnected) return
  state.archived = archived
  button.textContent = '扎辫版存档'
  button.setAttribute('aria-pressed', archived)
  $('#currentSprite').setAttribute('aria-pressed', !archived)
  paintActorReview()
}
function openActorReview() {
  reviewState = { index: 0, start: runtime.clock, still: reduced ? 0 : null, archived: false, request: 0 }
  overlay(`<section class="actor-review">
  <div class="reviewTop">
   <h2>四人动作对照</h2>
   <div class="spriteSwitch" role="group" aria-label="切换嘉潼的像素造型">
    <button id="currentSprite" aria-pressed="true">嘉潼 · 原版</button>
    <button id="backupSprite" aria-pressed="false">扎辫版存档</button>
   </div>
  </div>
  <div class="poseGrid">${[0, 1, 3, 2].map((k) => `<figure><canvas width="96" height="96" class="pixels" data-sample="${k}"></canvas><figcaption>${supports[k].owner}</figcaption></figure>`).join('')}</div>
  <div class="reviewModes">${loops.map(([label], i) => `<button data-mode="${i}" aria-pressed="${!i}">${label}</button>`).join('')}</div>
  <div class="scrub"><button id="previousPose" aria-label="上一帧">${icon('left')}</button><button id="freezePose"></button><button id="nextPose" aria-label="下一帧">${icon('right')}</button></div>
 </section>`)
  $('#currentSprite').onclick = () => switchJiatong(false)
  $('#backupSprite').onclick = () => switchJiatong(true)
  for (const button of $$('[data-mode]'))
    button.onclick = () => {
      reviewState.index = +button.dataset.mode
      reviewState.start = runtime.clock
      if (reviewState.still !== null) reviewState.still = 0
      for (const other of $$('[data-mode]')) other.setAttribute('aria-pressed', String(other === button))
      paintActorReview()
    }
  const step = (d) => {
    const len = loops[reviewState.index][2].length
    reviewState.still = (reviewFrame() + d + len) % len
    paintActorReview()
  }
  $('#previousPose').onclick = () => step(-1)
  $('#nextPose').onclick = () => step(1)
  $('#freezePose').onclick = () => {
    if (reviewState.still === null) reviewState.still = reviewFrame()
    else {
      reviewState.start = runtime.clock - reviewState.still * loops[reviewState.index][3]
      reviewState.still = null
    }
    paintActorReview()
  }
  paintActorReview()
}
function reviewFrame() {
  const { index, still, start } = reviewState
  return still ?? Math.floor((runtime.clock - start) / loops[index][3]) % loops[index][2].length
}
function paintActorReview() {
  const [, source, frames] = loops[reviewState.index],
    step = reviewFrame()
  const state = reviewState.still === null ? '暂停' : '播放'
  entry('#freezePose', state + '　' + (step + 1) + ' / ' + frames.length)
  for (const cv of $$('[data-sample]')) {
    const k = +cv.dataset.sample,
      walk = source === 'stroll',
      c = cv.getContext('2d')
    const old = k === 1 && reviewState.archived
    const label = cv.nextElementSibling,
      name = supports[k].owner + (source === 'cast' ? ' · ' + supports[k].name : '')
    if (label.textContent !== name) label.textContent = name
    const atlas = old
      ? reviewState.backup
      : walk
        ? battleAtlas.stroll
        : battleAtlas[supports[k].actor + (source === 'motion' ? 'Walk' : '')]
    const first = old ? (walk ? 40 : source === 'motion' ? 24 : 0) : walk ? strollRow[k] * 4 : 0
    const dim = source === 'cast' ? CAST_CELL : 96
    if (cv.width !== dim) cv.width = cv.height = dim
    c.clearRect(0, 0, dim, dim)
    if (source === 'cast') {
      c.drawImage(castCell(k, step, old ? reviewState.backup : null), 0, 0)
      continue
    }
    drawBattleFrame(c, atlas, first + frames[step], 48, 92, 96)
  }
}

// Reuse the decoded, packed art so the gallery always matches gameplay.
function showJiatongPoses() {
  const c = $('#newPoses').getContext('2d')
  const { jiatong: poses, jiatongWalk: motion, stroll } = battleAtlas
  drawBattleFrame(c, poses, 0, 47, 101, 96)
  drawBattleFrame(c, motion, 6, 152, 101, 96)
  drawBattleFrame(c, poses, 15, 249, 101, 96)
  $('#sheetbtn').onclick = () => {
    overlay('<section class="pose-book"><h2>嘉潼 · 动作图集</h2></section>')
    for (const [title, img, rows, source] of [
      ['表情与施法', poses, 6, 0],
      ['战斗动作', motion, 4, 0],
      ['小镇散步', stroll, 1, 96],
    ]) {
      const canvas = pixelCanvas(384, rows * 96),
        label = document.createElement('h3')
      label.textContent = title + '　' + 4 * rows + ' 帧'
      canvas.className = 'pixels'
      canvas.setAttribute('aria-label', label.textContent)
      canvas.getContext('2d').drawImage(img, 0, source, 384, canvas.height, 0, 0, 384, canvas.height)
      $('.pose-book').append(label, canvas)
    }
  }
}

export { reviewState, openActorReview, paintActorReview, showJiatongPoses }
