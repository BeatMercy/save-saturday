import { PI, pix, mark, battleAtlas, round, tile, deerArt, clip } from '../render/pixel.js'
import { supports } from '../core/characters.js'
import { mix, underpass, drawField } from '../render/scene.js'
import {
  FIELD_WIDTH,
  GROUND_Y,
  cameraLeft,
  ENEMY_SIZE,
  ENGAGE_X,
  packOffset,
  ENEMIES,
  FRONT_X,
  HERO_SIZE,
  chapters,
  contactTravel,
  MOVE_SPEED,
  approachFrame,
  waveFrame,
  entryX,
  FOE_SPEED,
  allyX,
} from '../core/levels.js'
import { runtime, gallery } from '../app/state.js'
import {
  living,
  standing,
  rankX,
  enemyInRange,
  victim,
  targetOf,
  CAST_HIT,
  CAST_DURATION,
} from '../core/battle.js'
import { reduced, $ } from '../ui/dom.js'
import { shadows, bolt } from '../render/effects.js'
import { enemy, hero } from '../render/actors.js'
import { formation } from '../core/profile.js'

// Render state comes from the combat model. No timers or gameplay mutations here.
function skillSprite(c, k, frame, x, y, size = 28) {
  if (k === 1) {
    const radius = 4 + frame * 2
    for (let j = 0; j < 6; j++) {
      const angle = (j * PI) / 3 + frame * 0.43,
        xx = x + radius * Math.cos(angle),
        yy = y + radius * Math.sin(angle)
      for (let v = -3; v <= 3; v++) {
        const half = Math.floor((3 - Math.abs(v)) * 0.72)
        pix(c, '#2f967e', xx - half, yy + v, half * 2 + 1)
        pix(c, '#91ffd6', xx, yy + v, half + 1)
      }
      mark(c, xx, yy - 1, '#fff3b0', 1)
    }
    return
  }
  const image = battleAtlas.skills
  if (!image.complete || !image.naturalWidth) return
  const row = supports[k].row
  c.drawImage(image, frame * 96, row * 96, 96, 96, round(x - size / 2), round(y - size / 2), size, size)
}
function castFlight(c, k, x, tx, p, n) {
  const back = tx - x > 65
  const lift = back ? 30 + Math.min(16, (tx - x - 65) * 0.28) : 7
  const size = back ? 13 + 2 * n : 15 + 3 * n
  const px = mix(x + 14, tx, p),
    py = 82 - Math.sin(p * PI) * lift
  skillSprite(c, k, 1, px, py, size)
}
function frameActors(c, h, span, deck = underpass(h)) {
  const zoom = FIELD_WIDTH / span
  c.save()
  c.translate(0, h - deck - 120 + GROUND_Y * (1 - zoom))
  c.scale(zoom, zoom)
  return zoom
}
function drawActors(c, stageHeight, deck = underpass(stageHeight)) {
  const zoom = frameActors(c, stageHeight, runtime.battle.span, deck)
  const t = runtime.battle.age,
    left = cameraLeft(runtime.battle)
  const group = living(runtime.battle).filter((e) => e.x - left <= runtime.battle.span + ENEMY_SIZE / 2)
  const units = standing(runtime.battle)
  const memberX = (a) => (reduced ? a.x : rankX(runtime.battle, a))
  for (const a of units) shadows(c, memberX(a), a.foot, 10)
  for (const e of group) shadows(c, e.x - left, e.foot, 12)
  // Defeated enemies dissolve immediately, leaving the lane clear for the next one.
  if (!reduced)
    for (const e of runtime.battle.foes) {
      if (e.hp > 0 || t - e.deadAt >= 0.33) continue
      const u = (t - e.deadAt) / 0.33
      c.save()
      c.globalAlpha = 1 - u
      for (let j = 0; j < 5; j++) {
        const x = e.x - left + (j - 2) * (3 + 5 * u),
          y = GROUND_Y - 9 - (j % 2) * 8 - u * (j % 2 ? 27 : 19)
        mark(c, x, y, j % 2 ? '#fff7dd' : '#ffcd80', 1)
      }
      c.restore()
    }
  for (const [j, e] of group.entries()) {
    const x = round(e.x - left),
      rushing = e.x - runtime.battle.distance > ENGAGE_X + packOffset(j) + 1
    const charging = e.next < 0.48 && enemyInRange(runtime.battle, e)
    c.save()
    if (e.flash > 0.09) c.globalAlpha = 0.55
    enemy(
      c,
      e.type,
      x + (e.flash > 0 ? 1 : 0),
      e.foot,
      t + e.slot * 0.17,
      e.flash > 0 ? 'hurt' : e.attackAnim > 0 ? 'attack' : charging ? 'charge' : rushing ? 'rush' : 'idle'
    )
    c.restore()
    if (
      rushing &&
      !reduced &&
      ![1, 5, 6, 9].includes(Math.floor(e.type / 3)) &&
      (t + e.slot * 0.09) % 0.28 < 0.09
    ) {
      pix(c, '#d5cbb8', x + 12, e.foot - 1, 3, 1)
    }
  }
  for (const e of group) {
    const x = round(e.x - left),
      width = 19,
      y = GROUND_Y - 49
    const charging = e.next < 0.48 && enemyInRange(runtime.battle, e)
    pix(c, '#292339', x - width / 2, y, width, 3)
    pix(
      c,
      charging ? '#ffe280' : '#ff9588',
      x - width / 2 + 1,
      y + 1,
      Math.max(1, ((width - 2) * e.hp) / e.max),
      1
    )
    if (charging) {
      const mage = ENEMIES[e.type].role === 2
      pix(c, '#463550', x - 2, y - 8, 4, 7)
      pix(c, 'l', x - 1, y - 7, 2, 3)
      pix(c, 'l', x - 1, y - 3, 2, 1)
      const aim = victim(runtime.battle, e)
      if (!aim) continue
      if (mage) bolt(c, x - 8, e.foot - 15, memberX(aim), 88, 1 - e.next / 0.48, 'enemy')
      else if (e.next < 0.23) bolt(c, x - 7, e.foot - 14, memberX(aim) + 6, 89, 1 - e.next / 0.23, 'fire')
    }
  }
  const target = targetOf(runtime.battle),
    tx = target ? target.x - left : runtime.battle.front + ENGAGE_X - FRONT_X
  for (const a of units) {
    const d = supports[a.k],
      x = memberX(a),
      y = a.foot
    const active = a.kind === 'cast' || a.kind === 'basic',
      phase = active ? Math.min(1, (t - a.at) / a.duration) : 0
    const action =
      a.kind === 'cast'
        ? 'cast'
        : (runtime.battle.moving || x < a.x) && (!active || a.hit)
          ? 'run'
          : active
            ? a.kind
            : a.hurt > 0
              ? 'hurt'
              : 'idle'
    hero(c, x - (a.hurt > 0 ? 1 : 0), y, t + a.k * 0.16, action, phase, a.k, HERO_SIZE)
    pix(c, '#162a38cc', x - 8, y + 2, 16, 2)
    pix(c, d.color, x - 7, y + 2, 14, 1)
    if (a.shield > 0) {
      for (let i = 0; i < 18; i++) {
        const ang = (i * PI) / 9
        pix(c, '#a4e5f0', x + 17 * Math.cos(ang), y - 16 + 19 * Math.sin(ang), 1, 2)
      }
    }
    if (a.k === runtime.battle.leader && action !== 'cast') {
      const y = a.foot - HERO_SIZE - 5 + round(Math.sin(t * 3))
      for (const off of [-3, 0, 3]) pix(c, '#ffe079', x + off, y, 1, 3)
      pix(c, '#ffe079', x - 3, y + 2, 7, 2)
      pix(c, '#614c3e', x - 3, y + 4, 7, 1)
    }
    if (a.kind === 'basic' && phase < 0.55) {
      const p = Math.min(1, phase / 0.5),
        px = mix(x + 7, tx, p)
      pix(c, d.color, px, 85, 3, 1)
      pix(c, 'w', px + 2, 85)
    }
    if (a.kind === 'cast' && t - a.at >= 0.18 && t - a.at < CAST_HIT) {
      const p = Math.max(0, (t - a.at - 0.18) / (CAST_HIT - 0.18))
      castFlight(c, a.k, x, tx, p, a.command.n)
    }
    if (runtime.battle.moving && t % 0.3 < 0.1) pix(c, '#c3b79c', x - 8, y - 1, 2, 1)
  }
  let floats = ''
  for (const [i, ev] of runtime.battle.events.entries()) {
    const u = t - ev.at,
      k = ev.k ?? 1,
      d = supports[k]
    const friendly = ['guard', 'heal', 'enemy'].includes(ev.kind)
    const x = ev.ko ? ev.atX : friendly ? memberX(runtime.battle.party[k]) : ev.x - left
    if (ev.ko && !reduced && u < 0.38) {
      c.save()
      c.globalAlpha = 1 - u / 0.38
      for (let j = -2; j <= 2; j++) mark(c, x + j * (2 + u * 9), 90 - 29 * u - Math.abs(j) * 4, d.color, 1)
      c.restore()
    }
    const lane = ev.kind === 'basic' ? runtime.battle.team.indexOf(k) : i % 3
    if (ev.kind === 'skill') {
      if (u < 0.42) skillSprite(c, k, u < 0.23 ? 2 : 3, x, 82, 28 + 7 * ev.n)
      continue
    }
    if (ev.kind === 'deer' && u < 0.4) {
      tile(c, deerArt, runtime.battle.front - 24, 45)
      pix(c, 'l', x - 1, 60, 2, 35)
    }
    if (u < 0.16) {
      if (ev.kind === 'basic') {
        pix(c, 'w', x - 2, 81, 5, 1)
        pix(c, 'l', x, 79, 1, 5)
      } else if (friendly) mark(c, x, 78, d.color, 2)
    }
    const color =
      ev.kind === 'enemy' ? '#ff9c93' : friendly ? '#b9ffd1' : ev.kind === 'basic' ? '#fff7d5' : d.color
    const number =
      ev.kind === 'enemy'
        ? ev.amt
          ? '−' + ev.amt
          : '格挡'
        : friendly
          ? (ev.kind === 'guard' ? '盾+' : '+') + ev.amt
          : ev.amt
    const labelX = clip(((x + (lane - 1) * 7) * 100) / runtime.battle.span, 5, 95)
    const labelY = stageHeight - deck - 120 + GROUND_Y - (60 + (lane % 2) * 7) * zoom - u * 14
    floats +=
      '<b class="' +
      (ev.kind === 'basic' ? 'basic-number' : '') +
      '" style="left:' +
      labelX +
      '%;top:' +
      (Math.max(9, labelY) * 100) / stageHeight +
      '%;color:' +
      color +
      ';opacity:' +
      Math.min(1, (0.86 - u) * 4) +
      '">' +
      number +
      '</b>'
  }
  c.restore()
  $('#floaters').innerHTML = floats
}
// The art viewer shares the same approach, contact point and spacing as live combat.
function drawStagePreview(c) {
  const rush = gallery.artAction === 5,
    phase = reduced ? 3 : (runtime.clock - gallery.previewStarted) % 4.3
  const stage = chapters[gallery.stageIndex],
    amount = rush ? stage.waves.at(-1) : 3
  const runTime = contactTravel / MOVE_SPEED,
    elapsed = rush ? Math.min(phase, runTime) : runTime
  const frame = approachFrame({ front: FRONT_X, span: FIELD_WIDTH }, waveFrame(amount), elapsed / runTime)
  const left = FRONT_X + elapsed * MOVE_SPEED - frame.front
  drawField(
    c,
    140,
    gallery.stageIndex,
    runtime.clock,
    rush ? left : gallery.artAction === 1 ? runtime.clock * MOVE_SPEED : 0
  )
  if (gallery.onlyScenery) return
  frameActors(c, 140, frame.span)
  const members = formation()
  const running = rush && phase < runTime
  const action = rush ? (running ? 'run' : 'idle') : ['idle', 'run', 'cast', 'hurt'][gallery.artAction]
  const first = entryX(0) - FOE_SPEED * elapsed - left
  for (const [i, k] of members.entries()) {
    const x = allyX(i, frame.front)
    shadows(c, x, GROUND_Y, 10)
    hero(
      c,
      x,
      GROUND_Y,
      runtime.clock + k * 0.16,
      action,
      (runtime.clock % CAST_DURATION) / CAST_DURATION,
      k
    )
    if (
      gallery.artAction === 2 &&
      runtime.clock % CAST_DURATION >= 0.18 &&
      runtime.clock % CAST_DURATION < CAST_HIT
    )
      castFlight(c, k, x, first, ((runtime.clock % CAST_DURATION) - 0.18) / (CAST_HIT - 0.18), 2)
  }
  for (let j = 0; j < amount; j++) {
    const x = first + packOffset(j),
      type = gallery.stageIndex * 3 + (((rush ? stage.count - 1 : 0) + j) % 3)
    shadows(c, x, GROUND_Y, 12)
    enemy(c, type, x, GROUND_Y, runtime.clock + j * 0.17, running ? 'rush' : 'idle')
  }
  c.restore()
}

export { drawActors, drawStagePreview }
