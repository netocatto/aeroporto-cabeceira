import base64,re,json,hashlib
import os
# Monta o jogo: junta as partes desta pasta e grava index.html, manifest e sw.js na raiz do repositório.
# Uso: python3 fonte/montar.py
os.chdir(os.path.dirname(os.path.abspath(__file__)))
L=lambda f:open(f,encoding='utf-8').read()
h=L('head.html')+'{\n'+''.join(L(f) for f in('data.js','sim.js','draw.js','mouse.js','ui.js'))+'}</script></body></html>\n'
css=''
for fam,d,ws in [('Barlow Semi Condensed','barlow-semi-condensed',[500,600,700]),('Barlow','barlow',[400,500,600])]:
    for w in ws:
        b=base64.b64encode(open(f'fontes/{d}-latin-{w}-normal.woff2','rb').read()).decode()
        css+=f"@font-face{{font-family:'{fam}';font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{b}) format('woff2')}}\n"
n=len(h);h=re.sub(r'<link rel="stylesheet" href="https://fonts[^>]+>\n',lambda m:f'<style>{css}</style>\n',h);assert len(h)>n
p=h.replace('<style>','''<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icone-192.png"><link rel="apple-touch-icon" href="icone-192.png"><meta name="theme-color" content="#ffcb1f"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Cabeceira">
<style>''',1).replace('</body></html>','<script>if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{})</script></body></html>')
D='../';open(D+'index.html','w',encoding='utf-8').write(p)
json.dump({"name":"Aeroporto Cabeceira","short_name":"Cabeceira","lang":"pt-BR","start_url":"./","scope":"./","display":"fullscreen","background_color":"#ffcb1f","theme_color":"#ffcb1f","icons":[{"src":f"icone-{s}.png","sizes":f"{s}x{s}","type":"image/png","purpose":"any maskable"} for s in(192,512)]},open(D+'manifest.webmanifest','w',encoding='utf-8'),ensure_ascii=False,indent=1)
open(D+'mouse.html','w',encoding='utf-8').write(f'''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mouse para o tablet: Aeroporto Cabeceira</title><link rel="icon" href="icone-192.png"><style>{css}body{{margin:0;background:#17181a}}</style></head><body><script>{{{L('mouse.js')}
mPC()}}</script></body></html>
''')
v=hashlib.md5((p+L('mouse.js')).encode()).hexdigest()[:8]
open(D+'sw.js','w',encoding='utf-8').write(f'''// guarda o jogo no aparelho para abrir sem internet; com internet, busca a versão mais nova
const C="cabeceira-{v}",F=["./","index.html","manifest.webmanifest","icone-192.png","icone-512.png","mouse.html","peerjs.min.js"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("cabeceira-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{{if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{{if(r.ok){{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}}return r}}).catch(()=>caches.match(e.request).then(r=>r||caches.match("index.html"))))}});
''')
