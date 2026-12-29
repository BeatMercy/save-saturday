import { showView } from './navigation.js'
import { runtime, dialogue, routes, town } from './state.js'
import { newRun, tick, playable } from '../core/battle.js'
import { $, illustration, reduced, message, $$, glyph, sprites, overlay } from '../ui/dom.js'
import { resetBoard, drawBoard, playSlot } from '../battle/hud.js'
import { chime, music, voice } from './audio.js'
import { townTick, openTown } from '../town/screen.js'
import { gameModal, paintResult, pauseGame, connectBoard } from '../battle/panels.js'
import { updateStory, startStory, advance } from '../story/prologue.js'
import { drawMenu, drifting, landscape } from '../render/scene.js'
import { look, drawLivePreview } from '../story/portrait.js'
import { drawStagePreview } from '../battle/actors.js'
import { paintActorReview } from '../ui/actors.js'
import { drawTown } from '../town/scene.js'
import { drawSquad, startGame } from '../ui/formation.js'
import { round } from '../render/pixel.js'
import { offlineGained, fmt, save } from '../core/profile.js'
import { loadGameAssets, postcards } from './load.js'
import { book } from '../ui/gallery.js'
import { homeLines, script } from '../story/lines.js'
import { ART } from './assets.js'
import { finishRally } from '../town/residents.js'
import { closeService } from '../town/services.js'

import '../ui/card.js'
let last = 0,
  lastRender = -1,
  chatIndex = 0
