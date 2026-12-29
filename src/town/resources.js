import { icon, $$ } from '../ui/dom.js'
import { P, fmt } from '../core/profile.js'

function resources() {
  return `<div class="purse"><span title="分钟">${icon('coin')}<b data-money></b></span><span title="共鸣晶砂">${icon('crystal')}<b data-sand></b></span><span title="星尘">${icon('flower')}<b>${P.dust}</b></span></div>`
}
function updatePurse() {
  for (const item of $$('[data-money]')) {
    const gold = fmt(P.gold)
    if (item.textContent !== gold) item.textContent = gold
  }
  for (const item of $$('[data-sand]')) item.textContent = P.materials
  for (const item of $$('[data-cost]'))
    item.disabled = P.gold < +item.dataset.cost || P.materials < Number(item.dataset.needsSand || 0)
}
export { resources, updatePurse }
