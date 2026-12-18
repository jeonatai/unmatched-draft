
"use strict";
// Executar com o emulador Realtime Database e @firebase/rules-unit-testing.
const { test, before, after, beforeEach } = require("node:test");
const fs = require("node:fs");
const { initializeTestEnvironment, assertSucceeds, assertFails } = require("@firebase/rules-unit-testing");
let env;
const code = "abcdef23", base = "tournamentsV2/" + code;
const email = pid => pid + ".1." + code + "@tournament.unmatched.example";
const fixture = () => ({
    tournamentAdminsV2: { admin: true },
    tournamentsV2: { [code]: {
        meta: { ownerUid: "admin", revision: 1, title: "Copa", status: "running", round: 1,
            players: { p0: { name: "Ana", generation: "1" }, p1: { name: "Bia", generation: "1" } } },
        members: { p0: "u0", p1: "u1" }, uids: { u0: "p0", u1: "p1" },
        pools: { 1: { p0: ["A","B","C","D"], p1: ["E","F","G","H"] } }, drawn: { 1: { p0: true, p1: true } },
        assignments: { p0: { room: "room1", round: 1 }, p1: { room: "room1", round: 1 } }, liveLinks: { r1m0: "room1" },
        matches: { room1: { spec: { a: "p0", b: "p1", round: 1, poolRound: "1", mode: "single", ban: false, liveId: "r1m0" },
            begun: 1000 } }
    } },
    tournamentLiveV2: { [code]: { r1m0: { a: "p0", b: "p1", round: 1, state: "ready", fightNo: 1, scoreA: 0, scoreB: 0 } } }
});
const db = (uid, mail) => env.authenticatedContext(uid, { email: mail || email(uid === "u0" ? "p0" : "p1") }).database();
const get = (d, p) => d.ref(p).once("value");
const set = (d, p, v) => d.ref(p).set(v);
before(async () => {
    env = await initializeTestEnvironment({ projectId: "demo-tournament",
        database: { rules: fs.readFileSync(__dirname + "/firebase-tournament-rules.fragment.json", "utf8") } });
});
beforeEach(async () => {
    await env.clearDatabase();
    await env.withSecurityRulesDisabled(ctx => ctx.database().ref().set(fixture()));
});
after(async () => { if (env) await env.cleanup(); });
test("somente o dono lê a sala completa, jogadores leem seus personagens", async () => {
    const a = db("u0"), b = db("u1"), admin = db("admin", "admin@example.org"), stranger = env.unauthenticatedContext().database();
    await assertSucceeds(get(admin, base));
    await assertFails(get(a, base));
    await assertSucceeds(get(a, base + "/pools/1/p0"));
    await assertFails(get(a, base + "/pools/1/p1"));
    await assertFails(get(b, base + "/pools/1/p0"));
    await assertFails(get(stranger, base + "/schedule"));
    await assertFails(set(a, base + "/meta/status", "finished"));
});
test("cadastro verifica identidade e impede tomar o nome de outra pessoa", async () => {
    await env.withSecurityRulesDisabled(ctx => ctx.database().ref(base + "/members/p0").remove());
    await env.withSecurityRulesDisabled(ctx => ctx.database().ref(base + "/uids/u0").remove());
    const a = db("u0"), imposter = db("fake", "other@example.org");
    await assertFails(set(imposter, base + "/members/p0", "fake"));
    await assertSucceeds(a.ref().update({ [base + "/members/p0"]: "u0", [base + "/uids/u0"]: "p0" }));
    await assertFails(set(imposter, base + "/members/p0", "fake"));
});
test("escolhas privadas, resultado imutável e publicação no feed", async () => {
    const a = db("u0"), b = db("u1"), m = base + "/matches/room1";
    await assertFails(set(a, m + "/sealed/1/p0", "E"));
    await assertSucceeds(set(a, m + "/sealed/1/p0", "A"));
    await assertFails(get(a, m + "/sealed/1/p1"));
    await assertSucceeds(set(b, m + "/sealed/1/p1", "E"));
    await assertSucceeds(get(a, m + "/sealed/1/p1"));
    await assertSucceeds(set(a, m + "/started/1", Date.now() - 1000));
    await assertSucceeds(set(b, m + "/results/1", { winner: "p0", endedAt: Date.now() - 100 }));
    await assertFails(set(a, m + "/results/1", { winner: "p1", endedAt: Date.now() - 100 }));
});
test("banimento libera o conjunto adversário somente após os dois salvamentos", async () => {
    await env.withSecurityRulesDisabled(ctx => ctx.database().ref(base + "/matches/room1/spec/ban").set(true));
    const a = db("u0"), b = db("u1"), m = base + "/matches/room1";
    await assertSucceeds(set(a, m + "/draft/saves/p0", "A"));
    await assertFails(get(a, base + "/pools/1/p1"));
    await assertSucceeds(set(b, m + "/draft/saves/p1", "E"));
    await assertSucceeds(get(a, base + "/pools/1/p1"));
    await assertFails(set(a, m + "/draft/bans/p0", "E"));
    await assertSucceeds(set(a, m + "/draft/bans/p0", "F"));
    await assertSucceeds(set(b, m + "/draft/bans/p1", "B"));
    await assertSucceeds(set(a, m + "/sealed/1/p0", "A"));
});
