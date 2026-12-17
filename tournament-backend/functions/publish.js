"use strict";
const { getDatabase } = require("firebase-admin/database");
const { getApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const key = name => Buffer.from(name, "utf8").toString("base64url");
function contributions(post) {
  const result = {};
  if (!post?.participants?.length) return result;
  const [a, b] = post.participants;
  for (const [p, other] of [[a, b], [b, a]]) {
    if (!p?.hero || !other?.hero) continue;
    result[p.hero] = { wins: p.won ? 1 : 0, losses: p.won ? 0 : 1,
      opponent: p.hero === other.hero ? "" : other.hero };
  }
  return result;
}
async function applyHero(db, name, eventId, version, next, original) {
  await db.ref("heroStats/" + key(name)).transaction(current => {
    const node = current || { name, wins: 0, losses: 0 };
    node.tournamentVersions = node.tournamentVersions || {};
    node.tournamentApplied = node.tournamentApplied || {};
    const previous = node.tournamentVersions[eventId];
    if (previous && previous.version >= version) return node;
    // Resultados antigos tinham apenas a marca de aplicação. O arquivo original
    // informa qual contribuição já foi contabilizada antes desta versão.
    const old = previous || (node.tournamentApplied[eventId] ? original : null);
    node.name = name;
    for (const field of ["wins", "losses"]) node[field] = Math.max(0, (Number(node[field]) || 0) + (next?.[field] || 0) - (old?.[field] || 0));
    for (const [entry, sign] of [[old, -1], [next, 1]]) {
      if (!entry?.opponent) continue;
      node.vs = node.vs || {};
      const k = key(entry.opponent), vs = node.vs[k] || { name: entry.opponent, wins: 0, losses: 0 };
      vs.name = entry.opponent;
      for (const field of ["wins", "losses"]) vs[field] = Math.max(0, (Number(vs[field]) || 0) + sign * (entry[field] || 0));
      node.vs[k] = vs;
    }
    node.tournamentVersions[eventId] = { version, wins: next?.wins || 0, losses: next?.losses || 0, opponent: next?.opponent || "" };
    node.tournamentApplied[eventId] = true;
    return node;
  });
}
async function applyChange(db, change, fallbackId) {
  const eventId = change.eventId || fallbackId, version = change.version || 1;
  const old = contributions(change.oldPost), next = contributions(change.post);
  let original = next;
  if (version > 1) {
    const snap = await getFirestore(getApp()).doc("tournamentOutbox/" + eventId).get();
    original = snap.exists ? contributions(snap.data().post) : {};
  }
  const names = new Set([...Object.keys(old), ...Object.keys(next)]);
  await Promise.all([...names].map(name => applyHero(db, name, eventId, version, next[name], original[name])));
  await db.ref("posts/tournament_" + eventId).transaction(current => {
    if (current && (current.tournamentVersion || 1) >= version) return current;
    if (!change.post) return { hidden: true, tournamentVersion: version };
    const updated = { ...change.post, tournamentVersion: version };
    if (current?.comments) updated.comments = current.comments;
    return updated;
  });
}
async function publish(ref) {
  const snap = await ref.get();
  if (!snap.exists || snap.data().status === "published") return;
  const data = snap.data();
  const db = getDatabase(getApp(), process.env.TOURNAMENT_RTDB_URL || "https://unmatched-draft-default-rtdb.firebaseio.com");
  for (const change of data.changes || [data]) await applyChange(db, change, ref.id);
  await ref.update({ status: "published", publishedAt: FieldValue.serverTimestamp() });
}
module.exports = { publish };
