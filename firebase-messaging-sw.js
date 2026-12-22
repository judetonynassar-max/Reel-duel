self.addEventListener("push",event=>{
  const data=event.data?.json()||{};
  const invite = data.kind === "invite" && /^[a-z0-9]{4}$/i.test(data.code || "") &&
    ["brain", "bouta", "draw", "duel", "ensan", "feud", "gn", "kart", "meme", "party", "race", "rkod"].includes(data.game);
  const url = invite ? new URL(`./#${data.game}=${data.code}`, self.location.href).href :
    new URL("./", self.location.href).href;
  event.waitUntil(self.registration.showNotification(data.title || "Judos", {
    body: data.body || "You can play online now with friends",
    icon: "./icon-192.png",
    badge: "./icon-192.png",
    data: { url }
  }));
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const url = event.notification.data && event.notification.data.url;
  if (!url || !url.startsWith(new URL("./",self.location.href).href)) return;
  event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(windows => {
    for (const client of windows) {
      if (!client.url.startsWith(new URL("./",self.location.href).href)) continue;
      return client.navigate(url).then(() => client.focus());
    }
    return self.clients.openWindow(url);
  }));
});
