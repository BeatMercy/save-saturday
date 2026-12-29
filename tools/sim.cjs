// Simulate an active player. No changes to enemy health, no mid-stage shopping.
const fs = require('node:fs'),
  vm = require('node:vm')
const ctx = vm.createContext({ localStorage: { getItem: () => null, setItem: () => {} } })
vm.runInContext(
  require('./test-model.cjs') + '\nglobalThis.profile=P;globalThis.maps=chapters;globalThis.upgrades=UPS;',
  ctx
)
const p = ctx.profile
const runs = +process.argv[2] || 1
function prep() {
  const priority = ['atk', 'hp', 'pow', 'rate', 'atk', 'hp', 'pow', 'cool']
  for (let i = 0; i < 9; i++) {
    for (const k of priority) {
      const u = ctx.upgrades.find((v) => v.id === k)
      if (k === 'pow' && !p.materials && p.gold >= ctx.upgradeCost(u) + 12) ctx.buySand()
      ctx.buyUp(k)
    }
  }
}
console.log('关卡　波数　击退　耗时(s)　逐人 HP　分钟　攻击等级　威力等级')
for (let n = 0; n < runs; n++) {
  let time = 0,
    kills = 0
  for (let i = 0; i < 10; i++) {
    const s = ctx.newRun(i)
    for (let step = 0; step < 12000 && s.mode === 'play'; step++) {
      ctx.tick(s, 0.05)
      if (step % 16 === 0) ctx.autoPlay(s)
      if (ctx.standing(s).some((a) => a.hp < a.max * 0.48)) ctx.useItem(s, 'flask')
      if (s.foe > 33) ctx.useItem(s, 'deer')
    }
    console.log(
      [
        ctx.maps[i].title,
        s.spawned,
        s.kills,
        s.age.toFixed(1),
        s.team.map((k) => s.party[k].hp).join('·'),
        Math.floor(p.gold),
        p.up.atk,
        p.up.pow,
      ].join('\t')
    )
    if (s.mode !== (i === 9 ? 'win' : 'reward')) throw Error('Stage ' + (i + 1) + ' ' + s.mode)
    kills += s.kills
    time += s.age
    if (i < 9) prep()
  }
  console.log('通关秒数 ' + time.toFixed(1) + '，击退 ' + kills)
  if (n + 1 < runs) {
    ctx.nextLoop()
    while (ctx.buyPerk('might')) {}
  }
}
