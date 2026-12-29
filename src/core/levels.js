// One row per stage. Each number is the total living enemies on entry to a wave.
const wavePlans = [
  [2, 2, 3, 3, 4],
  [2, 3, 3, 4, 3, 5],
  [2, 3, 4, 3, 4, 4, 5],
  [3, 3, 4, 3, 4, 5, 4, 5],
  [3, 4, 3, 4, 5, 4, 5, 4, 6],
  [3, 4, 4, 5, 3, 4, 5, 4, 5, 6],
  [3, 4, 5, 4, 4, 5, 4, 5, 5, 6],
  [4, 3, 5, 4, 5, 5, 4, 6, 5, 6],
  [4, 5, 4, 5, 5, 4, 5, 6, 5, 6],
  [4, 5, 5, 4, 6, 5, 5, 6, 6, 6],
]
const chapters = wavePlans.map((waves, i) => {
  const title = String(i + 1).padStart(2, '0')
  return {
    title,
    place: '关卡 ' + title,
    waves,
    count: waves.length,
    hp: 42 + 12 * i,
    attack: 6 + 2 * i,
    pace: 2.85 - i * 0.075,
  }
})
// World units. All feet use the same ground line. Gaps allow space for attack poses.
const FIELD_WIDTH = 280,
  HERO_SIZE = 35,
  ENEMY_SIZE = HERO_SIZE * 1.2
const FRONT_X = 100,
  ENGAGE_X = FRONT_X + 47,
  MOVE_SPEED = 86,
  FOE_SPEED = 38
const GROUND_Y = 102,
  HERO_GAP = 39,
  FOE_GAP = 46
const allyX = (slot, front = FRONT_X) => front - HERO_GAP * slot
const packOffset = (slot) => slot * FOE_GAP
const entryX = (slot) => FIELD_WIDTH + ENEMY_SIZE / 2 + 2 + packOffset(slot)
// The camera follows the initial run, then holds the ground while the team pursues
// survivors. A wider view keeps all six opponents in shot without stacking sprites.
function waveFrame(count) {
  const right = ENGAGE_X - FRONT_X + packOffset(count - 1) + ENEMY_SIZE / 2 + 5
  const span = Math.max(FIELD_WIDTH, 140 + right)
  return { front: span - right, span }
}
function approachFrame(start, goal, progress) {
  const p = Math.min(1, Math.max(0, progress))
  // After a clear, pan to the next encounter early and let the allies run the last stretch.
  const follow = start.front > goal.front
  const t = follow ? Math.min(1, p / 0.8) : p
  const ease = t * t * (3 - 2 * t)
  const run = follow ? (p - ease) * contactTravel : 0
  return {
    front: start.front + (goal.front - start.front) * ease + run,
    span: start.span + (goal.span - start.span) * ease,
  }
}
const cameraLeft = (s) => s.distance + FRONT_X - s.front
const approachSpeed = MOVE_SPEED + FOE_SPEED
const contactTravel = ((entryX(0) - ENGAGE_X) * MOVE_SPEED) / approachSpeed
const enemyRoles = [
  { role: '前锋', hp: 1, atk: 1, pace: 1, range: ENGAGE_X + 17, info: '近身攻击' },
  { role: '守卫', hp: 1.65, atk: 0.8, pace: 1.2, range: ENGAGE_X + 17, info: '重甲耐打' },
  {
    role: '法师',
    hp: 0.8,
    atk: 1.24,
    pace: 0.88,
    range: ENGAGE_X + packOffset(3) + 10,
    info: '瞄准后排，18% 伤害穿盾',
  },
]
// Species modifiers apply to the entire trio. Each slot also has its own combat role.
const species = [
  ['苔团', ['芽芽团', '橡果卫士', '薄荷术士'], 1, 1, 1, '喜欢躲在长椅底下，装成刚刚发芽的青苔。'],
  ['纸翼', ['信封燕', '邮戳骑士', '折纸信使'], 0.9, 1, 0.84, '飞得很快。拆开它送来的信，里面只有风。'],
  ['壳蟹', ['珊瑚钳', '金壳大将', '潮汐巫蟹'], 1.18, 0.98, 1.08, '涨潮就扛着壳往岸上跑，退潮也不肯回家。'],
  ['铃菇', ['圆伞菇', '铃铛菇卫', '孢子女巫'], 0.96, 1.12, 1, '伞盖上的斑点越多，敲起铃来就越响。'],
  ['石偶', ['苔石仔', '岩壁守卫', '青岩术士'], 1.32, 1, 1.22, '总趁大家不留神，悄悄挪动路边的石头。'],
  [
    '灯灵',
    ['烛火团', '提灯守夜人', '焰芯法师'],
    0.9,
    1.16,
    0.95,
    '每盏灯里跳动的火苗，都是一颗急性子的心。',
  ],
  ['刺球', ['鼓鼓鲀', '金棘鱼卫', '泡沫占卜师'], 1.08, 1, 0.89, '为了吓退对手拼命鼓气，结果飘上了天。'],
  ['花妖', ['桃花芽', '花园卫兵', '花粉术士'], 1, 1.1, 0.95, '只要附近有人唱歌，花瓣就会悄悄转向那边。'],
  ['齿轮', ['发条仔', '黄铜城垒', '分针工匠'], 1.2, 1.1, 1.05, '钟楼丢失的那一分钟，卡在它的齿缝里。'],
  [
    '云鲸',
    ['棉花鲸', '云海重卫', '星雨领航员'],
    1.18,
    1.14,
    0.95,
    '在云层里守着最后一班车，等一张通往明天的票。',
  ],
]
const ENEMIES = species.flatMap(([family, names, hp, atk, pace, note], i) =>
  enemyRoles.map((r, j) => ({
    id: i * 3 + j,
    name: names[j],
    family,
    role: j,
    kind: r.role,
    note,
    info: r.info,
    range: r.range,
    hp: hp * r.hp,
    atk: atk * r.atk,
    pace: pace * r.pace,
  }))
)
export {
  wavePlans,
  chapters,
  FIELD_WIDTH,
  HERO_SIZE,
  ENEMY_SIZE,
  FRONT_X,
  ENGAGE_X,
  MOVE_SPEED,
  FOE_SPEED,
  GROUND_Y,
  HERO_GAP,
  FOE_GAP,
  allyX,
  packOffset,
  entryX,
  waveFrame,
  approachFrame,
  cameraLeft,
  approachSpeed,
  contactTravel,
  enemyRoles,
  species,
  ENEMIES,
}
