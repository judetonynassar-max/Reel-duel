const { initializeApp } = require("firebase-admin/app");
const { getDatabase } = require("firebase-admin/database");
const { getMessaging } = require("firebase-admin/messaging");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const { createHash } = require("node:crypto");

initializeApp();

const GAME_NAMES = {
  brain: "Brain Off",
  bouta: "Bouta Charbouta",
  duel: "Reel Duel",
  draw: "Picass-Oh!",
  ensan: "Ensan Hayawan Shay2",
  feud: "Aayle aa Fared Mayle",
  floor: "The Floor",
  gn: "Judos Game Night",
  kart: "Yalla Kart",
  meme: "Memesis",
  ouwad: "Ouwad Khalfiye",
  party: "Judos Party",
  race: "Reel Duel Race",
  rkod: "Rkod Wle"
};
const REMINDER = {
  title: "Judos time?",
  body: "You can play online now with friends"
};
const REMINDER_TOPIC = "judos_reminders";
const validUid = value => typeof value === "string" && /^[A-Za-z0-9_-]{1,128}$/.test(value);
const userTopic = uid => `judos_user_${createHash("sha256").update(uid).digest("hex")}`;
const database = () => getDatabase();

function profile(uid) {
  return database().ref(`players/${uid}`).get().then(snapshot => {
    const data = snapshot.val();
    if (!data || typeof data.j !== "string") return null;
    try {
      const parsed = JSON.parse(data.j);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch {
      return null;
    }
  });
}

exports.registerPushToken = onCall(async request => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Sign in before enabling notifications.");
  const token = request.data && request.data.token;
  if (typeof token !== "string" || token.length < 20 || token.length > 4096) {
    throw new HttpsError("invalid-argument", "Invalid push token.");
  }
  const personalTopic = userTopic(request.auth.uid);
  const messaging = getMessaging();
  await messaging.subscribeToTopic([token], personalTopic);
  try {
    await messaging.subscribeToTopic([token], REMINDER_TOPIC);
  } catch (error) {
    await messaging.unsubscribeFromTopic([token], personalTopic);
    throw error;
  }
  return { registered: true };
});

exports.unregisterPushToken = onCall(async request => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Sign in before changing notifications.");
  const token = request.data && request.data.token;
  if (typeof token !== "string" || token.length < 20 || token.length > 4096) {
    throw new HttpsError("invalid-argument", "Invalid push token.");
  }
  const personalTopic = userTopic(request.auth.uid);
  await Promise.all([
    getMessaging().unsubscribeFromTopic([token], personalTopic),
    getMessaging().unsubscribeFromTopic([token], REMINDER_TOPIC)
  ]);
  return { registered: false };
});

exports.sendGameInvite = onCall(async request => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Sign in before inviting a friend.");
  const senderUid = request.auth.uid;
  const data = request.data || {};
  const targetUid = data.targetUid;
  const game = data.game;
  const code = data.code;
  if (!validUid(targetUid) || targetUid === senderUid ||
      typeof game !== "string" || !Object.hasOwn(GAME_NAMES, game) ||
      typeof code !== "string" || !/^[a-z0-9]{4}$/i.test(code)) {
    throw new HttpsError("invalid-argument", "Invalid game invite.");
  }
  const [sender, recipient] = await Promise.all([profile(senderUid), profile(targetUid)]);
  if (!sender || !recipient ||
      !Array.isArray(sender.fr) || !sender.fr.includes(targetUid) ||
      !Array.isArray(recipient.fr) || !recipient.fr.includes(senderUid)) {
    throw new HttpsError("permission-denied", "You can only invite a Judos friend.");
  }
  const cooldown = database().ref(`pushInviteCooldown/${senderUid}/${targetUid}`);
  const now = Date.now();
  const result = await cooldown.transaction(previous =>
    typeof previous === "number" && now - previous < 60_000 ? undefined : now
  );
  if (!result.committed) throw new HttpsError("resource-exhausted", "Wait a minute before inviting this friend again.");

  const senderName = String(sender.nick || "A Judos friend").trim().slice(0, 24) || "A Judos friend";
  await getMessaging().send({
    topic: userTopic(targetUid),
    data: {
      kind: "invite",
      game,
      code: code.toLowerCase(),
      sender: senderName,
      title: "Judos game invite",
      body: `${senderName} invited you to play ${GAME_NAMES[game]}.`
    },
    webpush: { headers: { Urgency: "high" } }
  });
  return { sent: true };
});

exports.sendJudosReminders = onSchedule("every 15 minutes", async () => {
  await getMessaging().send({
    topic: REMINDER_TOPIC,
    data: {
      kind: "reminder",
      title: REMINDER.title,
      body: REMINDER.body
    },
    webpush: { headers: { Urgency: "normal" } }
  });
});
