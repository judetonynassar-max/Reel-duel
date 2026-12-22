importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyDrQ6oj2rOO1IcNRkeo7rp5ehtcXtI_6AA",
  authDomain: "game-1f8fc.firebaseapp.com",
  databaseURL: "https://game-1f8fc-default-rtdb.firebaseio.com",
  projectId: "game-1f8fc",
  storageBucket: "game-1f8fc.firebasestorage.app",
  messagingSenderId: "158446356799",
  appId: "1:158446356799:web:daa9bf2821f2bd4d8eeb8a"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage(payload => {
  const data = payload.data || {};
  const invite = data.kind === "invite" && /^[a-z0-9]{4}$/i.test(data.code || "") &&
    ["brain", "bouta", "draw", "duel", "ensan", "feud", "gn", "kart", "meme", "party", "race", "rkod"].includes(data.game);
  const url = invite ? new URL(`./#${data.game}=${data.code}`, self.location.href).href :
    new URL("./", self.location.href).href;
  return self.registration.showNotification(data.title || "Judos", {
    body: data.body || "You can play online now with friends",
    icon: "./icon-192.png",
    badge: "./icon-192.png",
    data: { url }
  });
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const url = event.notification.data && event.notification.data.url;
  if (!url) return;
  event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(windows => {
    for (const client of windows) {
      if (new URL(client.url).origin !== self.location.origin) continue;
      return client.navigate(url).then(() => client.focus());
    }
    return self.clients.openWindow(url);
  }));
});
