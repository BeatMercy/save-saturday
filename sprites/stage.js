// All time arguments are milliseconds. No DOM dependency in the renderer.
function makeStage(ctx, atlas, images) {
  const {actors, enemies, effects, clips, grid}=atlas
  const {width:W,height:H}=ctx.canvas, floor=H-38
  const scale=W<500?1:1.5
  const round=Math.round, sin=Math.sin, clamp=v=>Math.max(0,Math.min(1,v))
  ctx.imageSmoothingEnabled=false
  function rect(x,y,w,h,c){
    ctx.fillStyle=c
    ctx.fillRect(round(x),round(y),round(w),round(h))
  }
  function sky(t,chapter,mode){
    const [top,horizon,sea,hill,sun,deck]=[
      ['#78bfce','#fff1cd','#68b0b7','#73a0a0','#ffefb2','#cd9976'],
      ['#ce98a6','#ffe4a3','#928fa7','#9c8190','#ffe69e','#b78270'],
      ['#4e5387','#efac89','#586f90','#5c6382','#f8d698','#986b68'],
      ['#1e2a51','#656499','#374c73','#42476e','#ffecba','#725962']
    ][chapter]
    const shore=floor-66
    function col(a,b,v){
      const rgb=k=>k.slice(1).match(/../g).map(n=>parseInt(n,16))
      const x=rgb(a),y=rgb(b)
      return 'rgb('+x.map((n,j)=>round(n*(1-v)+y[j]*v)).join(',')+')'
    }
    for(let y=0;y<shore;y+=6)rect(0,y,W,6,col(top,horizon,y/shore))
    const cx=round(W*.73)
    for(let dy=-24;dy<24;dy+=3){
      let n=round(Math.sqrt(625-dy*dy))
      rect(cx-n,44+dy,n*2,3,sun)
    }
    if(chapter>1)for(let i=0;i<35;i++)rect((71*i+13)%W,(i*i*3+8)%72,2,2,i%4?'#fff7cb8f':'#fff7cb')
    for(let i=0;i<6;i++){
      const x=(i*153+Math.floor(t/420))%(W+160)-104,y=14+(i*37)%67
      for(let j=0;j<6;j++)rect(x+j*13,y-((j*5+i)%9)*2,25,5+((j*5+i)%9)*2,chapter>1?'#f6ddd528':'#fff6de9c')
      rect(x-15,y+7,35,3,'#fff9e455')
    }
    for(let x=0;x<W;x+=4){
      let h=round((1+sin(x*.023+1.1))*12+sin(x*.07)*4+sin(x*.13)*2+9)
      rect(x,shore-h,4,h,hill)
    }
    const bx=round((mode===0?.5:.37)*W),by=shore-14
    rect(bx-3,by-33,11,33,'#fff1cf');rect(bx-5,by-17,15,17,'#fff1cf')
    rect(bx-3,by-27,11,6,'#cc7260');rect(bx-5,by-11,15,6,'#cc7260')
    rect(bx-6,by-42,17,10,'#4a666e');rect(bx-2,by-40,8,5,sun)
    rect(bx-4,by-45,13,3,'#bc6758');rect(bx,by-48,5,3,'#bc6758')
    rect(bx-22,by,47,14,hill);rect(bx-32,by+7,73,7,hill)
    rect(0,shore,W,66,sea);rect(0,shore,W,3,horizon)
    for(let i=0;i<54;i++)rect((i*117+round(3*sin(i+t/900)))%W,shore+4+i*17%57,3+i%5*4,2,i%4?'#fffadc55':'#fffadcab')
    for(let i=0;i<7;i++)rect(cx-9+sin(i*1.41+t/650)*8,shore+3+7*i,12+i%4*6,2,sun)
    const rail=chapter>1?'#344053':'#446369'
    for(let x=0;x<W;x+=53){rect(x,floor-42,6,43,rail);rect(x,floor-42,2,43,'#fff6d75a')}
    rect(0,floor-41,W,5,rail);rect(0,floor-42,W,2,'#efe7c7')
    rect(0,floor-22,W,3,rail)
    for(let x of [10,W-15]){
      rect(x,0,6,floor,rail);rect(x+1,0,1,floor,'#fff4cf66')
      for(let j=0;j<3;j++)rect(x,floor-44+j*13,6,6,'#f8bf64')
    }
    rect(0,floor-4,W,42,deck);rect(0,floor-4,W,3,'#ffdf91')
    for(let i=0;i<4;i++){
      let y=floor+4+i*10
      rect(0,y,W,2,'#663f506e');rect(0,y+2,W,1,'#fff2ca69')
      for(let x=i%2*47;x<W;x+=94){rect(x,y-8,2,8,'#663f506e');rect(x+7,y-6,2,2,'#70485877')}
    }
    rect(0,H-10,W,10,'#394351')
    for(let x=0;x<W;x+=20)rect(x,H-10,12,4,'#f0c66f')
  }
  function draw(file,n,x,y,s=1,anchor=grid.foot){
    const {width:w,height:h,columns:c}=grid
    ctx.drawImage(images[file],n%c*w,Math.floor(n/c)*h,w,h,round(x-anchor[0]*s),round(y-anchor[1]*s),round(w*s),round(h*s))
  }
  function shadow(x,d=1){
    const r=round(28*scale*d)
    rect(x-r,floor+1,2*r,5,'#472c4866');rect(x-r+8,floor+6,2*r-16,2,'#472c4844')
  }
  function emotion(symbol,x,y){
    const a=symbol==='anger'
    const pixels=a?['..##.##..','..##.##..','.##...##.','##.....##','.........','##.....##','.##...##.','..##.##..','..##.##..']:['...#####.','...#...#.','...#...#.','...#..##.','.###.###.','####..#..','.##......']
    const u=scale>1?3:2, rows=pixels.length
    x=round(x)-4*u;y=Math.max(6,round(y)-Math.ceil(rows/2)*u)
    rect(x-2*u,y,13*u,rows*u,'#46394b');rect(x,y-2*u,9*u,(rows+4)*u,'#46394b')
    rect(x-u,y-u,11*u,(rows+2)*u,'#46394b')
    rect(x-u,y,11*u,rows*u,'#fffbee');rect(x,y-u,9*u,(rows+2)*u,'#fffbee')
    rect(x+2*u,y+(rows+1)*u,2*u,2*u,'#46394b')
    rect(x+2*u,y+(rows+1)*u,u,u,'#fffbee')
    pixels.forEach((r,j)=>[...r].forEach((p,i)=>{if(p==='#')rect(x+i*u,y+j*u,u,u,a?'#e45549':'#50457f')}))
  }
  function showParty(frame,t,drag){
    function actor(i,f){
      const [n,ms,x=0,y=0,mark]=f,px=(i+.5)*W/4
      const xx=px+x*scale,yy=floor+y*scale
      draw(actors[i].file,n,xx,yy,scale)
      if(mark)emotion(mark,xx+23*scale,yy-(n===7||n===11?82:91)*scale)
    }
    for(let i=0;i<4;i++){
      shadow((i+.5)*W/4)
      if(!drag||drag.i!==i)actor(i,frame)
    }
    if(drag)actor(drag.i,drag.frame)
  }
  function skill(i,foe,t){
    const a=actors[i],u=W*.23,v=W*.77,y=floor,mid=y-40*scale
    const last=a.hits.at(-1)[0]
    let hit=a.hits.findLast(h=>t>=h[0])
    const age=hit?t-hit[0]:9999
    const n=sample(atlas.cast,t)[0]
    shadow(u);shadow(v,.9)
    draw(a.file,n,u,y,scale)
    const ey=foe===1?8+3*sin(t/210):0
    draw(enemies.file,foe*4+(age<160?3:0),v+Math.max(0,1-age/160)*9,y-ey,scale)
    const spell=(k,x,z,size=1)=>draw(effects.file,i*4+k,x,z,size*scale,grid.center)
    if(t>=250&&t<460)spell(0,u+36*scale,mid,.55)
    if(i===1&&t>=460&&t<1120){
      spell(t<610?1:t<880?2:3,u+61*scale,mid,1.02)
      if(t>=610&&t<850)spell(3,v,mid,.85)
    }else if(i!==1){
      a.hits.forEach(([at,amt],idx)=>{
        const travel=i===2?120:240, p=clamp((t-at+travel)/travel)
        if(t>=at-travel&&t<at)spell(1,(u+30)*(1-p)+v*p,mid-sin(p*Math.PI)*18+idx*6,i===2?.5:.73)
        if(t>=at&&t<at+(i===2?125:190)){
          ctx.save();ctx.globalAlpha=.92-.45*clamp((t-at)/165)
          spell(2,v-15*scale,mid+idx*4,.98);ctx.restore()
        }
      })
      if(t>last+175&&t<last+500){
        const r=(t-last-175)/325
        spell(3,i===3?v-(v-u)*r:v,mid-13*r,.98)
      }
    }
    a.hits.forEach(([time,amt],j)=>{
      if(t>=time&&t-time<340)number('−'+amt,v+(j-(a.hits.length-1)/2)*32,mid-42*scale-(t-time)*.09,'#ffdda3')
    })
    if(t>last&&t<last+450&&(i===1||i===3))number(i===1?'+36':'+30',u,mid-47*scale-(t-last)*.06,i===1?'#9cebc3':'#a4ebff')
  }
  function number(n,x,y,c){
    ctx.textAlign='center';ctx.font='bold 18px monospace';ctx.lineWidth=4;ctx.strokeStyle='#243340';ctx.strokeText(n,round(x),round(y));ctx.fillStyle=c;ctx.fillText(n,round(x),round(y))
  }
  function bestiary(i,t,clip){
    const [n,ms,dx=0,dy=0]=sample(clip,t),x=W/2,hover=i===1?9+3*sin(t/185):0
    const s=scale>1?2.25:1.75
    shadow(x,1.35)
    draw(enemies.file,4*i+n,x+dx*s,floor+dy*s-hover,s)
    if(n===1)number('!',x,floor-75*s-hover,'#ffbd6a')
  }
  function render(state){
    const {mode,i,foe,t,clip,drag,clock}=state
    sky(clock,mode===0?0:mode===1?foe:i,mode)
    if(mode===0)showParty(sample(clip,t),clock,drag)
    if(mode===1)skill(i,foe,t)
    if(mode===2)bestiary(i,t,clip)
  }
  return {render,draw}
}
function duration(frames){return frames.reduce((a,b)=>a+b[1],0)}
function sample(frames,t){
  for(const f of frames){if(t<f[1])return f;t-=f[1]}
  return frames[frames.length-1]
}
function timeline(atlas,mode,i){
  if(!mode)return atlas.clips[i].frames
  if(mode===1)return atlas.cast
  const e=atlas.enemies.rows[i]
  return [[0,550],[1,e.windup],...e.hits.flatMap((h,j)=>[[2,150,-14,-7],[0,j+1===e.hits.length?360:150]]),[3,260,6,-2],[0,400]]
}
if(typeof module!=='undefined')module.exports={makeStage,sample,duration,timeline}
