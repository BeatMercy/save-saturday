import {
  formation,
  P,
  trainingCost,
  UPS,
  up,
  upgradeCost,
  rateOf,
  fmt,
  fmtF,
  incomeOf,
  GENS,
  genCost,
  dustGain,
  PERKS,
  upk,
  perkCost,
  nextLoop,
  buySand,
  trainSkill,
  buyGen,
  buyUp,
  buyPerk,
} from '../core/profile.js'
import { supports } from '../core/characters.js'
import { town, runtime, routes } from '../app/state.js'
import { $, small, icon, closeBtn, message } from '../ui/dom.js'
import { buildings } from './buildings.js'
import { chapters, ENEMIES } from '../core/levels.js'
import { resources, updatePurse } from './resources.js'
import { enemy } from '../render/actors.js'
import { round } from '../render/pixel.js'
import { chime } from '../app/audio.js'

function captionTeam() {
  return formation()
    .map((i) => supports[i].owner)
    .join(' · ')
}
// Purchases live exclusively on the street. Refresh affordability as idle income accrues.
function closeService() {
  town.shopType = ''
  $('#notice').className = ''
  $('#townShop').hidden = true
  $('#townShop').innerHTML = ''
  $('#townMain').inert = false
}
function offer(attr, key, title, note, label, lock = '', cost = null, sand = false) {
  const attrs = lock
    ? 'disabled'
    : cost == null
      ? ''
      : `data-cost="${cost}"${sand ? ' data-needs-sand="' + Number(sand) + '"' : ''}`
  return `<button class="offer" ${attr} ${attrs}>${small(key)}<span><b>${title}</b><small>${note}</small></span><em>${lock || label}</em></button>`
}
function townService(type, tab = 0) {
  const box = $('#townShop'),
    b = buildings.find((a) => a.id === type)
  const scroll = town.shopType === type ? box.querySelector('.shopScroll')?.scrollTop || 0 : 0
  town.shopType = type
  box.hidden = false
  $('#townMain').inert = true
  let html = ''
  if (type === 'skills') {
    const training = supports
      .map((d, k) => {
        const level = P.skills[k],
          cost = trainingCost(k)
        return offer(
          'data-train="' + k + '"',
          d.key,
          d.owner + ' · ' + d.name + '　Lv.' + level,
          d.type + '技能　威力 +' + 8 * level + '%' + (level < 5 ? ' → +' + (8 * level + 8) + '%' : ''),
          cost.minutes + ' 分钟<br>晶砂 ×' + cost.sand,
          level === 5 ? '已满级' : '',
          cost.minutes,
          cost.sand
        )
      })
      .join('')
    html =
      '<p>伙伴技能 · 升级后下次出发时生效。</p>' +
      training +
      '<button class="shopLink" data-visit="market">前往集市购买晶砂　→</button><p class="sectionLabel">小队强化 · 全队共享</p>' +
      UPS.map((u) => {
        const l = up(u.id),
          cost = upgradeCost(u),
          sand = u.id === 'pow'
        const summary =
          u.id === 'rate'
            ? `队友出块 ${((rateOf(l) * 4) / 0.7).toFixed(2)} 秒 → ${((rateOf(l + 1) * 4) / 0.7).toFixed(2)} 秒`
            : u.now(l) + ' · ' + u.next(l)
        return offer(
          `data-upgrade="${u.id}"`,
          u.icon,
          `${u.name}　Lv.${l} · ${u.tip}`,
          l >= u.max ? u.now(l) : summary,
          fmt(cost) + ' 分钟' + (sand ? '<br>晶砂 ×1' : ''),
          l >= u.max ? '已满级' : '',
          cost,
          sand
        )
      }).join('') +
      `<button class="shopLink" data-visit="market">前往集市购买晶砂　→</button>`
  } else if (type === 'market') {
    html =
      `<p>每秒获得 ${fmtF(incomeOf())} 分钟。买下纪念品，可以持续增加收入。</p>` +
      offer('id="buyMaterial"', 'gem', '共鸣晶砂 ×1', '用于升级伙伴技能和全队方块威力', '12 分钟', '', 12) +
      GENS.map((g) =>
        offer(
          `data-generator="${g.id}"`,
          g.icon,
          g.name + ' ×' + P.gen[g.id],
          g.tip + '　每件 +' + g.out + ' 分钟/秒',
          fmt(genCost(g)) + ' 分钟',
          P.far < g.need ? '通过 ' + chapters[g.need - 1].title : '',
          genCost(g)
        )
      ).join('') +
      `<button class="shopLink" data-visit="skills">前往工坊升级　→</button>`
  } else if (type === 'rest') {
    html = `<div class="inn"><div><b>${captionTeam()}</b><p>队伍已休整。下次出发时，生命会回满，药剂补足两瓶。</p></div>${small('flask')}</div>`
    if (P.canLoop)
      html += `<div class="loopPanel">十关已通过。转生后保留编队、星尘与永恒强化，重置关卡、分钟、晶砂、技能与本周强化。<button class="shopLink" id="nextLoop">${tab ? '确认转生' : '拥抱星期六'} · 星尘 +${dustGain()}</button></div>`
    html +=
      '<p>永恒强化 · 通关后使用星尘升级，转生时保留。</p>' +
      PERKS.map((u) => {
        const l = upk(u.id),
          cost = perkCost(u)
        return offer(
          `data-perk="${u.id}"`,
          u.icon,
          u.name + '　Lv.' + l,
          u.tip + ' · ' + u.info,
          cost + ' 星尘',
          l >= u.max ? '已满级' : P.dust < cost ? cost + ' 星尘' : ''
        )
      }).join('')
  } else {
    html = `<p>境界图鉴　共 30 种 · 轻点小怪查看它的习性</p><div class="bestiary">${ENEMIES.map((e) => `<button data-enemy="${e.id}"><small>${chapters[Math.floor(e.id / 3)].title}　${e.kind}</small><canvas class="pixels" width="96" height="96"></canvas><b>${e.name}</b></button>`).join('')}</div>`
  }
  box.innerHTML = `<div class="shopPage" role="dialog" aria-modal="true" aria-label="${b.title}"><div class="shopHead"><h2>${icon(b.icon)}${b.title}</h2>${closeBtn('shopClose', '返回小镇')}</div>
  <div class="shopCurrency">${resources()}<span>分钟 / 晶砂 / 星尘</span></div><div class="shopScroll">${html}</div></div>`
  updatePurse()
  $('#shopClose').focus({ preventScroll: true })
  box.querySelector('.shopScroll').scrollTop = scroll
  for (const btn of box.querySelectorAll('[data-enemy]')) {
    enemy(btn.querySelector('canvas').getContext('2d'), +btn.dataset.enemy, 48, 94, 0, 'idle', 90)
  }
  box.onclick = (e) => {
    if (e.target === box) {
      closeService()
      return
    }
    const btn = e.target.closest('button')
    if (!btn || btn.disabled) return
    if (btn.id === 'shopClose') {
      closeService()
      return
    }
    if (btn.dataset.visit) {
      townService(btn.dataset.visit)
      return
    }
    if (btn.id === 'nextLoop') {
      if (!tab) {
        townService('rest', 1)
        return
      }
      if (nextLoop()) {
        runtime.selectedLevel = 0
        closeService()
        routes.startGame()
      }
      return
    }
    if (btn.dataset.enemy != null) {
      const unit = ENEMIES[+btn.dataset.enemy],
        m = chapters[Math.floor(unit.id / 3)]
      box.querySelector('.beastNote')?.remove()
      const note = document.createElement('div')
      note.className = 'beastNote'
      note.innerHTML = `<button aria-label="关闭详情">${icon('exit')}</button><b>${unit.name} · ${unit.info}</b><p>${unit.note}</p>基础生命 ${round(m.hp * unit.hp)}　攻击 ${round(m.attack * unit.atk)}　间隔 ${(m.pace * unit.pace).toFixed(2)} 秒`
      note.onclick = () => note.remove()
      box.querySelector('.shopPage').append(note)
      return
    }
    let bought = false
    if (btn.id === 'buyMaterial') bought = buySand()
    if (btn.dataset.train != null) bought = trainSkill(+btn.dataset.train)
    if (btn.dataset.generator) bought = buyGen(btn.dataset.generator)
    if (btn.dataset.upgrade) bought = buyUp(btn.dataset.upgrade)
    if (btn.dataset.perk) bought = buyPerk(btn.dataset.perk)
    if (bought) {
      chime([587, 880])
      townService(type)
      message(
        btn.id === 'buyMaterial' ? '获得共鸣晶砂 ×1' : btn.dataset.generator ? '分钟收入已提高' : '强化成功'
      )
    }
  }
}

export { captionTeam, closeService, townService }
