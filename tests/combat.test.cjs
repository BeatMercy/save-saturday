const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  vm = require('node:vm')
const source = require('../tools/test-model.cjs')
function game() {
  let seed = 42
  const math = Object.create(Math)
  math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const c = vm.createContext({ Math: math, localStorage: { getItem: () => null, setItem: () => {} } })
  vm.runInContext(
    source +
      '\nvar s=newRun();globalThis.profile=P;globalThis.rules={FIELD_WIDTH,ENGAGE_X,HERO_SIZE,ENEMY_SIZE,packOffset,entryX,FOE_SPEED,MOVE_SPEED,GROUND_Y,cameraLeft,HERO_GAP};',
    c
  )
  return c
}
function advance(c, seconds) {
  for (let t = 0; t < seconds - 1e-8; t += 0.01) c.tick(c.s, Math.min(0.01, seconds - t))
}
function engage(c) {
  const s = c.s
  s.distance = s.approach.from + s.approach.travel
  s.front = s.approach.goal.front
  s.span = s.approach.goal.span
  s.team.forEach((k, i) => {
    s.party[k].x = s.front - i * c.rules.HERO_GAP
  })
  s.foes.forEach((e, j) => {
    e.x = s.distance + c.rules.ENGAGE_X + c.rules.packOffset(j)
    e.hp = e.max = 10000
    e.next = 100
  })
  s.party.forEach((a) => (a.nextBasic = 100))
  for (const a of c.standing(s)) a.hp = a.max / 2
}
function blocks(c, q) {
  c.s.queue = q
  c.s.blockIds = q.map(() => ++c.s.blockSerial)
}
const json = (x) => JSON.parse(JSON.stringify(x))

test('clicks select at most three adjacent blocks, always including the clicked block', () => {
  const c = game()
  for (let bits = 0; bits < 256; bits++) {
    const q = Array.from({ length: 8 }, (_, i) => (bits >> i) & 1)
    for (let i = 0; i < 8; i++) {
      const g = c.group(q, i)
      assert.ok(g.n >= 1 && g.n <= 3)
      assert.ok(g.start <= i && i < g.start + g.n)
      assert.ok(q.slice(g.start, g.start + g.n).every((k) => k === q[i]))
    }
  }
  for (const i of [-1, 8, NaN, 1.5, undefined]) assert.equal(c.group([0, 0, 1], i), null)
  assert.equal(c.group([0, 0, 1, 0, 0], 0).n, 2)
})
test('no block use means only basic attacks, even with auto upgrade purchased', () => {
  const c = game()
  engage(c)
  c.profile.up.auto = 10
  c.s.party.forEach((a) => (a.nextBasic = 0))
  let basics = 0
  for (let i = 0; i < 1200; i++) {
    c.tick(c.s, 0.01)
    assert.ok(c.s.party.every((a) => a.kind !== 'cast'))
    assert.ok(c.s.events.every((e) => e.kind !== 'skill'))
    basics += c.s.events.filter((e) => e.kind === 'basic').length
  }
  assert.ok(basics > 0)
  assert.equal(c.s.used, 0)
  assert.equal(c.s.queue.length, 8)
})
for (let k = 0; k < 4; k++)
  test('actor ' + k + ' alone casts a consumed chain; effects land at the hit frame once', () => {
    const c = game()
    c.profile.team = [k]
    c.profile.leader = k
    c.s = c.newRun()
    engage(c)
    blocks(c, [k, k, k])
    const hp = c.s.foes[0].hp,
      team = c.s.party[k].hp
    assert.equal(c.useBlock(c.s, 1).n, 3)
    assert.equal(c.s.foes[0].hp, hp)
    assert.equal(c.s.party[k].hp, team)
    assert.equal(c.s.party[k].shield, 0)
    advance(c, 0.2)
    assert.equal(c.s.party[k].kind, 'cast')
    assert.ok(c.s.party.filter((a) => a.k !== k).every((a) => a.kind !== 'cast'))
    assert.equal(c.s.foes[0].hp, hp)
    advance(c, 0.17)
    assert.ok(c.s.foes[0].hp < hp)
    const damage = hp - c.s.foes[0].hp,
      shield = c.s.party[k].shield,
      healed = c.s.party[k].hp
    advance(c, 0.4)
    assert.equal(hp - c.s.foes[0].hp, damage)
    assert.equal(c.s.party[k].shield, shield)
    assert.equal(c.s.party[k].hp, healed)
    assert.equal(c.s.used, 3)
    assert.equal(c.s.triple, 1)
    if (k === 1) assert.equal(shield, 124)
    if (k === 2) assert.equal(healed - team, 145)
    if (k === 3) assert.ok(c.s.foes[0].next > 100)
  })
