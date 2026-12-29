import { $, glyph, overlay, icon, $$ } from './dom.js'
import { wideBase, grade } from '../render/scene.js'
import { mark, pix } from '../render/pixel.js'
import { chime } from '../app/audio.js'
import { showView } from '../app/navigation.js'
import { gallery, routes, runtime } from '../app/state.js'
import { chapters } from '../core/levels.js'
import { startStory } from '../story/prologue.js'
import { openActorReview, showJiatongPoses } from './actors.js'
import { openLivePreview } from '../story/portrait.js'

function previewXina() {
  const preview = $('#xina')
  const sky = preview.querySelector('canvas')
  const context = sky.getContext('2d')
  context.drawImage(wideBase, 0, 0)
  const scene = context.getImageData(0, 0, sky.width, sky.height)
  for (let row = 0; row < sky.height; row++) {
    for (let column = 0; column < sky.width; column++) {
      const i = (row * sky.width + column) * 4
      const pixels = scene.data
      const dusk = grade(pixels[i], pixels[i + 1], pixels[i + 2], row / sky.height, 2)
      pixels.set(dusk, i)
    }
  }
  context.putImageData(scene, 0, 0)
  for (let i = 0; i < 48; i++) {
    const x = (i * 109 + 19) % sky.width
    const y = (i * i * 3 + 11) % 62
    if (i % 9 === 0) mark(context, x, y, '#fae7c7', 1)
    else pix(context, '#d0c9d4', x, y)
  }
  preview.showModal()
  chime([493.88, 659.25, 739.99])
}
function book(num) {
  showView('bookview')
  $('#tab0').className = !num ? 'active' : ''
  $('#tab1').className = num ? 'active' : ''
  gallery.stageIndex = 0
  gallery.artAction = 0
  gallery.onlyScenery = false
  const demo =
    '<div class="shot"><canvas id="specimen" class="pixels" width="840" height="420"></canvas><button id="openstage" class="peek" aria-label="放大战场" title="放大战场">' +
    glyph('expand') +
    '</button></div><div class="chips">' +
    chapters
      .map(
        (m, i) =>
          '<button data-time="' + i + '" class="' + (i === 0 ? 'chosen' : '') + '">' + m.title + '</button>'
      )
      .join('') +
    '</div>'
  $('#paper').innerHTML =
    num === 0
      ? '<div class="split"><div><div class="kicker">DESIGN　/　玩法</div><h2>把最后一分钟找回来</h2><p>星期五早上八点半，海边的电车第二次经过同一个道口。嘉潼要在午夜之前找到偷走时间的黑影，打破循环。</p>' +
        '<div class="acts"><div><b>自动推进</b>最多三人按入队顺序站位，队长可站任意位置。击倒前方的敌人后，全队会继续向右追击。每个人都有自己的血量。前排倒下后，后面的伙伴会补位。</div><div><b>单行消除</b>点按同角色连块，最多三枚，由对应少女出手。消掉中间的异色块能把两端连起来，三消拥有强化效果。</div><div><b>增量循环</b>分钟随时间自动积累，过关可以继续出击，也可以回镇强化技能。守住星期六后可转生获得星尘。</div></div><div class="row"><button class="plate gold" id="nextpage">查看美术设定</button><button class="txt" id="trydemo">开始序章</button></div></div><div>' +
        demo +
        '<p>共十关，从五波递增至十波，每波二至六名敌人。三十种敌人分布在各关卡。</p></div></div>'
      : '<div class="split"><div><div class="kicker">ART　/　角色与场景</div><h2>嘉潼与海风小镇</h2><button id="sheetbtn" class="shot"><canvas class="pixels" id="newPoses" width="304" height="111" aria-label="嘉潼的待机、奔跑与挥手动作"></canvas><span>查看嘉潼的 44 帧动作　›</span></button><div class="acts"><div><b>剧情立绘</b>银白短发挽成小发髻，翡翠蝶饰与领口的绿宝石相呼应。</div><div><b>战斗造型</b>嘉潼和伙伴们都是约两头身。选择「四人动作对照」可逐帧查看每个人的专属施法动作，也能回看嘉潼的扎辫版存档。</div></div><div class="row"><button class="plate gold" id="trydemo">观看序章</button><button class="txt" id="trybattle">战斗试玩</button><button class="txt" id="fullportrait">查看立绘</button><button class="txt" id="livePreview">Live2D 动作</button></div></div><div>' +
        demo +
        '<div class="chips">' +
        ['待机', '跑动', '施法', '受击', '仅背景', '敌群入场']
          .map(
            (v, i) =>
              '<button data-action="' + i + '" class="' + (i === 0 ? 'chosen' : '') + '">' + v + '</button>'
          )
          .join('') +
        '</div><p>选择关卡查看敌人和伙伴。点「敌群入场」重播该关最后一波，第 05 关起可看到六只小怪同时上场。</p></div></div>'
  $('#paper').scrollTop = 0
  $('#trydemo').onclick = startStory
  $('#openstage').onclick = () =>
    overlay('<canvas class="cleanstage pixels" width="840" height="420"></canvas>', true)
  if (num === 0) $('#nextpage').onclick = () => book(1)
  else {
    $('#sheetbtn').insertAdjacentHTML(
      'afterend',
      '<button class="plate gold" id="compareActors">四人动作对照　' + icon('right') + '</button>'
    )
    $('#compareActors').onclick = openActorReview
    const heading = $('#paper h2')
    const xinaButton = $('[data-preview-xina]').cloneNode(true)
    xinaButton.onclick = previewXina
    const characterRow = document.createElement('div')
    characterRow.className = 'character-heading'
    heading.replaceWith(characterRow)
    characterRow.append(heading, xinaButton)
    $('#fullportrait').onclick = () =>
      overlay('<canvas class="cleangirl" width="1024" height="1536"></canvas>', true)
    $('#livePreview').onclick = openLivePreview
    showJiatongPoses()
    $('#trybattle').onclick = routes.startGame
  }
  for (let el of $$('[data-time],[data-action]'))
    el.onclick = () => {
      for (let b of el.parentElement.children) b.className = ''
      el.className = 'chosen'
      gallery.previewStarted = runtime.clock
      if (el.dataset.time != null) gallery.stageIndex = +el.dataset.time
      else {
        gallery.artAction = +el.dataset.action
        gallery.onlyScenery = gallery.artAction === 4
      }
    }
}
export { book }
