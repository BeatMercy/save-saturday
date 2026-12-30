// Assemble full-scale Live2D layers from the three registered drawings.
// Pixel coordinates are from the original 1024 × 1536 artboard, never a thumbnail.
const sharp = require('sharp'),
  fs = require('node:fs')
process.chdir(__dirname + '/../..')
const out = 'art/live2d/',
  W = 1024,
  H = 1536
const src = 'src/jiatong.png',
  blink = out + 'blink.png',
  smile = out + 'expression.png'
const png = (s) => s.png().toBuffer()
const crop = (f, [left, top, width, height]) => sharp(f).extract({ left, top, width, height })
const svg = ([x, y, w, h], path) =>
  Buffer.from(
    `<svg width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}"><path d="${path}" fill="white"/></svg>`
  )
async function mask(box, path, blur) {
  const input = svg(box, path)
  return blur ? png(sharp(input).blur(blur)) : input
}
async function layer(f, box, path, blur = 0) {
  const p = crop(f, box)
  return path ? png(p.composite([{ input: await mask(box, path, blur), blend: 'dest-in' }])) : png(p)
}
const info = [],
  layers = []
function add(id, box, u, v, input) {
  const [x, y, w, h] = box
  info.push({ id, x, y, w, h, u, v })
  layers.push({ input, left: u, top: v })
}
const idx = (x, y) => 4 * (W * y + x)
const lerp = (a, b, t) => Math.round(a * (1 - t) + b * t)
const clamp = (t) => Math.min(1, Math.max(t, 0))
async function assemble() {
  for (const f of [src, blink, smile]) {
    const m = await sharp(f).metadata()
    if (m.width !== W || m.height !== H || m.channels !== 4) throw Error('Unregistered drawing ' + f)
  }
  const original = await sharp(src).raw().toBuffer(),
    clean = await sharp(blink).raw().toBuffer()
  const torso = Buffer.from(original),
    head = Buffer.from(original)
  // Regions hidden under the swinging braids in the key illustration.
  for (const x0 of [419, 640]) {
    for (let y = 431; y < 622; y++)
      for (let x = x0 - 31; x <= x0 + 31; x++) {
        let i = idx(x, y)
        const t = clamp((30 - Math.abs(x - x0)) / 10)
        const a = t * clamp((y - 432) / 8),
          b = t * clamp((620 - y) / 11)
        for (let k = i; k < i + 4; k++) {
          if (y < 502) head[k] = lerp(original[k], clean[k], a)
          if (y > 495) torso[k] = lerp(original[k], clean[k], b)
        }
      }
  }
  // Underlap for the chin. Preserve the original neck shadow below the jaw.
  for (let x = 486; x < 580; x++) {
    const seam = Math.floor(464 - Math.abs(x - 533) * 0.53)
    for (let y = 408; y <= seam + 2; y++)
      for (let c = 0; c < 4; c++)
        torso[idx(x, y) + c] = original[idx(x, Math.min(470, Math.max(451, seam + 5))) + c]
  }
  // Small skin underlaps: the visible lash and lip outlines are from the
  // matching alternate drawings. This plate is only seen between expressions.
  const plate = Buffer.from(clean)
  for (const [l, r, y0, y1] of [
    [406, 506, 320, 348],
    [551, 649, 320, 348],
    [493, 574, 399, 425],
  ]) {
    for (let x = l; x <= r; x++)
      for (let y = y0; y < y1; y++)
        for (let c = 0; c < 3; c++) {
          const f = (y - y0) / (y1 - y0)
          plate[idx(x, y) + c] = lerp(clean[idx(x, y0) + c], clean[idx(x, y1) + c], f)
        }
  }
  const raw = (data) => png(sharp(data, { raw: { width: W, height: H, channels: 4 } }))
  const platePNG = await raw(plate)
  const bodyBox = [0, 400, 1024, 1136]
  const bodyPath =
    'M0 504H464L464 483L460 468L481 463L489 462L488 450L486 412H580L577 449L576 462L602 467V502H1024V1536H0Z'
  add('Dress', bodyBox, 12, 12, await layer(await raw(torso), bodyBox, bodyPath))
  const headBox = [252, 0, 552, 504]
  const headPath =
    'M252 0H804V496H605L600 461L576 460L576 441.5Q557 454.6 538 463.9Q533 466.2 528 463.9Q508 455.3 488 442.5L489 459L464 464L455 496H252Z'
  const eyeR = 'M409 326Q430 324 430 305Q455 292 482 300Q496 306 503 323L501 342Q479 352 448 348L428 341Z'
  const eyeL = 'M550 323Q560 303 568 300Q599 291 624 302Q632 319 646 320L639 337Q616 352 583 347L556 341Z'
  const lip = 'M498 394H567V429H498Z'
  const skin = []
  for (const path of [eyeR, eyeL, lip])
    skin.push({ input: await layer(platePNG, headBox, path, 1.25), left: 0, top: 0 })
  const face = await png(
    crop(await raw(head), headBox).composite([...skin, { input: svg(headBox, headPath), blend: 'dest-in' }])
  )
  add('Head', headBox, 1052, 12, face)
  const braidR =
    'M403 427H433L434 449L431 454L433 471L431 480Q436 500 426 513L427 531Q438 560 429 587L424 592L419 606L414 594L410 590Q400 566 412 531L411 514Q402 501 408 480L404 467L407 453L403 447Z'
  const braidL =
    'M626 427H657L651 456Q659 470 652 484Q659 501 648 518L648 535Q661 567 649 601L638 615L631 599Q619 576 633 535L631 518Q622 502 629 483Q623 471 628 456Z'
  add('BraidR', [392, 427, 54, 186], 1620, 12, await layer(src, [392, 427, 54, 186], braidR, 0.46))
  add('BraidL', [613, 427, 54, 192], 1690, 12, await layer(src, [613, 427, 54, 192], braidL, 0.46))
  for (const [side, left, outline, y] of [
    ['R', 398, eyeR, 538],
    ['L', 542, eyeL, 630],
  ]) {
    const box = [left, 280, 120, 82]
    // Upper rim and sclera overlap by a pixel. The eyelid slides across the
    // iris, preserving the shape of the catchlights as the eye closes.
    const seam = side === 'R' ? 'M410 325L431 325Q463 299 501 325' : 'M551 325Q591 295 627 321L646 321'
    const lower = seam + 'V358H' + (side === 'R' ? 410 : 551) + 'Z'
    const upper =
      side === 'R'
        ? 'M410 326L433 326Q463 300.1 501 326V280H410Z'
        : 'M551 326Q591 296.7 627 322L646 322V280H551Z'
    const source = await layer(src, box, outline, 0.85)
    const part = (path) => png(sharp(source).composite([{ input: svg(box, path), blend: 'dest-in' }]))
    add('Eye' + side + 'Open', box, 1052, y, await part(lower))
    add('Lid' + side, box, 1466, y, await part(upper))
    for (const [pose, ref, col] of [
      ['Rest', blink, 1],
      ['Happy', smile, 2],
    ]) {
      add('Eye' + side + pose, box, 1052 + col * 138, y, await layer(ref, box, outline, 1))
    }
  }
  for (const [i, kind, ref] of [
    [0, 'Closed', src],
    [1, 'Wide', smile],
    [2, 'Vowel', blink],
  ]) {
    const box = [490, 386, 84, 54]
    add('Lip' + kind, box, 1052 + i * 104, 740, await layer(ref, box, lip, 2))
  }
  fs.mkdirSync(out + 'live', { recursive: true })
  fs.writeFileSync(out + 'atlas.json', JSON.stringify(info, null, 2) + '\n')
  await sharp({ create: { width: 2048, height: 2048, channels: 4, background: '#00000000' } })
    .composite(layers)
    .png()
    .toFile(out + 'live/texture_00.png')
  console.log('2048 × 2048, ' + info.length + ' registered layers')
}
assemble().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
