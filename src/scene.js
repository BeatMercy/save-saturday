const fieldColors = ['#232d3a','#34444f','#455960','#587273','#748883','#96a18d','#b5b992','#e2d4a5','#d7aa68','#9e6b55','#ba6255','#f29872','#eee5c9','#fff3d6','#f4e5d9','#dbd4ce','#c7c5cd','#b7bdc9','#a5bacb','#97aebd','#73959f','#63808d','#617083','#555b6f','#414454','#afa69f','#837475','#90b2c4','#a1bfd1','#b1c7d6','#d3c4b9','#749fae','#87b0ba','#99bcc1','#b3c9c7','#887f92','#878aab','#b3abc4','#d9c0cc','#e4d3c1']
const RGB=hex=>hex.match(/[0-9a-f]{2}/gi).map(a=>parseInt(a,16)),mix=(a,b,f)=>a+(b-a)*f
const colors=fieldColors.map(RGB)
function grade(r,g,b,y,n){
 let l=r*.28+g*.54+b*.18
 if(n===0)return [r,g,b]
 if(n===1){
   let glow=Math.max(0,1-Math.abs(y-.49)*2.3)
   return [r*.84+l*.22+glow*26,g*.71+l*.19+glow*9,b*.54+l*.16+31]
 }
 let night=n===3
 let f=Math.max(0,1-Math.abs(y-.52)*1.85)
 return night?[r*.21+5+f*9,g*.28+8+f*12,b*.38+22+f*14]:[r*.37+10+f*49,g*.36+15+f*13,b*.40+42+f*5]
}
function sceneBase(w,h){
 const base=pixelCanvas(w,h),ctx=base.getContext('2d',{willReadFrequently:true})
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
 ctx.drawImage(coast,0,0,w,h)
 let bits=ctx.getImageData(0,0,w,h),d=bits.data
 // Map each native pixel to a fixed palette for clean clusters.
 for(let i=0;i<d.length;i+=4){
  let a=d[i],b=d[i+1],c=d[i+2],best=Infinity,index=0
  let l=.27*a+.56*b+.17*c
  a=mix(a,l,.19);b=mix(b,l,.15);c=mix(c,l,.19)
  colors.forEach(([r,g,k],n)=>{
    let distance=(r-a)**2+1.15*(g-b)**2+(k-c)**2
    if(distance<best){best=distance;index=n}
  })
  let color=colors[index]
  d[i]=color[0];d[i+1]=color[1];d[i+2]=color[2]
 }
 ctx.putImageData(bits,0,0);return base
}
function stageBase(n){
 const can=pixelCanvas(160,120),c=can.getContext('2d',{willReadFrequently:true})
 c.drawImage(nativeBase,0,0)
 // Stone sea wall. A contrasting unbroken walking edge anchors the actors.
 const row=(color,y,h)=>pix(c,color,0,y,160,h)
 row('#9b8980',95,6);row('#c1ada0',97,3);row('#f8deae',100,1);row('#b59d87',101,2)
 row('#6c6060',103,1);row('#3c4050',104,16)
 let seed=425
 const rng=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let y=105;y<121;y+=6){
  for(let x= -round(rng()*14);x<160;){
    let width=9+round(rng()*14)
    pix(c,rng()>.55?'#656271':'#555766',x,y,width-1,5);pix(c,'#887b79',x+1,y,width-3)
    pix(c,'#464652',x,y+4,width-1);pix(c,'#454655',x,y+3,2,1);x+=width
  }
 }
 for(let i=0;i<55;i++)pix(c,i%2?'#d1bfa4':'#aa9787',round(rng()*160),95+round(rng()*4),1+round(rng()*7))
 function grass(x,y,deep){
  for(let j=0;j<5;j++){
   let height=round(rng()*5)
   pix(c,deep?'#303d45':'#5b6b59',x+j,y-height,1,height+1)
   pix(c,deep?'#48635f':'#aeb47d',x+j,y-height-1)
   if(rng()<.25)pix(c,deep?'#779283':'#f5e2ad',x+j,y-height-2)
  }
 }
 for(let j=0;j<6;j++){grass(j*3,99);grass(157-j*3,99)}
 for(let j=0;j<35;j++)grass(j*5,120,true)
 let buf=c.getImageData(0,0,160,120),d=buf.data
 for(let i=0;i<d.length;i+=4){
  let [r,g,b]=grade(d[i],d[i+1],d[i+2],Math.floor(i/640)/109,n)
  d[i]=r;d[i+1]=g;d[i+2]=b
 }
 c.putImageData(buf,0,0)
 if(n>=2){
  for(let j=0;j<27;j++){let x=round(rng()*160),y=round(rng()*34);pix(c,j%3?'#9095b6':'#e7d5b8',x,y)}
  for(let j=0;j<17;j++)pix(c,j%2?'#f4ce91':'#c68c71',17+round(rng()*40),60+round(rng()*14))
  for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
   if(i*i+j*j<31&&(i-2)**2+(j+2)**2>27)pix(c,'#fff2c8',108+i,22+j)
  }
 }
 return can
}
let backdrops=[],nativeBase,wideBase
function landscape(){
 wideBase=sceneBase(352,198);nativeBase=sceneBase(160,109);backdrops=[0,1,2,3].map(stageBase)
}
function glints(c,t,n,w,h){
 let unit=w/160
 for(let i=0;i<19;i++){
  let tick=(t*.6+i*.433)%1
  if(tick>.5)continue
  let x=round((74+(i*53%61)+tick*4)*unit),y=round((.566+(i*17%14)/100)*h)
  if(x<.62*w&&y<.623*h)continue
  pix(c,n>=2?'#9795bd':n===1?'#ffe3b1':'#fff5d8',x,y,(tick<.28?2:1)*unit)
  if(i%3===1&&tick>.26&&tick<.4)mark(c,x,y,n>=2?'#b1b1c9':'w',1)
 }
 const light=t%1.6<.8?.039:.113
 pix(c,n>=2?'#ff9a61':'#ee8661',light*w,.467*h,2*unit,2*unit)
 if(n>=2)pix(c,'l',.565*w,.55*h)
 else for(let i=0;i<3;i++){
  let u=(t*4.5+i*9)%(w+90)-40,v=(.22+i*.028)*h+Math.sin(i+t*.6)*2
  if(i===2)v-=10
  let sign=Math.sin(t*3+i*2)>.23?1:-1
  const col=n===1?'#72575e':'#4e626e'
  pix(c,col,u,v);pix(c,col,u-2,v+sign,2);pix(c,col,u+1,v+sign,2)
 }
}
function backdrop(c,n,t,distance=0){
 // Mirror tiles so the horizon and the sea wall meet at a continuous edge.
 // Near scenery travels farther than the horizon; all offsets use world distance.
 function band(y,h,speed){
  const offset=distance*speed,first=Math.floor(offset/160),shift=offset%160
  for(let j=0;j<2;j++){
   const left=round(j*160-shift)
   c.save();c.translate(left,0)
   if((first+j)%2){c.translate(160,0);c.scale(-1,1)}
   c.drawImage(backdrops[n],0,y,160,h,0,y,160,h);c.restore()
  }
 }
 band(0,53,.08);band(53,42,.25);band(95,25,1)
 glints(c,t,n,160,109)
 // Visible movement in the foreground follows forward travel.
 for(let i=0;i<12;i++){
  let x=round(164-((i*39+t*(3+i%4))%170)),y=round(14+((i*47+t*5)%95)+3*Math.sin(t*1.7+i))
  pix(c,n<2?(i%2?'#f3e1aa':'#98a580'):'#e5bc97',x,y,1+i%2)
 }
}
function drawMenu(t){
 const c=$('#sky').getContext('2d')
 c.drawImage(wideBase,0,0);glints(c,t,0,352,198);if(!reduced)train(c,t)
}
function drifting(t){
 const cv=$('#wind'),c=cv.getContext('2d')
 c.clearRect(0,0,cv.width,cv.height)
 for(let i=0;i<31;i++){
   let x=cv.width+7-((t*(6+i%8)+(i*117))%(cv.width+14)),y=5+((t*(2+(i%3))+43*i)%cv.height)+Math.sin(t*1.7+i)*4
   c.globalAlpha=.45+.35*Math.sin(t+i*4)
   if(i%4===1){pix(c,'#f3e6b4',x,y,2,1);pix(c,'#fdf2c2',x+1,y-1)}
   else if(i%5===2){pix(c,'#899e70',x,y,2,1);pix(c,'#5f846e',x-1,y+Math.sign(Math.sin(i+t*2)))}
   else if(i%3===1)mark(c,round(x),round(y),'#ffe7af',1)
   else pix(c,'w',x,y)
 }
 c.globalAlpha=1
}
// Coastal two-car electric train, drawn behind the foreground signals.
function railcar(c,x,y){
 c.save();c.translate(round(x),y)
 const box=(col,a,b,w,h)=>pix(c,col,a,b,w,h)
 const dark='#394654',sea='#506e69',light='#95afa0',cream='#e6d9b6',sky='#a3b6b8',rim='#6c7a7e'
 for(let n=0;n<2;n++){
   c.save();c.translate(115*n,0)
   box(dark,0,32,115,3)
   box(dark,8,33,15,5);box(dark,90,33,15,5)
   box(rim,28,34,36,3)
   box(rim,5,1,102,3);box(sky,6,1,100,1)
   for(let z of [16,69]){box(rim,z,-2,26,3);box('#c4c4b7',z,-2,26,1)}
   box(dark,0,5,112,27);box(dark,2,3,108,30)
   box(cream,1,6,110,24);box(cream,3,4,106,3)
   box(sea,1,22,110,9);box(light,1,23,110,1)
   for(let z of [5,42,79]){
     box(rim,z,7,13,23);box(cream,z+1,8,11,14);box(sea,z+1,22,11,8)
     box(dark,z+2,9,9,10);box(sky,z+3,10,7,7);box(rim,z+6,8,1,22)
     for(let dz of [15,25]){
       box(dark,z+dz,9,9,10);box('#82969b',z+dz+1,11,7,7)
       box('#a3bcc5',z+dz+1,11,6,3);box('#d1d0bc',z+dz+1,11,2,1)
       box('#637a85',z+dz+4,16,4,2)
     }
   }
   box('#f9d597',1,23,3,2);box('#b97562',108,23,3,2)
   for(let i=0;i<7;i++){
    box(dark,44+i*2,-3-i,2,1);box(dark,56-i*2,-10-i,2,1)
   }
   box(dark,38,-17,14,1)
   c.restore()
 }
 c.restore()
}
function train(c,t){
 let phase=t%26
 if(phase<7||phase>15)return
 railcar(c,354-(phase-7)*75,125)
 c.drawImage(wideBase,22,96,8,67,22,96,8,67)
 c.drawImage(wideBase,28,129,21,35,28,129,21,35)
 c.drawImage(wideBase,317,80,5,83,317,80,5,83)
}
