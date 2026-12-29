import { HERO_SIZE, ENEMY_SIZE } from '../core/levels.js'
import { supports } from '../core/characters.js'
import { battleAtlas, drawBattleFrame, round } from './pixel.js'
import { paintCast } from '../battle/spells.js'

function hero(c, x, y, time, action = 'idle', phase = 0, k = 1, size = HERO_SIZE) {
  const id = supports[k].actor
  let image = battleAtlas[id]
  let frame = time % 3.75 > 3.61 ? 1 : 0
  if (action === 'run') {
    image = battleAtlas[id + 'Walk']
    frame = 4 + (Math.floor(time * 13) % 4)
  } else if (action === 'cast') {
    return paintCast(c, k, x, y, size, phase)
  } else if (action === 'basic') {
    // A short jab from the neutral pose; skill frames 20–23 are exclusive to casts.
    frame = 0
    x += Math.sin(phase * Math.PI) * 3
  } else if (action === 'hurt') {
    image = battleAtlas[id + 'Walk']
    frame = 12
  }
  drawBattleFrame(c, image, frame, x, y, size)
}
// Atlas columns are the three roles. Every species owns a row.
function enemy(c, id, x, y, time, action = 'idle', size = ENEMY_SIZE) {
  const family = Math.floor(id / 3),
    role = id % 3
  const air = [1, 5, 6, 9].includes(family)
  const phase = (time * 4.6 + id) * 0.75,
    hover = air ? Math.max(0, Math.sin(phase) * 1.5) : 0
  const stride = action === 'rush' ? Math.abs(Math.sin(phase * 2.4)) * (air ? 1 : 2) : 0
  const side = action === 'attack' ? -3 : action === 'charge' ? 1 : 0
  const lift = action === 'attack' ? 3 : action === 'charge' ? -1 : stride
  c.imageSmoothingEnabled = false
  c.drawImage(
    battleAtlas.creatures,
    96 * role,
    96 * family,
    96,
    96,
    round(x + side - size / 2),
    round(y - (size * 92) / 96 - hover - lift),
    size,
    size
  )
}

export { hero, enemy }
