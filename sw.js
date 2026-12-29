/* Service worker di Procuratore: rende l'app installata giocabile senza rete.
   Generato a ogni build da vite.config.ts (plugin service-worker-procuratore), che mette la
   versione e l'elenco dei file al posto dei due segnaposto: la versione cambia quando cambia un file, così il telefono
   scarica la nuova build al primo avvio con rete e butta la vecchia.
   Tutto da cache, poi rete: i file hanno l'impronta nel nome, quindi una copia in cache non è mai
   vecchia; index.html si aggiorna perché arriva con la cache della nuova versione. */
const VERSIONE = 'f3ccda0fda75';
const CACHE = `procuratore-${VERSIONE}`;
const DA_SALVARE = ["./assets/archivo-extra-wdth-italic-C-8UMlAa.woff2","./assets/archivo-extra-wdth-normal-BQFh15pT.woff2","./assets/archivo-latin-wdth-italic-rQXPXRK4.woff2","./assets/archivo-latin-wdth-normal-BiZWqQLQ.woff2","./assets/index-BfcTRli2.js","./assets/index-D8lxN0wX.css","./assets/scena_ufficio_sfocata-Dto7E684.webp","./assets/web-EaUt0WUL.js","./icone/apple-touch-icon.png","./icone/favicon-64.png","./icone/icona-192.png","./icone/icona-512.png","./icone/icona-maskable-512.png","./index.html","./manifest.webmanifest"];
const PAGINA = new URL('./index.html', self.registration.scope).href;

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(DA_SALVARE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((nomi) => Promise.all(nomi.filter((n) => n.startsWith('procuratore-') && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (evento) => {
  const richiesta = evento.request;
  if (richiesta.method !== 'GET') return;
  if (new URL(richiesta.url).origin !== self.location.origin) return;
  // Aprire l'app (o ricaricarla) è sempre la stessa pagina: quella salvata con questa versione.
  if (richiesta.mode === 'navigate') {
    evento.respondWith(caches.match(PAGINA).then((salvata) => salvata ?? fetch(richiesta)));
    return;
  }
  evento.respondWith(
    caches.match(richiesta).then(
      (salvata) =>
        salvata ??
        fetch(richiesta).then((risposta) => {
          // Quello che non era nell'elenco (es. un alfabeto del font mai usato prima) si tiene per la prossima volta.
          if (risposta.ok) {
            const copia = risposta.clone();
            caches.open(CACHE).then((cache) => cache.put(richiesta, copia));
          }
          return risposta;
        })
    )
  );
});
