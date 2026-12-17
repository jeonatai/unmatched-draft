"use strict";
const test = require("node:test"), assert = require("node:assert/strict"), Module = require("node:module");
const values = new Map(), originals = new Map(); let failPost = true;
const database = { ref(path) { return { async transaction(update) {
  if (path.startsWith("posts/") && failPost) { failPost = false; throw Error("Falha simulada"); }
  values.set(path, structuredClone(update(structuredClone(values.get(path) || null))));
} }; } };
const load = Module._load;
Module._load = function (n) {
  if (n === "firebase-admin/database") return { getDatabase: () => database };
  if (n === "firebase-admin/app") return { getApp: () => ({}) };
  if (n === "firebase-admin/firestore") return { FieldValue: { serverTimestamp: () => "timestamp" },
    getFirestore: () => ({ doc: path => ({ get: async () => {
      const data = originals.get(path); return { exists: !!data, data: () => data };
    } }) }) };
  return load.apply(this, arguments);
};
const { publish } = require("../publish"); Module._load = load;
test("reenvio após falha não duplica heróis ou feed", async () => {
  const data = { status: "pending", post: { participants: [
    { hero: "Ana", won: true }, { hero: "Bia", won: false }
  ] } };
  const ref = { id: "CODE_r1m1_1", get: async () => ({ exists: true, data: () => data }),
    update: async patch => Object.assign(data, patch) };
  await assert.rejects(publish(ref));
  assert.equal(data.status, "pending");
  await publish(ref); await publish(ref);
  const key = s => Buffer.from(s).toString("base64url");
  assert.equal(values.get("heroStats/" + key("Ana")).wins, 1);
  assert.equal(values.get("heroStats/" + key("Bia")).losses, 1);
  assert.equal(values.get("heroStats/" + key("Bia")).vs[key("Ana")].losses, 1);
  assert.equal(values.get("posts/tournament_CODE_r1m1_1").participants[0].won, true);
  assert.equal(data.status, "published");
});
test("correção atualiza vencedor, retira resultado e ignora versões antigas", async () => {
  const id = "CORR_r1m1_1", key = s => Buffer.from(s).toString("base64url");
  const post = { participants: [{ hero: "Cora", won: true }, { hero: "Dora", won: false }] };
  const reversed = { participants: [{ hero: "Cora", won: false }, { hero: "Dora", won: true }] };
  originals.set("tournamentOutbox/" + id, { post });
  const job = async (version, oldPost, next) => {
    const data = { status: "pending", eventId: id, version, oldPost, post: next };
    await publish({ id: "job", get: async () => ({ exists: true, data: () => data }), update: async p => Object.assign(data, p) });
  };
  await job(1, null, post);
  values.get("posts/tournament_" + id).comments = { a: "comentário" };
  await job(2, post, reversed);
  assert.equal(values.get("heroStats/" + key("Cora")).wins, 0);
  assert.equal(values.get("heroStats/" + key("Cora")).losses, 1);
  assert.equal(values.get("heroStats/" + key("Dora")).wins, 1);
  assert.equal(values.get("posts/tournament_" + id).comments.a, "comentário");
  await job(3, reversed, null); await job(2, post, reversed); await job(1, null, post);
  assert.equal(values.get("heroStats/" + key("Cora")).losses, 0);
  assert.equal(values.get("heroStats/" + key("Dora")).wins, 0);
  assert.equal(values.get("posts/tournament_" + id).hidden, true);
});
test("publicação corrigida antes da original e migração de estatísticas antigas", async () => {
  const id = "LEG_r1m1_1", key = s => Buffer.from(s).toString("base64url");
  const post = { participants: [{ hero: "Eva", won: true }, { hero: "Fia", won: false }] };
  const reversed = { participants: [{ hero: "Eva", won: false }, { hero: "Fia", won: true }] };
  originals.set("tournamentOutbox/" + id, { post });
  values.set("heroStats/" + key("Eva"), { name: "Eva", wins: 1, losses: 0, tournamentApplied: { [id]: true } });
  values.set("heroStats/" + key("Fia"), { name: "Fia", wins: 0, losses: 1, tournamentApplied: { [id]: true } });
  const data = { status: "pending", eventId: id, version: 2, oldPost: post, post: reversed };
  await publish({ id: "job", get: async () => ({ exists: true, data: () => data }), update: async p => Object.assign(data, p) });
  assert.equal(values.get("heroStats/" + key("Eva")).wins, 0);
  assert.equal(values.get("heroStats/" + key("Eva")).losses, 1);
  assert.equal(values.get("heroStats/" + key("Fia")).wins, 1);
});
