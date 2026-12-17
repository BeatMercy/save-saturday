// Native pixel art. All origins use integer stage coordinates.
const pal={
  x:'#262739', X:'#171e2c', z:'#414155', k:'#333340', v:'#5a556d', V:'#81788b', y:'#b5aec1',
  h:'#dcdbe3', w:'#fffdf2', p:'#ffd9bc', s:'#e29b84', r:'#fc946b', a:'#f1b856', l:'#ffeba3',
  e:'#339170', E:'#155547', g:'#8ae4aa', G:'#caffb6', t:'#557a68', b:'#6bc5d7', B:'#4382b2',
  q:'#795b98', Q:'#ae8bc1', f:'#e4b9d6', o:'#c45259', O:'#fc7061', H:'#ffedd5'
}
function tile(c,arr,x=0,y=0,colors=pal){
  for(let j=0;j<arr.length;j++)for(let i=0;i<arr[j].length;i++){
    let code=arr[j][i];if(colors[code]){c.fillStyle=colors[code];c.fillRect(x+i,y+j,1,1)}
  }
}
const round=Math.round,PI=Math.PI;
function pix(c,color,x,y,w=1,h=1){c.fillStyle=pal[color]||color;c.fillRect(round(x),round(y),round(w),round(h))}
function mark(c,x,y,col='l',size=2){
 pix(c,col,x-size,y,1+2*size,1);pix(c,col,x,y-size,1,1+2*size);pix(c,'w',x,y)
}
function pixelCanvas(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
const hair=[
 '.......xxxxx',
 '......xwwwhhx',
 '.....xwwwyhwhx',
 '.....xwhhhhhyx',
 '....xxxxyyyxxxx',
 '...xwwwwwwwwwhhxx..t..e',
 '..xwwwwwwhwwwwwhhx.te.e',
 '.xwwwwwhwwwwhwwwyyx.et',
 '.xwwhwwwwhwwwwwwhhexgex',
 'xwhwwwWhwwhwwwhhhxgwEwx',
 'xwwwhwwwwwyhwwwhxhyhwwxx',
 'xhwwwwhwwwhhwwhhxywwwxwwx',
 'xwwwhwhhwhyyhwhyxxhwwwxxx',
 'xwhhwyhyhypsyhysppxyxx',
 'xhhhyhppssppsyppppxhyx',
 'xyhhhyppxxxppppxxpxhyx',
 'xhhyhyppxweppppwEpxyxx',
 'xyhyyhppxgeppppggpxyx',
 '.xyyyypssEEppppEEsxx',
 '.xVyyhyppppppppppx',
 '..xxxxxhyppppppxx',
 '....xxyyxxxxxxx'
].map(l=>l.replaceAll('W','w'))
const deerArt=[
 '..t....t.....t....t',
 '..tt..t.......t..tt',
 '.t.t..t.......t..t.t',
 '.t..tt.........tt..t',
 '..tt.t.........t.tt',
 '....t.t..xxx..t.t',
 'xxxxxxtxxwwwxxtxxxxx',
 'xwwwyyhwwwwwwhyywwwx',
 '.xhyshwwwyywwwhsyhx',
 '..xxxxwhwlAwhwhxxx',
 '....xhwwwaawwwhx',
 '....xhEewwwweEhx',
 '....xhxgwwwwgxhx',
 '.....xhwppppwhx',
 '......xxhxxhxx',
 '........xxxx',
 '.......xeagex',
 '......xtegettx',
 '......xxxtxxxx'
].map(l=>l.replaceAll('A','l'))
const icons={
 fire:[
 '.........l','........lw','.......lww','......lwwl..l','.....llwwa..ll','..l..lwwar.lal','..llllwaaraaal','..lwaaaaarrawl','..laaarlalrawl','..laarlwlarrwl','..larrlwwlrral','...larlwwlraa','...llalwwlal','.....llwll','.......l'],
 leaf:[
 '..........wwww','.......wwwgggw','.....wwggggggw','....wggggggggw','...wggggggweew','..wggggggwgeew','..wgggggwgeew','..wggggwgegew','..wgggwggeew','..wggwggeew','..wgwwgeew','...wwwwww','..ww','..w','.w'],
 shield:[
 '.......ww','.....wwllww','..wwwllllllwww','..wlwbbbbbbw lw','..wlbbbw wbbb lw','..wlbbbwwbbblw','..wlbbwwwwbblw','..wlbwwwwwwblw','..wlbbwwwwbblw','..wlBBBwwBBBlw','...wlBBwwBBlw','...wwlBBBB lww','....wwllllww','......wllw','.......ww'].map(l=>l.replaceAll(' ','')),
 gem:['.......ww','......wlww','.....wglggw','....wgwlwggw','...wgwwlwgggw','..wggggllggggw','..wwwwwllwwwww','...wggeEegggw','....wgeEeggw','.....weEegw','......wEew','.......ww'],
 flask:['.....xxxxxx','.....xalla x','.....xwwwwx','......xhhx','......xwhx','.....xwhhhx','....xwhhyyyx','...xwwhOOOoyx','...xwOOOOOoyx','...xwOOwwOoyx','...xhOwwwwoyx','...xhOOwwOoyx','...xyOOoooyyx','....xyyyyyyx','.....xxxxxx'].map(v=>v.replace(' ','')),
 deer:deerArt
}
function spr(name){
 let c=pixelCanvas(name==='deer'?20:16,name==='deer'?20:16)
 tile(c.getContext('2d'),icons[name],0,name==='deer'?0:1)
 return c.toDataURL()
}

const battleAtlas = {};
for (const [name, source] of Object.entries(BATTLE_SOURCES)) {
 const image = new Image();
 image.src = source;
 battleAtlas[name] = image;
}
function drawBattleFrame(context, image, frame, x, y, size) {
 if (!image.complete || !image.naturalWidth) return;
 context.save();
 context.imageSmoothingEnabled = false;
 context.drawImage(image, frame % 4 * 96, Math.floor(frame / 4) * 96, 96, 96,
 Math.round(x - size / 2), Math.round(y - size * 92 / 96), size, size);
 context.restore();
}
function hero(c,x,y,time,action='idle',phase=0,k=1,size=34) {
 const id=supports[k].actor;
 let image = battleAtlas[id];
 let frame = time % 3.75 > 3.61 ? 1 : 0;
 if (action === 'run') {
  image = battleAtlas[id+'Walk'];
  frame = 4 + Math.floor(time * 10) % 4;
 } else if (action === 'cast') {
  frame = 20 + Math.min(3, Math.max(0, Math.floor(phase * 4)));
 } else if (action === 'basic') {
  // A short jab from the neutral pose; skill frames 20–23 are exclusive to casts.
  frame = 0;
  x+=Math.sin(phase*Math.PI)*3;
 } else if (action === 'hurt') {
  image=battleAtlas[id+'Walk'];frame=12;
 }
 drawBattleFrame(c,image,frame,x,y,size);
}
function enemy(c,id,x,y,time,action='idle') {
 let frame = action === 'hurt' ? 3 : action === 'charge' ? 1 : action === 'attack' ? 2 : 0;
 const bob = id === 1 ? Math.round(Math.sin(time * 4) * 2) : 0;
 drawBattleFrame(c,battleAtlas.monsters,id * 4 + frame,x,y-bob,id===3?58:id===2?48:40);
}
