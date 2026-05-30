importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js')

firebase.initializeApp({
  apiKey:            'AIzaSyC2WtNI_HJ0pSg1MnqWnfE7QToOf8eYr7o',
  authDomain:        'worth-bd57d.firebaseapp.com',
  projectId:         'worth-bd57d',
  storageBucket:     'worth-bd57d.firebasestorage.app',
  messagingSenderId: '67755128843',
  appId:             '1:67755128843:web:03117b2b45266c8db36f0e',
})

const messaging = firebase.messaging()

messaging.onBackgroundMessage((payload) => {
  const { title, body } = payload.notification ?? {}
  const data = payload.data ?? {}

  const notificationOptions = {
    body:    body ?? 'New notification from Worth Admin',
    icon:    '/favicon.ico',
    badge:   '/favicon.ico',
    tag:     data.id ?? 'worth-notification',
    renotify: false,
    requireInteraction: false,
    data,
    actions: data.type === 'contact' || data.type === 'booking'
      ? [
          { action: 'view', title: 'View Submission' },
          { action: 'dismiss', title: 'Dismiss' },
        ]
      : [{ action: 'view', title: 'Open Admin' }],
  }

  self.registration.showNotification(title ?? 'Worth Agency', notificationOptions)
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()

  const data = event.notification.data ?? {}
  let targetUrl = '/admin'

  if (event.action === 'view' || !event.action) {
    if (data.type === 'contact' || data.type === 'booking') {
      targetUrl = data.type === 'booking'
        ? '/admin/contacts?mode=call'
        : '/admin/contacts'
    } else if (data.type === 'blog') {
      targetUrl = '/admin/blog'
    }
  }

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes('/admin') && 'focus' in client) {
          client.navigate(targetUrl)
          return client.focus()
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl)
      }
    })
  )
})

self.addEventListener('pushsubscriptionchange', (event) => {
  event.waitUntil(
    self.registration.pushManager
      .subscribe(event.oldSubscription.options)
      .then((subscription) =>
        fetch('/api/admin/notifications/fcm-token', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: subscription.endpoint }),
        })
      )
  )
})
