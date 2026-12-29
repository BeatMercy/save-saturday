import { PREVIEW_DATA, ART } from './assets.js'
import { illustration, coast, $ } from '../ui/dom.js'
import { battleAtlas } from '../render/pixel.js'
import { preparePortrait } from '../story/portrait.js'

const postcards = (() => {
  const by = (id) => document.getElementById(id),
    layer = by('waitScreen'),
    born = performance.now()
  const images = PREVIEW_DATA
  const captions = [
    ['海风小镇', '同伴会在小镇里散步。轻点她们，看看今天的心情。', '15%'],
    ['工坊的午后', '在集市买一份晶砂，带到工坊就能强化方块技能。', '35%'],
  ]
  let held = false,
    ready = false,
    no = 0,
    advanceTimer
  function paint() {
    const [name, tip, focus] = captions[no]
    by('postcard').src = images[no]
    by('postcard').style.objectPosition = focus + ' 50%'
    by('folioNo').textContent = '海岸手记　0' + (no + 1) + ' / 02'
    by('placeName').textContent = name
    by('loadTip').textContent = tip
  }
  function exit() {
    clearInterval(timer)
    clearTimeout(advanceTimer)
    layer.classList.add('leaving')
    setTimeout(() => {
      layer.hidden = true
      layer.classList.remove('leaving')
    }, 370)
  }
  function progress(value, msg) {
    by('waitFill').style.width = value + '%'
    by('loadPercent').textContent = value + '%'
    by('waitBar').setAttribute('aria-valuenow', value)
    by('loadState').textContent = msg
  }
  paint()
  const timer = setInterval(() => {
    if (!held && !ready) {
      no = 1 - no
      paint()
    }
  }, 6200)
  by('flipArt').onclick = () => {
    no = 1 - no
    held = true
    paint()
    if (ready) {
      clearTimeout(advanceTimer)
      by('enterGame').hidden = false
    }
  }
  by('enterGame').onclick = exit
  by('loadRetry').onclick = () => location.reload()
  return {
    progress,
    upgrade(i, src) {
      images[i] = src
      if (no === i) paint()
    },
    finish() {
      progress(100, '场景与伙伴已就绪')
      ready = true
      if (held) by('enterGame').hidden = false
      else advanceTimer = setTimeout(exit, Math.max(250, 1250 - (performance.now() - born)))
    },
    fail(msg) {
      clearInterval(timer)
      by('loadState').textContent = msg
      by('loadRetry').hidden = false
    },
    gallery() {
      held = true
      layer.hidden = false
      by('enterGame').textContent = '返回'
      by('enterGame').hidden = false
      paint()
    },
  }
})()
// Both builds own the same readiness gate. Optional postcard failures keep the embedded thumbnails.
async function loadGameAssets() {
  const required = { hero: illustration, map: coast, portraitX: $('#xina-art'), ...battleAtlas }
  let done = 0,
    failed = false
  const total = Object.keys(required).length + 1
  const decode = async (img, url) => {
    img.src = url
    if (typeof img.decode === 'function') await img.decode()
    else if (!img.complete)
      await new Promise((ok, bad) => {
        img.onload = ok
        img.onerror = bad
      })
    if (!img.naturalWidth) throw Error('image unavailable')
  }
  for (const [i, name] of ['town', 'workshop'].entries()) {
    const pic = new Image()
    pic.fetchPriority = 'low'
    decode(pic, ART[name])
      .then(() => postcards.upgrade(i, pic.src))
      .catch(() => {})
  }
  let timer
  try {
    const jobs = Object.entries(required).map(async ([key, img]) => {
      await decode(img, ART[key])
      if (!failed)
        postcards.progress(
          Math.floor((++done * 100) / total),
          '正在准备场景与伙伴　' + done + ' / ' + (total - 1)
        )
    })
    jobs.push(preparePortrait())
    await Promise.race([
      Promise.all(jobs),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(Error('asset timeout')), 90000)
      }),
    ])
    postcards.progress(98, '正在绘制第一帧…')
  } catch (error) {
    failed = true
    throw error
  } finally {
    clearTimeout(timer)
  }
}

export { postcards, loadGameAssets }
