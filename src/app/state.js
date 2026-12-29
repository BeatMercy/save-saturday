import { P } from '../core/profile.js'

// Session state. Persistent data lives in core/profile.js.
const runtime = {
  view: 'home',
  clock: 0,
  paused: false,
  battle: null,
  selectedLevel: P.level,
  sound: false,
  audio: null,
}
const town = {
  camera: 150,
  goal: innerWidth < 660 ? 112.5 : 150,
  people: [],
  last: 0,
  shopType: '',
  rally: null,
}
const gallery = { onlyScenery: false, stageIndex: 0, artAction: 0, previewStarted: 0 }
const dialogue = { chatUntil: 0, expression: 'smile', auto: false, page: 0, talking: 0, nextLine: 0 }
// Navigation is wired once at startup to keep screens independent.
const routes = {}
export { runtime, town, gallery, dialogue, routes }
