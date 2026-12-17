// The combat model advances on simulation time only.
const chapters=[
 {time:'08:30',title:'清晨',place:'海风道口',creature:'雾团',hp:188,count:3,attack:19,pace:2.5},
 {time:'14:10',title:'午后',place:'落潮海湾',creature:'晚霞灵',hp:270,count:3,attack:29,pace:2.2},
 {time:'19:40',title:'夜晚',place:'灯塔前站',creature:'巡夜者',hp:830,count:3,attack:45,pace:2.15},
 {time:'23:59',title:'深夜',place:'最后一班车',creature:'噬时之枭',hp:1380,count:2,attack:58,pace:1.98}
]
// Each block belongs to exactly one actor. Portrait/effect rows match atlas.json.
const supports=[
 {key:'fire',actor:'feini',owner:'菲妮',row:0,x:32,color:'#ffba8a',name:'风邮双投',type:'伤害',info:'羽信攻击；三消穿透前方三敌',data:[36,90,180],basic:.27},
 {key:'shield',actor:'jiatong',owner:'家彤',row:1,x:68,color:'#9cdaee',name:'鹿角庭院',type:'护盾',info:'伤害并护盾；三消强化护盾',data:[25,64,124],basic:.27},
 {key:'leaf',actor:'xina',owner:'希娜',row:3,x:14,color:'#b1e4b9',name:'绣球抱抱',type:'回复',info:'伤害并治疗；溢出治疗转为护盾',data:[27,72,145],basic:.18},
 {key:'gem',actor:'miya',owner:'米娅',row:2,x:50,color:'#d2b5ff',name:'借走一秒',type:'延时',info:'猫爪连击；三消推迟敌人攻击',data:[32,84,165],basic:.28}
]
const BLOCK_LIMIT=8,CAST_DURATION=.72,CAST_HIT=.34,BASIC_DURATION=.28,BASIC_HIT=.14
const FRONT_X=68,ENGAGE_X=108,MOVE_SPEED=26,SKILL_QUEUE_LIMIT=3
// Idle upgrades: repeatable purchases kept in the persistent profile.
const rateOf=l=>Math.max(.5,.92-.045*l),coolOf=l=>Math.max(6,13-.6*l),autoOf=l=>Math.max(.6,2.4-.18*l)
const UPS=[
 {id:'atk',name:'破晓',icon:'gem',tip:'自动攻击',base:8,growth:1.28,max:999,now:l=>'攻击 '+Math.round((15+3*l)*mightMul()),next:()=>'攻击 +3'},
 {id:'hp',name:'晨露',icon:'flask',tip:'生命上限',base:8,growth:1.28,max:999,now:l=>'生命 '+Math.round((420+36*l)*mightMul()),next:()=>'上限 +36 并恢复'},
 {id:'pow',name:'共鸣',icon:'fire',tip:'方块威力',base:14,growth:1.38,max:999,now:l=>'威力 ×'+((1+.12*l)*mightMul()).toFixed(2),next:()=>'威力 +12%'},
 {id:'rate',name:'时砂',icon:'leaf',tip:'方块补充',base:15,growth:1.42,max:9,now:l=>'间隔 '+rateOf(l).toFixed(2)+' 秒',next:()=>'间隔 −0.045 秒'},
 {id:'cool',name:'鹿铃',icon:'deer',tip:'鹿灵冷却',base:18,growth:1.5,max:11,now:l=>'冷却 '+coolOf(l).toFixed(1)+' 秒',next:()=>'冷却 −0.6 秒'},
 {id:'auto',name:'鹿影',icon:'deer',tip:'自动消除',base:45,growth:1.62,max:10,now:l=>l?'间隔 '+autoOf(l).toFixed(2)+' 秒':'未解锁',next:l=>l?'间隔 −0.18 秒':'解锁自动消除'},
 {id:'income',name:'回响',icon:'shield',tip:'分钟收益',base:25,growth:1.42,max:50,now:l=>'+'+(15*l)+'%',next:()=>'收益 +15%'}
]
// Generators: the idle economy that turns time into minutes.
const GENS=[
 {id:'bell',name:'道口的铃声',icon:'deer',tip:'海风道口',cost:15,growth:1.15,out:.2,need:0},
 {id:'shell',name:'退潮的贝壳',icon:'leaf',tip:'落潮海湾',cost:120,growth:1.15,out:1.5,need:1},
 {id:'light',name:'灯塔的光',icon:'shield',tip:'灯塔前站',cost:1100,growth:1.16,out:12,need:2},
 {id:'ticket',name:'回程车票',icon:'gem',tip:'最后一班车',cost:13000,growth:1.17,out:90,need:3},
 {id:'dawn',name:'日出的约定',icon:'fire',tip:'土曜日',cost:160000,growth:1.18,out:700,need:4}
]
// Prestige perks paid with stardust; they survive the reset of a week.
const PERKS=[
 {id:'gain',name:'回响之光',icon:'shield',tip:'全局分钟收益',info:'+4% / 级',max:999},
 {id:'might',name:'尘之剑',icon:'fire',tip:'攻击、生命与方块威力',info:'+5% / 级',max:999},
 {id:'seed',name:'星尘种子',icon:'flask',tip:'转生后开局分钟',info:'+200 / 级',max:50},
 {id:'offline',name:'灯塔守望',icon:'leaf',tip:'离线收益效率',info:'+10% / 级',max:5},
 {id:'autobuy',name:'自动补货',icon:'gem',tip:'每秒自动购买最便宜的生产器',info:'一次性解锁',max:1}
]
const SKEY='save-saturday-idle-v2'
const fresh=()=>({gold:0,earned:0,loop:0,wins:0,runs:0,far:0,dust:0,t:0,
 up:{atk:0,hp:0,pow:0,rate:0,cool:0,auto:0,income:0},
 gen:{bell:0,shell:0,light:0,ticket:0,dawn:0},
 pk:{gain:0,might:0,seed:0,offline:0,autobuy:0}})
