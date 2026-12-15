/* Nossas Novidades — service worker mínimo para instalar o aplicativo.
   Rede primeiro: a página sempre busca a versão nova; o cache guarda
   só ícone/manifest e serve de reserva se estiver sem internet. */
var CACHE = "nossas-novidades-v1";
var ESSENCIAIS = ["./manifest.webmanifest", "./icone-192.png", "./icone-512.png", "./icone-maskable-512.png"];
self.addEventListener("install", function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(ESSENCIAIS); }).catch(function(){}));
  self.skipWaiting();
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(nomes){
    return Promise.all(nomes.map(function(n){ return n === CACHE ? null : caches.delete(n); }));
  }));
  self.clients.claim();
});
self.addEventListener("fetch", function(e){
  if(e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then(function(resp){
      var copia = resp.clone();
      if(resp.ok && new URL(e.request.url).origin === self.location.origin){
        caches.open(CACHE).then(function(c){ c.put(e.request, copia); }).catch(function(){});
      }
      return resp;
    }).catch(function(){ return caches.match(e.request); })
  );
});
