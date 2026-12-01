// M Power POS — تشغيل البرنامج من غير إنترنت (M Power Software)
// النت شغال: بيجيب أحدث نسخة على طول ويحفظها. النت قاطع: بيفتح آخر نسخة محفوظة.
const CACHE='mp-pos-pc-v1';
const CORE=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE).catch(()=>{})));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE&&x.startsWith('mp-pos-pc')).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
const isApp=u=>/\/(index\.html)?$/.test(u.pathname);
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==location.origin)return;
  if(r.mode==='navigate'&&!isApp(u))return; // أي صفحة تانية (زي الإدارة) ملهاش دعوة بالبرنامج
  e.respondWith(fetch(r,{cache:'no-store'}).then(res=>{
      if(res&&res.ok){const cp=res.clone();caches.open(CACHE).then(c=>{c.put(r,cp);if(r.mode==='navigate')c.put('./index.html',res.clone());}).catch(()=>{});}
      return res;
    }).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('./index.html'):undefined)).then(m=>m||new Response('أنت أوفلاين ومفيش نسخة محفوظة لسه — افتح البرنامج مرة والنت شغال.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}}))));
});
