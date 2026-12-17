const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const source=fs.readFileSync(__dirname+'/model.js','utf8')
function game(){
 let seed=42
 const math=Object.create(Math);math.random=()=>((seed=seed*16807%2147483647)/2147483647)
 const c=vm.createContext({Math:math,localStorage:{getItem:()=>null,setItem:()=>{}}})
 vm.runInContext(source+'\nvar s=newRun();globalThis.profile=P;',c)
 return c
}
function advance(c,seconds){for(let t=0;t<seconds-1e-8;t+=.01)c.tick(c.s,Math.min(.01,seconds-t))}
function engage(c){
 const s=c.s;s.distance=s.foes[0].x-108
 s.foes.forEach((e,j)=>{e.x=s.distance+108+j*23;e.hp=e.max=10000;e.next=100})
 s.party.forEach(a=>a.nextBasic=100)
 s.hp=s.max/2
}
function blocks(c,q){c.s.queue=q;c.s.blockIds=q.map(()=>++c.s.blockSerial)}
const json=x=>JSON.parse(JSON.stringify(x))

test('clicks select at most three adjacent blocks, always including the clicked block',()=>{
 const c=game()
 for(let bits=0;bits<256;bits++){
  const q=Array.from({length:8},(_,i)=>(bits>>i)&1)
  for(let i=0;i<8;i++){
   const g=c.group(q,i)
   assert.ok(g.n>=1&&g.n<=3);assert.ok(g.start<=i&&i<g.start+g.n)
   assert.ok(q.slice(g.start,g.start+g.n).every(k=>k===q[i]))
  }
 }
 for(const i of [-1,8,NaN,1.5,undefined])assert.equal(c.group([0,0,1],i),null)
 assert.equal(c.group([0,0,1,0,0],0).n,2)
})
test('no block use means only basic attacks, even with auto upgrade purchased',()=>{
 const c=game();engage(c);c.profile.up.auto=10;c.s.party.forEach(a=>a.nextBasic=0)
 let basics=0
 for(let i=0;i<1200;i++){
  c.tick(c.s,.01)
  assert.ok(c.s.party.every(a=>a.kind!=='cast'))
  assert.ok(c.s.events.every(e=>e.kind!=='skill'))
  basics+=c.s.events.filter(e=>e.kind==='basic').length
 }
 assert.ok(basics>0);assert.equal(c.s.used,0);assert.equal(c.s.queue.length,8)
})
for(let k=0;k<4;k++)test('actor '+k+' alone casts a consumed chain; effects land at the hit frame once',()=>{
 const c=game();engage(c);blocks(c,[k,k,k,0,1,2,3])
 const hp=c.s.foes[0].hp,team=c.s.hp
 assert.equal(c.useBlock(c.s,1).n,3)
 assert.equal(c.s.foes[0].hp,hp);assert.equal(c.s.hp,team);assert.equal(c.s.shield,0)
 advance(c,.2)
 assert.equal(c.s.party[k].kind,'cast');assert.ok(c.s.party.filter(a=>a.k!==k).every(a=>a.kind!=='cast'))
 assert.equal(c.s.foes[0].hp,hp)
 advance(c,.17);assert.ok(c.s.foes[0].hp<hp)
 const damage=hp-c.s.foes[0].hp,shield=c.s.shield,healed=c.s.hp
 advance(c,.4);assert.equal(hp-c.s.foes[0].hp,damage)
 assert.equal(c.s.shield,shield);assert.equal(c.s.hp,healed)
 assert.equal(c.s.used,3);assert.equal(c.s.triple,1)
 if(k===1)assert.equal(shield,124)
 if(k===2)assert.equal(healed-team,145)
 if(k===3)assert.ok(c.s.foes[0].next>100)
})
test('four or more linked blocks leave the extra blocks; bridging does not auto-cast',()=>{
 const c=game();blocks(c,[0,0,0,0,0,1,0,0]);c.useBlock(c.s,0)
 assert.deepEqual(json(c.s.queue),[0,0,1,0,0]);assert.equal(c.s.used,3)
 c.useBlock(c.s,2);assert.deepEqual(json(c.s.queue),[0,0,0,0]);assert.equal(c.s.used,4)
 assert.equal(c.s.party[0].commands.length,1)
})
test('rapid taps preserve command count and reject a full actor queue without consuming',()=>{
 const c=game();engage(c)
 for(let i=0;i<3;i++){blocks(c,[0]);assert.ok(c.useBlock(c.s,0))}
 advance(c,.1);blocks(c,[0,0]);const used=c.s.used
 assert.equal(c.useBlock(c.s,0),undefined);assert.equal(c.s.used,used);assert.equal(c.s.queue.length,2)
 advance(c,2.5)
 assert.equal(c.s.foes[0].hp,10000-3*36);assert.equal(c.s.party[0].commands.length,0)
})
test('travel queues a skill; a target dying during windup preserves the paid command',()=>{
 const c=game();blocks(c,[0,0,0]);c.useBlock(c.s,0)
 advance(c,.2);assert.equal(c.s.party[0].kind,'idle');assert.equal(c.s.used,3)
 engage(c);advance(c,.1);assert.equal(c.s.party[0].kind,'cast')
 c.s.spawned=3;c.s.foes[0].hp=0;c.s.foes[0].deadAt=c.s.age
 c.s.foes.slice(1).forEach(e=>e.x+=200)
 advance(c,.7)
 assert.equal(c.s.party[0].commands.length,1);assert.equal(c.s.used,3)
 c.s.distance=c.targetOf(c.s).x-108;advance(c,.8)
 assert.equal(c.s.party[0].commands.length,0);assert.ok(c.targetOf(c.s).hp<10000)
})
test('refill preserves IDs, caps at eight, and draws all four owners from a balanced bag',()=>{
 const c=game();blocks(c,[]);c.s.max=c.s.hp=1e8
 const counts=[0,0,0,0],ids=new Set()
 for(let i=0;i<12;i++){
  while(!c.s.queue.length)c.tick(c.s,.1)
  counts[c.s.queue[0]]++;ids.add(c.s.blockIds[0]);blocks(c,[])
 }
 assert.deepEqual(counts,[3,3,3,3]);assert.equal(ids.size,12)
 advance(c,12);assert.equal(c.s.queue.length,8);assert.equal(c.s.blockIds.length,8)
})
test('auto mode consumes real blocks; turning it off stops all new skill commands',()=>{
 const c=game();engage(c);c.profile.up.auto=10;c.s.autoEnabled=true
 advance(c,2);assert.ok(c.s.used>0)
 c.s.autoEnabled=false;const used=c.s.used;advance(c,4)
 assert.equal(c.s.used,used);assert.ok(c.s.party.every(a=>a.kind!=='cast'&&a.commands.length===0))
})
test('enemy death appends packs without resetting world travel, cooldowns or other actors',()=>{
 const c=game();engage(c);c.s.cd=5;c.s.party[3].nextBasic=9
 const distance=c.s.distance,id=c.s.foes[1].id
 c.hurtEnemy(c.s,1e6,'basic',0,c.s.foes[0]);advance(c,.1)
 assert.ok(c.s.distance>=distance);assert.ok(c.s.distance-distance<=2.61)
 assert.ok(c.s.foes.some(e=>e.id===id));assert.equal(c.s.spawned,2)
 assert.ok(c.s.cd>4.8&&c.s.party[3].nextBasic>8.8)
 assert.ok(c.s.events.some(e=>e.kind==='basic'))
})
test('the complete route contains 39 foes; chapter transitions keep position and blocks',()=>{
 const c=game();let kills=0,lastDistance=0
 while(c.s.mode!=='win'){
  if(c.s.mode==='reward'){
   const before=c.s.distance,q=json(c.s.queue)
   c.continueRun();assert.equal(c.s.distance,before);assert.deepEqual(json(c.s.queue),q)
  }
  for(const e of c.living(c.s)){c.hurtEnemy(c.s,1e9,'basic',0,e);kills++}
  advance(c,.7)
  assert.ok(c.s.distance>=lastDistance);lastDistance=c.s.distance
 }
 assert.equal(kills,39);assert.equal(c.s.kills,39);assert.equal(c.profile.far,4)
})
test('reward, defeat, zero dt and invalid dt do not advance combat',()=>{
 const c=game()
 for(const mode of ['reward','lose','win']){
  c.s.mode=mode;const before=JSON.stringify(c.s);c.tick(c.s,.1)
  assert.equal(JSON.stringify(c.s),before);assert.equal(c.useBlock(c.s,0),undefined)
 }
 c.s.mode='play';const before=JSON.stringify(c.s)
 for(const dt of [0,-1,NaN,Infinity])c.tick(c.s,dt)
 assert.equal(JSON.stringify(c.s),before)
})
test('items do not create character casts',()=>{
 const c=game();engage(c);c.useItem(c.s,'deer');c.useItem(c.s,'flask');advance(c,.5)
 assert.ok(c.s.party.every(a=>a.kind!=='cast'));assert.equal(c.s.used,0)
})
