// Run with Node 18+ to build a portable offline page, no dependencies.
const fs=require('node:fs'),path=require('node:path')
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8')
const a=JSON.parse(read('atlas.json'))
a.embedded={}
for(const r of [...a.actors,a.enemies,a.effects]){
  a.embedded[r.file]='data:image/png;base64,'+fs.readFileSync(path.join(__dirname,r.file)).toString('base64')
}
const page=read('preview.html').replace('type="application/json">{}</script>',()=> 'type="application/json">'+JSON.stringify(a)+'</script>')
  .replace(/<script src="(stage|viewer).js"><\/script>/g,(_,k)=>'<script>\n'+read(k+'.js')+'\n</script>')
fs.writeFileSync(process.argv[2]||path.join(__dirname,'Sprites.html'),page)
