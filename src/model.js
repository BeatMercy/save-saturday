// The combat model advances on simulation time only.
const chapters=[
 {time:'08:30',title:'清晨',place:'海风道口',creature:'雾团',hp:188,count:2,attack:19,pace:2.5},
 {time:'14:10',title:'午后',place:'落潮海湾',creature:'晚霞灵',hp:270,count:2,attack:29,pace:2.2},
 {time:'19:40',title:'夜晚',place:'灯塔前站',creature:'巡夜者',hp:830,count:1,attack:45,pace:2.15},
 {time:'23:59',title:'深夜',place:'最后一班车',creature:'噬时之枭',hp:1380,count:1,attack:58,pace:1.98}
]
const supports=[
 {key:'fire',name:'流火',type:'伤害',info:'灼烧当前敌人',data:[36,95,196]},
 {key:'shield',name:'月盾',type:'护盾',info:'抵挡接下来的伤害',data:[25,64,124]},
 {key:'leaf',name:'新芽',type:'回复',info:'恢复家彤的生命',data:[27,72,145]}
]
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
 if(i<0||i>=q.length)return null
 const k=q[i]
 let a=i,b=i
 while(q[a-1]===k)a--
 while(q[b+1]===k)b++
 return {k,start:Math.max(a,Math.min(i-1,b-2)),n:Math.min(3,b-a+1)}
}
function newRun(){
 P.runs++;save()
 const hp=Math.round((420+36*up('hp'))*mightMul()),power=(1+.12*up('pow'))*mightMul()
 const s={mode:'play',age:0,max:hp,hp,atk:Math.round((15+3*up('atk'))*mightMul()),shield:0,rate:rateOf(up('rate')),fill:0,power:[power,power,power],
  cool:coolOf(up('cool')),cd:0,potions:2,index:0,wave:0,kills:0,used:0,triple:0,queue:[0,0,0,1,1,2,0,2],bag:[],events:[],travel:0,autot:0,buyt:0}
 spawn(s);return s
}
function spawn(s){
 const m=chapters[s.index],foeMul=Math.pow(1.65,P.loop),atkMul=Math.pow(1.35,P.loop)
 s.foe=Math.round(m.hp*foeMul);s.foeMax=s.foe;s.walk=1.35;s.nextHit=.18;s.nextEnemy=m.pace;s.knockout=0;s.action=0;s.hurt=0;s.flash=0;s.events=[]
}
function value(s,k,n){return Math.round(supports[k].data[n-1]*s.power[k])}
function heal(s,num){
 const amount=Math.min(num,s.max-s.hp);s.hp+=amount;return amount
}
function hurtEnemy(s,amt,kind){
 const dmg=Math.min(amt,s.foe)
 s.foe-=dmg;s.flash=.24;s.action=.44
 s.events.push({kind,amt:dmg,at:s.age})
 if(s.foe<=0){s.knockout=.76;s.kills++;gain(s.foeMax/7+2*s.index+P.loop*2)}
}
function playable(s){return s.mode==='play'&&s.knockout<=0}
function useBlock(s,i){
 if(!playable(s))return
 const pair=group(s.queue,i)
 if(!pair)return
 const {k,start,n}=pair
 s.queue.splice(start,n);s.used+=n;gain(n)
 if(n===3)s.triple++
 const amount=value(s,k,n);let actual=amount
 if(k===0)hurtEnemy(s,amount,'fire')
 else{
  if(k===1){actual=Math.min(amount,220-s.shield);s.shield+=actual}
  if(k===2)actual=heal(s,amount)
  s.events.push({kind:supports[k].key,amt:actual,at:s.age});s.action=.42
 }
 return {k,n,actual}
}
function autoPlay(s){
 const want=s.hp<s.max*.55?2:s.shield<30?1:0
 let best=null
 for(let i=0;i<s.queue.length;i++){
  const g=group(s.queue,i);if(!g)continue
  const score=g.n+(g.k===want?4:0)
  if(!best||score>best.score)best={g,score}
 }
 if(best)useBlock(s,best.g.start)
}
function useItem(s,type){
 if(!playable(s))return
 if(type==='deer'&&s.cd<=0){
  const hit=128+Math.round(s.atk*1.5)
  hurtEnemy(s,hit,'deer');s.cd=s.cool
  return '鹿灵降临　伤害 '+hit
 }
 if(type==='flask'&&s.potions>0&&s.hp<s.max){
  let a=heal(s,150+Math.round(s.max*.08));s.potions--;s.events.push({kind:'leaf',amt:a,at:s.age})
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
  else if(id==='pow'){const p=(1+.12*up('pow'))*mightMul();s.power=[p,p,p]}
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
  const p2=(1+.12*up('pow'))*mightMul();s.power=[p2,p2,p2]
  const before=s.max;s.max=Math.round((420+36*up('hp'))*mightMul());heal(s,s.max-before)
 }
 return true
}
function continueRun(){
 if(!s||s.mode!=='reward')return
 s.index++;s.wave=0;heal(s,45);s.potions=Math.min(5,s.potions+1);s.mode='play';spawn(s);save()
}
// Prestige: embrace Saturday, reset the week, keep stardust and its perks.
function nextLoop(){
 P.dust+=dustGain();P.loop++;P.wins++;P.far=4
 const seed=200*upk('seed')
 P.gold=seed;P.earned=seed;P.gen=fresh().gen;P.up=fresh().up
 save();startGame()
}
function tick(s,dt){
 if(s.mode!=='play')return
 s.age+=dt
 gain(dt*incomeOf())
 s.events=s.events.filter(e=>s.age-e.at<.86)
 for(let k of ['action','hurt','flash','cd'])s[k]=Math.max(0,s[k]-dt)
 if(up('auto')){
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
 if(s.queue.length<8){
  s.fill+=dt
  if(s.fill>=s.rate){
   s.fill=0
   if(!s.bag.length)s.bag=shuffled([0,0,0,0,0,1,1,1,2,2])
   s.queue.push(s.bag.pop())
  }
 }else s.fill=0
 const m=chapters[s.index]
 if(s.knockout>0){
  s.knockout-=dt
  if(s.knockout<=0){
   if(s.wave+1<m.count){s.wave++;spawn(s)}
   else if(s.index===chapters.length-1){s.mode='win';P.wins++;P.far=4;save()}
   else{P.far=Math.max(P.far,s.index+1);s.mode='reward'}
  }
  return
 }
 if(s.walk>0){s.walk=Math.max(0,s.walk-dt);s.travel+=dt;return}
 s.nextHit-=dt;s.nextEnemy-=dt
 if(s.nextHit<=0){s.nextHit=.98;hurtEnemy(s,s.atk,'auto')}
 if(s.foe>0&&s.nextEnemy<=0){
  s.nextEnemy=m.pace
  let dmg=Math.round(m.attack*Math.pow(1.35,P.loop)+(s.index===3&&s.foe<s.foeMax*.38?15:0))
  let absorbed=Math.min(s.shield,dmg)
  s.shield-=absorbed;dmg-=absorbed;s.hp=Math.max(0,s.hp-dmg);s.hurt=.28
  s.events.push({kind:'enemy',amt:dmg,at:s.age})
  if(s.hp===0){s.mode='lose';save()}
 }
}
const offlineGained=offlineGain()
