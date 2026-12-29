import { icons, spr } from '../render/pixel.js'

const $ = (s) => document.querySelector(s),
  $$ = (s) => document.querySelectorAll(s)
const illustration = $('#imgHero'),
  coast = $('#imgMap'),
  portrait = $('#portrait'),
  face = portrait.getContext('2d')
const glyph = (k) => '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#' + k + '"/></svg>'
const small = (key) => '<img alt="" data-spr="' + key + '" src="' + sprites[key] + '">'
const sprites = Object.fromEntries(Object.keys(icons).map((k) => [k, spr(k)]))
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const motifs = {
  crown: '<path d="M3 7l5 4 4-7 4 7 5-4-2 11H5zM6 21h12"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2M12 1v2"/>',
  crystal: '<path d="M7 4h10l5 6-10 11L2 10zM3 10h18M12 21 8 10l4-6 4 6-4 11"/>',
  moon: '<path d="M20 15A9 9 0 0 1 9 3a9.25 9.25 0 1 0 11 12ZM17 2v7M13.5 5.5h7"/>',
  stall:
    '<path d="M3 11v10h18V11M4 3h16l2 6a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0zM7 9l1-6m4 6V3m5 6-1-6M8 21v-6h5v6"/>',
  forge: '<path d="m3 17 10-10 4 4L7 21H3zM10 4l2-2 9 9-2 2-3-3m-6-6-5 2L3 4l5-2zM19 17v5m-2.5-2.5h5"/>',
  left: '<path d="m15 4-8 8 8 8"/>',
  right: '<path d="m9 4 8 8-8 8"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
}
function icon(id) {
  return motifs[id] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${motifs[id]}</svg>` : glyph(id)
}
const closeBtn = (id, label, key = 'exit') =>
  `<button class="orb" id="${id}" aria-label="${label}" title="${label}">${icon(key)}</button>`
function section(id) {
  const el = document.createElement('section')
  el.id = id
  el.className = 'world-panel'
  document.body.appendChild(el)
  return el
}
let noticeTimer
function message(text) {
  clearTimeout(noticeTimer)
  $('#notice').textContent = text
  $('#notice').className = 'show'
  noticeTimer = setTimeout(() => ($('#notice').className = ''), 2000)
}
function overlay(html, full = false) {
  $('.overlay-inner').classList.toggle('artfull', full)
  $('#content').innerHTML = html
  $('#overlay').hidden = false
  $('#content').scrollTop = 0
}
export {
  $,
  $$,
  illustration,
  coast,
  portrait,
  face,
  glyph,
  small,
  sprites,
  reduced,
  icon,
  closeBtn,
  section,
  message,
  overlay,
}
