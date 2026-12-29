// Player for Jiatong's Cubism 3.03 mesh, with one root warp and linear motion3 keys.
// Offsets are generated from this exact binary by tools/portrait/rig.py.
function sample(clip, seconds) {
  const t = seconds % clip.Meta.Duration
  const pose = {}
  for (const { Id, Segments: s } of clip.Curves) {
    let k = 3
    while (k < s.length - 2 && s[k] < t) k += 3
    const f = (t - s[k - 3]) / (s[k] - s[k - 3])
    pose[Id] = s[k - 2] + (s[k + 1] - s[k - 2]) * f
  }
  return pose
}

// Resolve nonuniform knots. The first parameter is the fastest-changing axis.
function blend(keys, pose, axes, start) {
  let list = [[start, 1]],
    stride = 1
  for (const id of axes) {
    const stops = keys[id],
      value = pose[id]
    let i = 0
    while (i + 2 < stops.length && value > stops[i + 1]) i++
    const u = Math.min(1, Math.max(0, (value - stops[i]) / (stops[i + 1] - stops[i])))
    const next = []
    for (const [k, w] of list) {
      if (u < 1) next.push([k + i * stride, w * (1 - u)])
      if (u > 0) next.push([k + (i + 1) * stride, w * u])
    }
    list = next
    stride *= stops.length
  }
  return list
}
async function createLive(model) {
  const d = model.layout
  const port = document.createElement('canvas')
  port.width = d.width
  port.height = d.height
  const texture = new Image()
  texture.src = model.texture
  const [bin] = await Promise.all([
    fetch(model.moc).then((res) => {
      if (!res.ok) throw Error('模型读取失败')
      return res.arrayBuffer()
    }),
    texture.decode(),
  ])
  if (new DataView(bin).getUint32(0) !== 0x4d4f4333 || texture.naturalWidth !== 2048)
    throw Error('立绘资源的版本不匹配')
  const gl = port.getContext('webgl', {
    alpha: true,
    preserveDrawingBuffer: false,
    antialias: false,
    premultipliedAlpha: true,
  })
  if (!gl) throw Error('需要启用 WebGL')
  let render
  function init() {
    const P = gl.createProgram()
    for (const [type, src] of [
      [
        gl.VERTEX_SHADER,
        'attribute vec2 pt,uv; varying highp vec2 v; void main(){v=uv;gl_Position=vec4(pt.x*2.,-pt.y/.75,0.,1.);}',
      ],
      [
        gl.FRAGMENT_SHADER,
        'precision highp float; varying highp vec2 v; uniform sampler2D tex; uniform float op; void main(){gl_FragColor=texture2D(tex,v)*op;}',
      ],
    ]) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, src)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(P, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(P)
    if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(P))
    gl.useProgram(P)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    const xy = new Float32Array(bin, d.xy, (d.uv - d.xy) / 4)
    const op = gl.getUniformLocation(P, 'op')
    const pos = gl.getAttribLocation(P, 'pt'),
      uv = gl.getAttribLocation(P, 'uv')
    gl.enableVertexAttribArray(pos)
    gl.enableVertexAttribArray(uv)
    let io = d.idx,
      uo = d.uv
    const meshes = d.meshes.map((m) => {
      const index = gl.createBuffer(),
        tex = gl.createBuffer(),
        pt = gl.createBuffer()
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index)
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(bin, io, m.count), gl.STATIC_DRAW)
      io += m.count * 2
      gl.bindBuffer(gl.ARRAY_BUFFER, tex)
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(bin, uo, m.v * 2), gl.STATIC_DRAW)
      uo += m.v * 8
      gl.bindBuffer(gl.ARRAY_BUFFER, pt)
      gl.bufferData(gl.ARRAY_BUFFER, m.v * 8, gl.DYNAMIC_DRAW)
      return { ...m, index, tex, pt, data: new Float32Array(m.v * 2) }
    })
    const B = new Float32Array(8)
    render = (pose) => {
      B.fill(0)
      for (const [k, w] of blend(d.keys, pose, ['ParamBodyAngleZ', 'ParamBreath'], 0))
        for (let i = 0; i < 8; i++) B[i] += w * xy[d.body[k] + i]
      gl.clear(gl.COLOR_BUFFER_BIT)
      for (const m of meshes) {
        const keys = blend(d.keys, pose, m.ax, m.start)
        let alpha = 0
        for (const [k, w] of keys) alpha += d.opacity[k] * w
        if (alpha < 0.0001) continue
        const q = m.data
        q.fill(0)
        for (const [k, w] of keys) {
          const base = d.offset[k]
          for (let i = 0; i < q.length; i++) q[i] += xy[base + i] * w
        }
        for (let i = 0; i < q.length; i += 2) {
          const x = q[i],
            y = q[i + 1]
          for (let j = 0; j < 2; j++) q[i + j] = B[j] + x * (B[j + 2] - B[j]) + y * (B[j + 4] - B[j])
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, m.tex)
        gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 0, 0)
        gl.bindBuffer(gl.ARRAY_BUFFER, m.pt)
        gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0)
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, q)
        gl.uniform1f(op, alpha)
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.index)
        gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0)
      }
    }
  }
  init()
  port.addEventListener('webglcontextlost', (e) => e.preventDefault())
  port.addEventListener('webglcontextrestored', init)
  let last, active, from, entered
  return (mode, seconds, clock = seconds) => {
    if (gl.isContextLost()) return null
    if (active !== mode) {
      active = mode
      from = last
      entered = clock
    }
    const next = sample(model.clips[mode], seconds)
    const t = Math.max(0, (clock - entered) / 0.16)
    if (from && t < 1) {
      const u = t * t * (3 - 2 * t)
      for (const key of Object.keys(next)) next[key] = from[key] + u * (next[key] - from[key])
    }
    last = next
    render(next)
    return port
  }
}
export { createLive, sample, blend }
