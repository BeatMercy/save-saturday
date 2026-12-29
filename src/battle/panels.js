import { runtime, routes } from '../app/state.js'
import { supports } from '../core/characters.js'
import { small, $$, $, icon, reduced } from '../ui/dom.js'
import { P, upk, up, UPS, fmt, save } from '../core/profile.js'
import { value, wounded, inRange, playable, useItem, followingStage } from '../core/battle.js'
import { chapters } from '../core/levels.js'
import { connectSlots, pop, drawBoard } from './hud.js'
import { chime } from '../app/audio.js'
import { captionTeam } from '../town/services.js'
import { drawField } from '../render/scene.js'
import { PI, drawBattleFrame, battleAtlas, mark } from '../render/pixel.js'
import { shadows } from '../render/effects.js'

function help() {
  if (!runtime.battle || runtime.battle.mode !== 'play') return
  runtime.paused = true
  const html =
    '<h2>角色方块手册</h2><p>每人独立计算生命和护盾。前锋和守卫攻击前排，法师瞄准后排。队员倒下后会离场并移除自己的方块，仅当队长倒下时，由最前方的存活队员接任。全员倒下才算失败，下一场全员满血出击。</p><p>队员会自动前进并普攻。点按相邻同角色方块，最多三枚一起消除，由该角色释放技能。消除后方块向左靠拢，新块从右侧补充；超过三枚时保留剩余方块，不自动连锁消除。</p><p>技能按出手帧生效，每人最多等候三次技能。赶路时可以提前下达指令，接敌后执行。未消块时不会自动施法。解锁自动消除后，可在暂停菜单开启「自动消块」；它同样消耗实际方块。</p>' +
    supports
      .filter((_, k) => runtime.battle.team.includes(k))
      .map(
        (d) =>
          '<div class="explain">' +
          small(d.key) +
          '<div><b>' +
          d.owner +
          ' · ' +
          d.name +
          '　Lv.' +
          P.skills[supports.indexOf(d)] +
          '</b><p>' +
          d.info +
          '<br>单消 ' +
          value(runtime.battle, supports.indexOf(d), 1) +
          '　双消 ' +
          value(runtime.battle, supports.indexOf(d), 2) +
          '　三消 ' +
          value(runtime.battle, supports.indexOf(d), 3) +
          '</p></div></div>'
      )
      .join('') +
    '<p>分钟用于在海风集市购买晶砂与纪念品，在共鸣工坊升级技能。守住星期六可转生为星尘：星尘升级永久保留，敌人会随每次循环变强，收入也会更快。</p><p>离线期间会以 ' +
    (50 + 10 * upk('offline')) +
    '% 的效率继续积累分钟（上限 8 小时）。鹿灵造成 ' +
    (128 + Math.round(runtime.battle.atk * 1.5)) +
    ' 点伤害，冷却 ' +
    runtime.battle.cool +
    ' 秒。每人护盾上限 220。药剂会恢复生命比例最低的在场队员。紫色法球有 18% 伤害穿透护盾。</p><p>按数字键 1 至 8 消除方块，关卡结束后在城镇工坊升级，按 Esc 暂停。进度自动保存。</p>' +
    btn('继续战斗', 'resume', true)
  panel(html)
}
function btn(title, name, gold = false) {
  return (
    '<button data-do="' + name + '" class="plate' + (gold ? ' gold' : ' sub') + '">' + title + '</button>'
  )
}
function panel(html) {
  for (const el of $$('#board > :not(#layer)')) el.inert = true
  const el = $('#layer')
  el.innerHTML = '<div class="popup" role="dialog" aria-modal="true" tabindex="-1">' + html + '</div>'
  el.hidden = false
  el.firstElementChild.focus({ preventScroll: true })
}
function pauseGame() {
  if (!runtime.battle || runtime.battle.mode !== 'play') return
  if (runtime.paused) {
    runtime.paused = false
    $('#layer').hidden = true
    $('#layer').replaceChildren()
    for (const el of $$('#board > [inert]')) el.inert = false
    $('#pausebtn').focus({ preventScroll: true })
    return
  }
  runtime.paused = true
  gameModal('pause')
}
function gameModal(mode) {
  if (mode === 'pause') {
    const weak = wounded(runtime.battle),
      need = weak && weak.hp < weak.max,
      has = !!up('auto')
    const upgrades = runtime.battle.team
      .filter((k) => P.skills[k])
      .map((k) => supports[k].owner + ' ' + P.skills[k])
    for (const u of UPS) if (up(u.id)) upgrades.push(u.name + ' ' + up(u.id))
    const mark =
      '<div class="kicker">关卡 ' +
      chapters[runtime.battle.index].title +
      ' · 第 ' +
      (runtime.battle.wave + 1) +
      ' 波 · 攻击 ' +
      fmt(runtime.battle.atk) +
      '</div>'
    panel(
      mark +
        '<h2>战斗暂停</h2><div class="reserves">' +
        '<button data-do="deer" id="special" ' +
        (runtime.battle.cd > 0 || !inRange(runtime.battle) ? 'disabled' : '') +
        '>' +
        small('deer') +
        '鹿灵<small>' +
        (runtime.battle.cd > 0
          ? Math.ceil(runtime.battle.cd) + ' 秒'
          : inRange(runtime.battle)
            ? '可召唤'
            : '接敌后可用') +
        '</small></button>' +
        '<button data-do="flask" id="potion" ' +
        (!need || !runtime.battle.potions ? 'disabled' : '') +
        '>' +
        small('flask') +
        '药剂 ×' +
        runtime.battle.potions +
        '<small>' +
        (need ? '治疗' + supports[weak.k].owner : '全员满血') +
        '</small></button>' +
        '<button data-do="blocks" id="autoblocks" aria-pressed="' +
        runtime.battle.autoEnabled +
        '" ' +
        (has ? '' : 'disabled') +
        '>' +
        small('leaf') +
        '自动消块<small>' +
        (has ? (runtime.battle.autoEnabled ? '已开启' : '已关闭') : '工坊解锁') +
        '</small></button></div>' +
        '<div id="buffs">' +
        upgrades.join('　') +
        '</div>' +
        btn('继续战斗', 'resume', true) +
        '<div class="pause-links">' +
        btn('支援手册', 'help') +
        btn(runtime.sound ? '关闭声音' : '开启声音', 'music') +
        btn('重新编队', 'retry') +
        btn('撤回小镇', 'town') +
        '</div>'
    )
    return
  }
  if (runtime.battle && mode === runtime.battle.mode && mode !== 'play') showResult()
}
function connectBoard() {
  connectSlots()
  $('#pausebtn').onclick = pauseGame
  $('#layer').onclick = (e) => {
    const action = e.target.closest('button')?.dataset.do
    if (!playable(runtime.battle)) {
      selectOutcome(action)
      return
    }
    if (action === 'resume') pauseGame()
    if (action === 'blocks' && runtime.paused && up('auto')) {
      runtime.battle.autoEnabled = !runtime.battle.autoEnabled
      runtime.battle.autot = 0
      gameModal('pause')
    }
    if (runtime.paused && (action === 'deer' || action === 'flask')) {
      const effect = useItem(runtime.battle, action)
      if (effect) {
        pop(effect)
        chime([659, 784, 1047])
        pauseGame()
        drawBoard()
      }
    }
    if (action === 'help') help()
    if (action === 'retry') {
      save()
      routes.startGame()
    }
    if (action === 'town') routes.openTown('leave')
    if (action === 'music') {
      $('#audio').click()
      setTimeout(() => {
        if (runtime.paused) gameModal('pause')
      }, 120)
    }
  }
}

