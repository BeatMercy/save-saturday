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
const relics=[
 ['燎原','流火造成的伤害增加 50%。','fire',s=>{s.power[0]+=.5}],
 ['潮汐','月盾的护盾值增加 60%。','shield',s=>{s.power[1]+=.6}],
 ['林间露','新芽的治疗量增加 60%。','leaf',s=>{s.power[2]+=.6}],
 ['星屑','自动攻击的伤害提高 9 点。','gem',s=>{s.atk+=9}],
 ['春雨','生命上限增加 100，立即恢复 130 点。','flask',s=>{s.max+=100;s.hp=Math.min(s.max,s.hp+130)}],
 ['鹿的祝福','方块补充间隔缩短至 0.68 秒。','deer',s=>{s.rate=.68}],
 ['共鸣','三消时额外造成 88 点伤害。','gem',s=>{s.resonate=88}],
 ['晨星','鹿灵技能的冷却缩短至 7 秒。','deer',s=>{s.cool=7;s.cd=Math.min(s.cd,7)}]
]
function group(q,i){
 if(i<0||i>=q.length)return null
 const k=q[i]
 let a=i,b=i
 while(q[a-1]===k)a--
 while(q[b+1]===k)b++
 return {k,start:Math.max(a,Math.min(i-1,b-2)),n:Math.min(3,b-a+1)}
}
function newRun(){
 const s={mode:'play',age:0,max:420,hp:420,atk:15,shield:0,rate:.92,fill:0,power:[1,1,1],cool:13,cd:0,resonate:0,
  potions:2,buffs:[],index:0,wave:0,kills:0,used:0,triple:0,queue:[0,0,0,1,1,2,0,2],events:[],bag:[],choices:[],travel:0}
 spawn(s);return s
}
function spawn(s){
 const m=chapters[s.index]
 s.foe=m.hp;s.foeMax=m.hp;s.walk=1.35;s.nextHit=.18;s.nextEnemy=m.pace;s.knockout=0;s.action=0;s.hurt=0;s.flash=0;s.events=[]
}
function value(s,k,n){return Math.round(supports[k].data[n-1]*s.power[k])}
function heal(s,num){
 const amount=Math.min(num,s.max-s.hp);s.hp+=amount;return amount
}
function hurtEnemy(s,amt,kind){
 const dmg=Math.min(amt,s.foe)
 s.foe-=dmg;s.flash=.24;s.action=.44
 s.events.push({kind,amt:dmg,at:s.age})
 if(s.foe<=0){s.knockout=.76;s.kills++}
}
function playable(s){return s.mode==='play'&&s.knockout<=0}
function useBlock(s,i){
 if(!playable(s))return
 const pair=group(s.queue,i)
 if(!pair)return
 const {k,start,n}=pair
 s.queue.splice(start,n);s.used+=n
 if(n===3)s.triple++
 const amount=value(s,k,n);let actual=amount
 if(k===0)hurtEnemy(s,amount,'fire')
 else{
  if(k===1){actual=Math.min(amount,220-s.shield);s.shield+=actual}
  if(k===2)actual=heal(s,amount)
  s.events.push({kind:supports[k].key,amt:actual,at:s.age});s.action=.42
 }
 if(n===3&&s.resonate&&s.foe>0)hurtEnemy(s,s.resonate,'resonate')
 return {k,n,actual}
}
function useItem(s,type){
 if(!playable(s))return
 if(type==='deer'&&s.cd<=0){
  hurtEnemy(s,128,'deer');s.cd=s.cool
  return '鹿灵降临　伤害 128'
 }
 if(type==='flask'&&s.potions>0&&s.hp<s.max){
  let a=heal(s,148);s.potions--;s.events.push({kind:'leaf',amt:a,at:s.age})
  return '林间药剂　生命 +'+a
 }
}
function shuffled(a){
 for(let j=a.length-1;j>0;j--){let i=Math.floor(Math.random()*(j+1));[a[j],a[i]]=[a[i],a[j]]}
 return a
}
function upgrade(s,i){
 if(s.mode!=='reward'||!s.choices.includes(i))return
 s.buffs.push(i);relics[i][3](s)
 s.atk+=2;s.index++;s.wave=0;heal(s,45);s.mode='play';s.choices=[]
 spawn(s)
}
function tick(s,dt){
 if(s.mode!=='play')return
 s.age+=dt;s.events=s.events.filter(e=>s.age-e.at<.86)
 for(let k of ['action','hurt','flash','cd'])s[k]=Math.max(0,s[k]-dt)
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
   else if(s.index===chapters.length-1)s.mode='win'
   else{
    s.mode='reward'
    s.choices=shuffled(relics.map((_,i)=>i).filter(i=>!s.buffs.includes(i))).slice(0,3)
   }
  }
  return
 }
 if(s.walk>0){s.walk=Math.max(0,s.walk-dt);s.travel+=dt;return}
 s.nextHit-=dt;s.nextEnemy-=dt
 if(s.nextHit<=0){s.nextHit=.98;hurtEnemy(s,s.atk,'auto')}
 if(s.foe>0&&s.nextEnemy<=0){
  s.nextEnemy=m.pace
  let dmg=m.attack+(s.index===3&&s.foe<s.foeMax*.38?15:0)
  let absorbed=Math.min(s.shield,dmg)
  s.shield-=absorbed;dmg-=absorbed;s.hp=Math.max(0,s.hp-dmg);s.hurt=.28
  s.events.push({kind:'enemy',amt:dmg,at:s.age})
  if(s.hp===0)s.mode='lose'
 }
}