test('four or more linked blocks leave the extra blocks; bridging does not auto-cast', () => {
  const c = game()
  blocks(c, [0, 0, 0, 0, 0, 1, 0, 0])
  c.useBlock(c.s, 0)
  assert.deepEqual(json(c.s.queue), [0, 0, 1, 0, 0])
  assert.equal(c.s.used, 3)
  c.useBlock(c.s, 2)
  assert.deepEqual(json(c.s.queue), [0, 0, 0, 0])
  assert.equal(c.s.used, 4)
  assert.equal(c.s.party[0].commands.length, 1)
})
test('rapid taps preserve command count and reject a full actor queue without consuming', () => {
  const c = game()
  engage(c)
  for (let i = 0; i < 3; i++) {
    blocks(c, [0])
    assert.ok(c.useBlock(c.s, 0))
  }
  advance(c, 0.1)
  blocks(c, [0, 0])
  const used = c.s.used
  assert.equal(c.useBlock(c.s, 0), undefined)
  assert.equal(c.s.used, used)
  assert.equal(c.s.queue.length, 2)
  advance(c, 2.5)
  assert.equal(c.s.foes[0].hp, 10000 - 3 * 36)
  assert.equal(c.s.party[0].commands.length, 0)
})
test('travel queues a skill; a target dying during windup preserves the paid command', () => {
  const c = game()
  blocks(c, [0, 0, 0])
  c.useBlock(c.s, 0)
  advance(c, 0.2)
  assert.equal(c.s.party[0].kind, 'idle')
  assert.equal(c.s.used, 3)
  engage(c)
  advance(c, 0.1)
  assert.equal(c.s.party[0].kind, 'cast')
  c.s.spawned = 3
  c.s.foes[0].hp = 0
  c.s.foes[0].deadAt = c.s.age
  c.s.foes.slice(1).forEach((e) => (e.x += 200))
  advance(c, 0.7)
  assert.equal(c.s.party[0].commands.length, 1)
  assert.equal(c.s.used, 3)
  c.s.distance = c.targetOf(c.s).x - c.rules.ENGAGE_X
  advance(c, 0.8)
  assert.equal(c.s.party[0].commands.length, 0)
  assert.ok(c.targetOf(c.s).hp < 10000)
})
test('refill keeps only selected owners, leader produces twice teammate rate, IDs stay unique', () => {
  const c = game()
  engage(c)
  blocks(c, [])
  for (const a of c.standing(c.s)) a.hp = a.max = 1e8
  const counts = [0, 0, 0, 0],
    ids = new Set()
  for (let i = 0; i < 1000; i++) {
    c.tick(c.s, 0.1)
    c.s.queue.forEach((k, j) => {
      counts[k]++
      assert.ok(!ids.has(c.s.blockIds[j]))
      ids.add(c.s.blockIds[j])
    })
    blocks(c, [])
  }
  assert.equal(counts[3], 0)
  assert.ok(Math.abs(counts[1] - counts[0] * 2) <= 1)
  assert.equal(counts[0], counts[2])
  assert.equal(c.blockInterval(c.s, 0), (c.s.rate * 4) / 0.7)
  advance(c, 30)
  assert.equal(c.s.queue.length, 8)
  assert.equal(c.s.blockIds.length, 8)
})
test('auto mode consumes real blocks; turning it off stops all new skill commands', () => {
  const c = game()
  engage(c)
  c.profile.up.auto = 10
  c.s.autoEnabled = true
  advance(c, 2)
  assert.ok(c.s.used > 0)
  c.s.autoEnabled = false
  const used = c.s.used
  advance(c, 4)
  assert.equal(c.s.used, used)
  assert.ok(c.s.party.every((a) => a.kind !== 'cast' && a.commands.length === 0))
})
test('enemy death appends packs without resetting world travel, cooldowns or other actors', () => {
  const c = game()
  engage(c)
  c.s.cd = 5
  c.s.party[3].nextBasic = 9
  const distance = c.s.distance,
    id = c.s.foes[1].id
  c.hurtEnemy(c.s, 1e6, 'basic', 0, c.s.foes[0])
  advance(c, 0.1)
  assert.ok(c.s.distance >= distance)
  assert.ok(c.s.distance - distance <= c.rules.MOVE_SPEED * 0.1 + 1e-6)
  assert.ok(c.s.foes.some((e) => e.id === id))
  assert.equal(c.s.spawned, 1)
  assert.ok(c.s.cd > 4.8 && c.s.party[3].nextBasic > 8.8)
  assert.ok(c.s.events.some((e) => e.kind === 'basic'))
})
test('85 waves and 364 enemies unlock ten sequential numeric stages; travel is continuous within each stage', () => {
  const c = game()
  let kills = 0,
    waves = 0
  for (let i = 0; i < 10; i++) {
    c.s = c.newRun(i)
    let distance = 0
    for (let wave = 0; wave < 12 && c.s.mode === 'play'; wave++) {
      waves++
      assert.equal(c.s.spawned, wave + 1)
      for (const e of c.living(c.s)) {
        c.hurtEnemy(c.s, 1e9, 'basic', 0, e)
        kills++
      }
      advance(c, 0.7)
      assert.ok(c.s.distance >= distance)
      distance = c.s.distance
    }
    assert.equal(c.s.mode, i === 9 ? 'win' : 'reward')
    assert.equal(c.profile.far, i + 1)
    assert.equal(c.profile.level, Math.min(9, i + 1))
  }
  assert.equal(kills, 364)
  assert.equal(waves, 85)
  assert.equal(c.profile.canLoop, true)
})
test('reward, defeat, zero dt and invalid dt do not advance combat', () => {
  const c = game()
  for (const mode of ['reward', 'lose', 'win']) {
    c.s.mode = mode
    const before = JSON.stringify(c.s)
    c.tick(c.s, 0.1)
    assert.equal(JSON.stringify(c.s), before)
    assert.equal(c.useBlock(c.s, 0), undefined)
  }
  c.s.mode = 'play'
  const before = JSON.stringify(c.s)
  for (const dt of [0, -1, NaN, Infinity]) c.tick(c.s, dt)
  assert.equal(JSON.stringify(c.s), before)
})
test('items do not create character casts', () => {
  const c = game()
  engage(c)
  c.useItem(c.s, 'deer')
  c.useItem(c.s, 'flask')
  advance(c, 0.5)
  assert.ok(c.s.party.every((a) => a.kind !== 'cast'))
  assert.equal(c.s.used, 0)
})

