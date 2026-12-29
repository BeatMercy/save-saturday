import { town, gallery, runtime } from '../src/app/state.js'
import { supports } from '../src/core/characters.js'
import { chapters, ENGAGE_X } from '../src/core/levels.js'
import { P, formation } from '../src/core/profile.js'
import {
  CAST_DURATION,
  living,
  inRange,
  spawn,
  standing,
  allyHit,
  hurtEnemy,
  autoPlay,
  tick,
} from '../src/core/battle.js'
import { $, illustration, coast, face } from '../src/ui/dom.js'
import { reviewState, paintActorReview } from '../src/ui/actors.js'
import { renderFormation } from '../src/ui/formation.js'
import { openTown } from '../src/town/screen.js'
import { streetPlate, streetExposure, drawTown } from '../src/town/scene.js'
import { measureTown, arriveInTown, gatherParty, advanceRally } from '../src/town/residents.js'
import { townNoise, pool, townBlur } from '../src/town/lighting.js'
import { clip, round, pix, pixelCanvas, battleAtlas } from '../src/render/pixel.js'
import { hero } from '../src/render/actors.js'
import { castTracks, CAST_CELS, CAST_CELL, castCell } from '../src/battle/spells.js'
import { drawBoard } from '../src/battle/hud.js'
import { gameModal } from '../src/battle/panels.js'
// Only bundled by the automated browser tests and artwork exporters.
Object.defineProperties(globalThis, {
  supports: { configurable: true, get: () => supports },
  chapters: { configurable: true, get: () => chapters },
  ENGAGE_X: { configurable: true, get: () => ENGAGE_X },
  P: { configurable: true, get: () => P },
  formation: { configurable: true, get: () => formation },
  CAST_DURATION: { configurable: true, get: () => CAST_DURATION },
  living: { configurable: true, get: () => living },
  inRange: { configurable: true, get: () => inRange },
  spawn: { configurable: true, get: () => spawn },
  standing: { configurable: true, get: () => standing },
  allyHit: { configurable: true, get: () => allyHit },
  hurtEnemy: { configurable: true, get: () => hurtEnemy },
  autoPlay: { configurable: true, get: () => autoPlay },
  tick: { configurable: true, get: () => tick },
  $: { configurable: true, get: () => $ },
  illustration: { configurable: true, get: () => illustration },
  coast: { configurable: true, get: () => coast },
  face: { configurable: true, get: () => face },
  reviewState: { configurable: true, get: () => reviewState },
  paintActorReview: { configurable: true, get: () => paintActorReview },
  renderFormation: { configurable: true, get: () => renderFormation },
  openTown: { configurable: true, get: () => openTown },
  streetPlate: { configurable: true, get: () => streetPlate },
  streetExposure: { configurable: true, get: () => streetExposure },
  drawTown: { configurable: true, get: () => drawTown },
  measureTown: { configurable: true, get: () => measureTown },
  arriveInTown: { configurable: true, get: () => arriveInTown },
  gatherParty: { configurable: true, get: () => gatherParty },
  advanceRally: { configurable: true, get: () => advanceRally },
  townNoise: { configurable: true, get: () => townNoise },
  pool: { configurable: true, get: () => pool },
  townBlur: { configurable: true, get: () => townBlur },
  clip: { configurable: true, get: () => clip },
  round: { configurable: true, get: () => round },
  pix: { configurable: true, get: () => pix },
  pixelCanvas: { configurable: true, get: () => pixelCanvas },
  battleAtlas: { configurable: true, get: () => battleAtlas },
  hero: { configurable: true, get: () => hero },
  castTracks: { configurable: true, get: () => castTracks },
  CAST_CELS: { configurable: true, get: () => CAST_CELS },
  CAST_CELL: { configurable: true, get: () => CAST_CELL },
  castCell: { configurable: true, get: () => castCell },
  drawBoard: { configurable: true, get: () => drawBoard },
  gameModal: { configurable: true, get: () => gameModal },
  view: {
    configurable: true,
    get: () => runtime.view,
    set: (n) => {
      runtime.view = n
    },
  },
  clock: {
    configurable: true,
    get: () => runtime.clock,
    set: (n) => {
      runtime.clock = n
    },
  },
  paused: {
    configurable: true,
    get: () => runtime.paused,
    set: (n) => {
      runtime.paused = n
    },
  },
  s: {
    configurable: true,
    get: () => runtime.battle,
    set: (n) => {
      runtime.battle = n
    },
  },
  selectedLevel: {
    configurable: true,
    get: () => runtime.selectedLevel,
    set: (n) => {
      runtime.selectedLevel = n
    },
  },
  townCamera: {
    configurable: true,
    get: () => town.camera,
    set: (n) => {
      town.camera = n
    },
  },
  townGoal: {
    configurable: true,
    get: () => town.goal,
    set: (n) => {
      town.goal = n
    },
  },
  townPeople: {
    configurable: true,
    get: () => town.people,
    set: (n) => {
      town.people = n
    },
  },
  townLast: {
    configurable: true,
    get: () => town.last,
    set: (n) => {
      town.last = n
    },
  },
  rally: {
    configurable: true,
    get: () => town.rally,
    set: (n) => {
      town.rally = n
    },
  },
  onlyScenery: {
    configurable: true,
    get: () => gallery.onlyScenery,
    set: (n) => {
      gallery.onlyScenery = n
    },
  },
  stageIndex: {
    configurable: true,
    get: () => gallery.stageIndex,
    set: (n) => {
      gallery.stageIndex = n
    },
  },
  artAction: {
    configurable: true,
    get: () => gallery.artAction,
    set: (n) => {
      gallery.artAction = n
    },
  },
})
