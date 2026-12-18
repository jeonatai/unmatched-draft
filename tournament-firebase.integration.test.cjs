
"use strict";
// Executar com o emulador Realtime Database e @firebase/rules-unit-testing.
const { test, before, after, beforeEach } = require("node:test");
const fs = require("node:fs");
const { initializeTestEnvironment, assertSucceeds, assertFails } = require("@firebase/rules-unit-testing");
const merge = require("./tournament-rules-merge.js");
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
    const fragment = JSON.parse(fs.readFileSync(__dirname + "/firebase-tournament-rules.fragment.json", "utf8"));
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

test("outro administrador pode destruir a sala aberta sem apagar o feed", async () => {
    const postId = "tv2_abcdef23_room1_1", index = "tournamentIndexV2/" + code, live = "tournamentLiveV2/" + code;
    await env.withSecurityRulesDisabled(async ctx => {
        const d = ctx.database().ref();
        await d.update({ "tournamentAdminsV2/admin2": true, [index]: { status: "running" },
            ["posts/" + postId]: { tournament: { key: code }, participants: [{ name: "Ana" }] } });
    });
    const otherAdmin = db("admin2", "admin2@example.org"), player = db("u0");
    const changes = { [base]: null, [index]: null, [live]: null };
    await assertFails(player.ref().update(changes));
    await assertFails(set(otherAdmin, base + "/meta/status", "finished"));
    await assertSucceeds(otherAdmin.ref().update(changes));
    assert.equal((await get(otherAdmin, base + "/meta")).val(), null);
    assert.equal((await get(otherAdmin, index)).val(), null);
    assert.equal((await get(otherAdmin, live)).val(), null);
    assert((await get(otherAdmin, "posts/" + postId)).exists());
    await assertFails(set(player, "posts/" + postId, null));
    await assertSucceeds(set(otherAdmin, "posts/" + postId, null));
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
