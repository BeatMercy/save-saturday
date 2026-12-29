import { showView } from '../app/navigation.js'
import { section, icon, $, closeBtn, small, message, reduced, $$ } from './dom.js'
import { supports } from '../core/characters.js'
import { P, save, toggleMember, normalizeTeam, formation } from '../core/profile.js'
import { ENEMIES, chapters } from '../core/levels.js'
import { runtime, routes } from '../app/state.js'
import { battleAtlas, drawBattleFrame } from '../render/pixel.js'
import { terrainByStage } from '../render/scene.js'
import { chime } from '../app/audio.js'
import { shadows } from '../render/effects.js'
import { hero, enemy } from '../render/actors.js'

function startGame() {
  showView('formation')
  section('formationPanel')
  renderFormation()
}
// The preview faces right. Slot 1 is the front rank, closest to the monsters.
function squadPreview(team, m) {
  const ally = [2, 1, 0]
    .map((i) => {
      const k = team[i],
        d = supports[k]
      if (!d)
        return `<div class="duelSlot vacant" data-position="${i + 1}"><span class="emptyMark"></span><span class="duelName">空位</span></div>`
      return `<button class="duelSlot allySlot" data-remove="${k}" data-position="${i + 1}" title="点击${d.owner}退队" aria-label="第 ${i + 1} 位${k === P.leader ? '队长' : ''}${d.owner}，点击退队">
    ${k === P.leader ? `<i class="leadMark">${icon('crown')}</i>` : ''}
    <canvas class="pixels" width="96" height="96" data-ally="${k}" aria-hidden="true"></canvas>
    <span class="duelName"><i>${i + 1}</i>${d.owner}</span>
   </button>`
    })
    .join('')
  const foes = [0, 1, 2]
    .map((j) => {
      const e = ENEMIES[runtime.selectedLevel * 3 + j]
      return `<div class="duelSlot foeSlot" title="${e.name} · ${e.kind}">
   <canvas width="96" height="96" class="pixels" aria-label="${e.name}" data-foe="${e.id}"></canvas>
   <span class="duelName"><span class="fullName">${e.name}</span><span class="shortName">${e.kind}</span></span>
  </div>`
    })
    .join('')
  return `<section id="lineupPreview" aria-label="出战预览" aria-live="polite">
   <canvas id="duelSky" class="pixels" width="1024" height="512" aria-hidden="true"></canvas>
   <div class="duelTitles"><div><b>我方</b><span>${team.length ? '点击角色退队' : '请在下方选人'}</span></div>
   <div><b>关卡 ${m.title}</b><span>${m.count} 波 · 每波 ${Math.min(...m.waves)}–${Math.max(...m.waves)} 只</span></div></div>
   <div class="duelLine">
    <div class="allyPeek" role="group" aria-label="我方队伍，右侧是前排">${ally}</div>
    <div class="duelCross" aria-hidden="true">${icon('swords')}</div>
    <div class="enemyPeek" role="group" aria-label="关卡怪物预览">${foes}</div>
   </div>
  </section>`
}
// Keep the last valid saved team when the player clears the entire preview, then backs out.
function editSquad(el, k) {
  if (el.dataset.empty) {
    P.team = [k]
    P.leader = k
    delete el.dataset.empty
    save()
  } else if (P.team.length === 1 && P.team[0] === k) {
    el.dataset.empty = 'true'
  } else return toggleMember(k)
}
function renderFormation() {
  normalizeTeam()
  const el = $('#formationPanel'),
    lead = el.dataset.empty ? null : P.leader,
    m = chapters[runtime.selectedLevel]
  const team = lead == null ? [] : formation()
  const keep = el.scrollTop
  el.innerHTML = `<div class="prep">
  <div class="prepTitle">${closeBtn('toTown', '返回小镇', 'left')}<div><small>PARTY</small><h2>出战编队</h2></div>
   <div class="slotsCount">出战　<b>${team.length}</b> / 3</div></div>
  <div class="stageOptions" role="group" aria-label="选择关卡">${chapters.map((ch, i) => `<button data-stage="${i}" aria-label="关卡 ${ch.title}${i > P.far ? '，尚未解锁' : ''}" aria-pressed="${i === runtime.selectedLevel}" ${i > P.far ? 'disabled' : ''}>${ch.title}${i > P.far ? icon('lock') : ''}</button>`).join('')}</div>
  ${squadPreview(team, m)}
  <button class="plate gold" id="depart" ${!team.length ? 'disabled' : ''}>${icon('swords')}开始战斗</button>
  <div class="paceNote"><b>选择队员</b><span>${team.length ? icon('crown') + '队长出块速度 ×2，站位不变' : '至少选择 1 位伙伴才能出战'}</span></div>
  <div class="team-cards">${supports
    .map((d, k) => {
      const has = team.includes(k),
        captain = lead === k
      const label = has ? '移出' + d.owner : '加入' + d.owner
      return `<article class="team-card ${has ? 'chosen' : ''} ${captain ? 'captain' : ''}" style="--ink:${d.color}">
    <div class="cardBand"><b>${d.owner}</b><span>${d.type}</span></div>
    <button class="cardArt" data-portrait="${k}" aria-label="${d.owner}，${has ? '点击退队' : '点击入队'}"><canvas class="pixels" width="128" height="128" data-preview="${k}"></canvas>
    <span class="crest">${captain ? icon('crown') : has ? icon('check') : ''}</span></button>
    <div class="cardTitle">${small(d.key)}${d.name}${P.skills[k] ? ' Lv.' + P.skills[k] : ''}</div>
    <button class="appoint" data-leader="${k}" ${!has ? 'disabled' : ''} aria-pressed="${captain}" aria-label="${captain ? d.owner + '是队长' : '设' + d.owner + '为队长'}">${captain ? icon('crown') + '队长' : has ? '设为队长' : '候补'}</button>
    <button class="roster" data-select="${k}" aria-pressed="${has}" aria-label="${label}">${has ? '移出小队' : icon('plus') + '加入小队'}</button></article>`
    })
    .join('')}</div>
 </div>`
  const sky = $('#duelSky').getContext('2d')
  sky.imageSmoothingEnabled = false
  sky.drawImage(
    battleAtlas.landscapes,
    0,
    terrainByStage[runtime.selectedLevel] * 512 + 2,
    1024,
    508,
    0,
    0,
    1024,
    512
  )
  el.scrollTop = keep
  drawSquad()
  el.onclick = (e) => {
    const b = e.target.closest('button')
    if (!b || b.disabled) return
    if (b.id === 'depart') {
      if (team.length) {
        P.level = runtime.selectedLevel
        save()
        routes.launchBattle()
      }
      return
    }
    if (b.id === 'toTown') {
      routes.openTown()
      return
    }
    const { stage, select, remove, portrait, leader } = b.dataset
    if (stage != null) runtime.selectedLevel = +stage
    const key = select ?? remove ?? portrait
    if (key != null) {
      const error = editSquad(el, +key)
      if (error) {
        message(error)
        return
      }
      chime(team.includes(+key) ? [523, 392] : [523, 659])
    }
    if (leader != null && team.includes(+leader)) {
      P.leader = +leader
      save()
      chime([659, 880])
    }
    renderFormation()
    if (e.detail === 0) {
      const target =
        stage != null
          ? '[data-stage="' + stage + '"]'
          : leader != null
            ? '[data-leader="' + leader + '"]'
            : '[data-select="' + key + '"]'
      el.querySelector(target)?.focus()
    }
  }
}
function drawSquad() {
  const time = reduced ? 0 : runtime.clock
  for (const canvas of $$('[data-ally]')) {
    const k = +canvas.dataset.ally,
      c = canvas.getContext('2d')
    c.clearRect(0, 0, 96, 96)
    shadows(c, 48, 89, 28)
    hero(c, 48, 89, time + k * 0.58, 'idle', 0, k, 88)
  }
  for (const canvas of $$('#lineupPreview [data-foe]')) {
    const id = +canvas.dataset.foe,
      c = canvas.getContext('2d')
    c.clearRect(0, 0, 96, 96)
    shadows(c, 48, 89, 31)
    enemy(c, id, 48, 89, time, 'idle', 86)
  }
  for (const canvas of $$('[data-preview]')) {
    const k = +canvas.dataset.preview,
      c = canvas.getContext('2d')
    c.clearRect(0, 0, 128, 128)
    const t = reduced ? 0 : (runtime.clock + k * 1.88) % 5
    const frame =
      t > 4.8 ? 1 : canvas.closest('.captain') && t > 3.3 ? [8, 9, 10, 11, 9][Math.floor((t - 3.3) * 3)] : 0
    drawBattleFrame(c, battleAtlas[supports[k].actor], frame || 0, 64, 121, 122)
  }
}
export { startGame, renderFormation, drawSquad }
