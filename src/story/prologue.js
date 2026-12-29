import { script } from './lines.js'
import { routes, dialogue, runtime } from '../app/state.js'
import { $ } from '../ui/dom.js'
import { chime } from '../app/audio.js'
import { showView } from '../app/navigation.js'

let sequence = 0
function setStory(i) {
  if (i >= script.length) {
    routes.startGame()
    return
  }
  dialogue.page = i
  sequence = 0
  dialogue.nextLine = 0
  dialogue.talking = script[dialogue.page][1].length
  dialogue.expression = [3, 4, 6, 7, 8].includes(i) ? 'serious' : 'smile'
  $('#speaker').textContent = script[i][0]
  $('#line span').textContent = ''
  $('#actor').style.filter = script[i][0] === '嘉潼' ? '' : 'brightness(.83)'
  if (script[i][0] === '白鹿') chime([784, 988])
}
function advance() {
  if (runtime.view !== 'story' || !$('#overlay').hidden) return
  if (dialogue.talking) {
    sequence = script[dialogue.page][1].length
    updateStory(0)
  } else setStory(dialogue.page + 1)
}
function updateStory(dt) {
  if (!$('#overlay').hidden) return
  const line = script[dialogue.page][1]
  if (dialogue.talking) {
    sequence += dt * 14
    dialogue.talking = Math.max(0, line.length - Math.floor(sequence))
    $('#line span').textContent = line.slice(0, Math.floor(sequence))
    if (!dialogue.talking) dialogue.nextLine = runtime.clock + 2.2
  } else if (dialogue.auto && runtime.clock > dialogue.nextLine) advance()
}
function startStory() {
  showView('story')
  dialogue.auto = false
  $('#auto').className = ''
  setStory(0)
  chime([523, 659, 784])
}
export { advance, updateStory, startStory }
