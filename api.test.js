"use strict";
const test = require("node:test"), assert = require("node:assert/strict"), Module = require("node:module");
function noNestedArrays(v, parentArray = false) {
  if (Array.isArray(v)) {
    if (parentArray) throw Error("Firestore não aceita arrays diretamente dentro de arrays");
    v.forEach(x => noNestedArrays(x, true));
  } else if (v && typeof v === "object") Object.values(v).forEach(x => noNestedArrays(x, false));
}
class MemoryStore {
  constructor() { this.docs = new Map(); this.queue = Promise.resolve(); }
  ref(path) {
    const store = this;
    return {
      path, id: path.split("/").at(-1),
      async get() { return store.snap(path); },
      async set(v) { noNestedArrays(v); store.docs.set(path, structuredClone(v)); },
      async delete() { store.docs.delete(path); }
    };
  }
  snap(path) { const value = this.docs.get(path); return { exists: value !== undefined, data: () => structuredClone(value) }; }
  collection(name) {
    const store = this;
    return {
      doc: id => store.ref(name + "/" + id),
      where: (field, op, value) => ({ async get() {
        const docs = [...store.docs.keys()].filter(k => k.startsWith(name + "/") && store.docs.get(k)[field] === value)
          .map(k => ({ ...store.snap(k), ref: store.ref(k) }));
        return { docs };
      } })
    };
  }
  runTransaction(fn) {
    const next = this.queue.then(async () => {
      const changes = [];
      const tx = {
        get: async ref => this.snap(ref.path),
        set: (ref, v) => { noNestedArrays(v); changes.push(() => this.docs.set(ref.path, structuredClone(v))); },
        create: (ref, v) => {
          noNestedArrays(v);
          if (this.docs.has(ref.path)) throw Error("Documento duplicado");
          changes.push(() => this.docs.set(ref.path, structuredClone(v)));
        }
      };
      const result = await fn(tx); changes.forEach(fn => fn()); return result;
    });
    this.queue = next.catch(() => {}); return next;
  }
}
const db = new MemoryStore();
class HttpsError extends Error { constructor(code, message) { super(message); this.code = code; } }
const load = Module._load;
Module._load = function (request, parent, main) {
  if (request === "firebase-admin/app") return { initializeApp() {} };
  if (request === "firebase-admin/firestore") return { getFirestore: () => db };
  if (request === "firebase-functions/v2/https") return { HttpsError, onCall: (_, fn) => fn };
  if (request === "firebase-functions/v2/firestore") return { onDocumentCreated: (_, fn) => fn };
  if (request === "firebase-functions/params") return { defineSecret: name => ({ value: () =>
    name === "TOURNAMENT_ADMIN_PASSWORD" ? "admin-teste" : "segredo-de-teste-com-mais-de-24-caracteres" }) };
  if (request === "./publish" && parent.filename.endsWith("index.js")) return { publish: async () => {} };
  return load.apply(this, arguments);
};
const { tournamentApi: api } = require("../index");
Module._load = load;
const call = data => api({ data, rawRequest: { ip: "127.0.0.1" } });
test("fluxo da API, acesso, sorteio simultâneo e resultado", async () => {
  await assert.rejects(call({ action: "create" }), e => e.code === "permission-denied");
  await assert.rejects(call({ action: "create", password: "" }), e => e.code === "permission-denied");
  await assert.rejects(call({ action: "create", password: "errada" }), e => e.code === "permission-denied");
  const made = await call({ action: "create", password: "admin-teste", title: "Copa", date: 1800000000000,
    mode: "single", names: ["Ana", "Bia"], excluded: [] });
  const code = made.code; let adminToken = made.adminToken;
  const get = async (extras = {}) => (await call({ action: "get", code, ...extras })).tournament;
  const initial = await get(); const [a, b] = initial.players.map(p => p.id);
  assert.equal(initial.admin, false); assert.equal(initial.playerId, null);
  assert.equal(initial.ownerKeyHash, undefined);
  await assert.rejects(call({ action: "adminLogin", code, password: "admin-teste" }), e => e.code === "permission-denied");
  const ownerLogin = await call({ action: "adminLogin", code, password: "admin-teste", ownerKey: made.ownerKey });
  assert.equal((await get({ adminToken: ownerLogin.adminToken })).admin, true);
  const rotated = await call({ action: "rotateOwnerKey", code, adminToken });
  assert.equal((await get({ adminToken })).admin, false);
  await assert.rejects(call({ action: "adminLogin", code, password: "admin-teste", ownerKey: made.ownerKey }));
  adminToken = rotated.adminToken;
  const [ra, rb] = await Promise.all([
    call({ action: "register", code, playerId: a, password: "senha-ana-123" }),
    call({ action: "register", code, playerId: b, password: "senha-bia-123" })
  ]);
  const pa = ra.playerToken, pb = rb.playerToken;
  await assert.rejects(call({ action: "register", code, playerId: a, password: "outra-senha" }), e => e.code === "already-exists");
  await assert.rejects(call({ action: "login", code, playerId: a, password: "senha-errada" }), e => e.code === "permission-denied");
  const relog = await call({ action: "login", code, playerId: a, password: "senha-ana-123" });
  assert.equal((await get({ playerToken: relog.playerToken })).playerId, a);
  await assert.rejects(call({ action: "pair", code, pairings: [[a, b]] }), e => e.code === "permission-denied");
  await call({ action: "pair", code, adminToken, pairings: [[a, b]] });
  await Promise.all([
    call({ action: "draw", code, playerToken: pa, round: 1 }),
    call({ action: "draw", code, playerToken: pb, round: 1 })
  ]);
  await assert.rejects(call({ action: "draw", code, playerToken: pa, round: 1 }), e => e.code === "failed-precondition");
  const va = await get({ playerToken: pa }), vb = await get({ playerToken: pb });
  assert.equal(new Set([...va.ownPools["1"], ...vb.ownPools["1"]]).size, 4);
  assert.equal(Object.keys((await get()).ownPools).length, 0);
  await call({ action: "start", code, adminToken });
  await call({ action: "begin", code, playerToken: pa, matchId: "r1m1" });
  const aChoice = (await get({ playerToken: pa })).rounds[0].matches[0].action.heroes[0];
  const bChoice = (await get({ playerToken: pb })).rounds[0].matches[0].action.heroes[0];
  await call({ action: "choose", code, playerToken: pa, matchId: "r1m1", hero: aChoice });
  assert.deepEqual((await get()).rounds[0].matches[0].heroes, {});
  await call({ action: "choose", code, playerToken: pb, matchId: "r1m1", hero: bChoice });
  assert.equal((await get()).rounds[0].matches[0].state, "playing");
  const startedAt = (await get()).rounds[0].matches[0].startedAt;
  await assert.rejects(call({ action: "report", code, playerToken: pa, matchId: "r1m1", winnerId: b, fightNo: 1, startedAt: startedAt - 1 }));
  await call({ action: "report", code, playerToken: pa, matchId: "r1m1", winnerId: b, fightNo: 1, startedAt });
  await assert.rejects(call({ action: "report", code, playerToken: pb, matchId: "r1m1", winnerId: a, fightNo: 1 }));
  assert.equal((await get()).champion, b);
  assert.equal([...db.docs.keys()].filter(k => k.startsWith("tournamentOutbox/")).length, 1);
  const revision = (await get()).revision;
  await assert.rejects(call({ action: "correctResult", code, playerToken: pa, revision,
    matchId: "r1m1", fightNo: 1, winnerId: a, durationMs: 1000 }), e => e.code === "permission-denied");
  await assert.rejects(call({ action: "correctResult", code, adminToken, revision: revision - 1,
    matchId: "r1m1", fightNo: 1, winnerId: a, durationMs: 1000 }), e => e.code === "failed-precondition");
  await call({ action: "correctResult", code, adminToken, revision, matchId: "r1m1", fightNo: 1, winnerId: a, durationMs: 1000 });
  assert.equal((await get()).champion, a);
  const jobs = [...db.docs.entries()].filter(([k]) => k.startsWith("tournamentOutbox/"));
  assert.equal(jobs.length, 2);
  assert.equal(jobs.find(([, v]) => v.changes)?.[1].changes[0].version, 2);
  await call({ action: "reset", code, adminToken, playerId: a });
  assert.equal((await get({ playerToken: pa })).playerId, null);
  await call({ action: "logout", code, adminToken, role: "admin" });
  assert.equal((await get({ adminToken })).admin, false);
});
