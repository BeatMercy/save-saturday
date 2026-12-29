// Serve only the web distribution. Source changes reuse the encoded artwork.
const fs = require('node:fs'),
  path = require('node:path')
const build = require('./build.cjs')
const root = path.resolve(__dirname, '../dist')
async function run() {
  const render = await build()
  let timer
  fs.watch(path.resolve(__dirname, '../src'), { recursive: true }, (_, name) => {
    if (!name || !/[.](html|js|css)$/.test(name)) return
    clearTimeout(timer)
    timer = setTimeout(() => {
      try {
        render()
        console.log('已重新构建，刷新页面即可查看。')
      } catch (err) {
        console.error(err.message)
      }
    }, 100)
  })
  const server = require('./server.cjs')(root)
  server.listen(Number(process.env.PORT || 4173), '127.0.0.1', () =>
    console.log('http://127.0.0.1:' + server.address().port)
  )
}
run().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
