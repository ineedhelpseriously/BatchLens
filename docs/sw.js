const key='batchlens-3'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','index.html','app.js','scan.js','alerts.json','style.css','manifest.json','icon.svg','vendor/tesseract.min.js','vendor/worker.min.js','vendor/tesseract-core-lstm.wasm.js','vendor/eng.traineddata.gz'])).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>e.respondWith(caches.open(key).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))


