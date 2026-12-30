// Art-directed expression timing in seconds. Bake smooth pose changes to linear
// keys so the portable renderer and a Cubism player read the exact same clips.
const fs = require('node:fs')
const path = require('node:path')
const dir = path.resolve(__dirname, '../../art/live2d/live')
const names = JSON.parse(fs.readFileSync(path.resolve(dir, '../layout.json'))).defaults
function at(points, t) {
  for (let i = 1; i < points.length; i++) {
    const [a, v] = points[i - 1],
      [b, w] = points[i]
    if (t <= b) {
      const u = Math.max(0, (t - a) / (b - a))
      return v + (w - v) * u * u * (3 - 2 * u)
    }
  }
  return points.at(-1)[1]
}
function pose(mode, t, duration) {
  const phase = (t * 2 * Math.PI) / duration
  const s = Math.sin(phase),
    b = 0.5 - 0.5 * Math.cos(phase * (mode === 'Idle' ? 2 : 1))
  let yaw = 8 * s,
    tilt = 5 * s,
    pitch = 2 * b,
    body = 1.8 * s,
    breath = b
  let eye = 1,
    smile = 0,
    vowel = 1,
    mouth = 0,
    gaze = 0,
    braid = -0.43 * Math.sin(phase * 2)
  const pulse = (a, m, n, z) =>
    at(
      [
        [0, 0],
        [a, 0],
        [m, 1],
        [n, 1],
        [z, 0],
      ],
      t
    )
  const blink = (mid) => pulse(mid - 0.095, mid, mid + 0.036, mid + 0.188)
  if (mode === 'Idle') {
    yaw = at(
      [
        [0, 0],
        [1.65, 9],
        [2.55, 8],
        [4.8, -6],
        [6.3, -8],
        [8, 0],
      ],
      t
    )
    pitch = 3 * Math.sin(phase * 2)
    tilt = 5.5 * s - 2.25 * Math.sin(phase * 2)
    eye = 1 - blink(1.314) - blink(5.24) - blink(5.59)
    gaze = at(
      [
        [0, 0],
        [0.67, 0],
        [0.81, 0.54],
        [1.64, 0.37],
        [1.81, 0.05],
        [3.7, 0.05],
        [3.84, -0.45],
        [4.8, -0.28],
        [5.25, 0],
        [8, 0],
      ],
      t
    )
    braid = -0.43 * Math.sin(phase * 2) + 0.17 * Math.sin(phase * 3)
  }
  if (mode === 'Talk') {
    const open = [
      [0, 0],
      [0.13, 0.58],
      [0.246, 0.07],
      [0.35, 0.04],
      [0.49, 0.86],
      [0.65, 0.45],
      [0.77, 0.05],
      [0.89, 0.6],
      [1, 0.29],
      [1.19, 0.71],
      [1.36, 0],
      [1.57, 0],
      [1.68, 0.46],
      [1.86, 0.1],
      [2.04, 0.82],
      [2.16, 0.55],
      [2.24, 0.22],
      [2.4, 0.72],
      [2.56, 0],
      [2.78, 0],
      [2.98, 0.47],
      [3.13, 0.14],
      [3.31, 0.69],
      [3.52, 0],
      [4, 0],
    ]
    mouth = at(open, t)
    vowel = 1 - pulse(0.23, 0.3, 0.65, 0.77) - pulse(1.38, 1.55, 1.82, 1.94) - pulse(2.58, 2.74, 3.05, 3.15)
    yaw = 6 * s - 2 * Math.sin(phase * 2)
    pitch = at(
      [
        [0, 0],
        [0.46, 7],
        [1.34, -7],
        [1.88, 5],
        [2.56, 0],
        [2.93, 2],
        [3.44, -5],
        [4, 0],
      ],
      t
    )
    tilt = -3.6 * s
    gaze = -0.35 * pulse(1.1, 1.23, 1.64, 1.82)
    eye = 1 - blink(1.427)
    braid = 0.48 * Math.sin(phase) - 0.18 * Math.sin(phase * 3)
  }
  if (mode === 'Nod') {
    pitch = at(
      [
        [0, 0],
        [0.32, 5],
        [0.81, -23],
        [1.08, -19],
        [1.71, 4],
        [2.5, 0],
      ],
      t
    )
    eye = 1 - pulse(0.5, 0.73, 0.96, 1.33)
    tilt = 2.8 * b
    yaw = -5 * b
    body = -1.06 * b
    braid = at(
      [
        [0, 0],
        [0.54, -0.16],
        [0.83, 0.3],
        [1.37, -0.55],
        [1.93, 0.21],
        [2.5, 0],
      ],
      t
    )
  }
  if (mode === 'Smile') {
    smile = pulse(0.035, 0.18, 1.66, 1.9)
    eye = 1 - pulse(0.23, 0.44, 1.31, 1.68)
    mouth = at(
      [
        [0, 0],
        [0.29, 0.33],
        [0.58, 0.95],
        [1.21, 0.76],
        [1.57, 0.26],
        [1.95, 0],
        [3.4, 0],
      ],
      t
    )
    yaw = -6 * b
    tilt = at(
      [
        [0, 0],
        [0.81, 13],
        [1.34, 12],
        [2.61, -1.7],
        [3.4, 0],
      ],
      t
    )
    pitch = at(
      [
        [0, 0],
        [0.31, -4],
        [0.72, 8],
        [1.22, 6],
        [1.78, -4],
        [3.4, 0],
      ],
      t
    )
    body = 2.2 * b
    braid = at(
      [
        [0, 0],
        [0.48, -0.78],
        [1.09, 0.57],
        [1.51, -0.17],
        [2.13, 0.48],
        [2.83, -0.15],
        [3.4, 0],
      ],
      t
    )
  }
  return {
    ParamAngleX: yaw,
    ParamAngleY: pitch,
    ParamAngleZ: tilt,
    ParamBodyAngleZ: body,
    ParamBreath: breath,
    ParamEyeLOpen: eye,
    ParamEyeROpen: eye,
    ParamMouthOpenY: mouth,
    ParamHairSwing: braid,
    ParamEyeSmile: smile,
    ParamMouthForm: vowel,
    ParamEyeBallX: gaze,
  }
}
const round = (n) => Number(n.toFixed(5))
for (const [type, duration] of Object.entries({ Idle: 8, Talk: 4, Nod: 2.5, Smile: 3.4 })) {
  let num = 0
  const curves = Object.keys(names).map((Id) => {
    const samples = []
    for (let i = 0; i <= duration * 30; i++) {
      const v = round(pose(type, i / 30, duration)[Id])
      if (samples.length > 1 && samples.at(-1)[1] === v && samples.at(-2)[1] === v) samples.pop()
      samples.push([round(i / 30), v])
    }
    if (samples[0][1] !== names[Id] || samples.at(-1)[1] !== names[Id])
      throw Error('Pose seam ' + type + ' ' + Id)
    num += samples.length - 1
    return { Target: 'Parameter', Id, Segments: samples.flatMap((p, i) => (i ? [0, ...p] : p)) }
  })
  const Meta = {
    Duration: duration,
    Fps: 30,
    Loop: true,
    AreBeziersRestricted: true,
    CurveCount: curves.length,
    TotalSegmentCount: num,
    TotalPointCount: num + curves.length,
    UserDataCount: 0,
    TotalUserDataSize: 0,
  }
  fs.writeFileSync(
    path.join(dir, type + '.motion3.json'),
    JSON.stringify({ Version: 3, Meta, Curves: curves }) + '\n'
  )
}
