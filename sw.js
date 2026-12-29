/* InfynixHub · service worker do app: instala o painel e mostra os alertas de venda. */
self.addEventListener('install', (e) => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
// sem cache: o painel sempre carrega a versão mais nova da internet
self.addEventListener('fetch', () => {});

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { titulo: 'InfynixHub', corpo: e.data ? e.data.text() : '' }; }
  const titulo = d.titulo || 'InfynixHub';
  // painel aberto: ele mostra o cartão da venda e toca o som de dinheiro
  const avisa = self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((l) => l.forEach((c) => c.postMessage({ tipo: 'venda', titulo, corpo: d.corpo || '', teste: d.tag === 'teste' }))).catch(() => {});
  e.waitUntil(Promise.all([avisa, self.registration.showNotification(titulo, {
    body: d.corpo || '',
    icon: '/brand/app/icone-192.png',
    badge: '/brand/app/badge-96.png',
    tag: d.tag || undefined,
    renotify: !!d.tag,
    vibrate: [120, 60, 120, 60, 240],
    data: { url: d.url || '/portal.html' },
  })]));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || '/portal.html', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((lista) => {
    for (const c of lista) { if (c.url.startsWith(self.location.origin + '/portal.html') && 'focus' in c) { c.navigate(url); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
