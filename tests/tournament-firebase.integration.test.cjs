
"use strict";
// Executar com o emulador Realtime Database e @firebase/rules-unit-testing.
const { test, before, after, beforeEach } = require("node:test");
const fs = require("node:fs");
const { initializeTestEnvironment, assertSucceeds, assertFails } = require("@firebase/rules-unit-testing");
const merge = require("../firebase/tournament-rules-merge.js");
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
    const fragment = JSON.parse(fs.readFileSync(__dirname + "/../firebase/firebase-tournament-rules.fragment.json", "utf8"));
    const rules = merge.merge({ rules: { ".read": true, ".write": true } }, fragment, merge.legacy);
    env = await initializeTestEnvironment({ projectId: "demo-tournament",
        database: { rules: JSON.stringify(rules) } });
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
test("escolha da semifinal exige a vez, o histórico e heróis únicos", async () => {
    await env.withSecurityRulesDisabled(ctx => ctx.database().ref(base).update({
        "members/p2": "u2", "members/p3": "u3", "uids/u2": "p2", "uids/u3": "p3",
        semifinalDraft: { public: { status: "picking", order: ["p0","p1","p2","p3"] },
            options: { p0:{count:1,heroes:{h0:"A"}}, p1:{count:1,heroes:{h0:"A"}},
                p2:{count:1,heroes:{h1:"B"}}, p3:{count:0} } }
    }));
    const a=db("u0"), b=db("u1"), c=db("u2"), d=db("u3"), stranger=env.unauthenticatedContext().database();
    const path=base + "/semifinalDraft", pick=id => path + "/public/picks/" + id;
    await assertSucceeds(get(stranger,path + "/public"));
    await assertFails(get(a,path + "/options/p1"));
    await assertFails(set(stranger,pick("p0"),"h0"));
    await assertFails(set(b,pick("p1"),"h0"));
    await assertFails(set(a,pick("p0"),"h1"));
    await assertFails(set(a,pick("p0"),"-"));
    await assertSucceeds(set(a,pick("p0"),"h0"));
    await assertFails(set(a,pick("p0"),"h1"));
    await assertFails(set(b,pick("p1"),"h0"));
    await assertSucceeds(set(b,pick("p1"),"-"));
    await assertSucceeds(set(c,pick("p2"),"h1"));
    await assertSucceeds(set(d,pick("p3"),"-"));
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
test("publica o combate, histórico ao vivo e comentário sem abrir o post a estranhos", async () => {
    const a = db("u0"), stranger = env.unauthenticatedContext().database(), m = base + "/matches/room1";
    const started = Date.now() - 2000, ended = Date.now() - 1000;
    await env.withSecurityRulesDisabled(ctx => ctx.database().ref(m).update({
        sealed: { 1: { p0: "A", p1: "E" } }, started: { 1: started }, results: { 1: { winner: "p0", endedAt: ended } }
    }));
    const post = { mode: "single", timestamp: ended, durationMs: ended - started,
        tournament: { code: "ABCDEF23", key: code, room: "room1", title: "Copa", round: 1, fight: "1" },
        participants: [{ name: "Ana", hero: "A", colorClass: "player-1", won: true },
            { name: "Bia", hero: "E", colorClass: "player-2", won: false }],
        combats: [{ round: 1, p1Hero: "A", p2Hero: "E", winnerName: "Ana", durationMs: ended - started }] };
    const id = "tv2_abcdef23_room1_1", live = "tournamentLiveV2/" + code + "/r1m0";
    await assertSucceeds(get(a, "posts/" + id));
    await assertSucceeds(set(a, "posts/" + id, post));
    await assertFails(set(stranger, "posts/" + id, { ...post, durationMs: 123 }));
    await assertSucceeds(set(stranger, "posts/" + id + "/comments/c1", { name: "C", text: "Legal", timestamp: ended }));
    await assertSucceeds(a.ref(live).update({ state: "finished", fightNo: 1, scoreA: 1, scoreB: 0,
        ["history/1"]: { winner: "p0", heroA: "A", heroB: "E", durationMs: ended - started } }));
    await assertFails(set(stranger, live + "/scoreA", 2));
});
test("administrador autorizado cria e corrige configurações", async () => {
    const admin = db("admin", "admin@example.org"), stranger = db("fake", "fake@example.org");
    const meta = { ownerUid: "admin", revision: 1, status: "setup", title: "Outra", players: { p0: { name: "Ana", generation: "1" } } };
    await assertSucceeds(set(admin, "tournamentsV2/abcde234/meta", meta));
    await assertFails(set(stranger, "tournamentsV2/abcde235/meta", { ...meta, ownerUid: "fake" }));
    await assertSucceeds(admin.ref("tournamentsV2/abcde234/meta").update({ revision: 2, title: "Editada" }));
    await assertFails(admin.ref("tournamentsV2/abcde234/meta").update({ revision: 2, title: "Inválida" }));
});


test("somente o titular vinculado sinaliza que definiu o PIN", async () => {
    const a = db("u0"), b = db("u1"), admin = db("admin", "admin@example.org");
    const p = base + "/pinReady/p0";
    await assertFails(set(admin, p, "admin"));
    await assertFails(set(admin, p, "u0"));
    await assertFails(set(b, p, "u0"));
    await assertSucceeds(set(a, p, "u0"));
    await assertSucceeds(get(env.unauthenticatedContext().database(), base + "/pinReady"));
});

test("liberação de caixas é pública para leitura e restrita ao administrador na escrita", async () => {
    const admin = db("admin", "admin@example.org"), player = db("u0"), guest = env.unauthenticatedContext().database();
    const root = "catalogReleasesV1", path = root + "/lee-vs-ali";
    const record = { releasedAt: { ".sv": "timestamp" }, map1: "geral", map2: "grande" };
    await assertSucceeds(get(guest, root));
    await assertFails(set(player, path, record));
    await assertFails(set(guest, path, record));
    await assertFails(set(admin, path, { ...record, map1: "inválido" }));
    await assertFails(set(admin, path, { ...record, extraneous: true }));
    await assertSucceeds(set(admin, path, record));
    const saved = (await get(guest, path)).val();
    require("node:assert/strict").equal(saved.map2, "grande");
    await assertFails(set(admin, path, { ...record, map2: "pequena" }));
    await assertFails(set(admin, path, null));
    await assertSucceeds(set(admin, root + "/battle-of-legends-volume-3", { ...record, map2: "pequena" }));
});
