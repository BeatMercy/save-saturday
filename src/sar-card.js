/* Save Saturday SAR renderer v0.1 – original Canvas 2D implementation. */
;(function(global){
'use strict';
const W=700,H=1000,clamp=(n,a,b,f)=>Number.isFinite(+n)?Math.max(a,Math.min(b,+n)):f;
const color=(v,f)=>/^#[0-9a-f]{6}$/i.test(v||'')?v:f;
const defaults={format:'langcore-sar-card',version:1,kind:'card',name:'希娜 · 星夜来信',author:'BeatMercy',face:{title:'希娜 · 星夜来信',rarity:'SSR',fit:{scale:1.04,x:0,y:15}},effect:{pattern:2,material:1,lighting:3,motif:1,holo:78,glass:65,sand:46,depth:80,colors:{edgeSpec:'#f8e1a9',edgeBase:'#877052',metalTint:'#c5b0ff',aura:'#778bdc',sand1:'#fceac2',sand2:'#9fb9ff',part1:'#e8dbff',part2:'#e5f3ff'}},settings:{back:1,angle:14,motion:75,speed:80}};
function validImage(s){return typeof s==='string'&&s.length<17e6&&(/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=\s]+$/i.test(s)||/^https:\/\/(raw\.githubusercontent\.com\/|cdn\.jsdelivr\.net\/gh\/)[A-Za-z0-9_./@-]+\.(png|jpe?g|webp)$/i.test(s)&&!s.includes('..')||/^[A-Za-z0-9_./-]+\.(png|jpe?g|webp)$/i.test(s)&&!s.includes('..')&&!s.startsWith('/'))}
function normalize(v={}){
 const d=JSON.parse(JSON.stringify(defaults)),f=v.face||{},e=v.effect||{},s=v.settings||{},fit=f.fit||{};
 d.name=String(v.name||d.name).slice(0,100);d.author=String(v.author||d.author).slice(0,100);d.face.title=String(f.title||d.name).slice(0,70);d.face.rarity=String(f.rarity||'SSR').slice(0,8);
 for(const k of ['character','background','frame'])if(validImage(f[k]))d.face[k]=f[k];if(validImage(v.cover))d.cover=v.cover;
 for(const [k,a,b] of [['scale',.3,2],['x',-500,500],['y',-700,500]])d.face.fit[k]=clamp(fit[k],a,b,d.face.fit[k]);
 for(const [k,b] of [['pattern',5],['material',5],['lighting',3],['motif',5],['holo',100],['glass',100],['sand',100],['depth',100]])d.effect[k]=clamp(e[k],0,b,d.effect[k]);
 for(const k in d.effect.colors)d.effect.colors[k]=color(e.colors?.[k],d.effect.colors[k]);if(Array.isArray(e.colors?.sequins))d.effect.colors.sequins=e.colors.sequins.slice(0,4).map((c)=>color(c,'#ffffff'));
 for(const [k,b] of [['back',2],['angle',45],['motion',100],['speed',200]])d.settings[k]=clamp(s[k],0,b,d.settings[k]);return d;
}
function loadImage(src){return new Promise((resolve,reject)=>{const im=new Image;im.onload=()=>resolve(im);im.onerror=()=>reject(new Error('图片加载失败'));im.src=src})}
const stars=Array.from({length:125},(_,i)=>({x:(i*149.73+31)%W,y:(i*i*71.17+57)%H,r:1+(i%5)*.39,p:i*2.399}));
function render(ctx,raw,images={},t=0,px=0,py=0){
 const c=normalize(raw),e=c.effect,s=c.settings,C=e.colors;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);ctx.save();
 const bg=ctx.createRadialGradient(320,290,20,350,490,670);bg.addColorStop(0,C.aura);bg.addColorStop(.6,'#292c54');bg.addColorStop(1,'#101321');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 if(images.background)ctx.drawImage(images.background,0,0,W,H);
 const light=ctx.createRadialGradient(350+px*130,330+py*130,0,350+px*130,330+py*130,440);light.addColorStop(0,[C.aura+'48','#c5b0ff85','#ffd78d88','#b2d6ff80'][Math.round(e.lighting)]);light.addColorStop(1,C.aura+'00');ctx.fillStyle=light;ctx.fillRect(0,0,W,H);
 ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.24*e.holo/100;ctx.translate(W/2,H/2);ctx.rotate((px*.18+t*.035));ctx.strokeStyle=C.metalTint;ctx.lineWidth=1.4;
 const pat=Math.round(e.pattern);
 if(pat===0||pat===2){for(let i=0;i<9;i++){ctx.beginPath();ctx.ellipse(0,0,160+i*53,100+i*48,i*.25,0,Math.PI*2);ctx.stroke()}}
 else if(pat===1||pat===5){for(let i=-1100;i<1100;i+=pat===1?85:125){ctx.beginPath();ctx.moveTo(i,-900);ctx.lineTo(i+1300,900);ctx.moveTo(i,900);ctx.lineTo(i+1300,-900);ctx.stroke()}}
 else if(pat===3){for(let i=0;i<32;i++){let a=i*2.399;ctx.beginPath();ctx.moveTo(Math.cos(a)*90,Math.sin(a)*90);ctx.lineTo(Math.cos(a+.3)*660,Math.sin(a+.3)*660);ctx.stroke()}}
 else {for(let i=-900;i<900;i+=44){ctx.beginPath();ctx.moveTo(i,-800);ctx.lineTo(i+600,800);ctx.stroke()}}ctx.restore();
 if(images.character){let im=images.character,ratio=im.width/im.height,hh=H*.93*c.face.fit.scale,ww=hh*ratio;let par=e.depth/100;ctx.save();ctx.shadowColor=C.aura;ctx.shadowBlur=18;ctx.drawImage(im,(W-ww)/2+c.face.fit.x+px*10*par,H-hh+30+c.face.fit.y+py*8*par,ww,hh);ctx.restore()}
 ctx.save();ctx.globalCompositeOperation='screen';let shift=px*340+Math.sin(t*.65)*290;
 let g=ctx.createLinearGradient(-380+shift,200,700+shift,800);[['#e9a3f000',0],['#7fc3ff00',.24],['#bfa5ff99',.42],['#e9ffffb0',.49],['#fbe4a4a0',.54],['#83e7f900',.72],['#f8a5ff00',1]].forEach(([v,p])=>g.addColorStop(p,v));
 ctx.globalAlpha=(.25*e.holo/100+.28*e.glass/100)*[.8,1.25,1.05,.95,.45,.3][Math.round(e.material)];ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.globalAlpha=1;for(const [i,a] of stars.entries()){let yy=(a.y+t*(3+i%7))%H;let alpha=(.25+.75*(Math.sin(t*(.7+i%3*.2)+a.p)+1)/2)*e.sand/100;ctx.globalAlpha=alpha;ctx.fillStyle=i%2?C.sand1:C.sand2;ctx.beginPath();ctx.arc(a.x+px*6,yy,a.r,0,Math.PI*2);ctx.fill();if(i%13===0){ctx.strokeStyle=C.edgeSpec;ctx.beginPath();ctx.moveTo(a.x-7,yy);ctx.lineTo(a.x+7,yy);ctx.moveTo(a.x,yy-7);ctx.lineTo(a.x,yy+7);ctx.stroke()}}ctx.restore();
 const grad=ctx.createLinearGradient(0,740,0,1000);grad.addColorStop(0,'#11152300');grad.addColorStop(.55,'#13182de8');grad.addColorStop(1,'#080b19');ctx.fillStyle=grad;ctx.fillRect(0,735,W,265);
 if(images.frame)ctx.drawImage(images.frame,0,0,W,H);else{ctx.strokeStyle=C.edgeSpec;ctx.lineWidth=8;ctx.strokeRect(12,12,W-24,H-24);ctx.lineWidth=1.5;ctx.strokeRect(25,25,W-50,H-50)}
 ctx.save();ctx.textAlign='center';ctx.fillStyle=C.edgeSpec;ctx.font='bold 22px Georgia,serif';ctx.letterSpacing='5px';ctx.fillText('SAVE SATURDAY',350,61);
 // The image has no baked-in text; presentation uses editable metadata.
 ctx.font='bold 40px Georgia,serif';ctx.fillText(c.face.rarity,97,105);ctx.font='18px Georgia,serif';ctx.fillText('✦  ✧  ✦',97,128);
 ctx.font='18px Georgia,serif';ctx.fillText('✦  STELLAR COLLECTION  ✦',350,849);ctx.font='bold 46px "Noto Serif CJK SC", "Songti SC", serif';ctx.fillStyle='#fff3d9';ctx.shadowColor='#111';ctx.shadowBlur=5;ctx.fillText(c.face.title,350,911,620);ctx.shadowBlur=0;ctx.strokeStyle=C.edgeSpec;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(120,932);ctx.lineTo(580,932);ctx.stroke();ctx.font='18px Georgia,serif';ctx.fillStyle='#d2c8e8';ctx.fillText('SAVE SATURDAY  /  COLLECTION',350,961);ctx.restore();ctx.restore();
}
function attach(canvas,getCard,getImages,active=()=>true){
 canvas.width=W;canvas.height=H;const ctx=canvas.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let px=0,py=0,x=0,y=0,id=0,stopped=false;
 const move=ev=>{const r=canvas.getBoundingClientRect();if(!r.width)return;px=Math.max(-1,Math.min(1,(ev.clientX-r.left)/r.width*2-1));py=Math.max(-1,Math.min(1,(ev.clientY-r.top)/r.height*2-1))};const reset=()=>{px=py=0};
 canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerdown',move);canvas.addEventListener('pointerleave',reset);canvas.addEventListener('pointerup',reset);canvas.addEventListener('pointercancel',reset);
 function frame(t){if(stopped)return;if(active()){let card=getCard();x+=(px-x)*.12;y+=(py-y)*.12;const a=reduced?0:card.settings.angle*card.settings.motion/100;canvas.style.transform='perspective(1000px) rotateY('+x*a+'deg) rotateX('+(-y*a)+'deg)';render(ctx,card,getImages(),reduced?0:t/1000*card.settings.speed/100,x,y)}id=requestAnimationFrame(frame)}
 id=requestAnimationFrame(frame);return ()=>{stopped=true;cancelAnimationFrame(id);for(const k of ['pointermove','pointerdown'])canvas.removeEventListener(k,move);for(const k of ['pointerleave','pointerup','pointercancel'])canvas.removeEventListener(k,reset)};
}
global.SaturdaySAR={defaults,normalize,validImage,loadImage,render,attach};
})(window);
