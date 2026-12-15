from pathlib import Path
import json,base64
p=Path(__file__).parent
def b(name):return base64.b64encode((p/name).read_bytes()).decode()
def read(n):return json.loads((p/n).read_text())
a={s:b(s+'.png') for s in ['feini','jiatong','miya','xina']}
a.update(texture=b('live/texture_00.png'),moc=b('live/Jiatong.moc3'),curves=[read('live/'+s+'.motion3.json')['Curves'] for s in ['Idle','Talk','Nod','Smile']],layout=read('layout.json'),clips=read('clips.json'))
(p.parent/'Motion.html').write_text((p/'view.html').read_text().replace('ASSETS',json.dumps(a)))
