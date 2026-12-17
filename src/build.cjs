const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8')
async function build(){
 let html=read('shell.html').replace('/*STYLE*/',()=>read('base.css')+read('battle.css')).replace('/*JS*/',()=>['sprite','scene','model','battle-render','board','main'].map(f=>read(f+'.js')).join('\n'))
 const battleSources = {};
 const files={monsters:'../art/sprites/monsters.png',skills:'../art/sprites/skills.png'};
 for(const actor of ['feini','jiatong','xina','miya']){
  files[actor]='../art/sprites/'+actor+'.png';
  files[actor+'Walk']='../art/characters/motion/'+actor+'.png';
 }
 for (const [name, file] of Object.entries(files)) {
  battleSources[name] = 'data:image/png;base64,' + fs.readFileSync(file).toString('base64');
 }
 html = html.replace('BATTLE_SOURCES', () => JSON.stringify(battleSources));
 const data=async f=>'data:image/webp;base64,'+(await sharp(f).webp({quality:94,alphaQuality:98}).toBuffer()).toString('base64')
 html=html.replace('@map@',await data('coast.png')).replace('@hero@',await data('jiatong.png')).replace('@sheet@',await data('sheet.jpg'))
 html=html.replace('@xina@',await data('xina.png'))
 fs.mkdirSync('../dist',{recursive:true});fs.writeFileSync('../dist/index.html',html)
}
build()
