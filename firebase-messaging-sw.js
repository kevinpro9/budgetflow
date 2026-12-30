importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

firebase.initializeApp({
    apiKey: "AIzaSyAx5iB_ni1js-KPPmsWIEuHZQCUId1GXAA",
    authDomain: "budgetflow-ad622.firebaseapp.com",
    projectId: "budgetflow-ad622",
    storageBucket: "budgetflow-ad622.firebasestorage.app",
    messagingSenderId: "792313440267",
    appId: "1:792313440267:web:ae79a88fd0d5d38ddd3f0e",
    measurementId: "G-8NNZCC11BE"
});

const messaging = firebase.messaging();

// Réception d'une notification push quand l'application est fermée ou en arrière-plan
messaging.onBackgroundMessage((payload) => {
    console.log('[BudgetFlow SW] Notification reçue en arrière-plan :', payload);

    const notificationTitle = (payload.notification && payload.notification.title)
        || (payload.data && payload.data.title)
        || 'BudgetFlow';

    const notificationOptions = {
        body: (payload.notification && payload.notification.body)
            || (payload.data && payload.data.body)
            || 'Tu as un nouveau rappel sur BudgetFlow.',
        icon: '/icons/192x192.png',
        badge: '/icons/192x192.png',
        tag: 'budgetflow-push',
        renotify: true,
        silent: false,
        vibrate: [150, 80, 150],
        data: {
            url: (payload.data && payload.data.url) || '/'
        }
    };

    self.registration.showNotification(notificationTitle, notificationOptions);
});

// Ouverture de BudgetFlow au clic sur la bannière
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const targetUrl = (event.notification.data && event.notification.data.url) || '/';

    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
            for (const client of clientList) {
                if (client.url.includes(self.location.origin) && 'focus' in client) {
                    return client.focus();
                }
            }
            if (clients.openWindow) {
                return clients.openWindow(targetUrl);
            }
        })
    );
});
