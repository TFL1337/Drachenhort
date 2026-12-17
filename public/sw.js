self.addEventListener('install',event=>event.waitUntil(caches.open('hort-v12').then(c=>c.addAll(['./','table.js','watch.css','effects.js','watch.js','audio.js','game.js','journey.js','journey.css','catalog.php','cards.png','spells0.png','spells1.png','world.png','foes.png','crowns.png','insignia.png','frames.png','hero.css','hero.js','hero0.png','hero1.png','hero2.png','hero3.png','hort.png','192.png','512.png','app.webmanifest']))))
self.addEventListener('fetch',event=>{
 if(event.request.method==='GET'&&!/\/(mp3s\/|music\.php$)/i.test(new URL(event.request.url).pathname))event.respondWith(fetch(event.request).catch(()=>caches.open('hort-v12').then(c=>c.match(event.request.mode==='navigate'?'./':event.request))))
})
