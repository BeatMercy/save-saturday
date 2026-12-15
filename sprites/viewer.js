(async function(){
  const $=s=>document.getElementById(s),scene=$('scene')
  const nav=Array.from(document.querySelectorAll('nav button'))
  const data=JSON.parse($('manifest').textContent)
  const a=data.actors?data:await (await fetch('atlas.json')).json()
  const {actors,enemies,clips,effects}=a, images={}
  await Promise.all([...actors,enemies,effects].map(async r=>{
    const im=new Image();im.src=a.embedded?.[r.file]||r.file;await im.decode();images[r.file]=im
  }))
  let stage,scale,mode=0,i=0,foe=0,clip,t=0,clock=0,play=true,last=0,drag=null
  let film=[],btns=[],steps=[],filmNumbers=[]
  function resize(){
    const small=window.innerWidth<600
    scene.width=small?384:640;scene.height=small?218:276
    scale=small?1:1.5
    stage=makeStage(scene.getContext('2d'),a,images)
  }
  function run(v){play=v;$('play').textContent=play?'暂停':'播放'}
  function button(label,fn){
    const b=document.createElement('button');b.textContent=label;b.onclick=fn;return b
  }
  function thumb(file,n){
    const cv=document.createElement('canvas');cv.width=cv.height=96
    cv.getContext('2d').drawImage(images[file],n%4*96,(n>>2)*96,96,96,0,0,96,96)
    return cv
  }
  function select(index){
    i=index;t=0;drag=null;run(true);clip=timeline(a,mode,i)
    btns.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
    const e=enemies.rows[i],h=actors[i]
    $('duel').hidden=mode!==1
    $('names').replaceChildren()
    const names=mode===0?actors.map(r=>r.name):mode===1?[h.name,enemies.rows[foe].name]:[e.time+'　'+e.place+'　·　'+e.name]
    for(const name of names){const el=document.createElement('span');el.textContent=name;$('names').append(el)}
    $('title').textContent=mode===0?clips[i].name:mode===1?h.name+' · '+h.skill+'　'+h.cooldown+' 秒':e.name+' · '+e.move+'　'+e.rank
    $('hint').textContent=mode===0?clips[i].note:mode===1?h.effect+' '+h.cue:e.cue+'　生命 '+e.hp+'，攻击间隔 '+e.period+' 秒。'
    filmNumbers=mode===0?[...new Set(clip.map(f=>f[0]))]:mode===1?[20,21,22,23]:[0,1,2,3]
    let played=0
    steps=clip.map(f=>{let start=played;played+=f[1];return start})
    if(mode===1)steps=[...new Set(steps.concat(h.hits.map(h=>h[0]),[1090]))].sort((x,y)=>x-y)
    const file=mode===2?enemies.file:mode===1?h.file:actors[0].file
    film=filmNumbers.map(n=>{
      let k=clip.findIndex(f=>f[0]===n)
      const b=button('',()=>{run(false);t=duration(clip.slice(0,k));drag=null})
      b.setAttribute('aria-label','定格 '+n)
      b.append(thumb(file,mode===2?4*i+n:n))
      let s=document.createElement('span');s.textContent=String(n).padStart(2,'0');b.append(s)
      return b
    })
    $('frames').style.gridTemplateColumns='repeat('+Math.min(6,film.length)+',1fr)'
    $('frames').replaceChildren(...film)
  }
  function switchMode(m){
    mode=m
    nav.forEach((b,k)=>b.setAttribute('aria-pressed',m===k))
    btns=[clips,actors,enemies.rows][m].map((v,k)=>{
      const b=button(v.name,()=>select(k))
      if(m)b.prepend(thumb(m===1?effects.file:enemies.file,4*k))
      return b
    })
    $('choices').replaceChildren(...btns);select(0)
  }
  enemies.rows.forEach((e,j)=>$('foe').add(new Option(e.name,j)))
  $('foe').onchange=()=>{foe=Number($('foe').value);select(i)}
  nav.forEach((b,k)=>b.onclick=()=>switchMode(k))
  $('play').onclick=()=>run(!play)
  function step(sign){
    run(false)
    t=sign>0?(steps.find(x=>x>t+.5)??0):(steps.findLast(x=>x<t-.5)??steps.at(-1))
  }
  $('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1)
  $('seek').oninput=()=>{run(false);t=Number($('seek').value)*(duration(clip)-1)/1000}
  function locate(e){
    const b=scene.getBoundingClientRect()
    return {x:(e.clientX-b.left)/b.width*scene.width,y:(e.clientY-b.top)/b.height*scene.height}
  }
  scene.onpointerdown=e=>{
    if(mode||drag)return
    let {x,y}=locate(e)
    if(y<10||y>scene.height-16)return
    const who=Math.max(0,Math.min(3,Math.floor(x*4/scene.width)))
    scene.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,i:who,px:x,py:y,x:0,y:0,held:0,angry:clips[i].id==='angry'||(clips[i].id!=='song'&&who%2===1),frame:[2,0]}
  }
  scene.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId||drag.drop!=null)return
    let {x,y}=locate(e)
    drag.x=Math.max(-24,Math.min(24,(x-drag.px)/scale))
    drag.y=Math.max(-62,Math.min(0,(y-drag.py)/scale))
  }
  scene.onlostpointercapture=scene.onpointercancel=scene.onpointerup=e=>{
    if(drag?.id!==e.pointerId||drag.drop!=null)return
    drag.tap=drag.held<220&&drag.y>-7;drag.drop=0
  }
  function tick(now){
    const dt=last?Math.min(70,now-last):0;last=now
    if(play){const inc=dt*Number($('rate').value);clock+=inc;t=(t+inc)%duration(clip)}
    if(drag){
      const d=drag
      if(d.drop==null){
        d.held+=dt
        const shake=Math.floor(d.held/(d.angry?152:255))%2
        d.frame=d.held<110?[2,0]:[(d.angry?6:10)+shake,0,d.x,Math.min(-9,d.y)-shake*2,d.angry?'anger':'note']
      }else{
        d.drop+=dt
        if(d.tap){
          d.frame=sample(clips[0].frames,250+d.drop)
          if(d.drop>1900)drag=null
        }else{
          const f=Math.min(1,d.drop/175)
          d.frame=f<1?[12,0,d.x*(1-f),Math.min(-9,d.y)*(1-f*f)]:[d.drop<315?13:d.drop<455?14:15,0]
          if(d.drop>700)drag=null
        }
      }
    }
    stage.render({mode,i,foe,clip,t,clock,drag})
    const n=sample(clip,t)[0]
    $('seek').value=Math.round(1000*t/(duration(clip)-1))
    $('stamp').textContent=String(n).padStart(2,'0')+' · '+(t/1000).toFixed(2)+'s'
    film.forEach((b,j)=>b.setAttribute('aria-pressed',filmNumbers[j]===n))
    requestAnimationFrame(tick)
  }
  resize();switchMode(0)
  window.addEventListener('resize',resize)
  requestAnimationFrame(tick)
})().catch(e=>{document.getElementById('title').textContent='资源载入失败，请打开打包后的 Sprites.html 或通过本地 HTTP 服务预览。';console.error(e)})
