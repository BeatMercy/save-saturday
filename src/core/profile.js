import { supports } from './characters.js'

// Idle upgrades: repeatable purchases kept in the persistent profile.
const rateOf = (l) => Math.max(0.5, 0.92 - 0.045 * l),
  coolOf = (l) => Math.max(6, 13 - 0.6 * l),
  autoOf = (l) => Math.max(0.6, 2.4 - 0.18 * l)
const UPS = [
  {
    id: 'atk',
    name: '破晓',
    icon: 'gem',
    tip: '自动攻击',
    base: 8,
    growth: 1.28,
    max: 999,
    now: (l) => '攻击 ' + Math.round((15 + 3 * l) * mightMul()),
    next: () => '攻击 +3',
  },
  {
    id: 'hp',
    name: '晨露',
    icon: 'flask',
    tip: '每人生命上限',
    base: 8,
    growth: 1.28,
    max: 999,
    now: (l) => '每人 ' + Math.round((420 + 36 * l) * mightMul()),
    next: () => '每人上限 +36',
  },
  {
    id: 'pow',
    name: '共鸣',
    icon: 'fire',
    tip: '方块威力',
    base: 14,
    growth: 1.38,
    max: 999,
    now: (l) => '威力 ×' + ((1 + 0.12 * l) * mightMul()).toFixed(2),
    next: () => '威力 +12%',
  },
  {
    id: 'rate',
    name: '时砂',
    icon: 'leaf',
    tip: '方块补充',
    base: 15,
    growth: 1.42,
    max: 9,
    now: (l) => '间隔 ' + rateOf(l).toFixed(2) + ' 秒',
    next: () => '间隔 −0.045 秒',
  },
  {
    id: 'cool',
    name: '鹿铃',
    icon: 'deer',
    tip: '鹿灵冷却',
    base: 18,
    growth: 1.5,
    max: 11,
    now: (l) => '冷却 ' + coolOf(l).toFixed(1) + ' 秒',
    next: () => '冷却 −0.6 秒',
  },
  {
    id: 'auto',
    name: '鹿影',
    icon: 'deer',
    tip: '自动消除',
    base: 45,
    growth: 1.62,
    max: 10,
    now: (l) => (l ? '间隔 ' + autoOf(l).toFixed(2) + ' 秒' : '未解锁'),
    next: (l) => (l ? '间隔 −0.18 秒' : '解锁自动消除'),
  },
  {
    id: 'income',
    name: '回响',
    icon: 'shield',
    tip: '分钟收益',
    base: 25,
    growth: 1.42,
    max: 50,
    now: (l) => '+' + 15 * l + '%',
    next: () => '收益 +15%',
  },
]
// Generators: the idle economy that turns time into minutes.
const GENS = [
  {
    id: 'bell',
    name: '道口的铃声',
    icon: 'deer',
    tip: '海风道口',
    cost: 15,
    growth: 1.15,
    out: 0.2,
    need: 0,
  },
  {
    id: 'shell',
    name: '退潮的贝壳',
    icon: 'leaf',
    tip: '落潮海湾',
    cost: 120,
    growth: 1.15,
    out: 1.5,
    need: 1,
  },
  {
    id: 'light',
    name: '灯塔的光',
    icon: 'shield',
    tip: '灯塔前站',
    cost: 1100,
    growth: 1.16,
    out: 12,
    need: 2,
  },
  {
    id: 'ticket',
    name: '回程车票',
    icon: 'gem',
    tip: '最后一班车',
    cost: 13000,
    growth: 1.17,
    out: 90,
    need: 3,
  },
  {
    id: 'dawn',
    name: '日出的约定',
    icon: 'fire',
    tip: '土曜日',
    cost: 160000,
    growth: 1.18,
    out: 700,
    need: 4,
  },
]
// Prestige perks paid with stardust; they survive the reset of a week.
const PERKS = [
  { id: 'gain', name: '回响之光', icon: 'shield', tip: '全局分钟收益', info: '+4% / 级', max: 999 },
  { id: 'might', name: '尘之剑', icon: 'fire', tip: '攻击、生命与方块威力', info: '+5% / 级', max: 999 },
  { id: 'seed', name: '星尘种子', icon: 'flask', tip: '转生后开局分钟', info: '+200 / 级', max: 50 },
  { id: 'offline', name: '灯塔守望', icon: 'leaf', tip: '离线收益效率', info: '+10% / 级', max: 5 },
  {
    id: 'autobuy',
    name: '自动补货',
    icon: 'gem',
    tip: '每秒自动购买最便宜的生产器',
    info: '一次性解锁',
    max: 1,
  },
]
const SKEY = 'save-saturday-idle-v2'
const fresh = () => ({
  gold: 0,
  earned: 0,
  loop: 0,
  wins: 0,
  runs: 0,
  far: 0,
  dust: 0,
  t: 0,
  level: 0,
  team: [1, 0, 2],
  leader: 1,
  materials: 0,
  canLoop: false,
  skills: [0, 0, 0, 0],
  up: { atk: 0, hp: 0, pow: 0, rate: 0, cool: 0, auto: 0, income: 0 },
  gen: { bell: 0, shell: 0, light: 0, ticket: 0, dawn: 0 },
  pk: { gain: 0, might: 0, seed: 0, offline: 0, autobuy: 0 },
})
let P = fresh()
try {
  const raw = localStorage.getItem(SKEY)
  if (raw) {
    const d = JSON.parse(raw)
    if (d && d.gen)
      P = Object.assign(fresh(), d, {
        up: Object.assign(fresh().up, d.up),
        gen: Object.assign(fresh().gen, d.gen),
        pk: Object.assign(fresh().pk, d.pk),
      })
  } else {
    const o = JSON.parse(localStorage.getItem('save-saturday-idle-v1'))
    if (o && o.up)
      P = Object.assign(fresh(), {
        gold: o.gold || 0,
        earned: o.gold || 0,
        loop: o.loop || 0,
        wins: o.wins || 0,
        runs: o.runs || 0,
        up: Object.assign(fresh().up, o.up),
      })
  }
} catch {}
normalizeTeam()
P.skills = supports.map((_, k) =>
  Math.max(0, Math.min(5, Number.isInteger(P.skills?.[k]) ? P.skills[k] : 0))
)
P.far = Math.min(10, Math.max(0, Number.isInteger(P.far) ? P.far : 0))
P.level = Math.min(9, P.far, Math.max(0, Number.isInteger(P.level) ? P.level : 0))
if (!Number.isSafeInteger(P.materials) || P.materials < 0) P.materials = 0
function save() {
  P.t = Date.now()
  try {
    localStorage.setItem(SKEY, JSON.stringify(P))
  } catch {}
}
function gain(n) {
  P.gold += n
  P.earned += n
}
const up = (id) => P.up[id] || 0,
  upk = (id) => P.pk[id] || 0
