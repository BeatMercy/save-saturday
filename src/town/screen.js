import { gain, incomeOf, save, P, formation } from '../core/profile.js'
import { runtime, town, routes } from '../app/state.js'
import { updatePurse, resources } from './resources.js'
import {
  townLeader,
  advanceRally,
  finishRally,
  gatherParty,
  measureTown,
  arriveInTown,
  residentSize,
  react,
} from './residents.js'
import { showView } from '../app/navigation.js'
import { section, closeBtn, icon, $ } from '../ui/dom.js'
import { chapters } from '../core/levels.js'
import { buildings } from './buildings.js'
import { captionTeam, townService } from './services.js'
import { postcards } from '../app/load.js'
import { clip } from '../render/pixel.js'

import { chime } from '../app/audio.js'
import { drawTown } from './scene.js'

let lastSave = 0
function townTick(dt) {
  gain(incomeOf() * dt)
  if (runtime.clock - lastSave > 10) {
    lastSave = runtime.clock
    save()
  }
  if (runtime.view === 'town') {
    updatePurse()
    if (town.rally) advanceRally()
  }
}
function openTown(result = null) {
  const battle = runtime.battle,
    fromEditor = runtime.view === 'formation'
  if (result === 'reward' || result === 'win') runtime.selectedLevel = P.level
  showView('town')
  save()
  town.shopType = ''
  const el = section('townPanel')
  const done = result === 'win' || result === 'reward',
    msg = result
      ? (done ? '关卡 ' + chapters[battle.index].title + ' 通过' : '已撤回小镇') +
        ' · 击退 ' +
        battle.kills +
        ' 只'
      : ''
  el.innerHTML = `<div id="townMain">
 <div class="townHead">${closeBtn('townHome', '回到标题', 'home')}<div class="townName"><small>SEA BREEZE</small><h2>海风小镇</h2></div>${resources()}${closeBtn('gallery', '浏览加载插画', 'art')}</div>
 <div id="street"><canvas id="townCanvas" aria-label="拖动街道或用左右键移动，点击伙伴打招呼"></canvas>
 ${buildings.map((b, i) => `<button class="pin" data-service="${b.id}">${icon(b.icon)}${b.title}</button>`).join('')}
 <button id="townLeft" class="orb" aria-label="向左移动">${icon('left')}</button><button id="townRight" class="orb" aria-label="向右移动">${icon('right')}</button>
 <div id="townHint">${msg || '左右拖动街道，轻点伙伴打招呼'}</div>
 <button id="findParty" aria-label="镜头移至队长" hidden>${icon('crown')}寻找队长</button>
 <div id="track"><span></span></div></div>
 <div class="dock">
 <div class="dockServices">${buildings.map((b, i) => `<button class="goShop" data-service="${b.id}" aria-label="${b.title} · ${b.hint}">${icon(b.icon)}<span>${b.short}</span></button>`).join('')}</div>
 <div class="embark"><div><small>${P.canLoop ? '已通关 · 可在旅舍转生' : '关卡 ' + chapters[runtime.selectedLevel].title + '　/　' + chapters[runtime.selectedLevel].count + ' 波'}</small><b>${captionTeam()}</b></div><button class="plate gold" id="townDepart">${icon('swords')}编辑小队</button></div>
 </div></div><div id="townShop" hidden></div>`
  $('#townHome').onclick = routes.home
  $('#gallery').onclick = () => postcards.gallery()
  $('#townDepart').onclick = () => (town.rally ? finishRally() : gatherParty())
  $('#findParty').onclick = () => {
    town.goal = townLeader().x
  }
  const pan = (dir) => {
    const v = measureTown($('#townCanvas'))
    town.goal = v.w < 121 ? 37.5 + 75 * (Math.round((town.goal - 37.5) / 75) + dir) : town.goal + dir * 62
  }
  $('#townLeft').onclick = () => pan(-1)
  $('#townRight').onclick = () => pan(1)
  $('#townMain').onclick = (e) => {
    const b = e.target.closest('[data-service]')
    if (!b || town.rally) return
    town.goal = 37.5 + 75 * buildings.findIndex((a) => a.id === b.dataset.service)
    if (b.classList.contains('goShop')) town.camera = town.goal
    townService(b.dataset.service)
  }
  const cv = $('#townCanvas')
  const v = measureTown(cv)
  if (v.w < 108) town.goal = town.goal === 150 ? 112.5 : 37.5 + 75 * Math.round((town.goal - 37.5) / 75)
  town.camera = town.goal = clip(town.goal, v.w / 2, 300 - v.w / 2)
  const team = formation()
  town.people = arriveInTown(team, town.camera, v.w, fromEditor ? town.people : [])
  town.last = runtime.clock
  let drag
  cv.onpointerdown = (e) => {
    if (town.rally) return
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, cam: town.camera }
    cv.setPointerCapture(e.pointerId)
  }
  cv.onpointermove = (e) => {
    if (town.rally || !drag || drag.id !== e.pointerId) return
    const v = measureTown(cv)
    town.camera = town.goal = clip(drag.cam + (drag.x - e.clientX) / v.scale, v.w / 2, 300 - v.w / 2)
  }
  cv.onpointerup = (e) => {
    if (!town.rally && drag && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9) {
      const box = cv.getBoundingClientRect(),
        v = measureTown(cv),
        x = (e.clientX - box.left) / v.scale + town.camera - v.w / 2
      const p = town.people.slice().sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]
      const y = 100 - (box.bottom - e.clientY) / v.scale
      if (p && Math.abs(p.x - x) < residentSize(v.w) * 0.43 && y > 93 - residentSize(v.w) && y < 97) {
        react(p, 1 + (p.cycle++ % 4))
        chime([659, 988])
      } else {
        const index = Math.floor(x / 75)
        if (y > 33 && y < 83 && Math.abs(x - index * 75 - 37.5) < 26 && buildings[index]) {
          townService(buildings[index].id)
        }
      }
    }
    drag = null
  }
  cv.onpointercancel = () => {
    drag = null
  }
  cv.onwheel = (e) => {
    e.preventDefault()
    if (town.rally) return
    town.goal += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * 0.12
  }
  setTimeout(
    () => {
      if (!town.rally) el.querySelector('#townHint')?.classList.add('faded')
    },
    msg ? 4300 : 3700
  )
  updatePurse()
  drawTown()
}
document.addEventListener('keydown', (e) => {
  if (
    runtime.view !== 'town' ||
    town.rally ||
    town.shopType ||
    !$('#waitScreen').hidden ||
    !['ArrowLeft', 'ArrowRight'].includes(e.key)
  )
    return
  e.preventDefault()
  town.goal += e.key === 'ArrowLeft' ? -24 : 24
})

export { townTick, openTown }
