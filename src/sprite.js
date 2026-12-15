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
function hero(c,x,y,time,action='idle',phase=0){
 let run=action==='run',cast=action==='cast',hit=action==='hurt',blink=time%3.75>3.61||hit,
 step=run?Math.floor(time*11)%4:0, jump=run?(step%2):0,breath=Number(Math.sin(time*3.2)>.5),
 bob=jump+(cast?round(2*Math.sin(phase*PI)):hit?-1:breath),lean=run?1:cast?(phase<.26?-1:1):hit?-2:0;
 c.save();c.translate(round(x)-12,round(y)-35)
 const shoe=['.xx.','xvvx','xkkx','xkzzx','xxxxx']
 tile(c,shoe,7-(step===1?3:0),30-(step===1?2:0)-jump)
 tile(c,shoe,13+(step===3?2:0),30-(step===3?1:0)-jump)
 let s=run||cast?1:0
 tile(c,[
 '......xxxxxxxxx',
 '.....xzkxwwxkkxx',
 '....xvkxxgExkvxx',
 '....xzkxwhwxkzzx',
 '....xzkxkhxkkzkx',
 '...xzkxkkykkxxzx',
 '..xvkxetkwwxeekxx',
 '.xzzEtkkxhwxktezzx',
 'xxzkkzkxhwwwxkzzzkx',
 'xkkvzkxyhwwwyxxkkkx',
 '.xxxxxwhhwhhwwxxxx',
 '..xwhwywwwhwwhywwx',
 '...xxxxxxxxxxxxxx'
 ],2-s,20-bob)
 tile(c,['..xx','.xzzx','xkzkx','xkkx','xhyx','.xpx','..x'],4+lean,21-bob)
 tile(c,['..x','.xhx','xtwx','.xhx','.xyx','..x'],7+lean,19-bob)
 if(cast){
  tile(c,['.xxxxx','xvzzkxwxppx','.xkkkxwyxx','..xxxxxx'],15+lean,21-bob)
  mark(c,27+lean,21-bob,'g',phase<.4?2:3)
 }else tile(c,['.xx','xzzx','xvkx','xkkx','xkkx','xhwx','.xpx','..x'],16+lean,21-bob)
 tile(c,hair,lean,-bob)
 if(blink){
  pix(c,'p',lean+8,15-bob,10,4)
  pix(c,'x',lean+8,17-bob,3);pix(c,'x',lean+15,17-bob,2)
 }
 tile(c,['xhyx','xyhx','xhyx','.xex','.xyx','..x'],5+lean,18-bob)
 tile(c,['xyx','xhx','xyx','.x'],18+lean,18-bob)
 if(hit){pix(c,'s',lean+13,19-bob,2)}
 c.restore()
}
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
function enemy(c,id,x,y,t,act='idle'){
 const elite=id===2,boss=id===3,alt=id===1,near=act==='attack'
 let tone=elite?{...pal,q:'#4c617a',Q:'#7aa2af',f:'#b6dfd4',o:'#c88141',O:'#fcba53'}:alt?{...pal,q:'#825b74',Q:'#c7828d',f:'#fac8b2'}:pal
 const bob=round(Math.sin(t*(boss?2:4))*2)
 c.save();c.translate(round(x),round(y)-bob-4)
 if(elite)c.scale(1.4,1.4)
 if(!boss){
  for(let f of [-1,1]){
   c.save();c.scale(f,1)
   tile(c,Math.sin(8*t)>0||near?[
    '..........xx','........xxqx','......xxQQqx','.....xQqqxx','....xQqxxx','...xQqqqx','....xxxx'
   ]:['....xxx','...xqqQxx','....xxqqQxx','.....xqxxQx','......xx.xx'],0,Math.sin(8*t)>0||near?-17:-12,tone)
   c.restore()
  }
  tile(c,[
    '....x......x','...xQx....xQx','...xqxxxxxxqx','..xqQffffQQqqx','..xQQQqqqqqqqx','.xQQqxxxxxxqqqx','.xQqxxkkkkxxqqx','xQqxxOlkkOlxxqqx','xqqxxllkkllxxqqx','xqqqxxkkkkxxqqqx','.xkqqxxxxxxqqkx','.xkqqqQffQqqqkx','..xkqxqqQqxqkx','..xxx.xqqx.xxx','.......xx'
  ],-8,-15,tone)
  pix(c,'r',-2,-15,1,2)
 }else{
  for(let f of [-1,1]){
   c.save();c.scale(f,1)
   let lift=near?5:round(2*Math.sin(3*t))
   tile(c,[
    '..................xxx','.................xQqx','................xQqkx','..............xxQqqkx',
    '...........xxxQQqqkxx','.........xxQffQqqkxx','.......xxQfQQqqkkxx','.....xxQfQqqqqkkkx',
    '...xxQfQqxxxqqkkx','..xQQQqxxllxqkkxx','..xqqqxxlaxqkxxx','..xkkxxxaxqkkxxx','...xxxxxxqkkxQkx','....xqkqqkkxQkx','...xQqqqkkxQkx','..xQqqkkxxQqkx','..xqkkxxxQqkx','..xkxx.xQqkx','..xx..xQqkx','.....xQqkx','....xQqkx','....xqkx','.....xx'
   ],3,-32-lift,tone)
   tile(c,['.....xx','....xkQx','...xkqQx','..xkqQx','..xkqQx','..xkqQxx','.xkqqQxkx','.xkqQxxkx','xkqQxxqkx','xqQxxqkx','xQxxqqx','xx.xqx','...xx'],0,-13,tone)
   c.restore()
  }
  tile(c,[
   '..xx.............xx','..xlx...........xlx','..xalx.........xlax','..xqalx..x....xlaqx',
   '...xqalxxlxx.xlaqx','...xqQlllwlllllQqx','....xQqqwlwqqqQQx','....xQqxxwxxqqQQx','...xqxxwwgwwxxqqqx','..xqxwwhwewhwwxqqx',
   '..xxhwhhhyhhhwhxx','..xwhxxxhyhxxxhwx','..xyxkOOxyxOOkxyx','..xyxkOlxwxlOkxyx','...xyxxhhwhhxx yx',
   '....xyhhwxwhhyx','.....xhywlwyhx','......xxhahxx','.....xqxxwxxqx','....xqqqxaxqqqx',
   '....xqqxlwlxqqx','...xqqxlwwalxqqx','...xqxxxa alxxxqx','...xx...xax...xx','.........x'
  ].map(l=>l.replaceAll(' ','')),-9,-32,tone)
  mark(c,0,-10,'a',near?4:1)
 }
 c.restore()
}
