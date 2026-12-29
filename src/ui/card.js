import { SAR_CARD_DATA, ART } from '../app/assets.js'

import '../sar-card.js'
/* The demo consumes the same renderer and card descriptor as the studio. */
;(function () {
  const api = window.SaturdaySAR,
    dialog = document.getElementById('sar-dialog'),
    canvas = document.getElementById('sar-canvas')
  const card = api.normalize(SAR_CARD_DATA),
    images = { character: document.getElementById('xina-art') }
  Promise.all([api.loadImage(ART.cardSky), api.loadImage(ART.cardFrame)])
    .then(([background, frame]) => Object.assign(images, { background, frame }))
    .catch(() => {})
  api.attach(
    canvas,
    () => card,
    () => ({
      ...images,
      character: images.character.complete && images.character.naturalWidth ? images.character : null,
    }),
    () => dialog.open
  )
  function reveal() {
    const stage = dialog.querySelector('.sar-stage')
    stage.classList.remove('sar-reveal')
    void stage.offsetWidth
    stage.classList.add('sar-reveal')
  }
  document.getElementById('sar-open').addEventListener('click', () => {
    dialog.showModal()
    reveal()
  })
  document.getElementById('sar-replay').addEventListener('click', reveal)
  document.getElementById('sar-close').addEventListener('click', () => dialog.close())
  document.getElementById('sar-download').addEventListener('click', () => {
    canvas.toBlob((blob) => {
      if (!blob) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'xina-starlight.png'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    })
  })
})()
