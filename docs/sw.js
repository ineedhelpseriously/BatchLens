const key='batchlens-suite-7'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','index.html','expiry.js','images/camera_blister_preview.jpg','app.js','ui.js','icons.svg','manrope.woff2','public-sans.woff2','images/hero_blister_scan_v2.jpg','images/avatar_priya.jpg','images/onboarding_scan_illustration.jpg','bulletins/Aug-2024-bulletin.pdf','bulletins/Jul-2024-NSQ.pdf','bulletins/Jun-2024-NSQ.pdf','bulletins/Jun-2025-NSQ.pdf','bulletins/May-2024-NSQ.pdf','trial.html','trial/clean-0.png','trial/clean-12.png','trial/clean-4.png','trial/clean-11.png','trial/clean-10.png','trial/clean-3.png','trial/clean-14.png','trial/clean-1.png','trial/clean-13.png','trial/clean-2.png','cards.html','images/code-0.png','images/code-1.png','field.js','vision.js','scan.js','vendor/jsQR.js','pack.js','release-key.js','updates.js','languages.js','release.json','style.css','manifest.json','icon.svg','vendor/tesseract.min.js','vendor/worker.min.js','vendor/tesseract-core-lstm.wasm.js','vendor/eng.traineddata.gz'].map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>e.respondWith(caches.open(key).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))




self.addEventListener('notificationclick',event=>{
 event.notification.close()
 const url=new URL('./',self.registration.scope)
 url.hash='inbox-'+event.notification.data.site
 event.waitUntil(clients.openWindow(url.href))
})


