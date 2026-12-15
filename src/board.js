let lastQueue='',lastStep='',lastRelics='',tipUntil=0,fxUntil=0
const entry=(key,v)=>{let el=$(key);if(el.textContent!==String(v))el.textContent=v}
function shadows(c,x,y,w){
 pix(c,'#1e253952',x-w,y-1,w*2,2)
 pix(c,'#1e253963',x-w+3,y,w*2-6,1)
}
function bolt(c,x1,y1,x2,y2,amt,kind){
 let clr=kind==='fire'?'r':kind==='enemy'?'Q':kind==='deer'?'l':'g'
 for(let i=5;i>=0;i--){
  let p=amt-.033*i
  if(p<0||p>1)continue
  let x=mix(x1,x2,p),y=mix(y1,y2,p)-Math.sin(p*PI)*5
  pix(c,clr,x,y-1,2,2);if(i===0)mark(c,round(x),round(y),clr,kind==='auto'?2:3)
 }
}
function drawActors(c){
 const t=s.age,m=chapters[s.index],run=s.walk>0,charging=s.nextEnemy<.48,atk=s.nextEnemy>m.pace-.29&&s.walk===0
 const x=round(40-s.walk*22-(s.hurt>0?s.hurt*14:0)),y=100
 let dx=round(115+s.walk*23+(s.flash>0?3:0)-(atk?8:0)),dy=84
 shadows(c,x,100,12);shadows(c,dx,100,s.index===3?19:10)
 let action=s.hurt>.09?'hurt':s.action>.02?'cast':run?'run':'idle'
 if(s.shield>0){
   for(let i=0;i<34;i++){
     let ang=(i+t*2)*PI/17
     pix(c,i%3===0?'w':'b',x+16*Math.sin(ang),82+20*Math.cos(ang),2,2)
   }
 }
 hero(c,x,y,t,action,1-s.action/.44)
 if(run){
  for(let i=0;i<4;i++)pix(c,'#ffeaba',x-11-i*4,99-round((t*11+i)%4),2,1)
 }
 c.save()
 if(s.knockout>0)c.globalAlpha=Math.max(0,s.knockout*1.4)
 else if(s.flash>.12)c.globalAlpha=.5
 enemy(c,s.index,dx,y,t,s.flash>0?'hurt':atk?'attack':charging?'charge':'idle');c.restore()
 if(s.foe){
  let barY=s.index===3?51:s.index===2?62:68,bw=s.index===3?36:26
  pix(c,'x',dx-bw/2,barY,bw,4);pix(c,'o',dx-bw/2+1,barY+1,(bw-2)*s.foe/s.foeMax,2)
  pix(c,'r',dx-bw/2+1,barY+1,(bw-2)*s.foe/s.foeMax)
  if(charging){pix(c,'o',dx-1,barY-9,2,4);pix(c,'o',dx-1,barY-4,2,2)}
 }
 if(charging)bolt(c,dx-5,dy,x+2,82,1-s.nextEnemy/.48,'enemy')
 let floats=''
 s.events.forEach((ev,i)=>{
  let u=(t-ev.at),a=ev.kind,target=['leaf','shield','enemy'].includes(a),heal=a==='leaf'
  let color=a==='fire'?'r':a==='shield'?'b':a==='enemy'?'O':heal?'g':a==='auto'?'G':'l'
  let px=target?x:dx,py=target?81:dy
  let delay=target?0:.2
  if(!target)bolt(c,x+10,y-14,dx,dy,Math.min(2,u*5),a)
  if(u<delay)return
  let gap=(u-delay)*32
  for(let j=0;j<10&&gap<14;j++){
    let ang=j*PI/5+ev.at
    let sx=round(px+Math.cos(ang)*(gap+4)),sy=round(py+Math.sin(ang)*(gap+5))
    if((j+1)%3===0&&gap<9)mark(c,sx,sy,color,1)
    else pix(c,color,sx,sy,gap<6?2:1,2)
  }
  if(a==='deer'&&u<.54){
    tile(c,deerArt,x-9,37-round(u*10));for(let i=0;i<4;i++)pix(c,i%2?'l':'w',dx-6+i*4,19+round(u*30),2,64-round(u*30))
  }
  const num=(a==='enemy'?(ev.amt?'−'+ev.amt:'格挡'):target?'+'+ev.amt:ev.amt)
  const lift=target?52:s.index===3?43:57
  floats+='<b style="left:'+((px+(i%3-1)*5)/1.6)+'%;top:'+((lift-u*21-5*(i%2))/1.2)+'%;color:'+pal[color]+';opacity:'+Math.min(1,(.86-u)*4)+'">'+num+'</b>'
 })
 $('#floaters').innerHTML=floats
}
function resetBoard(){
 lastQueue='';lastStep='';lastRelics='-';tipUntil=0;fxUntil=0
 $('#slots').innerHTML=Array.from({length:8},(_,i)=>'<button data-slot="'+i+'"></button>').join('')
 $('#legend').innerHTML=supports.map((a,i)=>'<button data-desc="'+i+'">'+small(a.key)+'<b>'+a.name+'</b>'+a.type+'</button>').join('')
 $('#legend').onclick=e=>{if(e.target.closest('button'))help()}
 drawBoard()
}
function showTip(str){tipUntil=s.age+2;entry('#hint',str)}
function pop(str){entry('#fxtext',str);fxUntil=s.age+1.1}
function drawBoard(){
 const c=$('#battle').getContext('2d');c.imageSmoothingEnabled=false
 backdrop(c,s.index,s.age);drawActors(c)
 const step=s.index+'-'+s.wave,m=chapters[s.index]
 if(lastStep!==step){
  lastStep=step;entry('#clock','金曜日　'+m.time);entry('#wave',m.title+'　'+(s.wave+1)+' / '+m.count)
  entry('#level','Lv.0'+(s.index+1));entry('#atk','攻击 '+s.atk)
  $('#route').innerHTML=chapters.map((ch,i)=>'<span class="'+(i<s.index?'past':s.index===i?'here':'')+'">'+ch.title+'</span>').join('')
  pop(m.place)
 }
 if(s.age>fxUntil)entry('#fxtext','')
 if(s.age>tipUntil)entry('#hint',s.queue.length?'点按相邻同色方块，最多一次消除三枚':'正在补充支援方块…')
 entry('#enemyinfo',m.creature+'　'+s.foe+' / '+m.hp)
 $('#hp').style.width=(100*s.hp/s.max)+'%'
 entry('#val',s.hp+' / '+s.max);entry('#barrier','盾 '+s.shield)
 entry('#special span',s.cd>0?Math.ceil(s.cd)+'s':'');$('#special').disabled=s.cd>0||!playable(s)
 entry('#potion span','×'+s.potions);$('#potion').disabled=s.potions<=0||!playable(s)
 if(lastRelics!==s.buffs.join('')){
  lastRelics=s.buffs.join('')
  $('#buffs').innerHTML='<b>被动</b><button data-buff="-1">'+small('gem')+' 鹿印</button>'+s.buffs.map(i=>'<button data-buff="'+i+'">'+small(relics[i][2])+relics[i][0]+'</button>').join('')
 }
 const q=s.queue.join('')+':'+s.index
 if(lastQueue!==q){
  lastQueue=q
  for(let i=0;i<8;i++){
   const el=$('[data-slot="'+i+'"]'),k=s.queue[i],p=group(s.queue,i)
   el.className=p?'block '+supports[k].key:'slotempty';el.disabled=!p
   el.innerHTML=p?small(supports[k].key):''
   if(p){
    el.setAttribute('aria-label',(i+1)+'号 '+supports[k].name+' '+p.n+'消')
    if(i>0&&s.queue[i-1]===k)el.classList.add('linked')
    el.title=supports[k].name+' · '+p.n+'消 · '+supports[k].type+' '+value(s,k,p.n)
   }else{el.removeAttribute('aria-label');el.title='补充中'}
  }
  entry('#qcount',s.queue.length+' / 8')
 }
 $('#fill').style.width=(s.queue.length===8?100:s.fill/s.rate*100)+'%'
}
function playSlot(i){
 if(paused||!s||view!=='game')return
 const p=useBlock(s,i);if(!p)return
 const lbl=['','单消','双消','三消'][p.n],a=supports[p.k]
 pop(lbl+' · '+a.name)
 showTip(a.type+' +'+p.actual+(p.n===3&&s.resonate?'　共鸣触发':''))
 const note=[440,587,659][p.k];chime([note,note*1.25,note*1.5].slice(0,p.n))
 drawBoard()
}
function help(){
 if(!s||s.mode!=='play')return
 paused=true
 const html='<h2>支援手册</h2><p>家彤自动前进和攻击。点按任意方块，同色相邻的最多三枚一同生效。消除后自动靠拢、补充。</p>'+
 supports.map((d,k)=>'<div class="explain">'+small(d.key)+'<div><b>'+d.name+' · '+d.type+'</b><p>单消 '+value(s,k,1)+'　双消 '+value(s,k,2)+'　三消 '+value(s,k,3)+'</p></div></div>').join('')+
 '<p>鹿灵会造成 128 点伤害，冷却 '+s.cool+' 秒。每局有两瓶药剂，每瓶恢复 148 点生命。护盾最多叠加 220 点。</p><p>也可按数字键 1 至 8 消除方块，按 Esc 暂停。</p>'+btn('继续战斗','resume',true)
 panel(html)
}
function btn(title,name,gold=false){return '<button data-do="'+name+'" class="plate'+(gold?' gold':' sub')+'">'+title+'</button>'}
function panel(html){$('#layer').innerHTML='<div class="popup">'+html+'</div>';$('#layer').hidden=false}
function pauseGame(){
 if(!s||s.mode!=='play')return
 if(paused){paused=false;$('#layer').hidden=true;return}
 paused=true;gameModal('pause')
}
function gameModal(mode){
 const mark='<div class="kicker">金曜日　'+chapters[s.index].time+'</div>'
 if(mode==='pause'){
  panel(mark+'<h2>战斗暂停</h2>'+btn('继续战斗','resume',true)+btn('支援手册','help')+btn(sound?'关闭声音':'开启声音','music')+btn('重新挑战','retry')+btn('返回标题','home'));return
 }
 if(mode==='reward'){
  chime([523,659,784,988])
  panel(mark+'<h2>选择一份祝福</h2><p>通过'+chapters[s.index].place+'。下一战攻击 +2，恢复 45 点生命。</p>'+s.choices.map(i=>'<button class="pick" data-do="pick'+i+'">'+small(relics[i][2])+'<span><b>'+relics[i][0]+'</b>'+relics[i][1]+'</span></button>').join(''));return
 }
 const win=mode==='win'
 chime(win?[523,659,784,988,1047]:[440,392,330,261])
 panel('<div class="stamp">'+small('deer')+'</div><div class="kicker">'+(win?'土曜日　06:00':'金曜日　08:30')+'</div><h2>'+(win?'星期六，早安！':'又一个星期五')+'</h2><p>'+(win?'第一班电车驶进晨光。家彤在窗上画了一只小鹿，这回，玻璃上的雾气终于慢慢散了。':'熟悉的铃声再次响起。家彤睁开双眼，道口的时钟又指向了八点半。')+'</p><div class="summary">击败 '+s.kills+'　消除 '+s.used+'　三消 '+s.triple+'<br>战斗用时 '+Math.ceil(s.age)+' 秒</div>'+btn('重新挑战','retry',true)+btn('返回标题','home'))
}
function connectBoard(){
 $('#slots').onclick=e=>{let target=e.target.closest('button');if(target)playSlot(+target.dataset.slot)}
 $('#pausebtn').onclick=pauseGame;$('#guidebtn').onclick=help
 for(let [key,kind] of [['special','deer'],['potion','flask']])$('#'+key).onclick=()=>{
  if(paused)return
  let effect=useItem(s,kind)
  if(effect){pop(effect);chime([659,784,1047])}else showTip('生命已满，药剂未消耗')
 }
 $('#buffs').onclick=e=>{
  const b=e.target.closest('button');if(!b||s.mode!=='play')return
  const i=+b.dataset.buff;paused=true
  panel('<h2>'+(i<0?'鹿印':relics[i][0])+'</h2><p>'+(i<0?'白鹿胸针赋予家彤自动攻击的能力。每次通过一个时段，攻击力提升 2 点。':relics[i][1])+'</p>'+btn('继续战斗','resume',true))
 }
 $('#layer').onclick=e=>{
  const button=e.target.closest('button');if(!button)return
  let action=button.dataset.do
  if(action.startsWith('pick')){upgrade(s,Number(action.slice(4)));$('#layer').hidden=true;drawBoard()}
  if(action==='resume')pauseGame()
  if(action==='help')help()
  if(action==='retry')startGame()
  if(action==='home')home()
  if(action==='music'){$('#audio').click();setTimeout(()=>{if(paused)gameModal('pause')},120)}
 }
}
