"use strict";
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { defineSecret } = require("firebase-functions/params");
const E = require("./engine"), S = require("./security");
const { publish } = require("./publish");
initializeApp();
const store = getFirestore();
const adminPassword = defineSecret("TOURNAMENT_ADMIN_PASSWORD");
const pepper = defineSecret("TOURNAMENT_PASSWORD_PEPPER");
const tournaments = store.collection("tournamentPrivate");
const sessions = store.collection("tournamentSessions");
const outbox = store.collection("tournamentOutbox");
const rateLimits = store.collection("tournamentRateLimits");
const ttl = 7 * 24 * 60 * 60 * 1000;
function validCode(value) {
  const code = String(value || "").trim().toUpperCase();
  if (!/^[A-Z2-9]{8}$/.test(code)) E.fail("invalid-argument", "Código inválido.");
  return code;
}
function sessionRef(raw) {
  if (typeof raw !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(raw)) return null;
  return sessions.doc(S.sha(raw));
}
function sessionData(code, role, playerId = null, version = null) {
  return { code, role, playerId, version, expiresAt: Date.now() + ttl };
}
async function sessionIdentity(code, raw, role, tournament, tx) {
  if (!raw) return null;
  const ref = sessionRef(raw);
  if (!ref) return null;
  const snap = tx ? await tx.get(ref) : await ref.get();
  const s = snap.exists ? snap.data() : null;
  if (!s || s.code !== code || s.role !== role || s.expiresAt <= Date.now()) return null;
  if (role === "player") {
    const p = tournament.players.find(x => x.id === s.playerId);
    if (!p || !p.credential || p.credentialVersion !== s.version) return null;
  }
  if (role === "admin" && s.version !== tournament.adminVersion) return null;
  return s;
}
async function identities(d, t, tx) {
  const p = await sessionIdentity(t.code, d.playerToken, "player", t, tx);
  const a = await sessionIdentity(t.code, d.adminToken, "admin", t, tx);
  return { playerId: p?.playerId || null, admin: !!a };
}
function requireAdmin(auth) { if (!auth.admin) E.fail("permission-denied", "Entre como administrador."); }
function requirePlayer(auth) { if (!auth.playerId) E.fail("permission-denied", "Entre com seu nome e senha."); }
async function limited(key, max, windowMs = 15 * 60 * 1000) {
  const ref = rateLimits.doc(S.sha(key)), now = Date.now();
  await store.runTransaction(async tx => {
    const snap = await tx.get(ref), data = snap.exists ? snap.data() : null;
    const active = data && data.until > now;
    if (active && data.count >= max) E.fail("resource-exhausted", "Muitas tentativas. Tente novamente em alguns minutos.");
    tx.set(ref, { count: active ? data.count + 1 : 1, until: active ? data.until : now + windowMs });
  });
}
async function sensitive(request, purpose, target = "") {
  const ip = request.rawRequest.ip || "unknown";
  await limited("ip|" + purpose + "|" + ip, 40);
  if (target) await limited("target|" + purpose + "|" + target, 15);
}
function checkAdminPassword(value) {
  if (typeof value !== "string" || value.length > 128 || !adminPassword.value() || !S.equal(value, adminPassword.value())) {
    E.fail("permission-denied", "Senha de administrador incorreta.");
  }
}
async function load(code) {
  const snap = await tournaments.doc(code).get();
  if (!snap.exists) E.fail("not-found", "Torneio não encontrado.");
  return snap.data();
}
async function handle(request) {
  const d = request.data || {}, action = d.action;
  if (action === "list") {
    const snap = await tournaments.where("open", "==", true).get();
    return { tournaments: snap.docs.map(doc => E.publicView(doc.data(), null, false))
      .sort((a, b) => a.date - b.date) };
  }
  if (action === "create") {
    await sensitive(request, "admin");
    checkAdminPassword(d.password);
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = S.code(), t = E.createTournament(d, code), raw = S.token(), ownerKey = S.token();
      t.ownerKeyHash = S.sha(ownerKey); t.adminVersion = 1;
      const ok = await store.runTransaction(async tx => {
        const ref = tournaments.doc(code), existing = await tx.get(ref);
        if (existing.exists) return false;
        tx.set(ref, t);
        tx.set(sessionRef(raw), sessionData(code, "admin", null, t.adminVersion));
        return true;
      });
      if (ok) return { code, adminToken: raw, ownerKey };
    }
    E.fail("internal", "Não foi possível gerar o código.");
  }
  const code = validCode(d.code), ref = tournaments.doc(code);
  if (action === "get") {
    const t = await load(code), auth = await identities(d, t);
    return { tournament: E.publicView(t, auth.playerId, auth.admin) };
  }
  if (action === "adminLogin") {
    await sensitive(request, "admin", code);
    checkAdminPassword(d.password);
    const t = await load(code);
    if (typeof d.ownerKey !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(d.ownerKey) ||
      !t.ownerKeyHash || !S.equal(S.sha(d.ownerKey), t.ownerKeyHash)) {
      E.fail("permission-denied", "Chave do criador incorreta.");
    }
    const raw = S.token();
    await sessionRef(raw).set(sessionData(code, "admin", null, t.adminVersion));
    return { adminToken: raw };
  }
  if (action === "rotateOwnerKey") {
    const ownerKey = S.token(), raw = S.token();
    await store.runTransaction(async tx => {
      const snap = await tx.get(ref);
      if (!snap.exists) E.fail("not-found", "Torneio não encontrado.");
      const t = snap.data(), auth = await identities(d, t, tx);
      requireAdmin(auth);
      t.ownerKeyHash = S.sha(ownerKey); t.adminVersion++; t.revision++;
      tx.set(ref, t);
      tx.set(sessionRef(raw), sessionData(code, "admin", null, t.adminVersion));
    });
    return { ownerKey, adminToken: raw };
  }
  if (action === "register" || action === "login") {
    const playerId = String(d.playerId || "");
    if (!/^[a-f0-9]{20}$/.test(playerId)) E.fail("invalid-argument", "Jogador inválido.");
    await sensitive(request, "player", code + "|" + playerId);
    const raw = S.token();
    if (action === "register") {
      const credential = await S.hashPassword(d.password, pepper.value());
      await store.runTransaction(async tx => {
        const snap = await tx.get(ref);
        if (!snap.exists) E.fail("not-found", "Torneio não encontrado.");
        const t = snap.data(), p = E.player(t, playerId);
        if (p.credential) E.fail("already-exists", "Este nome já tem senha. Entre com a senha cadastrada.");
        if (!["setup", "running"].includes(t.status)) E.fail("failed-precondition", "O torneio terminou.");
        p.credential = credential; p.credentialVersion++; t.revision++;
        tx.set(ref, t);
        tx.set(sessionRef(raw), sessionData(code, "player", p.id, p.credentialVersion));
      });
    } else {
      const t = await load(code), p = E.player(t, playerId);
      if (!await S.verifyPassword(d.password, p.credential, pepper.value())) E.fail("permission-denied", "Nome ou senha incorretos.");
      await store.runTransaction(async tx => {
        const snap = await tx.get(ref);
        if (!snap.exists) E.fail("not-found", "Torneio não encontrado.");
        const current = E.player(snap.data(), playerId);
        if (!current.credential || current.credentialVersion !== p.credentialVersion ||
          current.credential.hash !== p.credential.hash) E.fail("permission-denied", "Entre novamente.");
        tx.set(sessionRef(raw), sessionData(code, "player", playerId, p.credentialVersion));
      });
    }
    return { playerToken: raw };
  }
  if (action === "logout") {
    const role = d.role === "admin" ? "admin" : "player";
    const raw = role === "admin" ? d.adminToken : d.playerToken;
    const t = await load(code);
    if (await sessionIdentity(code, raw, role, t)) await sessionRef(raw).delete();
    return { ok: true };
  }
  if (action === "republish") {
    const t = await load(code), auth = await identities(d, t);
    requireAdmin(auth);
    const snap = await outbox.where("tournamentCode", "==", code).get();
    const pending = snap.docs.filter(x => x.data().status !== "published");
    for (const doc of pending) await publish(doc.ref);
    return { published: pending.length };
  }
  const supported = ["pair", "start", "cancel", "reset", "draw", "begin", "choose", "report", "correctResult", "correctPairs", "resetMatch", "reopen"];
  if (!supported.includes(action)) E.fail("invalid-argument", "Ação inválida.");
  await store.runTransaction(async tx => {
    const snap = await tx.get(ref);
    if (!snap.exists) E.fail("not-found", "Torneio não encontrado.");
    const t = snap.data(), auth = await identities(d, t, tx);
    if (action === "pair") { requireAdmin(auth); E.pair(t, d.pairings); }
    if (action === "start") { requireAdmin(auth); E.start(t); }
    if (action === "cancel") { requireAdmin(auth); E.cancel(t); }
    if (action === "reset") {
      requireAdmin(auth);
      const p = E.player(t, d.playerId);
      p.credential = null; p.credentialVersion++;
    }
    if (action === "draw") { requirePlayer(auth); E.draw(t, auth.playerId, d.round); }
    if (action === "begin") { requirePlayer(auth); E.begin(t, d.matchId, auth.playerId); }
    if (action === "choose") { requirePlayer(auth); E.choose(t, d.matchId, auth.playerId, d.hero); }
    if (action === "report") {
      const asAdmin = d.asAdmin === true;
      if (asAdmin) requireAdmin(auth); else requirePlayer(auth);
      const current = E.findMatch(t, d.matchId).match;
      if (!Number.isSafeInteger(d.startedAt) || current.startedAt !== d.startedAt)
        E.fail("failed-precondition", "O combate mudou ou foi reiniciado. Atualize a tela antes de registrar.");
      const event = E.report(t, d.matchId, auth.playerId, d.winnerId, d.fightNo, asAdmin);
      tx.create(outbox.doc(event.jobId), { tournamentCode: code, status: "pending", eventId: event.eventId,
        version: event.version, oldPost: event.oldPost, post: event.post });
    }
    if (action === "reopen") {
      requireAdmin(auth);
      if (d.revision !== t.revision) E.fail("failed-precondition", "O torneio mudou. Atualize os dados e tente novamente.");
      E.reopen(t);
    }
    if (["correctResult", "correctPairs", "resetMatch"].includes(action)) {
      requireAdmin(auth);
      if (d.revision !== t.revision) E.fail("failed-precondition", "O torneio mudou. Abra a correção novamente para revisar os dados atuais.");
      const changes = action === "correctResult" ? E.correctResult(t, d.matchId, d.fightNo, d.winnerId, d.durationMs)
        : action === "correctPairs" ? E.correctPairs(t, d.round, d.pairs) : E.resetMatch(t, d.matchId);
      for (let i = 0; i < changes.length; i += 20) {
        const job = code + "_correction_" + (t.revision + 1) + "_" + (i / 20);
        tx.create(outbox.doc(job), { tournamentCode: code, status: "pending",
          changes: changes.slice(i, i + 20).map(({ eventId, version, oldPost, post }) => ({ eventId, version, oldPost, post })) });
      }
    }
    t.revision++;
    tx.set(ref, t);
  });
  return { ok: true };
}
exports.tournamentApi = onCall({
  region: "us-central1", secrets: [adminPassword, pepper], timeoutSeconds: 60,
  memory: "512MiB", concurrency: 8, maxInstances: 5
}, async request => {
  try { return await handle(request); }
  catch (err) {
    if (err instanceof E.TournamentError) throw new HttpsError(err.code, err.message);
    console.error("Falha no torneio", err);
    throw new HttpsError("internal", "Não foi possível concluir a operação.");
  }
});
exports.publishTournamentResult = onDocumentCreated({
  document: "tournamentOutbox/{eventId}", region: "us-central1", retry: true, timeoutSeconds: 300
}, async event => {
  if (event.data) await publish(event.data.ref);
});
