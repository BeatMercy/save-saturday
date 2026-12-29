import { runtime } from './state.js'

let melody = 0,
  beat = 0
function voice(freq, duration = 0.12, vol = 0.035, delay = 0, type = 'sine') {
  if (!runtime.sound || !runtime.audio) return
  let t = runtime.audio.currentTime + delay,
    osc = runtime.audio.createOscillator(),
    gain = runtime.audio.createGain()
  osc.type = type
  osc.frequency.value = freq
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(vol, t + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  osc.connect(gain)
  gain.connect(runtime.audio.destination)
  osc.start(t)
  osc.stop(t + duration + 0.025)
}
function chime(notes) {
  notes.forEach((a, i) => voice(a, 0.45, 0.05, i * 0.085))
}
function music() {
  if (!runtime.sound || document.hidden || runtime.paused) return
  if (runtime.clock >= melody) {
    const notes = [
      62,
      69,
      73,
      76,
      78,
      76,
      73,
      null,
      59,
      66,
      69,
      73,
      74,
      null,
      76,
      73,
      55,
      62,
      66,
      69,
      71,
      69,
      66,
      null,
      57,
      64,
      69,
      71,
      73,
      null,
      69,
      null,
    ]
    const n = notes[beat % notes.length],
      tone = (key) => 440 * 2 ** ((key - 69) / 12)
    if (n) voice(tone(n), 1.25, 0.022)
    if (beat % 4 === 0) voice(tone(notes[Math.floor((beat % 32) / 8) * 8] - 12), 2.1, 0.026, 0, 'triangle')
    beat++
    melody = runtime.clock + (runtime.view === 'game' ? 0.273 : 0.365)
  }
}
export { beat, voice, chime, music }
