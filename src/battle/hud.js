import { $, $$, icon, reduced } from '../ui/dom.js'
import { battleAtlas, pixelCanvas, clip, round } from '../render/pixel.js'
import { runtime } from '../app/state.js'
import { supports } from '../core/characters.js'
import { fmt, P } from '../core/profile.js'
import {
  BLOCK_LIMIT,
  group,
  pendingSkills,
  SKILL_QUEUE_LIMIT,
  playable,
  targetOf,
  living,
  useBlock,
} from '../core/battle.js'
import { underpass, drawField } from '../render/scene.js'
import { cameraLeft, chapters, ENEMIES } from '../core/levels.js'
import { drawActors } from './actors.js'
import { chime } from '../app/audio.js'

let lastQueue = '',
  lastStep = '',
  fxUntil = 0,
  lastBlockEvent = 0,
  hoverBlock = null
const entry = (key, v) => {
  let el = $(key)
  if (el.textContent !== String(v)) el.textContent = v
}
function actorIcon(ctx, actor, size) {
  const bounds = size === 96 ? [9, 0, 78, 78] : [12, 1, 72, 72]
  ctx.save()
  ctx.drawImage(battleAtlas[actor], ...bounds, 0, 0, size, size)
  ctx.restore()
}
function resetBoard() {
  for (const el of $$('#board > [inert]')) el.inert = false
  $('#layer').replaceChildren()
  lastQueue = ''
  lastStep = ''
  fxUntil = 0
  lastBlockEvent = 0
  hoverBlock = null
  $('#slots').innerHTML = ''
  $('#party').innerHTML = runtime.battle.team
    .slice()
    .reverse()
    .map((k) => {
      const d = supports[k]
      return (
        '<div data-actor="' +
        k +
        '" class="member ' +
        d.key +
        '">' +
        '<div class="face"><canvas width="96" height="96" class="pixels"></canvas><i>' +
        icon('crown') +
        '</i></div>' +
        '<div class="vitals"><div class="unit-state"><b>' +
        d.owner +
        '</b><span></span></div>' +
        '<div class="life"><i></i></div><div class="unit-numbers"><strong></strong><em></em></div></div></div>'
      )
    })
    .join('')
  for (const card of $$('#party [data-actor]'))
    actorIcon(card.querySelector('canvas').getContext('2d'), supports[+card.dataset.actor].actor, 96)
  drawBoard()
}
function drawParty() {
  for (const card of $$('#party [data-actor]')) {
    const a = runtime.battle.party[+card.dataset.actor],
      lead = a.active && a.k === runtime.battle.leader,
      ko = !a.active
    const status = ko
      ? '倒下'
      : a.kind === 'cast'
        ? '施法'
        : a.hurt
          ? '受击'
          : a.kind === 'basic'
            ? '普攻'
            : runtime.battle.moving
              ? '前进'
              : '待机'
    const key = [lead, a.hp, a.shield, status, a.commands.length].join(':')
    if (key === card.dataset.key) continue
    card.dataset.key = key
    card.classList.toggle('captain', lead)
    card.classList.toggle('down', ko)
    card.classList.toggle('danger', !ko && a.hp <= a.max * 0.3)
    card.classList.toggle('casting', a.kind === 'cast')
    card.querySelector('.life i').style.width = (100 * a.hp) / a.max + '%'
    card.querySelector('strong').textContent = fmt(a.hp) + ' / ' + fmt(a.max)
    card.querySelector('em').textContent = a.shield ? '盾' + fmt(a.shield) : ''
    card.querySelector('span').textContent = status + (a.commands.length ? '·' + a.commands.length : '')
    card.setAttribute(
      'aria-label',
      (lead ? '队长' : '') +
        supports[a.k].owner +
        '，' +
        status +
        '，生命' +
        a.hp +
        ' / ' +
        a.max +
        '，护盾' +
        a.shield
    )
  }
}
function pop(str) {
  entry('#fxtext', str)
  fxUntil = runtime.battle.age + 1.1
}
function drawQueue() {
  const slots = $('#slots'),
    q = runtime.battle.blockIds.join(',') + ':' + runtime.battle.queue.join(',')
  if (lastQueue !== q) {
    lastQueue = q
    const old = new Map(
      [...slots.querySelectorAll('[data-block]')].map((el) => [
        +el.dataset.block,
        { el, rect: el.getBoundingClientRect() },
      ])
    )
    slots.querySelectorAll('.slotempty').forEach((el) => el.remove())
    for (const [id, { el }] of old) {
      if (runtime.battle.blockIds.includes(id)) continue
      if (!reduced) {
        const ghost = el.cloneNode(true),
          r = el.getBoundingClientRect(),
          parent = slots.getBoundingClientRect()
        ghost.querySelector('canvas').getContext('2d').drawImage(el.querySelector('canvas'), 0, 0)
        ghost.removeAttribute('data-block')
        ghost.removeAttribute('data-slot')
        ghost.removeAttribute('aria-label')
        ghost.setAttribute('aria-hidden', 'true')
        ghost.tabIndex = -1
        ghost.classList.add('block-ghost')
        Object.assign(ghost.style, {
          left: r.left - parent.left + 'px',
          top: r.top - parent.top + 'px',
          width: r.width + 'px',
          height: r.height + 'px',
        })
        slots.appendChild(ghost)
        ghost
          .animate(
            [
              { transform: 'scale(1)', opacity: 1 },
              { transform: 'translateY(-18px) scale(.55)', opacity: 0 },
            ],
            { duration: 180 }
          )
          .finished.then(() => ghost.remove())
          .catch(() => ghost.remove())
      }
      el.remove()
    }
    for (let i = 0; i < runtime.battle.queue.length; i++) {
      const k = runtime.battle.queue[i],
        id = runtime.battle.blockIds[i],
        d = supports[k],
        previous = old.get(id)
      const el = previous ? previous.el : document.createElement('button')
      el.type = 'button'
      el.dataset.block = id
      el.dataset.slot = i
      if (!previous) {
        const cv = pixelCanvas(72, 72)
        cv.className = 'block-portrait'
        actorIcon(cv.getContext('2d'), d.actor, 72)
        el.appendChild(cv)
      }
      slots.appendChild(el)
    }
    for (let i = runtime.battle.queue.length; i < BLOCK_LIMIT; i++) {
      const el = document.createElement('span')
      el.className = 'slotempty'
      el.setAttribute('aria-hidden', 'true')
      slots.appendChild(el)
    }
    if (!reduced)
      for (const el of slots.querySelectorAll('[data-block]')) {
        const prev = old.get(+el.dataset.block)
        el.getAnimations().forEach((a) => a.cancel())
        const r = el.getBoundingClientRect()
        if (prev && Math.abs(prev.rect.left - r.left) > 1)
          el.animate(
            [
              { transform: 'translateX(' + (prev.rect.left - r.left) + 'px)' },
              { transform: 'translateX(0)' },
            ],
            { duration: 160, easing: 'ease-out' }
          )
        else if (!prev)
          el.animate(
            [
              { transform: 'translateX(10px) scale(.85)', opacity: 0 },
              { transform: 'none', opacity: 1 },
            ],
            { duration: 170 }
          )
      }
  }
  const hovered =
    hoverBlock == null ? null : group(runtime.battle.queue, runtime.battle.blockIds.indexOf(hoverBlock))
  for (const el of slots.querySelectorAll('[data-block]')) {
    const i = +el.dataset.slot,
      k = runtime.battle.queue[i],
      d = supports[k],
      g = group(runtime.battle.queue, i)
    const blocked = pendingSkills(runtime.battle.party[k]) >= SKILL_QUEUE_LIMIT
    el.className =
      'block ' +
      d.key +
      (g.n === 3 ? ' triple-ready' : '') +
      (i > 0 && runtime.battle.queue[i - 1] === k ? ' linked' : '')
    el.classList.toggle('selected-chain', !!hovered && i >= hovered.start && i < hovered.start + hovered.n)
    el.disabled = !playable(runtime.battle) || runtime.paused || blocked
    el.setAttribute(
      'aria-label',
      i + 1 + '号 ' + d.owner + ' ' + g.n + '消 ' + d.name + (blocked ? '，技能队列已满' : '')
    )
    el.title = d.owner + ' · ' + d.name
  }
  if (runtime.battle.lastBlock && runtime.battle.lastBlock.serial !== lastBlockEvent) {
    lastBlockEvent = runtime.battle.lastBlock.serial
    const { k, n } = runtime.battle.lastBlock,
      d = supports[k]
    pop(d.owner + ' · ' + d.name)
  }
  $('#fill').style.width =
    (runtime.battle.queue.length === BLOCK_LIMIT
      ? 100
      : Math.min(1, runtime.battle.fill / runtime.battle.rate) * 100) + '%'
  drawParty()
}
function drawBoard() {
  const cv = $('#battle'),
    c = cv.getContext('2d')
  const h = clip(round((280 * cv.clientHeight) / Math.max(1, cv.clientWidth)), 78, 760)
  if (cv.height !== h * 3) cv.height = h * 3
  c.setTransform(3, 0, 0, 3, 0, 0)
  c.imageSmoothingEnabled = false
  // Extend the scene beneath the controls, keeping the shared ground above the slots.
  const field = cv.getBoundingClientRect()
  const deck = Math.max(
    underpass(h),
    Math.ceil(
      ((field.bottom - $('.support').getBoundingClientRect().top) * h) / Math.max(1, cv.clientHeight)
    )
  )
  const header = $('.battle-head').getBoundingClientRect().bottom - field.top + 'px'
  if (cv.parentElement.style.getPropertyValue('--hud-height') !== header)
    cv.parentElement.style.setProperty('--hud-height', header)
  drawField(c, h, runtime.battle.index, runtime.battle.age, cameraLeft(runtime.battle), deck)
  drawActors(c, h, deck)
  const step = runtime.battle.index + '-' + runtime.battle.wave,
    m = chapters[runtime.battle.index]
  if (lastStep !== step) {
    lastStep = step
    entry('#clock', '关卡 ' + m.title)
    entry('#wave', '第 ' + (runtime.battle.wave + 1) + ' / ' + m.count + ' 波')
    $('#waveBeads').innerHTML = m.waves
      .map(
        (_, i) =>
          '<i class="' +
          (i < runtime.battle.wave ? 'done' : runtime.battle.wave === i ? 'ongoing' : '') +
          '"></i>'
      )
      .join('')
    pop('第 ' + (runtime.battle.wave + 1) + ' 波')
  }
  entry('#gold', fmt(P.gold) + ' 分钟')
  if (runtime.battle.age > fxUntil) entry('#fxtext', '')
  const foe = targetOf(runtime.battle)
  entry(
    '#enemyinfo',
    foe
      ? foe.x - cameraLeft(runtime.battle) > runtime.battle.span
        ? '敌群接近 · ' + living(runtime.battle).length + ' 只'
        : ENEMIES[foe.type].name +
          ' ' +
          fmt(foe.hp) +
          '/' +
          fmt(foe.max) +
          ' · 余' +
          living(runtime.battle).length
      : '道路已清空'
  )
  drawQueue()
}
function playSlot(i) {
  if (runtime.paused || !runtime.battle || runtime.view !== 'game') return
  const p = useBlock(runtime.battle, i)
  if (!p) return
  const note = [440, 587, 659, 740][p.k]
  chime([note, note * 1.25, note * 1.5].slice(0, p.n))
  drawBoard()
}
function connectSlots() {
  $('#slots').onclick = (e) => {
    const target = e.target.closest('[data-block]')
    if (target) playSlot(runtime.battle.blockIds.indexOf(+target.dataset.block))
  }
  $('#slots').onpointerover = $('#slots').onfocusin = (e) => {
    const target = e.target.closest('[data-block]')
    hoverBlock = target ? +target.dataset.block : null
  }
  $('#slots').onpointerleave = $('#slots').onfocusout = () => {
    hoverBlock = null
  }
}
export { entry, resetBoard, pop, drawBoard, playSlot, connectSlots }
