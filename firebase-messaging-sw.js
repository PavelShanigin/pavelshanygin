importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyCYb_5kWjfhznkRg9-x3Aat3mjBnhO1QGo",
  authDomain: "dota-esports-135fd.firebaseapp.com",
  databaseURL: "https://dota-esports-135fd-default-rtdb.firebaseio.com",
  projectId: "dota-esports-135fd",
  storageBucket: "dota-esports-135fd.firebasestorage.app",
  messagingSenderId: "1063609644101",
  appId: "1:1063609644101:web:b91c1496a0a78bc08edf2c"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log("[SW] Фоновое Push-сообщение:", payload);
  if (!payload.notification && payload.data) {
    self.registration.showNotification(payload.data.title || "Dota 2 Roster", {
      body: payload.data.body || "Новое уведомление от Firebase"
    });
  }
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow("./push.html"));
});
