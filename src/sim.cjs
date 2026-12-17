// Balance simulator: runs full prestige loops headless and reports week cadence.
// Usage: node sim.cjs [loops]
const fs=require('fs'),vm=require('vm')
const LOOPS=+(process.argv[2]||8)
const sandbox={console,localStorage:{getItem:()=>null,setItem:()=>{}}}
const ctx=vm.createContext(sandbox)
vm.runInContext(fs.readFileSync(__dirname+'/model.js','utf8')+'\n;globalThis.s=null;globalThis.startGame=()=>{globalThis.s=newRun()};globalThis.PX=P;globalThis.GENS=GENS;globalThis.UPS=UPS;globalThis.CH=chapters;globalThis.dustGainQ=()=>dustGain();globalThis.totalGensQ=()=>totalGens();',ctx)
const P=ctx.PX
let shopT=0,clickT=0
function shop(){
 const s=ctx.s,c=ctx.CH[s.index],hpMul=Math.pow(1.65,P.loop),atkMul=Math.pow(1.35,P.loop)
 // Stardust: all-in might carries the exponential arms race.
 let guard0=0
 while(P.dust>P.pk.might+1&&guard0++<500)ctx.buyPerk('might')
 // Generators first: cheapest while it does not drain the purse.
 for(let k=0;k<5;k++){
  let pick=null
  for(const g of ctx.GENS){
   if(P.far<g.need)continue
   const cost=Math.ceil(g.cost*Math.pow(g.growth,P.gen[g.id]||0))
   if(cost<=P.gold*.6&&(!pick||cost<pick.cost))pick={g,cost}
  }
  if(!pick)break
  ctx.buyGen(pick.g.id)
 }
 // Battle needs: aim straight at the final boss of this week, survive ~12 hits of it.
 const boss=ctx.CH[3],needAtk=Math.max(s.atk,Math.ceil(boss.hp*hpMul/45/2.8))
 const needHP=Math.max(s.max,Math.ceil(boss.attack*atkMul*12))
 let guard=0
 while(s.atk<needAtk&&P.gold>=cost('atk')&&guard++<80)ctx.buyUp('atk')
 guard=0
 while(s.max<needHP&&P.gold>=cost('hp')&&guard++<80)ctx.buyUp('hp')
 // Blocks are a real damage source: pow gets a quarter of the purse.
 if(!P.up.auto&&P.gold>=cost('auto'))ctx.buyUp('auto')
 guard=0
 while(P.gold>=cost('pow')&&P.gold>=cost('atk')*1.2&&guard++<20)ctx.buyUp('pow')
 if(P.gold>=cost('income'))ctx.buyUp('income')
 function cost(id){const u=ctx.UPS.find(x=>x.id===id);return Math.round(u.base*Math.pow(u.growth,P.up[id]||0))}
}
function week(){
 ctx.s=ctx.newRun()
 let t=0
 while(t<2700){
  const s=ctx.s
  if(s.mode==='play'){
   s.autoEnabled=!!P.up.auto
   ctx.tick(s,.1)
   if(s.hp<s.max*.45)ctx.useItem(s,'flask')
   ctx.useItem(s,'deer')
   if(!P.up.auto){clickT+=.1;if(clickT>=.45){clickT=0;ctx.autoPlay(s)}}
  }else if(s.mode==='reward')ctx.continueRun()
  else if(s.mode==='win')return {t,win:true}
  else if(s.mode==='lose')ctx.s=ctx.newRun()
  shopT+=.1
  if(shopT>=1){shopT=0;shop()}
  t+=.1
 }
 return {t,win:false}
}
console.log('周次  用时(分) 转生星尘  攻击    生命    生产器  分钟/秒  本周累计')
for(let w=1;w<=LOOPS;w++){
 const r=week()
 const s=ctx.s
 const mins=(r.t/60).toFixed(1).padStart(5)
 const dust=String(ctx.dustGainQ()).padStart(4)
 const atk=String(Math.round(r.win?s.atk:s.atk)).padStart(6)
 const hp=String(Math.round(s.max)).padStart(7)
 const gens=String(ctx.totalGensQ()).padStart(4)
 const inc=ctx.incomeOf().toFixed(1).padStart(7)
 const earned=ctx.fmt(P.earned).padStart(7)
 console.log((w+'').padStart(2)+'  '+mins+'   '+dust+'   '+atk+' '+hp+' '+gens+'  '+inc+'  '+earned+(r.win?'':'  ✗超时未通关'))
 if(!r.win){
  const s=ctx.s,c=ctx.CH[s.index],hpMul2=Math.pow(1.65,P.loop),atkMul2=Math.pow(1.35,P.loop)
  console.log('  诊断: 章节='+s.index+' wave='+s.wave+' might='+P.pk.might+' 星尘余='+ctx.fmt(P.dust)+' atkLv='+P.up.atk+' hpLv='+P.up.hp+' powLv='+P.up.pow+' gold='+ctx.fmt(P.gold))
  console.log('  诊断: 敌HP='+ctx.fmt(c.hp*hpMul2)+' 敌攻='+Math.round(c.attack*atkMul2)+' 需atk='+Math.ceil(c.hp*hpMul2/35/2.2)+' 需hp='+Math.ceil(c.attack*atkMul2*12)+' 实hp='+Math.round(s.hp)+'/'+Math.round(s.max)+' 本周击杀='+s.kills)
  console.log('  原始: foe='+s.foe+' nextHit='+s.nextHit+' nextEnemy='+s.nextEnemy+' walk='+s.walk+' knockout='+s.knockout+' mode='+s.mode+' foeMax='+s.foeMax+' shield='+s.shield)
  break
 }
 if(w<LOOPS)ctx.nextLoop()
}
