import {
  P,
  normalizeTeam,
  formation,
  save,
  up,
  mightMul,
  rateOf,
  coolOf,
  gain,
  incomeOf,
  autoOf,
  upk,
  GENS,
  genCost,
} from './profile.js'
import { supports } from './characters.js'
import {
  FRONT_X,
  FIELD_WIDTH,
  allyX,
  GROUND_Y,
  ENGAGE_X,
  ENEMIES,
  cameraLeft,
  ENEMY_SIZE,
  chapters,
  waveFrame,
  contactTravel,
  MOVE_SPEED,
  approachSpeed,
  entryX,
  approachFrame,
  packOffset,
  FOE_SPEED,
} from './levels.js'

const BLOCK_LIMIT = 8,
  CAST_DURATION = 0.72,
  CAST_HIT = 0.34,
  BASIC_DURATION = 0.28,
  BASIC_HIT = 0.14
const SKILL_QUEUE_LIMIT = 3
// Old bag: 1 block per 4 × rate seconds for any specific actor.
function blockInterval(s, k) {
  return (s.rate * 4) / (k === s.leader ? 1.4 : 0.7)
}
function openingHand(team, k) {
  // The captain receives the extra pair. Deployment order remains untouched.
  const [a, b = a, c = b] = [k, ...team.filter((id) => id !== k)]
  return [a, a, b, b, c, c, a, a]
}
function group(q, i) {
  if (!Number.isInteger(i) || i < 0 || i >= q.length) return null
  const k = q[i]
  let a = i,
    b = i
  while (a > 0 && q[a - 1] === k) a--
  while (b + 1 < q.length && q[b + 1] === k) b++
  return { k, start: Math.max(a, Math.min(i - 1, b - 2)), n: Math.min(3, b - a + 1) }
}
function newRun(index = P.level) {
  normalizeTeam()
  const team = formation()
  P.runs++
  save()
  const hp = Math.round((420 + 36 * up('hp')) * mightMul()),
    power = (1 + 0.12 * up('pow')) * mightMul()
  const s = {
    mode: 'play',
    age: 0,
    atk: Math.round((15 + 3 * up('atk')) * mightMul()),
    rate: rateOf(up('rate')),
    fill: 0,
    power: supports.map((_, k) => power * (1 + 0.08 * P.skills[k])),
    cool: coolOf(up('cool')),
    cd: 0,
    potions: 2,
    index,
    startingEarned: P.earned,
    wave: 0,
    kills: 0,
    used: 0,
    triple: 0,
    team,
    leader: P.leader,
    queue: openingHand(team, P.leader),
    blockIds: [1, 2, 3, 4, 5, 6, 7, 8],
    blockSerial: 8,
    events: [],
    travel: 0,
    autot: 0,
    buyt: 0,
    distance: 0,
    front: FRONT_X,
    span: FIELD_WIDTH,
    moving: false,
    foes: [],
    foeSerial: 0,
    spawned: 0,
    chapterKills: 0,
    clearTime: 0,
    autoEnabled: false,
    blockEvent: 0,
    lastBlock: null,
    party: supports.map((_, k) => ({
      k,
      blockClock: 0,
      active: team.includes(k),
      max: hp,
      hp: team.includes(k) ? hp : 0,
      shield: 0,
      x: allyX(team.indexOf(k)),
      foot: GROUND_Y,
      kind: 'idle',
      at: 0,
      duration: 0,
      nextBasic: 0.2 + k * 0.19,
      commands: [],
      command: null,
      hit: false,
      hurt: 0,
    })),
  }
  spawn(s)
  return s
}
function living(s) {
  return s.foes.filter((e) => e.hp > 0)
}
function targetOf(s) {
  return living(s)[0] || null
}
function inRange(s) {
  const e = targetOf(s)
  return !!e && e.x - s.distance <= ENGAGE_X + 1e-6
}
function enemyInRange(s, e) {
  return (
    e.hp > 0 && e.x - s.distance <= ENEMIES[e.type].range && e.x - cameraLeft(s) <= s.span - ENEMY_SIZE / 2
  )
}
function syncTarget(s) {
  const e = targetOf(s)
  s.foe = e ? e.hp : 0
  s.foeMax = e ? e.max : 0
  s.nextEnemy = e ? e.next : 99
  s.walk = s.moving ? 1 : 0
  s.knockout = 0
}
// Append a pack in world space. Never reset camera, party, cooldowns or effects.
function spawn(s) {
  const m = chapters[s.index],
    foeMul = Math.pow(1.65, P.loop)
  const count = m.waves[s.spawned]
  if (!count || living(s).length) return
  s.moving = true
  s.wave = s.spawned
  const extra = Math.max(0, cameraLeft(s) + s.span - s.distance - FIELD_WIDTH)
  s.approach = {
    start: { front: s.front, span: s.span },
    goal: waveFrame(count),
    from: s.distance,
    travel: contactTravel + (extra * MOVE_SPEED) / approachSpeed,
  }
  for (let j = 0; j < count; j++) {
    const type = s.index * 3 + ((j + s.spawned) % 3),
      design = ENEMIES[type]
    const max = Math.round(m.hp * design.hp * foeMul * (1 + 0.025 * s.spawned))
    s.foes.push({
      id: ++s.foeSerial,
      type,
      hp: max,
      max,
      x: s.distance + extra + entryX(j),
      foot: GROUND_Y,
      pack: s.spawned,
      slot: j,
      attack: Math.round(m.attack * design.atk * Math.pow(1.35, P.loop)),
      pace: m.pace * design.pace,
      next: 1.25 + j * 0.35,
      flash: 0,
      attackAnim: 0,
      deadAt: null,
    })
  }
  s.spawned++
  syncTarget(s)
}
function advanceLine(s, dt) {
  const foes = living(s),
    target = foes[0]
  if (!target) {
    s.moving = false
    return
  }
  s.wave = target.pack
  // Split the last step between both sides so frame rate cannot change the contact point.
  const gap = Math.max(0, target.x - s.distance - ENGAGE_X)
  const step = Math.min(dt, gap / approachSpeed) * MOVE_SPEED
  if (step > 0) {
    s.distance += step
    s.travel += step / MOVE_SPEED
    const a = s.approach,
      travel = s.distance - a.from
    const frame = approachFrame(a.start, a.goal, travel / a.travel)
    const pursuit = Math.max(0, travel - a.travel)
    // Tighten wide shots as the pack thins. The right edge never catches the last foe.
    s.span = Math.max(FIELD_WIDTH, frame.span - 0.3 * pursuit)
    s.front = frame.front + pursuit
    standing(s).forEach((a, j) => {
      a.x = allyX(j, s.front)
    })
  }
  foes.forEach((e, j) => {
    const stop = s.distance + ENGAGE_X + packOffset(j)
    if (e.x > stop) e.x = Math.max(stop, e.x - FOE_SPEED * dt)
  })
  s.moving = !inRange(s)
}
function value(s, k, n) {
  return Math.round(supports[k].data[n - 1] * s.power[k])
}
// s.team is the immutable order of the deployed portraits. Active ranks close up on KO.
function standing(s) {
  return s.team.map((k) => s.party[k]).filter((a) => a.active)
}
function rankX(s, a) {
  if (!a.trailing) return a.x
  const t = Math.min(1, (s.age - a.reformAt) / 0.26)
  return a.x - a.trailing * (1 - t * t * (3 - 2 * t))
}
function wounded(s) {
  return standing(s).reduce((pick, a) => (!pick || a.hp * pick.max < pick.hp * a.max ? a : pick), null)
}
function victim(s, e) {
  const rank = standing(s)
  return ENEMIES[e.type].role === 2 ? rank.at(-1) : rank[0]
}
function aid(s, a, num, kind, n = 1) {
  if (!a?.active) return 0
  const key = kind === 'guard' ? 'shield' : 'hp',
    limit = key === 'shield' ? 220 : a.max
  const amt = Math.min(num, limit - a[key])
  a[key] += amt
  if (amt > 0) s.events.push({ kind, amt, at: s.age, k: a.k, n })
  return amt
}
function allyHit(s, e) {
  const a = victim(s, e)
  if (!a) return
  const pierce = ENEMIES[e.type].role === 2 ? Math.floor(e.attack * 0.18) : 0
  const absorbed = Math.min(a.shield, e.attack - pierce)
  const amt = Math.min(a.hp, e.attack - absorbed)
  a.shield -= absorbed
  a.hp -= amt
  a.hurt = 0.22
  s.events.push({ kind: 'enemy', amt, at: s.age, k: a.k, x: e.x, ko: a.hp === 0, atX: rankX(s, a) })
  if (a.hp > 0) return
  a.active = false
  a.kind = 'down'
  a.shield = 0
  a.commands.length = 0
  a.command = null
  a.blockClock = 0
  for (let j = s.queue.length - 1; j >= 0; j--)
    if (s.queue[j] === a.k) {
      s.queue.splice(j, 1)
      s.blockIds.splice(j, 1)
    }
  const rank = standing(s)
  if (!rank.length) {
    s.mode = 'lose'
    save()
    return
  }
  if (!s.party[s.leader].active) s.leader = rank[0].k
  for (const [j, b] of rank.entries()) {
    const next = allyX(j, s.front)
    if (next === b.x) continue
    b.trailing = next - rankX(s, b)
    b.reformAt = s.age
    b.x = next
  }
}
function hurtEnemy(s, amt, kind, k = 0, foe = targetOf(s), n = 1) {
  if (!foe || foe.hp <= 0) return 0
  const dmg = Math.min(Math.max(0, Math.round(amt)), foe.hp)
  foe.hp -= dmg
  foe.flash = 0.18
  s.events.push({ kind, amt: dmg, at: s.age, k, n, x: foe.x, targetId: foe.id })
  if (foe.hp === 0) {
    foe.deadAt = s.age
    s.kills++
    s.chapterKills++
    gain(foe.max / 7 + 2 * s.index + P.loop * 2)
  }
  syncTarget(s)
  return dmg
}
function playable(s) {
  return !!s && s.mode === 'play'
}
function pendingSkills(a) {
  return a.commands.length + (a.kind === 'cast' && !a.hit ? 1 : 0)
}
function useBlock(s, i) {
  if (!playable(s)) return
  const pair = group(s.queue, i)
  if (!pair) return
  const { k, start, n } = pair
  const actor = s.party[k]
  if (!actor?.active || pendingSkills(actor) >= SKILL_QUEUE_LIMIT) return
  const ids = s.blockIds.splice(start, n)
  s.queue.splice(start, n)
  s.used += n
  gain(n)
  if (n === 3) s.triple++
  const command = { k, n, amount: value(s, k, n) }
  actor.commands.push(command)
  s.lastBlock = { k, n, ids, start, at: s.age, serial: ++s.blockEvent }
  return { k, n, actual: command.amount, queued: true }
}
function autoPlay(s) {
  if (!playable(s)) return
  const weak = wounded(s),
    want = weak.hp < weak.max * 0.55 ? 2 : standing(s)[0].shield < 30 ? 1 : 0
  let best = null
  for (let i = 0; i < s.queue.length; i++) {
    const g = group(s.queue, i)
    if (!g || pendingSkills(s.party[g.k]) >= SKILL_QUEUE_LIMIT) continue
    const score = g.n * 2 + (g.k === want ? 2 : 0)
    if (!best || score > best.score) best = { g, score }
  }
  if (best) useBlock(s, best.g.start)
}
function useItem(s, type) {
  if (!playable(s)) return
  if (type === 'deer' && s.cd <= 0) {
    const hit = 128 + Math.round(s.atk * 1.5)
    if (!inRange(s)) return
    // Item effects never put an actor into the cast state.
    hurtEnemy(s, hit, 'deer', 1)
    s.cd = s.cool
    return '鹿灵降临　伤害 ' + hit
  }
  const weak = wounded(s)
  if (type === 'flask' && s.potions > 0 && weak && weak.hp < weak.max) {
    const amount = aid(s, weak, 150 + Math.round(weak.max * 0.08), 'heal')
    s.potions--
    return supports[weak.k].owner + '　生命 +' + amount
  }
}
function startAction(s, a, kind, command = null) {
  a.kind = kind
  a.at = s.age
  a.duration = kind === 'cast' ? CAST_DURATION : BASIC_DURATION
  a.command = command
  a.hit = false
}
function resolveSkill(s, a) {
  const { k, n, amount } = a.command
  const targets = living(s)
    .filter((e) => e.x - s.distance <= ENGAGE_X + packOffset(2) + 1e-6)
    .slice(0, n === 3 ? 3 : 1)
  const primary = targets[0]
  let actual = 0
  if (k === 0 || k === 3) {
    targets.forEach((e, j) => {
      actual += hurtEnemy(s, amount * (j ? 0.55 : 1), supports[k].key, k, e, n)
    })
    if (k === 3 && n === 3)
      targets.forEach((e) => {
        if (e.hp > 0) e.next += ENEMIES[e.type].role === 1 ? 0.5 : 1
      })
  } else {
    hurtEnemy(s, amount * 0.55, supports[k].key, k, primary, n)
    if (k === 1) actual = aid(s, standing(s)[0], amount, 'guard', n)
    else {
      const weak = wounded(s)
      actual = aid(s, weak, amount, 'heal', n)
      aid(s, weak, amount - actual, 'guard', n)
    }
  }
  s.events.push({ kind: 'skill', amt: actual, at: s.age, k, n, x: primary.x })
}
function tickParty(s, dt) {
  for (const a of s.party) {
    if (!a.active) continue
    a.hurt = Math.max(0, a.hurt - dt)
    a.nextBasic = Math.max(0, a.nextBasic - dt)
    if (a.kind === 'cast' || a.kind === 'basic') {
      const elapsed = s.age - a.at,
        hitAt = a.kind === 'cast' ? CAST_HIT : BASIC_HIT
      if (!a.hit && elapsed >= hitAt) {
        if (inRange(s)) {
          if (a.kind === 'cast') resolveSkill(s, a)
          else hurtEnemy(s, Math.max(1, s.atk * supports[a.k].basic), 'basic', a.k)
        } else if (a.command) {
          // The target died during the windup: carry this paid command forward.
          a.commands.unshift(a.command)
        }
        a.hit = true
      }
      if (elapsed < a.duration) continue
      a.kind = 'idle'
      a.command = null
    }
    if (!inRange(s)) continue
    if (a.commands.length) startAction(s, a, 'cast', a.commands.shift())
    else if (a.nextBasic <= 0) {
      startAction(s, a, 'basic')
      a.nextBasic = 1.08
    }
  }
}
function tick(s, dt) {
  if (s.mode !== 'play' || !Number.isFinite(dt) || dt <= 0) return
  dt = Math.min(dt, 0.1)
  s.age += dt
  gain(dt * incomeOf())
  s.events = s.events.filter((e) => s.age - e.at < 0.86)
  s.cd = Math.max(0, s.cd - dt)
  if (up('auto') && s.autoEnabled) {
    s.autot += dt
    if (s.autot >= autoOf(up('auto'))) {
      s.autot = 0
      autoPlay(s)
    }
  }
  s.buyt += dt
  if (upk('autobuy') && s.buyt >= 1) {
    s.buyt = 0
    let pick = null
    for (const g of GENS) {
      if (P.far < g.need) continue
      const c = genCost(g)
      if (P.gold >= c && (!pick || c < pick.c)) pick = { g, c }
    }
    if (pick) {
      P.gold -= pick.c
      P.gen[pick.g.id]++
    }
  }
  // Carry sub-frame remainders, but never bank a backlog while all eight slots are full.
  const ready = []
  const members = standing(s)
  for (const a of members) {
    const k = a.k,
      interval = blockInterval(s, k)
    a.blockClock += dt
    if (a.blockClock + 1e-9 >= interval) ready.push({ k, a, interval })
  }
  ready.sort((a, b) => b.a.blockClock - b.interval - (a.a.blockClock - a.interval))
  for (const { a, k, interval } of ready) {
    if (s.queue.length === BLOCK_LIMIT) {
      a.blockClock = Math.min(interval + 0.5, a.blockClock)
      continue
    }
    a.blockClock = Math.max(0, Math.min(dt, a.blockClock - interval))
    s.queue.push(k)
    s.blockIds.push(++s.blockSerial)
  }
  s.fill = Math.max(...members.map((a) => a.blockClock / blockInterval(s, a.k))) * s.rate
  const m = chapters[s.index]
  s.foes = s.foes.filter((e) => e.hp > 0 || s.age - e.deadAt < 0.6)
  if (living(s).length === 0 && s.spawned < m.count) spawn(s)
  advanceLine(s, dt)
  tickParty(s, dt)
  for (const e of s.foes) {
    e.flash = Math.max(0, e.flash - dt)
    e.attackAnim = Math.max(0, e.attackAnim - dt)
    if (!enemyInRange(s, e)) continue
    e.next -= dt
    if (e.next > 0) continue
    e.next = e.pace
    e.attackAnim = 0.24
    allyHit(s, e)
    if (!playable(s)) break
  }
  syncTarget(s)
  if (!targetOf(s) && s.spawned === m.count && s.mode === 'play') {
    s.clearTime += dt
    s.moving = false
    if (s.clearTime >= 0.65) {
      settleStage(s)
    }
  } else s.clearTime = 0
}
// Continuing a clear moves on immediately. Defeat retries and the final stage can be replayed.
function followingStage(s) {
  return s.mode === 'reward' ? Math.min(chapters.length - 1, s.index + 1) : s.index
}
function settleStage(s) {
  if (!playable(s)) return
  const won = s.index === chapters.length - 1
  P.far = Math.max(P.far, s.index + 1)
  P.level = Math.min(s.index + 1, chapters.length - 1)
  s.mode = won ? 'win' : 'reward'
  if (won) P.canLoop = true
  save()
}

export {
  BLOCK_LIMIT,
  CAST_DURATION,
  CAST_HIT,
  BASIC_DURATION,
  BASIC_HIT,
  SKILL_QUEUE_LIMIT,
  blockInterval,
  openingHand,
  group,
  newRun,
  living,
  targetOf,
  inRange,
  enemyInRange,
  syncTarget,
  spawn,
  advanceLine,
  value,
  standing,
  rankX,
  wounded,
  victim,
  aid,
  allyHit,
  hurtEnemy,
  playable,
  pendingSkills,
  useBlock,
  autoPlay,
  useItem,
  startAction,
  resolveSkill,
  tickParty,
  tick,
  followingStage,
  settleStage,
}