test('each stage has its planned number of waves, 2–6 enemies and three designs; all 30 arrive from beyond the right edge', () => {
  const c = game(),
    all = new Set()
  const counts = [5, 6, 7, 8, 9, 10, 10, 10, 10, 10]
  for (let level = 0; level < 10; level++) {
    const seen = new Set()
    c.s = c.newRun(level)
    for (let wave = 0; wave < counts[level]; wave++) {
      if (wave) c.spawn(c.s)
      const units = c.living(c.s)
      assert.ok(units.length >= 2 && units.length <= 6)
      units.forEach((e, j) => {
        seen.add(e.type)
        all.add(e.type)
        assert.ok(e.x - c.s.distance - c.rules.ENEMY_SIZE / 2 > c.rules.FIELD_WIDTH)
        if (j > 0) assert.ok(e.x > units[j - 1].x)
      })
      c.s.foes = []
    }
    c.spawn(c.s)
    assert.equal(c.s.foes.length, 0)
    assert.equal(seen.size, 3)
    assert.equal(c.s.spawned, counts[level])
  }
  assert.equal(all.size, 30)
})
test('formation sanitizes duplicates, invalid owners and more than three slots', () => {
  const c = game()
  c.profile.team = [3, 3, 2, 1, 0, 99]
  c.profile.leader = 0
  const s = c.newRun()
  assert.deepEqual(json(s.team), [3, 2, 1])
  assert.equal(s.leader, 3)
  assert.equal(s.party.filter((a) => a.active).length, 3)
  blocks({ s }, [0])
  assert.equal(c.useBlock(s, 0), undefined)
})
test('formation persists its leader, assigns a successor and guards the last member', () => {
  const c = game()
  assert.ok(c.toggleMember(3))
  assert.deepEqual(json(c.profile.team), [1, 0, 2])
  c.toggleMember(1)
  assert.equal(c.profile.leader, 0)
  c.toggleMember(2)
  assert.ok(c.toggleMember(0))
  assert.deepEqual(json(c.profile.team), [0])
  c.toggleMember(3)
  c.profile.leader = 3
  c.s = c.newRun()
  assert.equal(c.s.leader, 3)
  assert.deepEqual(json(c.s.team), [0, 3])
  assert.ok(c.s.queue.every((i) => [0, 3].includes(i)))
  assert.ok(c.s.party[3].x < c.s.party[0].x)
})
test('sand and minutes are checked and spent together; a failed order cannot charge the player', () => {
  const c = game(),
    p = c.profile
  p.gold = 40
  assert.equal(c.buyUp('pow'), false)
  assert.equal(p.gold, 40)
  assert.equal(c.buySand(), true)
  assert.equal(p.gold, 28)
  assert.equal(p.materials, 1)
  assert.equal(c.buyUp('pow'), true)
  assert.equal(p.gold, 14)
  assert.equal(p.materials, 0)
  assert.equal(c.newRun().power[0], 1.12)
  c.buySand()
  assert.equal(c.buyUp('pow'), false)
  assert.equal(p.materials, 1)
  assert.equal(p.gold, 2)
})
test('prestige is only available on completion and cannot be claimed twice', () => {
  const c = game(),
    p = c.profile
  assert.equal(c.nextLoop(), false)
  p.canLoop = true
  p.far = 10
  p.level = 9
  p.pk.might = 1
  assert.ok(c.nextLoop())
  assert.equal(p.far, 0)
  assert.equal(p.level, 0)
  assert.equal(p.pk.might, 1)
  const dust = p.dust
  assert.equal(c.nextLoop(), false)
  assert.equal(p.dust, dust)
})
test('all 14 selectable rosters use exactly 70% old speed for members and 140% for the leader', () => {
  const c = game()
  for (let mask = 1; mask < 15; mask++) {
    c.profile.team = [0, 1, 2, 3].filter((k) => (1 << k) & mask)
    for (const leader of c.profile.team) {
      c.profile.leader = leader
      const s = c.newRun()
      for (const k of s.team) {
        const old = 1 / (4 * s.rate)
        assert.ok(Math.abs(1 / c.blockInterval(s, k) / old - (k === leader ? 1.4 : 0.7)) < 1e-10)
      }
      assert.equal(s.party.filter((p) => p.active).length, c.profile.team.length)
      assert.ok(s.queue.every((k) => c.profile.team.includes(k)))
    }
  }
})
test('training targets only the chosen skill, respects the cap and requires the full sand cost', () => {
  const c = game(),
    p = c.profile
  p.gold = 5000
  p.materials = 1
  assert.equal(c.trainSkill(0), true)
  assert.equal(p.gold, 4976)
  assert.equal(p.materials, 0)
  assert.deepEqual(json(c.newRun().power), [1.08, 1, 1, 1])
  p.materials = 2
  c.trainSkill(0)
  assert.equal(c.trainingCost(0).sand, 2)
  assert.equal(c.trainSkill(0), false)
  p.materials = 10
  for (let i = 0; i < 3; i++) assert.equal(c.trainSkill(0), true)
  assert.equal(p.skills[0], 5)
  assert.equal(c.trainSkill(0), false)
})
test('a ranged attack can chip through a barrier and accounts for exactly the attack amount', () => {
  const c = game()
  engage(c)
  const s = c.s,
    e = s.foes[0]
  e.type = 2
  e.next = 0
  e.attack = 50
  const rear = c.standing(s).at(-1)
  rear.shield = 60
  const hp = rear.hp
  c.tick(s, 0.05)
  assert.equal(hp - rear.hp, 9)
  assert.equal(rear.shield, 19)
})
test('all 85 waves start off-screen, keep a single unobstructed line and close right after every knockout', () => {
  const c = game(),
    { MOVE_SPEED, FOE_SPEED, GROUND_Y, ENEMY_SIZE, HERO_SIZE, ENGAGE_X, packOffset } = c.rules
  assert.ok(MOVE_SPEED > 31 && FOE_SPEED < 70 && MOVE_SPEED > FOE_SPEED)
  let arrivals = 0,
    waves = 0
  for (let level = 0; level < 10; level++) {
    const s = (c.s = c.newRun(level))
    for (const a of c.standing(s)) a.hp = a.max = 1e6
    for (const a of s.party) a.nextBasic = 1e5
    const party = s.team.map((k) => s.party[k])
    const seen = new Set()
    let distance = 0,
      left = 0
    for (let step = 0; step < 8000 && s.mode === 'play'; step++) {
      const before = c.living(s),
        previous = before.map((e) => e.x)
      const reached = c.inRange(s),
        front = s.front
      const dt = [0.016, 0.05, 0.1, 0.033][step % 4]
      c.tick(s, dt)
      const enemies = c.living(s),
        camera = c.rules.cameraLeft(s)
      if (!enemies.length) continue
      assert.ok(s.distance >= distance - 1e-6 && s.distance - distance <= MOVE_SPEED * dt + 1e-6)
      assert.ok(camera >= left - 1e-6, 'the world never scrolls backwards')
      if (before.length && step > 0 && s.distance - s.approach.from > s.approach.travel + 0.1)
        assert.ok(s.front >= front - 1e-6, 'the party advances while chasing survivors')
      distance = s.distance
      left = camera
      for (const [j, a] of party.entries()) {
        assert.equal(a.foot, GROUND_Y)
        assert.ok(a.x >= HERO_SIZE / 2)
        if (j) assert.ok(party[j - 1].x - a.x >= HERO_SIZE + 4 - 1e-6)
      }
      for (const [j, e] of enemies.entries()) {
        assert.equal(e.foot, GROUND_Y)
        if (j) assert.ok(e.x - enemies[j - 1].x >= ENEMY_SIZE + 4 - 1e-6)
        else assert.ok(e.x - camera - party[0].x >= (HERO_SIZE + ENEMY_SIZE) / 2 + 6 - 1e-6)
        if (previous[j] != null)
          assert.ok(e.x <= previous[j] + 1e-6 && previous[j] - e.x <= FOE_SPEED * dt + 1e-6)
        if (!seen.has(e.id)) {
          assert.ok(
            e.x - camera - ENEMY_SIZE / 2 > s.span,
            'every pack first appears beyond the right edge'
          )
          seen.add(e.id)
          arrivals++
        }
        if (c.enemyInRange(s, e)) assert.ok(e.x - camera + ENEMY_SIZE / 2 <= s.span + 1e-6)
      }
      if (!c.inRange(s)) continue
      for (const [j, e] of enemies.entries()) {
        assert.ok(Math.abs(e.x - s.distance - ENGAGE_X - packOffset(j)) < 1e-6)
        assert.ok(e.x - camera + ENEMY_SIZE / 2 <= s.span + 1e-6)
      }
      if (enemies.length === 1) {
        assert.ok(
          s.front / s.span > 0.68 && s.front / s.span < 0.8,
          'final target moves the line well into the right half'
        )
        waves++
      }
      if (!reached) c.hurtEnemy(s, 1e6, 'basic', s.leader, enemies[0])
    }
    assert.equal(s.mode, level === 9 ? 'win' : 'reward')
  }
  assert.equal(arrivals, 364)
  assert.equal(waves, 85)
})
test('fast allies lead the approach, a paid cast still waits for contact, positions agree across frame rates', () => {
  for (const dt of [1 / 120, 1 / 60, 1 / 30, 0.1]) {
    const c = game(),
      s = c.s
    const { MOVE_SPEED, FOE_SPEED, HERO_SIZE, ENEMY_SIZE, entryX, ENGAGE_X } = c.rules
    assert.equal(HERO_SIZE, 35)
    assert.equal(ENEMY_SIZE / HERO_SIZE, 1.2)
    const lead = s.party[s.leader],
      start = lead.x
    const contact = (entryX(0) - ENGAGE_X) / (MOVE_SPEED + FOE_SPEED)
    assert.ok(contact < 1.4)
    c.useBlock(s, 0)
    while (s.age + dt < contact - 1e-8) {
      c.tick(s, dt)
      assert.ok(!c.inRange(s))
      assert.equal(lead.commands.length, 1)
      assert.equal(s.events.length, 0)
      assert.equal(c.useItem(s, 'deer'), undefined)
      assert.ok(Math.abs(s.distance - s.age * MOVE_SPEED) < 1e-6)
      assert.ok(Math.abs(s.foes[0].x - entryX(0) + s.age * FOE_SPEED) < 1e-6)
    }
    c.tick(s, dt)
    assert.equal(lead.kind, 'cast')
    assert.ok(lead.x > start + 50)
    assert.ok(Math.abs(s.distance - contact * MOVE_SPEED) < 1e-6)
    assert.ok(s.front / s.span > 0.55)
    advance(c, 0.42)
    assert.ok(s.events.some((e) => e.kind === 'skill'))
  }
})
test('three-block attack still hits the first three spaced targets and cannot damage a fourth', () => {
  const c = game(),
    s = (c.s = c.newRun(9))
  s.party.forEach((a) => (a.nextBasic = 100))
  const foe = c.living(s)
  assert.equal(foe.length, 4)
  blocks(c, [0, 0, 0])
  c.useBlock(s, 1)
  advance(c, 1.7)
  assert.ok(foe.slice(0, 3).every((e) => e.hp < e.max))
  assert.equal(foe[3].hp, foe[3].max)
  assert.equal(s.events.filter((e) => e.kind === 'fire').length, 3)
})
test('after a knockout remaining enemies advance, the next pack starts outside, cooldowns survive', () => {
  const c = game(),
    s = c.s
  advance(c, 1.82)
  const second = s.foes[1],
    lastPosition = second.x - s.distance
  c.hurtEnemy(s, 1e6, 'basic', s.leader, s.foes[0])
  advance(c, 0.08)
  assert.ok(second.x - s.distance < lastPosition)
  assert.ok(second.x - s.distance > c.rules.ENGAGE_X)
  c.hurtEnemy(s, 1e6, 'basic', s.leader, second)
  s.cd = 9
  advance(c, 0.01)
  assert.equal(s.spawned, 2)
  assert.ok(c.living(s).every((e) => e.x - s.distance - c.rules.ENEMY_SIZE / 2 > 280))
  assert.ok(s.cd > 8.98 && s.cd < 9)
})
test('result choices are idempotent, retry a loss, advance a win and never auto-prestige', () => {
  const c = game(),
    p = c.profile
  for (const [index, mode, to] of [
    [0, 'reward', 1],
    [4, 'lose', 4],
    [8, 'reward', 9],
    [9, 'win', 9],
  ]) {
    const s = c.newRun(index)
    if (mode === 'lose') s.mode = 'lose'
    else c.settleStage(s)
    assert.equal(s.mode, mode)
    assert.equal(c.followingStage(s), to)
    const before = JSON.stringify(p)
    c.tick(s, 0.1)
    c.settleStage(s)
    assert.equal(JSON.stringify(p), before)
  }
  assert.equal(p.canLoop, true)
  assert.equal(p.loop, 0)
})
test('each enemy attacks a specific rank, shields and hp stay with their owner', () => {
  const c = game(),
    s = c.s,
    [f, m, b] = c.standing(s)
  assert.equal('hp' in s, false)
  assert.equal('shield' in s, false)
  f.shield = 40
  b.shield = 20
  c.allyHit(s, { type: 0, attack: 45 })
  assert.deepEqual([f.shield, f.hp, m.hp, b.hp, b.shield], [0, 415, 420, 420, 20])
  c.allyHit(s, { type: 2, attack: 50 })
  assert.deepEqual([f.hp, m.hp, b.hp, b.shield], [415, 420, 390, 0])
  assert.equal(s.events.at(-1).k, b.k)
  assert.equal(s.party[3].hp, 0)
})
test('guard protects the front, healing and potion choose the lowest ratio, overheal stays personal', () => {
  const c = game(),
    s = c.s
  engage(c)
  const [front, mid, back] = c.standing(s)
  for (const a of [front, mid, back]) a.hp = a.max
  assert.equal(c.useItem(s, 'flask'), undefined)
  assert.equal(s.potions, 2)
  mid.hp -= 10
  back.hp -= 5
  blocks(c, [1, 1, 2, 2])
  c.useBlock(s, 0)
  c.useBlock(s, 0)
  advance(c, 0.42)
  assert.deepEqual([front.shield, mid.shield, mid.hp, back.shield, back.hp], [64, 62, 420, 0, 415])
  assert.equal(s.events.find((v) => v.kind === 'heal').k, mid.k)
  front.hp = 120
  front.max = 200
  back.hp = 180
  assert.match(c.useItem(s, 'flask'), /希娜/)
  assert.equal(back.hp, 364)
  assert.equal(front.hp, 120)
  assert.equal(s.potions, 1)
})
test('falling cancels queued actions, removes only owned blocks and promotes the next survivor', () => {
  const c = game(),
    s = c.s
  engage(c)
  const [front, mid, back] = c.standing(s)
  c.useBlock(s, 0)
  advance(c, 0.1)
  assert.equal(front.kind, 'cast')
  c.allyHit(s, { type: 1, attack: 999 })
  assert.equal(s.mode, 'play')
  assert.equal(front.kind, 'down')
  assert.equal(front.command, null)
  assert.deepEqual(json(s.queue), [0, 0, 2, 2])
  assert.deepEqual(json(s.blockIds), [3, 4, 5, 6])
  assert.equal(s.leader, mid.k)
  assert.equal(c.profile.leader, front.k)
  assert.equal(mid.x, s.front)
  assert.equal(mid.x - back.x, c.rules.HERO_GAP)
  assert.equal(c.rankX(s, mid), s.front - c.rules.HERO_GAP)
  advance(c, 0.13)
  assert.ok(c.rankX(s, mid) > s.front - c.rules.HERO_GAP && c.rankX(s, mid) < s.front)
  assert.ok(Math.abs(c.rankX(s, mid) - c.rankX(s, back) - c.rules.HERO_GAP) < 1e-8)
  advance(c, 0.13)
  assert.equal(c.rankX(s, mid), mid.x)
  advance(c, 6)
  assert.ok(s.queue.length > 4)
  assert.ok(!s.queue.includes(front.k))
  assert.equal(s.foes[0].hp, 10000)
  assert.equal(front.shield, 0)
  assert.equal(front.hp, 0)
  c.allyHit(s, { type: 2, attack: 999 })
  assert.equal(s.mode, 'play')
  assert.equal(c.victim(s, { type: 2 }).k, mid.k)
  c.useItem(s, 'flask')
  assert.equal(mid.hp, 394)
  assert.equal(back.hp, 0)
  c.allyHit(s, { type: 2, attack: 999 })
  assert.equal(s.mode, 'lose')
  assert.equal(s.queue.length, 0)
  const again = c.newRun()
  assert.equal(again.leader, front.k)
  assert.ok(c.standing(again).every((a) => a.hp === a.max && a.shield === 0))
})
test('simultaneous hits retarget after a casualty and cannot touch reserves', () => {
  const c = game(),
    s = c.s
  engage(c)
  const [front, mid, back] = c.standing(s)
  for (const e of s.foes) {
    e.next = 0
    e.x = s.distance + c.rules.ENGAGE_X
    e.attack = 250
  }
  c.tick(s, 0.01)
  assert.equal(front.hp, 0)
  assert.equal(mid.hp, 0)
  assert.equal(back.hp, 210)
  assert.equal(s.leader, back.k)
  assert.equal(s.mode, 'play')
  assert.equal(s.party[3].hp, 0)
})

test('A surviving rear captain keeps the crown and block rate when the front falls', () => {
  const c = game()
  c.profile.team = [0, 1, 3]
  c.profile.leader = 3
  const s = (c.s = c.newRun())
  assert.deepEqual(json(s.team), [0, 1, 3])
  engage(c)
  c.allyHit(s, { type: 0, attack: 1e6 })
  assert.deepEqual(json(c.standing(s).map((a) => a.k)), [1, 3])
  assert.equal(s.leader, 3)
  assert.equal(c.blockInterval(s, 3) * 2, c.blockInterval(s, 1))
  c.allyHit(s, { type: 2, attack: 1e6 })
  assert.equal(s.leader, 1)
  assert.equal(c.profile.leader, 3)
  assert.deepEqual(json(c.newRun().team), [0, 1, 3])
})
