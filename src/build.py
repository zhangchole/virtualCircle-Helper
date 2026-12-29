import base64
import json
from pathlib import Path
base=Path(__file__).resolve().parent
html=(base/'index.tpl').read_text(encoding='utf8')
html=html.replace('/*LICENSE*/',(base/'../LICENSE').read_text(encoding='utf8').strip())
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
(base.parent/'docs'/'index.html').write_text(html,encoding='utf8')
