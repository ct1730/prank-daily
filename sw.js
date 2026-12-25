/* Prank Daily - service worker.
   Only job: receive the daily reminder push and show the notification. */
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function(e){
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch(err){}
  var title = d.title || 'Prank Daily 😈';
  var body  = d.body  || 'Time for today\u2019s prank 😈';
  var opts = {
    body: body,
    tag: 'prank-daily',
    renotify: true,
    badge: new URL('icon-192.png', self.registration.scope).href,
    icon:  new URL('icon-192.png', self.registration.scope).href,
    data: { url: './' }
  };
  // remember the last push we received so the page can show it as "last nudge"
  var stamp = caches.open('prank-diag').then(function(c){
    return c.put('/last-push', new Response(JSON.stringify({ at: new Date().toISOString(), title: title, body: body })));
  }).catch(function(){});
  e.waitUntil(Promise.all([self.registration.showNotification(title, opts), stamp]));
});

self.addEventListener('notificationclick', function(e){
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(list){
    for (var i = 0; i < list.length; i++){
      if (list[i].url.indexOf(self.registration.scope) === 0) return list[i].focus();
    }
    return self.clients.openWindow('./');
  }));
});
