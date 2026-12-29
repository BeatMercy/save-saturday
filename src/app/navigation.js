import { runtime, dialogue } from './state.js'
import { $ } from '../ui/dom.js'

function showView(next) {
  runtime.view = next
  document.body.dataset.view = next
  $('#overlay').hidden = true
  $('#aside').hidden = true
  dialogue.chatUntil = 0
  dialogue.expression = 'smile'
  runtime.paused = false
  $('#notice').className = ''
  if (next !== 'town') document.querySelector('#townPanel')?.remove()
  if (next !== 'formation') document.querySelector('#formationPanel')?.remove()
  if (next !== 'story') {
    dialogue.talking = 0
    dialogue.auto = false
  }
  if (next !== 'game') runtime.battle = null
}
export { showView }
