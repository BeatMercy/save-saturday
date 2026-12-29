// WebGL playback for the project's original Jiatong model. The precomputed
// mesh layout is specific to this moc3, and all four clips use linear keys.
async function createLive(model) {
  const port = document.createElement('canvas')
  port.width = 720
  port.height = 864
  const texture = new Image()
  texture.src = model.texture
  const [bin] = await Promise.all([
    fetch(model.moc).then((res) => {
      if (!res.ok) throw Error('Model unavailable')
      return res.arrayBuffer()
    }),
    texture.decode(),
  ])
  let gl,
    render,
    act = 'Idle',
    t = 0
  function init() {
    gl = port.getContext('webgl', {
      alpha: true,
      preserveDrawingBuffer: false,
      antialias: false,
      premultipliedAlpha: true,
    })
    if (!gl) throw Error('需要启用 WebGL')
    let P = gl.createProgram()
    for (let [type, src] of [
      [
        gl.VERTEX_SHADER,
        'attribute vec2 pt,uv;varying vec2 v;void main(){v=uv;gl_Position=vec4(pt.x/0.6,-pt.y/0.72,0.,1.);}',
      ],
      [
        gl.FRAGMENT_SHADER,
        'precision mediump float;varying vec2 v;uniform sampler2D tex;uniform float op;void main(){gl_FragColor=texture2D(tex,v)*op;}',
      ],
    ]) {
      let s = gl.createShader(type)
      gl.shaderSource(s, src)
      gl.compileShader(s)
      gl.attachShader(P, s)
    }
    gl.linkProgram(P)
    if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(P))
    gl.useProgram(P)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, texture)
    gl.generateMipmap(gl.TEXTURE_2D)
    let d = structuredClone(model.layout),
      xy = new Float32Array(bin, d.xy, (d.uv - d.xy) / 4),
      io = d.idx,
      uo = d.uv,
      op = gl.getUniformLocation(P, 'op')
    for (let m of d.meshes) {
      m.index = gl.createBuffer()
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.index)
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(bin, io, m.count), gl.STATIC_DRAW)
      io += m.count * 2
      m.uv = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, m.uv)
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(bin, uo, m.v * 2), gl.STATIC_DRAW)
      uo += m.v * 8
      m.pt = gl.createBuffer()
      m.data = new Float32Array(m.v * 2)
    }
    function attr(name, b) {
      let a = gl.getAttribLocation(P, name)
      gl.bindBuffer(gl.ARRAY_BUFFER, b)
      gl.enableVertexAttribArray(a)
      gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
    }
    render = () => {
      let p = {}
      for (let { Id, Segments: s } of model.clips[act].Curves) {
        let k = 3
        while (k < s.length - 2 && s[k] < t / 1000) k += 3
        p[Id] = s[k - 2] + ((s[k + 1] - s[k - 2]) * (t / 1000 - s[k - 3])) / (s[k] - s[k - 3])
      }
      function blend(ax, start) {
        let list = [[start, 1]],
          stride = 1
        for (let a of ax) {
          let keys = d.keys[a],
            u = (p[a] - keys[0]) / (keys[1] - keys[0]),
            i = Math.min(Math.floor(u), keys.length - 2),
            f = u - i
          list = list
            .flatMap(([k, w]) => [
              [k + i * stride, w * (1 - f)],
              [k + (i + 1) * stride, w * f],
            ])
            .filter((x) => x[1] > 0)
          stride *= keys.length
        }
        return list
      }
      let B = new Float32Array(8)
      for (let [k, w] of blend(['ParamBodyAngleZ', 'ParamBreath'], 0))
        for (let i = 0; i < 8; i++) B[i] += w * xy[d.body[k] + i]
      gl.clear(gl.COLOR_BUFFER_BIT)
      for (let m of d.meshes) {
        let q = m.data
        q.fill(0)
        let a = 0
        for (let [k, w] of blend(m.ax, m.start)) {
          a += d.opacity[k] * w
          for (let i = 0; i < q.length; i++) q[i] += xy[d.offset[k] + i] * w
        }
        if (!a) continue
        for (let i = 0; i < q.length; i += 2) {
          let x = q[i],
            y = q[i + 1]
          for (let j = 0; j < 2; j++) q[i + j] = B[j] + x * (B[j + 2] - B[j]) + y * (B[j + 4] - B[j])
        }
        attr('uv', m.uv)
        attr('pt', m.pt)
        gl.bufferData(gl.ARRAY_BUFFER, q, gl.DYNAMIC_DRAW)
        gl.uniform1f(op, a)
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.index)
        gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0)
      }
    }
  }
  init()
  return (mode, seconds) => {
    if (gl.isContextLost()) return null
    act = mode
    t = 1000 * (seconds % model.clips[act].Meta.Duration)
    render()
    return port
  }
}
export { createLive }
