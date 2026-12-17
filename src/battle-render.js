// Render state comes from the combat model. No timers or gameplay mutations here.
function skillSprite(c,k,frame,x,y,size=28){
 const image=battleAtlas.skills
 if(!image.complete||!image.naturalWidth)return
 const row=supports[k].row
 c.drawImage(image,frame*96,row*96,96,96,round(x-size/2),round(y-size/2),size,size)
}
function drawActors(c){
 const t=s.age
 // Draw enemies from back to front, including their brief defeat fade.
 for(const e of [...s.foes].reverse()){
  const x=round(e.x-s.distance),dead=e.hp<=0
  if(x>190||x< -30)continue
  const charging=!dead&&e.next<.48&&x<=138
  shadows(c,x,100,e.type===3?17:10)
  c.save()
  if(dead)c.globalAlpha=Math.max(0,1-(t-e.deadAt)/.6)
  else if(e.flash>.09)c.globalAlpha=.55
  enemy(c,e.type,x+(e.flash>0?2:0)-(e.attackAnim>0?5:0),100,t,
   e.flash>0?'hurt':e.attackAnim>0?'attack':charging?'charge':'idle')
  c.restore()
  if(dead)continue
  const width=e.type===3?32:23,y=e.type===3?51:e.type===2?60:67
  pix(c,'x',x-width/2,y,width,3);pix(c,'r',x-width/2+1,y+1,(width-2)*e.hp/e.max,1)
  if(charging){pix(c,'l',x-1,y-7,2,3);pix(c,'l',x-1,y-3,2,1)}
 }
 const target=targetOf(s),tx=target?target.x-s.distance:110
 for(const a of [...s.party].sort((a,b)=>supports[a.k].x-supports[b.k].x)){
  const d=supports[a.k],x=d.x,y=100
  const active=a.kind==='cast'||a.kind==='basic',phase=active?Math.min(1,(t-a.at)/a.duration):0
  const action=active?a.kind:s.moving?'run':a.hurt>0?'hurt':'idle'
  shadows(c,x,y,9)
  if(a.kind==='cast'){
   for(let i=0;i<8;i++){
    const r=10+2*Math.sin(phase*PI),angle=i*PI/4+t*2
    pix(c,d.color,x+Math.cos(angle)*r,98+Math.sin(angle)*2,2,1)
   }
  }
  hero(c,x-(a.hurt>0?1:0),y,t+a.k*.16,action,phase,a.k)
  pix(c,'#162a38cc',x-8,102,16,2);pix(c,d.color,x-7,102,14,1)
  if(s.shield>0&&a.k===1){
   for(let i=0;i<18;i++){
    const ang=i*PI/9
    pix(c,'#a4e5f0',x+14*Math.cos(ang),85+17*Math.sin(ang),1,2)
   }
  }
  if(a.kind==='basic'&&phase<.55){
   const p=Math.min(1,phase/.5),px=mix(x+7,tx,p)
   pix(c,d.color,px,85,3,1);pix(c,'w',px+2,85)
  }
  if(a.kind==='cast'&&t-a.at<CAST_HIT){
   const p=Math.max(0,(t-a.at-.12)/(CAST_HIT-.12))
   skillSprite(c,a.k,p?1:0,mix(x+8,tx,p),83-Math.sin(p*PI)*6,18+5*a.command.n)
  }
  if(s.moving&&t% .3<.1)pix(c,'#c3b79c',x-8,99,2,1)
 }
 let floats=''
 for(const [i,ev] of s.events.entries()){
  const u=t-ev.at,k=ev.k??1,d=supports[k]
  const friendly=['guard','heal','enemy'].includes(ev.kind)
  const x=friendly?d.x:ev.x-s.distance
  if(ev.kind==='skill'){
   if(u<.42)skillSprite(c,k,u<.23?2:3,x,82,28+7*ev.n)
   continue
  }
  if(ev.kind==='deer'&&u<.4){tile(c,deerArt,66,45);pix(c,'l',x-1,60,2,35)}
  if(u<.16){
   if(ev.kind==='basic'){pix(c,'w',x-2,81,5,1);pix(c,'l',x,79,1,5)}
   else if(friendly)mark(c,x,78,d.color,2)
  }
  const color=ev.kind==='enemy'?'#ff9c93':friendly?'#b9ffd1':ev.kind==='basic'?'#fff7d5':d.color
  const number=ev.kind==='enemy'?(ev.amt?'−'+ev.amt:'格挡'):friendly?'+'+ev.amt:ev.amt
  floats+='<b class="'+(ev.kind==='basic'?'basic-number':'')+'" style="left:'+((x+(i%3-1)*3)/1.6)+'%;top:'+((65-u*19-(i%2)*5)/1.2)+'%;color:'+color+';opacity:'+Math.min(1,(.86-u)*4)+'">'+number+'</b>'
 }
 $('#floaters').innerHTML=floats
}
