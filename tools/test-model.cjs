// Give each simulation an isolated profile without shipping test globals.
const root = require('node:path').resolve(__dirname, '..')
const modules = ['levels', 'characters', 'profile', 'battle']
const entry = modules.map((name) => 'import * as ' + name + " from './src/core/" + name + ".js'").join('\n')
module.exports = require('esbuild').buildSync({
  stdin: { contents: entry + '\nObject.assign(globalThis,' + modules.join(',') + ')', resolveDir: root },
  bundle: true,
  format: 'iife',
  write: false,
}).outputFiles[0].text