const mightMul = () => 1 + 0.05 * upk('might')
function incomeOf() {
  const m = (1 + 0.15 * up('income')) * (1 + 0.3 * Math.min(P.far, 4)) * (1 + 0.04 * upk('gain'))
  return (2 + GENS.reduce((a, g) => a + (P.gen[g.id] || 0) * g.out, 0)) * m
}
function offlineGain() {
  const dt = (Date.now() - (P.t || Date.now())) / 1000
  if (dt < 90 || P.earned <= 0) return 0
  const amount = Math.min(dt, 8 * 3600) * incomeOf() * (0.5 + 0.1 * upk('offline'))
  gain(amount)
  return amount
}
const trim = (v) => '' + Math.round(v * 10) / 10
function fmt(n) {
  n = Math.floor(n)
  if (n >= 1e20) return trim(n / 1e20) + '垓'
  if (n >= 1e16) return trim(n / 1e16) + '京'
  if (n >= 1e12) return trim(n / 1e12) + '兆'
  if (n >= 1e8) return trim(n / 1e8) + '亿'
  if (n >= 1e4) return trim(n / 1e4) + '万'
  return '' + n
}
const fmtF = (v) => (v < 10 ? trim(v) : fmt(v))
const genCost = (g) => Math.ceil(g.cost * Math.pow(g.growth, P.gen[g.id] || 0))
const perkCost = (p) => (p.id === 'autobuy' ? 8 : upk(p.id) + 1)
const dustGain = () => Math.floor(2 * Math.pow(P.earned / 500, 0.55)) + 2
const totalGens = () => GENS.reduce((a, g) => a + (P.gen[g.id] || 0), 0)
function formation() {
  const pool = Array.isArray(P.team) ? P.team : [1, 0, 2]
  const team = [...new Set(pool.filter((k) => Number.isInteger(k) && k >= 0 && k < 4))].slice(0, 3)
  return team.length ? team : [1]
}
function normalizeTeam() {
  P.team = formation()
  if (!P.team.includes(P.leader)) P.leader = P.team[0]
}
function toggleMember(k) {
  normalizeTeam()
  if (P.team.includes(k)) {
    if (P.team.length === 1) return '至少保留一位伙伴'
    P.team = P.team.filter((i) => i !== k)
  } else {
    if (P.team.length === 3) return '小队已满，请先让一位伙伴休息'
    if (!Number.isInteger(k) || k < 0 || k >= 4) return '伙伴不存在'
    P.team.push(k)
  }
  normalizeTeam()
  save()
}
function upgradeCost(u) {
  return Math.round(u.base * Math.pow(u.growth, up(u.id)))
}
function buySand() {
  if (P.gold < 12) return false
  P.gold -= 12
  P.materials++
  save()
  return true
}
function trainingCost(k) {
  const rank = P.skills[k]
  return { minutes: Math.round(24 * Math.pow(2.3, rank)), sand: 1 + Math.floor(rank / 2) }
}
function trainSkill(k) {
  if (!Number.isInteger(k) || !supports[k] || P.skills[k] >= 5) return false
  const { minutes, sand } = trainingCost(k)
  if (P.gold < minutes || P.materials < sand) return false
  P.gold -= minutes
  P.materials -= sand
  P.skills[k]++
  save()
  return true
}
function buyUp(id) {
  const u = UPS.find((x) => x.id === id)
  if (!u) return false
  const l = up(id)
  if (l >= u.max) return false
  const cost = upgradeCost(u)
  if (P.gold < cost || (id === 'pow' && P.materials < 1)) return false
  if (id === 'pow') P.materials--
  P.gold -= cost
  P.up[id] = l + 1
  save()
  return true
}
function buyGen(id) {
  const g = GENS.find((x) => x.id === id)
  if (!g) return false
  if (P.far < g.need) return false
  const c = genCost(g)
  if (P.gold < c) return false
  P.gold -= c
  P.gen[g.id] = (P.gen[g.id] || 0) + 1
  save()
  return true
}
function buyPerk(id) {
  const p = PERKS.find((x) => x.id === id)
  if (!p) return false
  const l = upk(id)
  if (l >= p.max) return false
  const c = perkCost(p)
  if (P.dust < c) return false
  P.dust -= c
  P.pk[id] = l + 1
  save()
  return true
}
function nextLoop() {
  if (!P.canLoop) return false
  P.dust += dustGain()
  P.loop++
  P.wins++
  P.far = 0
  P.level = 0
  P.canLoop = false
  const seed = 200 * upk('seed')
  P.gold = seed
  P.earned = seed
  P.gen = fresh().gen
  P.up = fresh().up
  P.materials = 0
  P.skills = fresh().skills
  save()
  return true
}
const offlineGained = offlineGain()
if (offlineGained) save()

export {
  rateOf,
  coolOf,
  autoOf,
  UPS,
  GENS,
  PERKS,
  SKEY,
  fresh,
  P,
  save,
  gain,
  up,
  upk,
  mightMul,
  incomeOf,
  offlineGain,
  trim,
  fmt,
  fmtF,
  genCost,
  perkCost,
  dustGain,
  totalGens,
  formation,
  normalizeTeam,
  toggleMember,
  upgradeCost,
  buySand,
  trainingCost,
  trainSkill,
  buyUp,
  buyGen,
  buyPerk,
  nextLoop,
  offlineGained,
}
