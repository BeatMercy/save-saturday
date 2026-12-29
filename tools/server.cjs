const fs = require('node:fs'),
  path = require('node:path'),
  http = require('node:http')
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.moc3': 'application/octet-stream',
}
module.exports = (root) =>
  http.createServer((req, res) => {
    const file = req.url.split('?')[0].slice(1) || 'index.html'
    const kind = mime[path.extname(file)]
    if (!kind || !/^(assets\/)?[\w.-]+$/.test(file)) {
      res.writeHead(404)
      res.end()
      return
    }
    const stream = fs.createReadStream(path.join(root, file))
    stream.on('error', () => {
      res.writeHead(404)
      res.end()
    })
    stream.on('open', () => {
      res.writeHead(200, { 'Content-Type': kind, 'Cache-Control': 'no-store' })
      stream.pipe(res)
    })
  })
