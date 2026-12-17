let lastQueue='',lastStep='',lastRelics='',tipUntil=0,fxUntil=0,lastBlockEvent=0,hoverBlock=null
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
function resetBoard(){
 lastQueue='';lastStep='';lastRelics='';tipUntil=0;fxUntil=0;lastBlockEvent=0;hoverBlock=null
 $('#slots').innerHTML=''
 $('#party').innerHTML=supports.map((a,k)=>'<div data-actor="'+k+'" style="--actor-color:'+a.color+'"><b>'+a.owner+'</b><span>待机</span></div>').join('')
 $('#legend').innerHTML=supports.map((a,i)=>'<button data-desc="'+i+'">'+small(a.key)+'<b>'+a.owner+'</b>'+a.type+'</button>').join('')
 $('#shopbtn').innerHTML=small('gem')
 $('#legend').onclick=e=>{if(e.target.closest('button'))help()}
 drawBoard()
}
function showTip(str){tipUntil=s.age+2;entry('#hint',str)}
function pop(str){entry('#fxtext',str);fxUntil=s.age+1.1}
function drawQueue(){
 const slots=$('#slots'),q=s.blockIds.join(',')+':'+s.queue.join(',')
 if(lastQueue!==q){
  lastQueue=q
  const old=new Map([...slots.querySelectorAll('[data-block]')].map(el=>[+el.dataset.block,{el,rect:el.getBoundingClientRect()}]))
  slots.querySelectorAll('.slotempty').forEach(el=>el.remove())
  for(const [id,{el}] of old){
   if(s.blockIds.includes(id))continue
   if(!reduced){
    const ghost=el.cloneNode(true),r=el.getBoundingClientRect(),parent=slots.getBoundingClientRect()
    ghost.removeAttribute('data-block');ghost.removeAttribute('data-slot');ghost.removeAttribute('aria-label')
    ghost.setAttribute('aria-hidden','true');ghost.tabIndex=-1;ghost.classList.add('block-ghost')
    Object.assign(ghost.style,{left:(r.left-parent.left)+'px',top:(r.top-parent.top)+'px',width:r.width+'px',height:r.height+'px'})
    slots.appendChild(ghost)
    ghost.animate([{transform:'scale(1)',opacity:1},{transform:'translateY(-18px) scale(.55)',opacity:0}],{duration:180}).finished.then(()=>ghost.remove()).catch(()=>ghost.remove())
   }
   el.remove()
  }
  for(let i=0;i<s.queue.length;i++){
   const k=s.queue[i],id=s.blockIds[i],d=supports[k],previous=old.get(id)
   const el=previous?previous.el:document.createElement('button')
   el.type='button';el.dataset.block=id;el.dataset.slot=i
   if(!previous)el.innerHTML='<span class="block-portrait" style="background-image:url('+battleAtlas[d.actor].src+')"></span><span class="block-owner">'+d.owner+'</span><b class="chain-count"></b>'
   slots.appendChild(el)
  }
  for(let i=s.queue.length;i<BLOCK_LIMIT;i++){
   const el=document.createElement('span');el.className='slotempty';el.setAttribute('aria-hidden','true');slots.appendChild(el)
  }
  if(!reduced)for(const el of slots.querySelectorAll('[data-block]')){
   const prev=old.get(+el.dataset.block)
   el.getAnimations().forEach(a=>a.cancel())
   const r=el.getBoundingClientRect()
   if(prev&&Math.abs(prev.rect.left-r.left)>1)el.animate([{transform:'translateX('+(prev.rect.left-r.left)+'px)'},{transform:'translateX(0)'}],{duration:160,easing:'ease-out'})
   else if(!prev)el.animate([{transform:'translateX(10px) scale(.85)',opacity:0},{transform:'none',opacity:1}],{duration:170})
  }
 }
 const hovered=hoverBlock==null?null:group(s.queue,s.blockIds.indexOf(hoverBlock))
 for(const el of slots.querySelectorAll('[data-block]')){
  const i=+el.dataset.slot,k=s.queue[i],d=supports[k],g=group(s.queue,i)
  const blocked=pendingSkills(s.party[k])>=SKILL_QUEUE_LIMIT
  el.className='block '+d.key+(g.n===3?' triple-ready':'')+(i>0&&s.queue[i-1]===k?' linked':'')
  el.classList.toggle('selected-chain',!!hovered&&i>=hovered.start&&i<hovered.start+hovered.n)
  el.disabled=!playable(s)||paused||blocked
  el.setAttribute('aria-label',(i+1)+'号 '+d.owner+' '+g.n+'消 '+d.name+(blocked?'，技能队列已满':''))
  el.title=d.owner+' · '+g.n+'消 · '+d.name+' '+value(s,k,g.n)
  el.querySelector('.chain-count').textContent=i===g.start?g.n+'连':''
 }
 if(s.lastBlock&&s.lastBlock.serial!==lastBlockEvent){
  lastBlockEvent=s.lastBlock.serial
  const {k,n}=s.lastBlock,d=supports[k]
  pop(d.owner+' · '+['','单消','双消','三消'][n]+' · '+d.name)
  showTip(d.owner+'接到技能指令'+(n===3?' · 三连强化！':' · 接敌后出手'))
 }
 entry('#qcount',s.queue.length+' / '+BLOCK_LIMIT)
 $('#fill').style.width=(s.queue.length===BLOCK_LIMIT?100:s.fill/s.rate*100)+'%'
 entry('#autoblocks',s.autoEnabled?'自动消块 · 开':'自动消块 · 关')
 $('#autoblocks').setAttribute('aria-pressed',String(s.autoEnabled))
 for(const a of s.party){
  const el=$('[data-actor="'+a.k+'"]'),cast=a.kind==='cast'
  el.classList.toggle('casting',cast)
  el.querySelector('span').textContent=cast?a.command.n+'连技能':a.kind==='basic'?'平 A':s.moving?'前进':'待机'
  if(a.commands.length)el.querySelector('span').textContent+=' · 待放'+a.commands.length
 }
}
function drawBoard(){
 const c=$('#battle').getContext('2d');c.imageSmoothingEnabled=false
 backdrop(c,s.index,s.age,s.distance);drawActors(c)
 const step=s.index+'-'+s.wave,m=chapters[s.index]
 if(lastStep!==step){
  lastStep=step;entry('#clock','金曜日　'+m.time);entry('#wave',m.title+'　'+(s.wave+1)+' / '+m.count)
  $('#route').innerHTML=chapters.map((ch,i)=>'<span class="'+(i<s.index?'past':s.index===i?'here':'')+'">'+ch.title+'</span>').join('')
  pop(m.place)
 }
 entry('#level','第 '+(P.loop+1)+' 个星期五');entry('#atk','攻击 '+fmt(s.atk));entry('#gold',fmt(P.gold)+' · '+fmtF(incomeOf())+'/s')
 if(s.age>fxUntil)entry('#fxtext','')
 if(s.age>tipUntil)entry('#hint',s.queue.length?'点同角色连块放技能 · 三连更强 · 不消块只平 A':'正在补充角色方块…')
 const foe=targetOf(s)
 entry('#enemyinfo',foe?chapters[foe.type].creature+' '+fmt(foe.hp)+'/'+fmt(foe.max)+' · 余'+living(s).length:'道路已清空')
 $('#hp').style.width=(100*s.hp/s.max)+'%'
 entry('#val',fmt(s.hp)+' / '+fmt(s.max));entry('#barrier','盾 '+fmt(s.shield))
 entry('#special span',s.cd>0?Math.ceil(s.cd)+'s':'');$('#special').disabled=s.cd>0||!playable(s)||!inRange(s)
 entry('#potion span','×'+s.potions);$('#potion').disabled=s.potions<=0||!playable(s)
 const buffsHTML='<b>强化</b>'+(totalGens()?'<button data-buff="shop">'+small('deer')+'生产 ×'+fmt(totalGens())+'</button>':'')+'<button data-buff="shop">'+small('gem')+'商店</button>'+UPS.filter(u=>up(u.id)>0).map(u=>'<button data-buff="'+u.id+'">'+small(u.icon)+u.name+' '+up(u.id)+'</button>').join('')
 if(lastRelics!==buffsHTML){
  lastRelics=buffsHTML
  $('#buffs').innerHTML=buffsHTML
 }
 drawQueue()
}
function playSlot(i){
 if(paused||!s||view!=='game')return
 const p=useBlock(s,i);if(!p)return
 const note=[440,587,659,740][p.k];chime([note,note*1.25,note*1.5].slice(0,p.n))
 drawBoard()
}
function help(){
 if(!s||s.mode!=='play')return
 paused=true
 const html='<h2>角色方块手册</h2><p>四位少女自动前进并平 A。点按相邻同角色方块，最多三枚一起消除，由该角色释放技能。消除后方块向左靠拢，新块从右侧补充；超过三枚时保留剩余方块，不自动连锁消除。</p><p>技能按出手帧生效，每人最多等候三次技能。赶路时可以提前下达指令，接敌后执行。未消块时不会自动施法。解锁自动消除后，可用「自动消块」开关控制；它同样消耗实际方块。</p>'+
 supports.map((d,k)=>'<div class="explain">'+small(d.key)+'<div><b>'+d.owner+' · '+d.name+'</b><p>'+d.info+'<br>单消 '+value(s,k,1)+'　双消 '+value(s,k,2)+'　三消 '+value(s,k,3)+'</p></div></div>').join('')+
 '<p>分钟用于在时光商店购买「生产器」（随时间产出分钟，通过时段解锁）和时光强化。守住星期六可转生为星尘：星尘升级永久保留，敌人会随每次循环变强，收入也会更快。</p><p>离线期间会以 '+(50+10*upk('offline'))+'% 的效率继续积累分钟（上限 8 小时）。鹿灵造成 '+(128+Math.round(s.atk*1.5))+' 点伤害，冷却 '+s.cool+' 秒。护盾上限 220。</p><p>按数字键 1 至 8 消除方块，按 B 打开时光商店，按 Esc 暂停。进度自动保存。</p>'+btn('继续战斗','resume',true)
 panel(html)
}
function btn(title,name,gold=false){return '<button data-do="'+name+'" class="plate'+(gold?' gold':' sub')+'">'+title+'</button>'}
function panel(html){$('#layer').innerHTML='<div class="popup">'+html+'</div>';$('#layer').hidden=false}
function pauseGame(){
 if(!s||s.mode!=='play')return
 if(paused){paused=false;$('#layer').hidden=true;return}
 paused=true;gameModal('pause')
}
function shop(){
 const genRows=GENS.map(g=>{
  const n=P.gen[g.id]||0,locked=P.far<g.need
  const c=genCost(g),can=!locked&&P.gold>=c
  const lock=g.need>=4?'守住星期六后解锁':'通过「'+chapters[g.need].title+'」解锁'
  return '<button class="pick" data-gen="'+g.id+'"'+(can?'':' disabled')+'>'+small(g.icon)+'<span><b>'+g.name+' ×'+n+(locked?'（未解锁）':'')+'</b>'+g.tip+'　每座 +'+fmtF(g.out)+' 分钟/秒'+(n?'　合计 +'+fmtF(n*g.out)+'/秒':'')+'<i>'+(locked?lock:'花费 '+fmt(c)+' 分钟')+'</i></span></button>'
 }).join('')
 const rows=UPS.map(u=>{
  const l=up(u.id),maxed=l>=u.max
  const cost=maxed?0:Math.round(u.base*Math.pow(u.growth,l))
  const can=!maxed&&P.gold>=cost
  return '<button class="pick" data-buy="'+u.id+'"'+(can?'':' disabled')+'>'+small(u.icon)+'<span><b>'+u.name+' Lv.'+l+(maxed?'（满级）':'')+'</b>'+u.tip+'：'+u.now(l)+(maxed?'':' → '+u.next(l))+'<i>'+(maxed?'已满级':'花费 '+fmt(cost)+' 分钟')+'</i></span></button>'
 }).join('')
 const perks=PERKS.map(p=>{
  const l=upk(p.id),maxed=l>=p.max
  const c=maxed?0:perkCost(p),can=!maxed&&P.dust>=c
  return '<button class="pick" data-perk="'+p.id+'"'+(can?'':' disabled')+'>'+small(p.icon)+'<span><b>'+p.name+' Lv.'+l+(maxed?'（满级）':'')+'</b>'+p.tip+'：'+p.info+'<i>'+(maxed?'已满级':'花费 '+c+' 星尘')+'</i></span></button>'
 }).join('')
 const label=s&&s.mode==='reward'?'前往下一时段':s&&s.mode==='lose'?'再次挑战':s&&s.mode==='win'?'拥抱星期六':'继续战斗'
 panel('<div class="kicker">时光商店</div><h2>分钟 '+fmt(P.gold)+'<small>+'+fmtF(incomeOf())+' / 秒　·　星尘 '+P.dust+'</small></h2><p class="shopsec">生产器 · 随时间产出分钟，通过时段解锁</p>'+genRows+'<p class="shopsec">时光强化 · 消耗分钟，转生时重置</p>'+rows+'<p class="shopsec">永恒 · 消耗星尘，转生后保留</p>'+perks+btn(label,'shopgo',true)+btn('重置进度','reset'))
}
function gameModal(mode){
 const mark='<div class="kicker">金曜日　'+chapters[s.index].time+'</div>'
 if(mode==='pause'){
  panel(mark+'<h2>战斗暂停</h2>'+btn('继续战斗','resume',true)+btn('时光商店','shop')+btn('支援手册','help')+btn(sound?'关闭声音':'开启声音','music')+btn('重新挑战','retry')+btn('返回标题','home'));return
 }
 if(mode==='reward'){
  chime([523,659,784,988])
  shop();return
 }
 if(mode==='lose'){
  chime([440,392,330,261])
  panel(mark+'<h2>又一个星期五</h2><p>熟悉的铃声再次响起。分钟和强化都保留了下来，家彤会带着更强的自己醒来。</p>'+btn('时光商店','shop')+btn('再次挑战','retry',true)+btn('返回标题','home'));return
 }
 chime([523,659,784,988,1047])
 panel('<div class="stamp">'+small('deer')+'</div><div class="kicker">土曜日　06:00</div><h2>星期六，早安！</h2><p>第一班电车驶进晨光。拥抱星期六，把这一周积累的时光化作星尘。</p><div class="summary">击败 '+s.kills+'　消除 '+s.used+'　三消 '+s.triple+'　本周积累 '+fmt(P.earned)+' 分钟<br>战斗用时 '+Math.ceil(s.age)+' 秒</div><p>转生获得 <b>'+dustGain()+' 星尘</b>：分钟、生产器与时光强化回到星期五早晨，星尘与永恒升级永久保留。</p>'+btn('拥抱星期六 · +'+dustGain()+' 星尘','nextloop',true)+btn('时光商店','shop')+btn('返回标题','home'))
}
function connectBoard(){
 $('#slots').onclick=e=>{const target=e.target.closest('[data-block]');if(target)playSlot(s.blockIds.indexOf(+target.dataset.block))}
 $('#slots').onpointerover=$('#slots').onfocusin=e=>{const target=e.target.closest('[data-block]');hoverBlock=target?+target.dataset.block:null}
 $('#slots').onpointerleave=$('#slots').onfocusout=()=>{hoverBlock=null}
 $('#autoblocks').onclick=()=>{
  if(paused||!playable(s))return
  if(!up('auto')){showTip('在时光商店解锁「鹿影」后，可开启自动消块');return}
  s.autoEnabled=!s.autoEnabled;s.autot=0;drawBoard()
 }
 $('#pausebtn').onclick=pauseGame;$('#guidebtn').onclick=help
 $('#shopbtn').onclick=()=>{if(!s)return;if(s.mode==='play')paused=true;shop()}
 for(let [key,kind] of [['special','deer'],['potion','flask']])$('#'+key).onclick=()=>{
  if(paused)return
  let effect=useItem(s,kind)
  if(effect){pop(effect);chime([659,784,1047])}else showTip('生命已满，药剂未消耗')
 }
 $('#buffs').onclick=e=>{
  const b=e.target.closest('button');if(!b||!s)return
  if(s.mode==='play')paused=true
  shop()
 }
 $('#layer').onclick=e=>{
  const button=e.target.closest('button');if(!button)return
  const gen=button.dataset.gen
  if(gen){if(buyGen(gen))chime([587,880]);drawBoard();shop();return}
  const perk=button.dataset.perk
  if(perk){if(buyPerk(perk))chime([784,1175]);drawBoard();shop();return}
  let action=button.dataset.do
  if(!action)return
  if(action.startsWith('buy')){
   if(buyUp(action.slice(3)))chime([659,988])
   drawBoard();shop()
  }
  if(action==='shopgo'){
   $('#layer').hidden=true
   if(s.mode==='reward'){continueRun();drawBoard()}
   else if(s.mode==='lose')startGame()
   else if(s.mode==='win')nextLoop()
   else paused=false
  }
  if(action==='shop')shop()
  if(action==='nextloop')nextLoop()
  if(action==='resume')pauseGame()
  if(action==='help')help()
  if(action==='retry')startGame()
  if(action==='home')home()
  if(action==='music'){$('#audio').click();setTimeout(()=>{if(paused)gameModal('pause')},120)}
  if(action==='reset')panel('<h2>重置进度</h2><p>清空分钟、全部强化与循环记录，回到最初的星期五早晨。</p>'+btn('确认重置','resetgo',true)+btn('返回商店','shop'))
  if(action==='resetgo'){P=fresh();save();startGame()}
 }
}