// The result is a stable choice point. Only the celebration uses the display clock.
let resultStart = 0
function showResult() {
  const lost = runtime.battle.mode === 'lose',
    last = runtime.battle.mode === 'win',
    destination = followingStage(runtime.battle)
  const wave = runtime.battle.wave + 1,
    stage = chapters[runtime.battle.index],
    next = chapters[destination]
  const heading = lost ? '战斗失利' : last ? '守住了星期六' : '关卡通过'
  const onward = lost ? '重新挑战' : last ? '再次挑战' : '下一关'
  const line = last ? '可回旅舍转生' : next.count + ' 波'
  const elapsed = Math.floor(runtime.battle.age)
  const seconds = (elapsed % 60).toString().padStart(2, '0')
  const elapsedLabel = Math.floor(elapsed / 60) + '′' + seconds + '″'
  const income = fmt(Math.max(0, P.earned - runtime.battle.startingEarned))
  resultStart = runtime.clock
  drawBoard()
  for (const el of $$('#board > :not(#layer)')) el.inert = true
  const layer = $('#layer')
  layer.innerHTML = `<article class="popup outcome ${lost ? 'retreat' : ''}" role="dialog" aria-modal="true" aria-labelledby="outcomeTitle">
  <div class="outcomeTag"><i></i> 关卡 ${stage.title}　·　第 ${wave} / ${stage.count} 波 <i></i></div>
  <h2 id="outcomeTitle">${heading}</h2>
  <canvas class="pixels" id="celebrate" width="840" height="201" aria-label="${captionTeam()}"></canvas>
  <div class="outcomeStats">
   <div><span>击退</span><b>${runtime.battle.kills} 只</b></div>
   <div><span>战斗用时</span><b>${elapsedLabel}</b></div>
   <div><span>获得分钟</span><b>+${income}</b></div>
  </div>
  <div class="outcomeNext">${onward}　<b>${next.title}</b>　·　${line}</div>
  <div class="outcomeActions">${btn(icon('home') + '返回城镇', 'backTown')}${btn(icon('swords') + '继续战斗', 'continue', true)}</div>
 </article>`
  layer.hidden = false
  const dialog = layer.querySelector('.outcome')
  dialog.tabIndex = -1
  dialog.focus({ preventScroll: true })
  paintResult()
  chime(lost ? [440, 392, 330, 261] : [523, 659, 784, 988])
}
function paintResult() {
  const cv = $('#celebrate')
  if (!cv || !runtime.battle || runtime.battle.mode === 'play') return
  const c = cv.getContext('2d'),
    elapsed = runtime.clock - resultStart,
    win = runtime.battle.mode !== 'lose'
  c.setTransform(3, 0, 0, 3, 0, -69)
  c.imageSmoothingEnabled = false
  drawField(c, 90, runtime.battle.index, 0, runtime.battle.distance)
  const slots =
    runtime.battle.team.length === 3 ? [0, -43, 43] : runtime.battle.team.length === 2 ? [-21, 21] : [0]
  for (const [i, k] of runtime.battle.team.entries()) {
    const x = 140 + slots[i],
      y = i ? 73 : 76,
      time = reduced ? 1.6 : Math.max(0, elapsed - i * 0.115)
    const hop = win && time < 0.7 ? Math.sin((time * PI) / 0.7) * 7 : 0
    const pose = win
      ? time < 0.16
        ? 14
        : time < 0.59
          ? 12
          : time < 0.92
            ? 9
            : time < 1.2
              ? 8
              : i === 0
                ? 15
                : 9
      : time < 0.4
        ? 16
        : 13
    shadows(c, x, y, 12)
    drawBattleFrame(c, battleAtlas[supports[k].actor], pose, x, y - hop, 43)
  }
  if (win)
    for (let j = 0; j < 12; j++) {
      const t = ((reduced ? 0 : elapsed * 0.55) + j * 0.271) % 1
      if (t < 0.5) continue
      const x = (j % 2 ? 1 : -1) * (68 + 9 * (j % 6))
      mark(c, 140 + x, 48 + (j % 4) * 6 - t * 13, j % 3 === 0 ? '#fffdeb' : '#ffd466', t > 0.8 ? 1 : 2)
    }
}
function selectOutcome(action) {
  if (
    runtime.view !== 'game' ||
    !runtime.battle ||
    !['reward', 'win', 'lose'].includes(runtime.battle.mode)
  )
    return
  if (action !== 'continue' && action !== 'backTown') return
  const finished = runtime.battle.mode
  runtime.selectedLevel = followingStage(runtime.battle)
  $('#layer').hidden = true
  $('#layer').replaceChildren()
  if (action === 'backTown') {
    routes.openTown(finished)
    return
  }
  P.level = runtime.selectedLevel
  const keepAuto = runtime.battle.autoEnabled
  routes.launchBattle()
  runtime.battle.autoEnabled = !!(up('auto') && keepAuto)
}

export { help, pauseGame, gameModal, connectBoard, paintResult }