let P=fresh()
try{
 const raw=localStorage.getItem(SKEY)
 if(raw){
  const d=JSON.parse(raw)
  if(d&&d.gen)P=Object.assign(fresh(),d,{up:Object.assign(fresh().up,d.up),gen:Object.assign(fresh().gen,d.gen),pk:Object.assign(fresh().pk,d.pk)})
 }else{
  const o=JSON.parse(localStorage.getItem('save-saturday-idle-v1'))
  if(o&&o.up)P=Object.assign(fresh(),{gold:o.gold||0,earned:o.gold||0,loop:o.loop||0,wins:o.wins||0,runs:o.runs||0,up:Object.assign(fresh().up,o.up)})
 }
}catch{}
function save(){P.t=Date.now();try{localStorage.setItem(SKEY,JSON.stringify(P))}catch{}}
function gain(n){P.gold+=n;P.earned+=n}
const up=id=>P.up[id]||0,upk=id=>P.pk[id]||0
const mightMul=()=>1+.05*upk('might')
function incomeOf(){
 const m=(1+.15*up('income'))*(1+.3*Math.min(P.far,4))*(1+.04*upk('gain'))
 return (2+GENS.reduce((a,g)=>a+(P.gen[g.id]||0)*g.out,0))*m
}
function offlineGain(){
 const dt=(Date.now()-(P.t||Date.now()))/1000
 if(dt<90||P.earned<=0)return 0
 const amount=Math.min(dt,8*3600)*incomeOf()*(.5+.1*upk('offline'))
 gain(amount);return amount
}
const trim=v=>''+(Math.round(v*10)/10)
function fmt(n){n=Math.floor(n)
 if(n>=1e20)return trim(n/1e20)+'垓'
 if(n>=1e16)return trim(n/1e16)+'京'
 if(n>=1e12)return trim(n/1e12)+'兆'
 if(n>=1e8)return trim(n/1e8)+'亿'
 if(n>=1e4)return trim(n/1e4)+'万'
 return ''+n
}
const fmtF=v=>v<10?trim(v):fmt(v)
const genCost=g=>Math.ceil(g.cost*Math.pow(g.growth,P.gen[g.id]||0))
const perkCost=p=>p.id==='autobuy'?8:upk(p.id)+1
const dustGain=()=>Math.floor(2*Math.pow(P.earned/500,.55))+2
const totalGens=()=>GENS.reduce((a,g)=>a+(P.gen[g.id]||0),0)
function group(q,i){
 if(!Number.isInteger(i)||i<0||i>=q.length)return null
 const k=q[i]
 let a=i,b=i
 while(q[a-1]===k)a--
 while(q[b+1]===k)b++
 return {k,start:Math.max(a,Math.min(i-1,b-2)),n:Math.min(3,b-a+1)}
}
function newRun(){
 P.runs++;save()
 const hp=Math.round((420+36*up('hp'))*mightMul()),power=(1+.12*up('pow'))*mightMul()
 const s={mode:'play',age:0,max:hp,hp,atk:Math.round((15+3*up('atk'))*mightMul()),shield:0,rate:rateOf(up('rate')),fill:0,power:supports.map(()=>power),
  cool:coolOf(up('cool')),cd:0,potions:2,index:0,wave:0,kills:0,used:0,triple:0,queue:[0,0,0,1,1,2,3,3],blockIds:[1,2,3,4,5,6,7,8],blockSerial:8,bag:[],events:[],travel:0,autot:0,buyt:0,
  distance:0,moving:false,foes:[],foeSerial:0,spawned:0,chapterKills:0,clearTime:0,autoEnabled:false,blockEvent:0,lastBlock:null,
  party:supports.map((_,k)=>({k,kind:'idle',at:0,duration:0,nextBasic:.2+k*.19,commands:[],command:null,hit:false,hurt:0}))}
 spawn(s);return s
}
function living(s){return s.foes.filter(e=>e.hp>0)}
function targetOf(s){return living(s)[0]||null}
function inRange(s){const e=targetOf(s);return !!e&&e.x-s.distance<=ENGAGE_X+.1}
function syncTarget(s){
 const e=targetOf(s)
 s.foe=e?e.hp:0;s.foeMax=e?e.max:0;s.nextEnemy=e?e.next:99
 s.walk=s.moving?1:0;s.knockout=0
}
// Append a pack in world space. Never reset camera, party, cooldowns or effects.
function spawn(s){
 const m=chapters[s.index],foeMul=Math.pow(1.65,P.loop)
 const boss=s.index===3&&s.spawned===m.count-1
 const count=boss?3:s.index===1||s.index===2?4:3
 const tail=s.foes.reduce((x,e)=>Math.max(x,e.x),s.distance+126)
 for(let j=0;j<count;j++){
  const elite=s.index===2&&j===count-1
  const type=boss&&j===count-1?3:elite?2:Math.min(s.index,1)
  const base=boss&&type===3?m.hp:elite?m.hp*.58:(s.index<2?m.hp:270)*.32
  const max=Math.round(base*foeMul*(1+.08*s.spawned))
  s.foes.push({id:++s.foeSerial,type,hp:max,max,x:tail+34+j*25,pack:s.spawned,
   attack:Math.round((type>=2?chapters[type].attack:chapters[type].attack*.58)*Math.pow(1.35,P.loop)),pace:chapters[type].pace,
   next:1.25+j*.35,flash:0,attackAnim:0,deadAt:null})
 }
 s.spawned++;syncTarget(s)
}
function value(s,k,n){return Math.round(supports[k].data[n-1]*s.power[k])}
function heal(s,num){
 const amount=Math.min(num,s.max-s.hp);s.hp+=amount;return amount
}
function hurtEnemy(s,amt,kind,k=0,foe=targetOf(s),n=1){
 if(!foe||foe.hp<=0)return 0
 const dmg=Math.min(Math.max(0,Math.round(amt)),foe.hp)
 foe.hp-=dmg;foe.flash=.18
 s.events.push({kind,amt:dmg,at:s.age,k,n,x:foe.x,targetId:foe.id})
 if(foe.hp===0){foe.deadAt=s.age;s.kills++;s.chapterKills++;gain(foe.max/7+2*s.index+P.loop*2)}
 syncTarget(s);return dmg
}
function playable(s){return !!s&&s.mode==='play'}
function pendingSkills(a){return a.commands.length+(a.kind==='cast'&&!a.hit?1:0)}
function useBlock(s,i){
 if(!playable(s))return
 const pair=group(s.queue,i)
 if(!pair)return
 const {k,start,n}=pair
 const actor=s.party[k]
 if(pendingSkills(actor)>=SKILL_QUEUE_LIMIT)return
 const ids=s.blockIds.splice(start,n)
 s.queue.splice(start,n);s.used+=n;gain(n)
 if(n===3)s.triple++
 const command={k,n,amount:value(s,k,n)}
 actor.commands.push(command)
 s.lastBlock={k,n,ids,start,at:s.age,serial:++s.blockEvent}
 return {k,n,actual:command.amount,queued:true}
}
function autoPlay(s){
 const want=s.hp<s.max*.55?2:s.shield<30?1:0
 let best=null
 for(let i=0;i<s.queue.length;i++){
  const g=group(s.queue,i);if(!g||pendingSkills(s.party[g.k])>=SKILL_QUEUE_LIMIT)continue
  const score=g.n*2+(g.k===want?2:0)
  if(!best||score>best.score)best={g,score}
 }
 if(best)useBlock(s,best.g.start)
}
function useItem(s,type){
 if(!playable(s))return
 if(type==='deer'&&s.cd<=0){
  const hit=128+Math.round(s.atk*1.5)
  if(!inRange(s))return
  // Item effects never put an actor into the cast state.
  hurtEnemy(s,hit,'deer',1);s.cd=s.cool
  return '鹿灵降临　伤害 '+hit
 }
 if(type==='flask'&&s.potions>0&&s.hp<s.max){
  let a=heal(s,150+Math.round(s.max*.08));s.potions--;s.events.push({kind:'heal',amt:a,at:s.age,k:2})
  return '林间药剂　生命 +'+a
 }
}
function shuffled(a){
 for(let j=a.length-1;j>0;j--){let i=Math.floor(Math.random()*(j+1));[a[j],a[i]]=[a[i],a[j]]}
 return a
}
function buyUp(id){
 const u=UPS.find(x=>x.id===id);if(!u)return false
 const l=up(id);if(l>=u.max)return false
 const cost=Math.round(u.base*Math.pow(u.growth,l))
 if(P.gold<cost)return false
 P.gold-=cost;P.up[id]=l+1;save()
 if(s){
  if(id==='atk')s.atk=Math.round((15+3*up('atk'))*mightMul())
  else if(id==='hp'){const before=s.max;s.max=Math.round((420+36*up('hp'))*mightMul());heal(s,s.max-before)}
  else if(id==='pow'){const p=(1+.12*up('pow'))*mightMul();s.power=supports.map(()=>p)}
  else if(id==='rate')s.rate=rateOf(up('rate'))
  else if(id==='cool')s.cool=coolOf(up('cool'))
 }
 return true
}
function buyGen(id){
 const g=GENS.find(x=>x.id===id);if(!g)return false
 if(P.far<g.need)return false
 const c=genCost(g);if(P.gold<c)return false
 P.gold-=c;P.gen[g.id]=(P.gen[g.id]||0)+1;save();return true
}
function buyPerk(id){
 const p=PERKS.find(x=>x.id===id);if(!p)return false
 const l=upk(id);if(l>=p.max)return false
 const c=perkCost(p);if(P.dust<c)return false
 P.dust-=c;P.pk[id]=l+1;save()
 if(s&&id==='might'){
  s.atk=Math.round((15+3*up('atk'))*mightMul())
  const p2=(1+.12*up('pow'))*mightMul();s.power=supports.map(()=>p2)
  const before=s.max;s.max=Math.round((420+36*up('hp'))*mightMul());heal(s,s.max-before)
 }
 return true
}
function continueRun(){
 if(!s||s.mode!=='reward')return
 s.index++;s.wave=0;s.spawned=0;s.chapterKills=0;s.clearTime=0;heal(s,45);s.potions=Math.min(5,s.potions+1);s.mode='play';spawn(s);save()
}
// Prestige: embrace Saturday, reset the week, keep stardust and its perks.
function nextLoop(){
 P.dust+=dustGain();P.loop++;P.wins++;P.far=4
 const seed=200*upk('seed')
 P.gold=seed;P.earned=seed;P.gen=fresh().gen;P.up=fresh().up
 save();startGame()
}
function startAction(s,a,kind,command=null){
 a.kind=kind;a.at=s.age;a.duration=kind==='cast'?CAST_DURATION:BASIC_DURATION;a.command=command;a.hit=false
}
function resolveSkill(s,a){
 const {k,n,amount}=a.command
 const targets=living(s).filter(e=>e.x-s.distance<185).slice(0,n===3?3:1)
 const primary=targets[0]
 let actual=0
 if(k===0||k===3){
  targets.forEach((e,j)=>{actual+=hurtEnemy(s,amount*(j?.55:1),supports[k].key,k,e,n)})
  if(k===3&&n===3)targets.forEach(e=>{if(e.hp>0)e.next+=e.type===3?.5:1})
 }else{
  hurtEnemy(s,amount*.55,supports[k].key,k,primary,n)
  if(k===1){actual=Math.min(amount,220-s.shield);s.shield+=actual}
  else{
   actual=heal(s,amount)
   s.shield=Math.min(220,s.shield+amount-actual)
  }
  s.events.push({kind:k===1?'guard':'heal',amt:actual,at:s.age,k,n})
 }
 s.events.push({kind:'skill',amt:actual,at:s.age,k,n,x:primary.x})
}
function tickParty(s,dt){
 for(const a of s.party){
  a.hurt=Math.max(0,a.hurt-dt);a.nextBasic=Math.max(0,a.nextBasic-dt)
  if(a.kind==='cast'||a.kind==='basic'){
   const elapsed=s.age-a.at,hitAt=a.kind==='cast'?CAST_HIT:BASIC_HIT
   if(!a.hit&&elapsed>=hitAt){
    if(inRange(s)){
     if(a.kind==='cast')resolveSkill(s,a)
     else hurtEnemy(s,Math.max(1,s.atk*supports[a.k].basic),'basic',a.k)
    }else if(a.command){
     // The target died during the windup: carry this paid command forward.
     a.commands.unshift(a.command)
    }
    a.hit=true
   }
   if(elapsed<a.duration)continue
   a.kind='idle';a.command=null
  }
  if(!inRange(s))continue
  if(a.commands.length)startAction(s,a,'cast',a.commands.shift())
  else if(a.nextBasic<=0){startAction(s,a,'basic');a.nextBasic=1.08}
 }
}
function tick(s,dt){
 if(s.mode!=='play'||!Number.isFinite(dt)||dt<=0)return
 dt=Math.min(dt,.1)
 s.age+=dt
 gain(dt*incomeOf())
 s.events=s.events.filter(e=>s.age-e.at<.86)
 s.cd=Math.max(0,s.cd-dt)
 if(up('auto')&&s.autoEnabled){
  s.autot+=dt
  if(s.autot>=autoOf(up('auto'))){s.autot=0;autoPlay(s)}
 }
 s.buyt+=dt
 if(upk('autobuy')&&s.buyt>=1){
  s.buyt=0
  let pick=null
  for(const g of GENS){
   if(P.far<g.need)continue
   const c=genCost(g)
   if(P.gold>=c&&(!pick||c<pick.c))pick={g,c}
  }
  if(pick){P.gold-=pick.c;P.gen[pick.g.id]++}
 }
 if(s.queue.length<BLOCK_LIMIT){
  s.fill+=dt
  if(s.fill>=s.rate){
   s.fill-=s.rate
   if(!s.bag.length)s.bag=shuffled([0,0,0,1,1,1,2,2,2,3,3,3])
   s.queue.push(s.bag.pop())
   s.blockIds.push(++s.blockSerial)
  }
 }else s.fill=0
 const m=chapters[s.index]
 s.foes=s.foes.filter(e=>e.hp>0||s.age-e.deadAt<.6)
 if(living(s).length<=2&&s.spawned<m.count)spawn(s)
 const target=targetOf(s)
 s.moving=!!target&&target.x-s.distance>ENGAGE_X+.1
 if(s.moving){
  const step=Math.min(MOVE_SPEED*dt,target.x-s.distance-ENGAGE_X)
  s.distance+=step;s.travel+=step/MOVE_SPEED
 }
 if(target)s.wave=target.pack
 living(s).forEach((e,j)=>{
  const stop=s.distance+ENGAGE_X+j*23
  if(e.x>stop&&e.x-s.distance<205)e.x=Math.max(stop,e.x-10*dt)
 })
 tickParty(s,dt)
 for(const e of s.foes){
  e.flash=Math.max(0,e.flash-dt);e.attackAnim=Math.max(0,e.attackAnim-dt)
  if(e.hp<=0||e.x-s.distance>138)continue
  e.next-=dt
  if(e.next>0)continue
  e.next=e.pace;e.attackAnim=.24
  let dmg=e.attack+(e.type===3&&e.hp<e.max*.38?15:0)
  const absorbed=Math.min(s.shield,dmg)
  s.shield-=absorbed;dmg-=absorbed;s.hp=Math.max(0,s.hp-dmg);s.party[1].hurt=.2
  s.events.push({kind:'enemy',amt:dmg,at:s.age,k:1,x:e.x})
  if(s.hp===0){s.mode='lose';save();break}
 }
 syncTarget(s)
 if(!targetOf(s)&&s.spawned===m.count&&s.mode==='play'){
  s.clearTime+=dt;s.moving=false
  if(s.clearTime>=.65){
   if(s.index===chapters.length-1){s.mode='win';P.far=4}
   else{P.far=Math.max(P.far,s.index+1);s.mode='reward'}
   save()
  }
 }else s.clearTime=0
}
const offlineGained=offlineGain()
