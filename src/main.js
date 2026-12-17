const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s)
const cleanFile='<!doctype html>\n'+document.documentElement.outerHTML
const illustration=$('#imgHero'),coast=$('#imgMap'),sheet=$('#sheet'),portrait=$('#portrait'),face=portrait.getContext('2d')
const glyph=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#'+k+'"/></svg>'
const small=(key)=>'<img alt="" data-spr="'+key+'" src="'+sprites[key]+'">'
const sprites=Object.fromEntries(Object.keys(icons).map(k=>[k,spr(k)]))
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
let onlyScenery=false,view='home',clock=0,last=0,lastRender=-1,stageIndex=0,artAction=0,chatUntil=0,chatIndex=0,expression='smile',lastFace='',audio=null,sound=false,melody=0,beat=0,noticeTimer
let s,paused=false,auto=false,page=0,sequence=0,talking=0,nextLine=0
const homeLines=['道口的铃声，你也听见了吗？','小鹿说，今天已经是第三次星期五了。','明天一起坐第一班电车去海边吧。','这次，我想亲眼看见星期六的日出。']
const script=[
 ['家彤','奇怪……刚才那班电车，怎么又开回来了？'],
 ['家彤','连车窗边那个打瞌睡的孩子，手里的冰棒都还没化。'],
 ['白鹿','家彤，看一下你的表。'],
 ['家彤','八点半。可我在这里，已经站了快一个钟头了。'],
 ['白鹿','有人把今天的最后一分钟偷走了。等到午夜，一切都会退回这个早晨。'],
 ['家彤','那，明天呢？我和大家约好了，星期六要去看日出的。'],
 ['白鹿','看见铁轨边的黑影了吗？它们正从「境界」里钻出来。'],
 ['白鹿','我把力量留在了你们的方块里。相同角色的方块连在一起，就能释放更强的技能。'],
 ['家彤','嗯，追到最后一班车，就能找回那一分钟吧。'],
 ['家彤','走吧，小鹿。明天的太阳，我们一起去看。']
]
function voice(freq,duration=.12,vol=.035,delay=0,type='sine'){
 if(!sound||!audio)return
 let t=audio.currentTime+delay,osc=audio.createOscillator(),gain=audio.createGain()
 osc.type=type;osc.frequency.value=freq
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(vol,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
 osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+duration+.025)
}
function chime(notes){notes.forEach((a,i)=>voice(a,.45,.05,i*.085))}
function music(){
 if(!sound||document.hidden||paused)return
 if(clock>=melody){
  const notes=[62,69,73,76,78,76,73,null,59,66,69,73,74,null,76,73,55,62,66,69,71,69,66,null,57,64,69,71,73,null,69,null]
  const n=notes[beat%notes.length],tone=key=>440*2**((key-69)/12)
  if(n)voice(tone(n),1.25,.022)
  if(beat%4===0)voice(tone(notes[Math.floor((beat%32)/8)*8]-12),2.1,.026,0,'triangle')
  beat++;melody=clock+(view==='game'?.273:.365)
 }
}
function message(text){
 clearTimeout(noticeTimer);$('#notice').textContent=text;$('#notice').className='show'
 noticeTimer=setTimeout(()=>$('#notice').className='',2000)
}
function look(){
 const speaking=(view==='story'?script[page][0]==='家彤'&&talking>0:clock<chatUntil-1)
 const warm=expression==='smile'
 const blink=(clock%4.7>4.53||clock%7.31>7.18)&&!reduced
 const m=speaking?1+Math.floor(clock*10)%3:0
 const key=[m,blink,warm].join()
 if(key!==lastFace){
   lastFace=key
   face.clearRect(0,0,1024,1536);face.drawImage(illustration,0,0,1024,1536)
   if(blink){
    // Eyelid and lash strokes are drawn in the original portrait coordinates.
    for(let side of [0,1]){
     face.save()
     if(side){face.translate(1057,-2);face.scale(-1,1)}
     let paint=face.createLinearGradient(0,295,0,353)
     paint.addColorStop(0,'#f9ceb9');paint.addColorStop(.52,'#ffe2cd');paint.addColorStop(1,'#ffe5d4')
     face.fillStyle=paint
     face.fill(new Path2D('M420 322 Q437 296 468 298 Q498 300 502 324 L494 344 Q472 355 441 344 Z'))
     face.fillStyle='#482e2a'
     face.fill(new Path2D('M419 323 Q456 346 496 325 Q463 336 427 320 L431 325Z'))
     face.restore()
    }
   }
   if(m||!warm){
    face.fillStyle='#ffe5d6';face.beginPath();face.ellipse(533,411,26,8,0,0,2*PI);face.fill()
    face.fillStyle='#a84f47';face.strokeStyle='#81382f';face.lineWidth=1.9
    face.beginPath();face.moveTo(512,408);face.quadraticCurveTo(532,410+(warm?4:0),554,408)
    if(m){
     face.quadraticCurveTo(533,417+m*10,512,408);face.fill()
     face.fillStyle='#f39a88';face.beginPath();face.ellipse(533,413+3*m,10,1.25*m,0,0,PI*2);face.fill()
    }else face.stroke()
   }
 }
 if(!reduced)portrait.style.transform='translateY('+(.39*Math.sin(clock*1.65))+'%) rotate('+(.38*Math.sin(clock*.91)+(speaking?.48:0))+'deg)'
}
function showView(next){
 view=next;document.body.dataset.view=next
 $('#overlay').hidden=true;$('#aside').hidden=true;chatUntil=0;expression='smile';paused=false;$('#notice').className=''
 if(next!=='story'){talking=0;auto=false}
 if(next==='home')s=null
}
function setStory(i){
 if(i>=script.length){startGame();return}
 page=i;sequence=0;nextLine=0;talking=script[page][1].length
 expression=[3,4,6,7,8].includes(i)?'serious':'smile'
 $('#speaker').textContent=script[i][0];$('#line span').textContent=''
 $('#actor').style.filter=script[i][0]==='家彤'?'':'brightness(.83)'
 if(script[i][0]==='白鹿')chime([784,988])
}
function advance(){
 if(view!=='story'||!$('#overlay').hidden)return
 if(talking){sequence=script[page][1].length;updateStory(0)}else setStory(page+1)
}
function updateStory(dt){
 if(!$('#overlay').hidden)return
 const line=script[page][1]
 if(talking){
  sequence+=dt*14;talking=Math.max(0,line.length-Math.floor(sequence))
  $('#line span').textContent=line.slice(0,Math.floor(sequence))
  if(!talking)nextLine=clock+2.2
 }else if(auto&&clock>nextLine)advance()
}
function overlay(html,full=false){$('.overlay-inner').classList.toggle('artfull',full);$('#content').innerHTML=html;$('#overlay').hidden=false;$('#content').scrollTop=0}
function previewXina(){
 const preview = $('#xina')
 const sky = preview.querySelector('canvas')
 const context = sky.getContext('2d')
 context.drawImage(wideBase,0,0)
 const scene = context.getImageData(0,0,sky.width,sky.height)
 for(let row=0;row<sky.height;row++){
  for(let column=0;column<sky.width;column++){
   const i = (row*sky.width+column)*4
   const pixels = scene.data
   const dusk = grade(pixels[i],pixels[i+1],pixels[i+2],row/sky.height,2)
   pixels.set(dusk,i)
  }
 }
 context.putImageData(scene,0,0)
 for(let i=0;i<48;i++){
  const x = (i*109+19)%sky.width
  const y = (i*i*3+11)%62
  if(i%9===0) mark(context,x,y,'#fae7c7',1)
  else pix(context,'#d0c9d4',x,y)
 }
 preview.showModal()
 chime([493.88,659.25,739.99])
}
function book(num){
 showView('bookview');$('#tab0').className=!num?'active':'';$('#tab1').className=num?'active':''
 stageIndex=0;artAction=0;onlyScenery=false
 const demo='<div class="shot"><canvas id="specimen" class="pixels" width="160" height="120"></canvas><button id="openstage" class="peek" aria-label="放大战场" title="放大战场">'+glyph("expand")+'</button></div><div class="chips">'+chapters.map((m,i)=>'<button data-time="'+i+'" class="'+(i===0?'chosen':'')+'">'+m.title+'</button>').join('')+'</div>'
 $('#paper').innerHTML=num===0?
 '<div class="split"><div><div class="kicker">DESIGN　/　玩法</div><h2>把最后一分钟找回来</h2><p>星期五早上八点半，海边的电车第二次经过同一个道口。家彤要在午夜之前找到偷走时间的黑影，打破循环。</p>'+
 '<div class="acts"><div><b>自动推进</b>四人沿同一条路线连续推进，平时只平 A。下一批怪提前进场，队伍不再反复从左侧走出。</div><div><b>单行消除</b>点按同角色连块，最多三枚，由对应少女出手。消掉中间的异色块能把两端连起来；三消拥有强化效果。</div><div><b>增量循环</b>分钟随时间自动积累，购买生产器与永久强化；守住星期六后转生为星尘，一周比一周更强。</div></div><div class="row"><button class="plate gold" id="nextpage">查看美术设定</button><button class="txt" id="trydemo">开始序章</button></div></div><div>'+demo+'<p>演示版包含四个时段、39 只敌人连续推进。选取不同时间，预览光线和敌人的变化。</p></div></div>':
 '<div class="split"><div><div class="kicker">ART　/　角色与场景</div><h2>家彤与白鹿</h2><button id="sheetbtn" class="shot"><img src="'+sheet.src+'" alt="第二张角色设定图"><span>放大原设图</span></button><div class="acts"><div><b>剧情立绘</b>白发、绿眼、翡翠蝴蝶发饰与银框绿宝石领饰。用独立绘制的眼睑与口型配合呼吸节奏，预演对白。</div><div><b>战斗造型</b>保留发髻、半侧双绿块蝶饰、绿宝石和白色内裙。用深色外轮廓把白发与天空隔开。</div></div><div class="row"><button class="plate gold" id="trydemo">观看序章</button><button class="txt" id="trybattle">战斗试玩</button><button class="txt" id="fullportrait">查看立绘</button></div></div><div>'+demo+'<div class="chips">'+['待机','跑动','施法','受击','仅背景'].map((v,i)=>'<button data-action="'+i+'" class="'+(i===0?'chosen':'')+'">'+v+'</button>').join('')+'</div><p>海风道口 · 160 × 120 像素。远山用雾蓝和灰绿，近处压暗，放大时保留像素的硬边。</p></div></div>'
 $('#paper').scrollTop=0
 $('#trydemo').onclick=startStory
 $('#openstage').onclick=()=>overlay('<canvas class="cleanstage pixels" width="160" height="120"></canvas>',true)
 if(num===0)$('#nextpage').onclick=()=>book(1)
 else{
  const heading = $('#paper h2')
  const xinaButton = $('[data-preview-xina]').cloneNode(true)
  xinaButton.onclick = previewXina
  const characterRow = document.createElement('div')
  characterRow.className = 'character-heading'
  heading.replaceWith(characterRow)
  characterRow.append(heading,xinaButton)
  $('#fullportrait').onclick=()=>overlay('<canvas class="cleangirl" width="1024" height="1536"></canvas>',true)
  $('#sheetbtn').onclick=()=>overlay('<img class="sheetfull" src="'+sheet.src+'" alt="家彤原设图">')
  $('#trybattle').onclick=startGame
 }
 for(let el of $$('[data-time],[data-action]'))el.onclick=()=>{
  for(let b of el.parentElement.children)b.className=''
  el.className='chosen'
  if(el.dataset.time!=null)stageIndex=+el.dataset.time;else{artAction=+el.dataset.action;onlyScenery=artAction===4}
 }
}
function startStory(){showView('story');auto=false;$('#auto').className='';setStory(0);chime([523,659,784])}
function startGame(){showView('game');s=newRun();$('#actor').style.filter='';$('#layer').hidden=true;resetBoard();chime([523,659,784,1047])}
function home(){showView('home');$('#actor').style.filter=''}
function frame(ms){
 const dt=Math.max(0,Math.min(.1,(ms-last)/1000));last=ms
 if(!document.hidden){clock+=dt;music()
 if(view==='game'&&!paused&&s.mode==='play'){
  const prev=s.mode;tick(s,dt)
  if(prev!==s.mode)gameModal(s.mode)
 }else if(view==='story')updateStory(dt)
 if(ms-lastRender>=1000/30-1){
   lastRender=ms
   if(view==='home'&&clock>=chatUntil)$('#aside').hidden=true
   if(view==='home'||view==='story'){drawMenu(clock);drifting(clock);look()}
   else if(view==='bookview'){
    const c=$('#specimen').getContext('2d');backdrop(c,stageIndex,clock)
    if(!onlyScenery){
    shadows(c,41,100,12);shadows(c,115,100,stageIndex===3?17:10)
    hero(c,41,100,clock,['idle','run','cast','hurt'][artAction],clock%1)
    enemy(c,stageIndex,115,100,clock)
    if(artAction===2)bolt(c,56,85,114,82,clock%1,'auto')
    }
    if(!$('#overlay').hidden){
     if($('.cleanstage'))$('.cleanstage').getContext('2d').drawImage(c.canvas,0,0)
     if($('.cleangirl')){look();const p=$('.cleangirl').getContext('2d');p.clearRect(0,0,1024,1536);p.drawImage(portrait,0,0)}
    }
   }
   else if(view==='game'&&!paused)drawBoard()
 }
 }
 requestAnimationFrame(frame)
}
function fit(){let cv=$('#wind');cv.height=196;cv.width=round(196*innerWidth/innerHeight)}
async function boot(){
 if(offlineGained>=1)message('离开期间收集了 '+fmt(offlineGained)+' 分钟')
 $$('[data-icon]').forEach(el=>el.innerHTML=glyph(el.dataset.icon))
 $$('[data-spr]').forEach(el=>el.src=sprites[el.dataset.spr])
 $('.avatar img').src=illustration.src
 $('.xina-icon img').src=$('#xina-art').src
 $('[data-preview-xina]').onclick=previewXina
 await Promise.all([illustration.decode(),coast.decode(),...Object.values(battleAtlas).map(image=>image.decode())])
 landscape();fit();drawMenu(0);look()
 window.addEventListener('resize',fit)
 $('#begin').onclick=startStory;$('#quick').onclick=startGame
 $('#dev').onclick=$('#tab0').onclick=()=>book(0)
 $('#artwork').onclick=$('#tab1').onclick=()=>book(1)
 $('#closebook').onclick=$('#leave').onclick=home
 $('#chat').onclick=()=>{
   $('#aside').textContent=homeLines[chatIndex++%homeLines.length];$('#aside').hidden=false
   chatUntil=clock+3.5;chime([784,988])
   setTimeout(()=>{if(clock>=chatUntil-.15)$('#aside').hidden=true},3600)
 }
 $('#dismiss').onclick=()=>$('#overlay').hidden=true
 $('#overlay').onclick=e=>{if(e.target===$('#overlay'))$('#overlay').hidden=true}
 $('#auto').onclick=()=>{auto=!auto;$('#auto').classList.toggle('on',auto);nextLine=clock+1.8}
 $('#log').onclick=()=>overlay(script.slice(0,page+1).map(([who,line])=>'<p><b>'+who+'</b>'+line+'</p>').join(''))
 $('#skip').onclick=startGame
 $('#story').onclick=e=>{if(!e.target.closest('.storytools'))advance()}
 $('#audio').onclick=async()=>{
  try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();await audio.resume();sound=!sound
   $('#audio').innerHTML=glyph(sound?'sound':'mute');$('#audio').title=sound?'关闭声音':'开启声音';$('#audio').setAttribute('aria-label',$('#audio').title)
   if(sound)chime([523,784]);else await audio.suspend()
  }catch{message('当前浏览器不支持音频')}
 }
 $('#full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{message('此浏览器未启用全屏功能')}
 }
 if(!document.fullscreenEnabled)$('#full').hidden=true
 $('#save').onclick=()=>{
  const url=URL.createObjectURL(new Blob([cleanFile],{type:'text/html;charset=utf-8'})),a=document.createElement('a')
  a.href=url;a.download='Save-Saturday.html';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000)
 }
 document.addEventListener('keydown',e=>{
  if(e.repeat||$('#xina').open||$('#sar-dialog')?.open)return
  if(e.key==='Escape'){
    if(!$('#overlay').hidden)$('#overlay').hidden=true
    else if(view==='game')pauseGame();else home()
  }else if(view==='story'&&(e.code==='Space'||e.code==='Enter')&&(!e.target.closest('button')||e.target.closest('#line'))){e.preventDefault();advance()}
  else if(view==='game'&&/^[1-8]$/.test(e.key))playSlot(Number(e.key)-1)
 else if(view==='game'&&e.code==='KeyB'&&s){if(s.mode==='play')paused=true;shop()}
 })
 document.addEventListener('click',e=>{if(e.target.closest('button'))voice(659,.085,.02)})
 document.addEventListener('visibilitychange',()=>{save();if(document.hidden&&view==='game'&&!paused&&s.mode==='play')pauseGame()})
 connectBoard()
 requestAnimationFrame(frame)
}
boot().catch(err=>{console.error(err);message('画面未能加载，请刷新后重试')})
