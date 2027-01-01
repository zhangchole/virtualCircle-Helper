import base64, zipfile, re
import json
from datetime import date
from pathlib import Path
base=Path(__file__).resolve().parent
html=(base/'index.tpl').read_text(encoding='utf8')
html=html.replace('/*LICENSE*/',(base/'../LICENSE').read_text(encoding='utf8').strip())
out=base.parent/'docs'
release=json.loads((out/'version.json').read_text(encoding='utf8'))
version=release['version']
assert re.fullmatch(r'v[0-9]{1,5}\.[0-9]{1,5}\.[0-9]{1,5}',version)
for k in ['style.css','data.js','attributes.js','roster.js','panel.js','fit.js','engine.js','solver.js','scan.js','app.js']:
    name='CSS' if k=='style.css' else k.split('.')[0].upper()
    source=(base/k).read_text(encoding='utf-8-sig')
    if k=='fit.js':
        source=(base/'curves.js').read_text(encoding='utf8')+source
    if k=='app.js':
        source='const traitTable='+json.dumps(json.loads((base/'traits.json').read_text(encoding='utf8')),ensure_ascii=False)+';\n'+source
    if k=='style.css':
        for filename in ('portraits.jpg','portraits-extra.jpg','portraits-lulu.jpg'):
            portraits=base64.b64encode((base/filename).read_bytes()).decode('ascii')
            source=source.replace(f'url("{filename}")',f'url("data:image/jpeg;base64,{portraits}")')
        icons=json.loads((base/'card-icons.json').read_text(encoding='utf8'))
        source+='\n'.join(f'.card-art-{int(i)}{{--image:url("{url}")}}' for i,url in icons.items())
    html=html.replace('/*'+name+'*/',source)
html=html.replace('/*SENSE_IMAGE*/',base64.b64encode((base/'team-sense.png').read_bytes()).decode('ascii'))
html=html.replace('/*CHANGELOG*/',json.dumps([{k:release[k] for k in ('version','date','notes')},*release.get('history',[])],ensure_ascii=False).replace('<',r'\u003c'))
html=html.replace('/*VERSION*/',version).replace('/*BUILD_DATE*/',date.today().isoformat())
(out/'index.html').write_bytes(html.encode('utf8'))
with zipfile.ZipFile(out/'offline.zip','w') as z:
    for name,data in [('双击打开 - 虚环芯盒排布助手.html',html.encode('utf8')),('使用说明.txt',(base/'offline.txt').read_text(encoding='utf8').replace('{version}',version).replace('\n','\r\n').encode('utf-8-sig'))]:
        z.writestr(zipfile.ZipInfo(name),data,compress_type=zipfile.ZIP_DEFLATED)
