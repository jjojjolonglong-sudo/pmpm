// pmpm 휴대폰 알림: 서버(pmpm-push)가 보낸 푸시를 알림으로 띄우고, 누르면 앱을 열어 입력칸으로
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { title: 'pmpm', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'pmpm', {
    body: d.body || '',
    tag: d.tag || 'pmpm',
    renotify: true,
    icon: 'icon-192.png',
    badge: 'icon-badge.png',
    vibrate: [200, 100, 200],
    data: { url: d.url || './' },
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of list) {
      if (c.url.startsWith(self.registration.scope)) {
        await c.focus();
        c.postMessage({ type: 'input' });
        return;
      }
    }
    await self.clients.openWindow(url);
  })());
});
