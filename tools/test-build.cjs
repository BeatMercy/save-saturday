// Keep instrumentation out of the web and downloadable releases.
const path = require('node:path'),
  fs = require('node:fs')
const project = path.resolve(__dirname, '..'),
  root = path.join(project, '.qa')
fs.cpSync(path.join(project, 'dist'), root, { recursive: true })
const js = require('esbuild').buildSync({
  stdin: { contents: "import './src/app/main.js';import './tests/probe.js'", resolveDir: project },
  target: 'es2020',
  bundle: true,
  format: 'iife',
  write: false,
}).outputFiles[0].text
fs.writeFileSync(path.join(root, 'app.js'), js)
const file = path.join(root, 'game.html')
fs.writeFileSync(
  file,
  fs
    .readFileSync(file, 'utf8')
    .replace(
      /<!--APP-->[\s\S]*?<!--END-->/,
      () => '<script>' + js.replace(/<\/script/gi, '<\\/script') + '</script>'
    )
)
module.exports = root
