from pathlib import Path
base=Path(__file__).resolve().parent
html=(base/'index.tpl').read_text(encoding='utf8')
for k in ['style.css','data.js','attributes.js','roster.js','panel.js','engine.js','solver.js','app.js']:
    name='CSS' if k=='style.css' else k.split('.')[0].upper()
    source=(base/k).read_text(encoding='utf-8-sig')
    html=html.replace('/*'+name+'*/',source)
(base.parent/'docs'/'index.html').write_text(html,encoding='utf8')
