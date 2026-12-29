import { P } from '../core/profile.js'
import { runtime, town, routes } from '../app/state.js'
import { clip, PI, pixelCanvas, battleAtlas } from '../render/pixel.js'
import { $, reduced } from '../ui/dom.js'
import { chime } from '../app/audio.js'
import { mix } from '../render/scene.js'
import { pool } from './lighting.js'
import { supports } from '../core/characters.js'

const moods = [[0], [8, 9, 10, 11, 9, 8], [2, 3, 15, 15, 3, 0], [4, 5, 6, 5, 4, 0], [13, 14, 15, 15, 1, 3]]
function react(p, index) {
  p.mood = index
  p.start = runtime.clock
  p.until = runtime.clock + 2.05
}
function measureTown(cv) {
  const scale = Math.max(cv.clientHeight / 100, cv.clientWidth / 236)
  return { scale, w: cv.clientWidth / scale, h: cv.clientHeight / scale }
}
// Residents are simulated in street coordinates. Only arrival and explicit assembly use
// a framing position. The camera, screen bounds and swiping never participate in wander().

const strollRow = [0, 1, 3, 2] // Motion asset order is Feini, Jiatong, Miya, Xina.
const residentSize = (w) => Math.min(26.5, Math.max(20.5, w * 0.33))
const homeX = (x) => clip(x, 10, 290)
function arriveInTown(team, center, width, existing) {
  const same = existing.length === team.length && team.every((k, i) => k === existing[i].k)
  const residents = new Map((same ? existing : []).map((p) => [p.k, p]))
  return team.map((k, i) => {
    const resident = residents.get(k)
    if (resident) return resident
    const x = homeX(center + ((team.length - 1) / 2 - i) * Math.min(33, width * 0.3))
    const dir = i === 0 ? -1 : 1
    return {
      k,
      x,
      home: x,
      to: homeX(x + dir * (3 + i)),
      dir,
      until: runtime.clock + 1.1 + i * 1.8,
      mood: 0,
      step: i * 1.7,
      cycle: i,
      wait: runtime.clock + 0.15 * i,
      moving: false,
      pose: null,
      lift: 0,
      reached: false,
    }
  })
}
function wander(p, dt, now, still) {
  p.moving = false
  if (p.mood && now >= p.until) {
    p.mood = 0
    p.until = now + 5 + Math.random() * 5
    p.wait = now + 0.55
  }
  if (still || p.mood) return
  if (now >= p.until) {
    react(p, 1 + (p.cycle++ % 4))
    return
  }
  if (now < p.wait) return
  const distance = p.to - p.x
  if (Math.abs(distance) < 0.045) {
    // Nearby shops give the resident a reason to linger, independently of what is on screen.
    p.wait = now + 0.6 + Math.random() * 2.4
    const towardHome = Math.abs(p.x - p.home) > 16 || Math.random() < 0.25
    const destination = towardHome
      ? p.home + Math.random() * 10 - 5
      : p.x + (Math.random() < 0.5 ? -1 : 1) * (6 + Math.random() * 13)
    p.to = homeX(destination)
    return
  }
  p.dir = Math.sign(distance)
  const clearance = Math.min(20.5, p.personalSpace ?? 17.5)
  const room = town.people.reduce((free, o) => {
    const ahead = p.dir * (o.x - p.x)
    return o === p || ahead <= 0 ? free : Math.min(free, Math.max(0, ahead - clearance))
  }, Infinity)
  if (room < 0.04) {
    p.to = homeX(p.x - p.dir * 5)
    p.wait = now + 0.46
    return
  }
  const stride = Math.min(room, Math.abs(distance), dt * (3.3 + p.k * 0.38))
  p.x += p.dir * stride
  p.step += stride * 0.93
  p.moving = stride > 0
}
function gatherParty() {
  if (town.rally || runtime.view !== 'town' || town.shopType) return
  const { w } = measureTown($('#townCanvas'))
  const center = clip(town.people.reduce((sum, p) => sum + p.x, 0) / town.people.length, w / 2, 300 - w / 2)
  const gap = Math.min(22, w * 0.276)
  const shifts = town.people.map((_, i) => ((town.people.length - 1) / 2 - i) * gap)
  town.rally = {
    time: runtime.clock,
    center,
    celebrated: false,
    seconds: reduced ? 0.48 : 1.95,
    path: town.people.map((p, i) => ({
      start: p.x,
      dest: homeX(center + shifts[i]),
      delay: 0.18 + 0.085 * i,
    })),
  }
  town.goal = center
  const mainPanel = $('#townMain')
  mainPanel.classList.add('assembling')
  for (const el of mainPanel.querySelectorAll('.townHead,#street,.dockServices')) el.inert = true
  $('#townHint').classList.remove('faded')
  $('#townHint').textContent = '小队集结'
  $('#townDepart').textContent = '跳过动画'
  $('#townDepart').focus({ preventScroll: true })
  for (const p of town.people) {
    p.mood = 0
    p.moving = false
    p.lift = 0
    p.reached = false
  }
  chime([523, 659])
}
function finishRally() {
  if (!town.rally) return
  for (const [i, p] of town.people.entries()) {
    p.x = p.home = town.rally.path[i].dest
    p.pose = null
    p.lift = 0
    p.reached = false
    p.wait = runtime.clock + 0.55 + 0.37 * i
    p.until = runtime.clock + 1.3 + 1.45 * i
    p.to = homeX(p.x + (i === 1 ? -1 : 1) * (4 + 3 * i))
  }
  town.goal = town.camera = town.rally.center
  town.rally = null
  routes.startGame()
}
function advanceRally() {
  const elapsed = runtime.clock - town.rally.time
  if (elapsed >= town.rally.seconds) {
    finishRally()
    return
  }
  if (!town.rally.celebrated && (elapsed > 1.52 || reduced)) {
    town.rally.celebrated = true
    $('#townHint').textContent = '全员到齐　✦　' + town.people.length + ' / ' + town.people.length
    chime([659, 784, 988])
  }
  for (const [i, p] of town.people.entries()) {
    const { start, dest, delay } = town.rally.path[i]
    const t = reduced ? 1 : clip((elapsed - delay) / 0.87, 0, 1)
    const amount = t * t * (3 - 2 * t)
    p.x = mix(start, dest, amount)
    p.dir = t === 1 ? 1 : dest < start ? -1 : 1
    p.moving = t > 0 && t < 1 && Math.abs(dest - start) > 0.5
    p.step = elapsed * 12 + i
    p.reached = t === 1
    if (!p.reached) {
      p.pose = p.moving ? null : 2
      continue
    }
    const land = reduced ? 1 : clip((elapsed - delay - 0.87) / 0.32, 0, 1)
    p.lift = reduced ? 0 : Math.sin(land * PI) * (p.k === P.leader ? 4 : 2.8)
    p.pose = land < 0.28 ? 14 : land < 0.83 ? 12 : p.k === P.leader ? 15 : 9
  }
}
const shadowFrames = new WeakMap()
function contactShadow(c, atlas, frame, p, y, size, jump) {
  if (!shadowFrames.has(atlas)) shadowFrames.set(atlas, [])
  const frames = shadowFrames.get(atlas)
  if (!frames[frame]) {
    const cv = pixelCanvas(96, 96),
      ctx = cv.getContext('2d')
    ctx.drawImage(atlas, (frame % 4) * 96, Math.floor(frame / 4) * 96, 96, 96, 0, 0, 96, 96)
    ctx.globalCompositeOperation = 'source-in'
    ctx.fillStyle = '#352d4e'
    ctx.fillRect(0, 0, 96, 96)
    frames[frame] = cv
  }
  const lift = clip(1 - jump * 0.125, 0.5, 1)
  c.save()
  c.translate(p.x, y)
  c.transform(p.dir * 0.87, 0, -0.46, -0.155, 0, 0)
  c.globalAlpha = 0.21 * lift
  c.drawImage(frames[frame], -size / 2, -size * 0.96 - jump, size, size)
  c.restore()
  pool(c, p.x + 1, y + 0.27, size * 0.42, 1.57, '#352447', 0.37 * lift)
  pool(c, p.x, y, size * 0.23, 0.65, '#241d34', 0.74 * lift)
}
function drawResidents(c, w, t, dt) {
  const size = residentSize(w)
  // The captain steps slightly forward when the party assembles.
  const order = town.people
    .map((p, i) => ({ p, i, y: town.rally ? (p.k === P.leader ? 95 : 92.6) : 92.3 + (i % 3) * 1.43 }))
    .sort((a, b) => a.y - b.y)
  for (const { p, y } of order) {
    if (!town.rally) {
      p.personalSpace = size * 0.84
      wander(p, dt, runtime.clock, reduced)
    }
    p.shutter = reduced || !dt || p.lastX == null ? 0 : clip((p.x - p.lastX) / dt / 86, -1.45, 1.45)
    p.lastX = p.x
    if (town.rally) {
      c.strokeStyle = p.reached ? '#fff1ae' : '#fff9dcab'
      c.lineWidth = 0.42
      c.beginPath()
      c.ellipse(p.x, y, size * 0.35, 1.4, 0, 0, PI * 2)
      c.stroke()
    }
  }
  for (const { p, y } of order) {
    const type = supports[p.k].actor,
      seq = moods[p.mood],
      step = p.mood ? clip((runtime.clock - p.start) / 2.05, 0, 1) : 0
    const walking = p.moving && !p.mood,
      strolling = walking && !town.rally
    const frame =
      p.pose ??
      (p.mood
        ? seq[Math.min(seq.length - 1, Math.floor(step * seq.length))]
        : walking
          ? (strolling ? strollRow[p.k] * 4 : 4) + (Math.floor(p.step) % 4)
          : !reduced && (t + p.k) % 4.1 > 3.95
            ? 1
            : 0)
    const jump = p.lift + (p.mood === 2 && !reduced ? Math.max(0, Math.sin(step * PI * 2)) * 2 : 0)
    const atlas = strolling ? battleAtlas.stroll : battleAtlas[type + (walking ? 'Walk' : '')]
    contactShadow(c, atlas, frame, p, y, size, jump)
    c.save()
    c.translate(p.x, y)
    c.scale(p.dir, 1)
    if (Math.abs(p.shutter) > 0.19) {
      for (const j of [3, 2, 1]) {
        c.globalAlpha = 0.08 + (3 - j) * 0.075
        c.drawImage(
          atlas,
          (frame % 4) * 96,
          Math.floor(frame / 4) * 96,
          96,
          96,
          -size / 2 - (j * p.shutter * p.dir) / 3,
          -size * 0.96 - jump,
          size,
          size
        )
      }
      c.globalAlpha = 0.85
    }
    c.drawImage(
      atlas,
      (frame % 4) * 96,
      Math.floor(frame / 4) * 96,
      96,
      96,
      -size / 2,
      -size * 0.96 - jump,
      size,
      size
    )
    c.restore()
    if (p.mood) {
      c.save()
      c.translate(p.x + 4, y - size - 3.5 + 0.38 * Math.sin(t * 4))
      c.fillStyle = '#fff9e4'
      c.strokeStyle = '#514257'
      c.lineWidth = 0.34
      c.beginPath()
      c.roundRect(-4, -3.7, 8, 7.2, 2)
      c.fill()
      c.stroke()
      c.fillStyle = ['', '#528a91', '#da6a60', '#d5823f', '#608da9'][p.mood]
      c.font = 'bold 5px sans-serif'
      c.textAlign = 'center'
      c.fillText(['', '♪', '♥', '!', '✦'][p.mood], 0, 1.65)
      c.restore()
    }
    if (!town.rally) continue
    if (p.moving && !reduced) {
      c.fillStyle = '#fff4c9'
      for (let j = 0; j < 3; j++) c.fillRect(p.x - p.dir * (6 + j * 1.7), y - 0.6 - j * 0.38, 0.85, 0.54)
    }
    if (!p.reached) continue
    c.save()
    c.translate(p.x, y - size - jump - 2.5)
    if (p.k === P.leader) {
      c.fillStyle = '#7a512c'
      c.fillRect(-2.5, 0.3, 5, 1.2)
      c.fillStyle = '#ffdd6c'
      c.fillRect(-2.5, -0.5, 5, 1.35)
      for (const x of [-2.5, -0.5, 1.5]) c.fillRect(x, x === -0.5 ? -2.6 : -1.8, 1, 2)
    } else {
      c.strokeStyle = '#22483c'
      c.lineWidth = 1.75
      c.beginPath()
      c.moveTo(-1.65, -0.3)
      c.lineTo(-0.39, 1)
      c.lineTo(1.8, -1.6)
      c.stroke()
      c.lineWidth = 0.89
      c.strokeStyle = '#b3ffcd'
      c.stroke()
    }
    c.restore()
    if (!reduced)
      for (let j = 0; j < 3; j++) {
        const f = ((runtime.clock - town.rally.time) * 1.7 + 0.3 * j) % 1,
          x = p.x + (j % 2 ? 1 : -1) * (6 + j),
          v = y - 3 - f * 14
        c.fillStyle = j === 0 ? '#fffce8' : '#ffd165'
        c.globalAlpha = Math.sin(f * PI)
        c.fillRect(x - 1, v, 2, 0.55)
        c.fillRect(x - 0.25, v - 0.75, 0.5, 2)
        c.globalAlpha = 1
      }
  }
}

function townLeader() {
  return town.people.find((p) => p.k === P.leader) ?? town.people[0]
}
export {
  townLeader,
  react,
  measureTown,
  strollRow,
  residentSize,
  arriveInTown,
  gatherParty,
  finishRally,
  advanceRally,
  drawResidents,
}
