const CACHE = 'polat-peyzaj-v4';
const BASE = '/polat-peyzaj/';

self.addEventListener('install', function(e) {
  self.skipWaiting();
});

self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(keys.filter(function(k){ return k!==CACHE; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

// Önce internetten güncel dosyayı al, internet yoksa önbelleği kullan
self.addEventListener('fetch', function(e) {
  if(e.request.method!=='GET' || e.request.url.includes('supabase.co')) return;
  e.respondWith(
    fetch(e.request, {cache:'no-cache'}).then(function(response) {
      if(response.status===200 && response.type==='basic'){
        const kopya = response.clone();
        caches.open(CACHE).then(function(cache){ cache.put(e.request, kopya); });
      }
      return response;
    }).catch(function(){
      return caches.match(e.request).then(function(c){
        return c || (e.request.mode==='navigate' ? caches.match(BASE+'index.html') : Response.error());
      });
    })
  );
});
