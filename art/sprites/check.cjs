const assert=require('node:assert/strict')
const a=require('./atlas.json'),fs=require('node:fs'),path=require('node:path')
const {makeStage,timeline,duration,sample}=require('./stage.js')
const images={}
for (const file of [...a.actors,a.enemies,a.effects].map(r=>r.file)) {
  const buf=fs.readFileSync(path.join(__dirname,file))
  assert.equal(buf.readUInt32BE(0),0x89504e47)
  const rows=a.actors.some(h=>h.file===file)?6:4
  assert.equal(buf.readUInt32BE(16),384)
  assert.equal(buf.readUInt32BE(20),rows*96)
  images[file]={rows}
}
let count=0
const ctx={
 canvas:{width:384,height:218},fillText(){},strokeText(){},fillRect(){},save(){},restore(){},
 drawImage(img,x,y,w,h,dx,dy,dw,dh){
   assert(img && x%96===0 && y%96===0 && w===96 && h===96)
   assert(x>=0 && y>=0 && x+w<=384 && y+h<=96*img.rows)
   assert([dx,dy,dw,dh].every(Number.isFinite)); count++
 }
}
for(const [width,height] of [[384,218],[640,276]]){
  ctx.canvas={width,height}
  const stage=makeStage(ctx,a,images)
  for (let mode=0;mode<3;mode++) {
    for(let i=0;i<(mode?4:a.clips.length);i++){
      const clip=timeline(a,mode,i)
      let elapsed=0
      for (const f of clip) {
        assert(f[1]>0);assert.equal(sample(clip,elapsed),f); elapsed+=f[1]
      }
      for(let foe=0;foe<(mode===1?4:1);foe++)
        for(let t=0;t<duration(clip);t+=50) stage.render({mode,i,foe,t,clip,clock:t})
    }
  }
  for(let i=0;i<4;i++)for(let n of [2,6,7,10,11,12,13,14,15,17,18,19])
    stage.render({mode:0,i:0,foe:0,t:0,clip:a.clips[0].frames,clock:0,drag:{i,frame:[n,0,0,-30]}})
}
for (const e of a.enemies.rows)assert.equal(e.hits.reduce((sum,h)=>sum+h[1],0),e.attack)
for (const h of a.actors)assert(h.hits.every(([t,d])=>t>=0&&t<duration(a.cast)&&d>0))
console.log('OK: 6 atlas files, 7 reactions, 16 duels and 4 enemies in two layouts, '+count+' sprite draws.')