function launchBattle() {
  showView('game')
  runtime.battle = newRun(runtime.selectedLevel)
  $('#actor').style.filter = ''
  $('#layer').hidden = true
  resetBoard()
  chime([523, 659, 784, 1047])
}
function home() {
  showView('home')
  $('#actor').style.filter = ''
}
function frame(ms) {
  const dt = Math.max(0, Math.min(0.1, (ms - last) / 1000))
  last = ms
  if (!document.hidden) {
    runtime.clock += dt
    music()
    if (runtime.view === 'town' || runtime.view === 'formation') townTick(dt)
    if (runtime.view === 'game' && !runtime.paused && runtime.battle.mode === 'play') {
      const prev = runtime.battle.mode
      tick(runtime.battle, dt)
      if (prev !== runtime.battle.mode) gameModal(runtime.battle.mode)
    } else if (runtime.view === 'story') updateStory(dt)
    if (ms - lastRender >= 1000 / 30 - 1) {
      lastRender = ms
      if (runtime.view === 'home' && runtime.clock >= dialogue.chatUntil) $('#aside').hidden = true
      if (runtime.view === 'home' || runtime.view === 'story') {
        drawMenu(runtime.clock)
        drifting(runtime.clock)
        look()
      } else if (runtime.view === 'bookview') {
        const c = $('#specimen').getContext('2d')
        c.setTransform(3, 0, 0, 3, 0, 0)
        c.imageSmoothingEnabled = false
        drawStagePreview(c)
        if (!$('#overlay').hidden) {
          if ($('.actor-review')) paintActorReview()
          if ($('.cleanstage')) $('.cleanstage').getContext('2d').drawImage(c.canvas, 0, 0)
          if ($('.liveCanvas')) drawLivePreview()
          if ($('.cleangirl')) {
            const p = $('.cleangirl').getContext('2d')
            p.clearRect(0, 0, 1024, 1536)
            p.drawImage(illustration, 0, 0, 1024, 1536)
          }
        }
      } else if (runtime.view === 'town') drawTown()
      else if (runtime.view === 'formation') drawSquad()
      else if (runtime.view === 'game' && !runtime.paused) {
        if (playable(runtime.battle)) drawBoard()
        else if (!reduced) paintResult()
      }
    }
  }
  requestAnimationFrame(frame)
}
function fit() {
  let cv = $('#wind')
  cv.height = 196
  cv.width = round((196 * innerWidth) / innerHeight)
}
async function boot() {
  Object.assign(routes, { openTown, launchBattle, startGame, home })
  if (offlineGained >= 1) message('离开期间收集了 ' + fmt(offlineGained) + ' 分钟')
  $$('[data-icon]').forEach((el) => (el.innerHTML = glyph(el.dataset.icon)))
  $$('[data-spr]').forEach((el) => (el.src = sprites[el.dataset.spr]))
  await loadGameAssets()
  $('.xina-icon img').src = $('#xina-art').src
  $('[data-preview-xina]').onclick = () => $('#sar-open').click()
  $('#enterTown').onclick = () => openTown()
  landscape()
  fit()
  drawMenu(0)
  look()
  window.addEventListener('resize', fit)
  $('#begin').onclick = startStory
  $('#quick').onclick = startGame
  $('#dev').onclick = $('#tab0').onclick = () => book(0)
  $('#artwork').onclick = $('#tab1').onclick = () => book(1)
  $('#closebook').onclick = $('#leave').onclick = home
  $('#chat').onclick = () => {
    $('#aside').textContent = homeLines[chatIndex++ % homeLines.length]
    $('#aside').hidden = false
    dialogue.chatUntil = runtime.clock + 3.5
    chime([784, 988])
    setTimeout(() => {
      if (runtime.clock >= dialogue.chatUntil - 0.15) $('#aside').hidden = true
    }, 3600)
  }
  $('#dismiss').onclick = () => ($('#overlay').hidden = true)
  $('#overlay').onclick = (e) => {
    if (e.target === $('#overlay')) $('#overlay').hidden = true
  }
  $('#auto').onclick = () => {
    dialogue.auto = !dialogue.auto
    $('#auto').classList.toggle('on', dialogue.auto)
    dialogue.nextLine = runtime.clock + 1.8
  }
  $('#log').onclick = () =>
    overlay(
      script
        .slice(0, dialogue.page + 1)
        .map(([who, line]) => '<p><b>' + who + '</b>' + line + '</p>')
        .join('')
    )
  $('#skip').onclick = startGame
  $('#story').onclick = (e) => {
    if (!e.target.closest('.storytools')) advance()
  }
  $('#audio').onclick = async () => {
    try {
      runtime.audio = runtime.audio || new (window.AudioContext || window.webkitAudioContext)()
      await runtime.audio.resume()
      runtime.sound = !runtime.sound
      $('#audio').innerHTML = glyph(runtime.sound ? 'sound' : 'mute')
      $('#audio').title = runtime.sound ? '关闭声音' : '开启声音'
      $('#audio').setAttribute('aria-label', $('#audio').title)
      if (runtime.sound) chime([523, 784])
      else await runtime.audio.suspend()
    } catch {
      message('当前浏览器不支持音频')
    }
  }
  $('#full').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      message('此浏览器未启用全屏功能')
    }
  }
  if (!document.fullscreenEnabled) $('#full').hidden = true
  $('#save').onclick = () => {
    const a = document.createElement('a')
    a.href = ART.hero.startsWith('data:') ? location.href : 'game.html'
    a.download = 'Save-Saturday-v0.14.html'
    document.body.appendChild(a)
    a.click()
    a.remove()
  }
  document.addEventListener('keydown', (e) => {
    if (e.repeat || !$('#waitScreen').hidden || $('#xina').open || $('#sar-dialog')?.open) return
    if (e.key === 'Escape') {
      if (!$('#overlay').hidden) $('#overlay').hidden = true
      else if (runtime.view === 'game') pauseGame()
      else if (runtime.view === 'town' && town.rally) finishRally()
      else if (runtime.view === 'town' && !$('#townShop').hidden) closeService()
      else if (runtime.view === 'formation') openTown()
      else home()
    } else if (
      runtime.view === 'story' &&
      (e.code === 'Space' || e.code === 'Enter') &&
      (!e.target.closest('button') || e.target.closest('#line'))
    ) {
      e.preventDefault()
      advance()
    } else if (runtime.view === 'game' && /^[1-8]$/.test(e.key)) playSlot(Number(e.key) - 1)
  })
  document.addEventListener('click', (e) => {
    if (e.target.closest('button')) voice(659, 0.085, 0.02)
  })
  document.addEventListener('visibilitychange', () => {
    save()
    if (document.hidden && runtime.view === 'game' && !runtime.paused && runtime.battle.mode === 'play')
      pauseGame()
  })
  connectBoard()
  await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))
  postcards.finish()
  if (window.parent !== window) window.parent.postMessage({ type: 'saturday-ready' }, '*')
  requestAnimationFrame(frame)
}
boot().catch((err) => {
  console.error(err)
  postcards.fail('部分素材未能载入，请检查网络后重试。')
  if (window.parent !== window) window.parent.postMessage({ type: 'saturday-error' }, '*')
})

export { home, frame }
