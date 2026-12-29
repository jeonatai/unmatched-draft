"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const R = require("../assets/js/saved-rooms.js");
const clone = x => x == null ? null : JSON.parse(JSON.stringify(x));
class MemoryDb {
    constructor(entries = {}) { this.data = new Map(Object.entries(entries)); }
    ref(path) {
        const db = this;
        const value = () => path === "rooms" ? Object.fromEntries([...db.data.entries()].filter(([k]) => k.startsWith("rooms/")).map(([k,v]) => [k.slice(6), clone(v)])) : clone(db.data.get(path));
        const snapshot = () => ({ val: () => value() });
        return {
            get: async () => snapshot(),
            transaction: async fn => {
                const next = fn(value());
                if (next === undefined) return { committed: false, snapshot: snapshot() };
                if (path === "rooms") {
                    [...db.data.keys()].filter(k => k.startsWith("rooms/")).forEach(k => db.data.delete(k));
                    Object.entries(next || {}).forEach(([k,v]) => db.data.set("rooms/" + k, clone(v)));
                } else if (next === null) db.data.delete(path); else db.data.set(path, clone(next));
                return { committed: true, snapshot: snapshot() };
            }
        };
    }
}
test("código personalizado preserva a sala, pausa o tempo e invalida o código anterior", async () => {
    const db = new MemoryDb({ "rooms/ABC123": { mode: "bestof3", phase: "combat", p1Score: 1, mapBoxIds: ["battle-of-legends-volume-3"],
        combatTimer: { accumulatedMs: 500, paused: false, runStartTime: 1000 } } });
    await R.save(db, "ABC123", "copa01", "ABC123", "token", 1500);
    const resolved = await R.resolve(db, "COPA01");
    assert.equal(resolved.canonical, "ABC123"); assert.equal(resolved.room.p1Score, 1);
    assert.deepEqual(resolved.room.mapBoxIds, ["battle-of-legends-volume-3"]);
    assert.deepEqual(resolved.room.combatTimer, { accumulatedMs: 1000, paused: true, runStartTime: null });
    await assert.rejects(R.resolve(db, "ABC123"), /alterado/);
    await R.save(db, "ABC123", "COPA02", "COPA01", "token2", 2000);
    await assert.rejects(R.resolve(db, "COPA01"), /não existe/);
    assert.equal((await R.resolve(db, "COPA02")).canonical, "ABC123");
    await R.save(db, "ABC123", "ABC123", "COPA02", "token3", 2100);
    assert.equal((await R.resolve(db, "ABC123")).room.savedCode, "ABC123");
});
test("colisões não substituem salas nem permitem dois donos do código", async () => {
    const db = new MemoryDb({ "rooms/AAAAAA": { phase: "combat" }, "rooms/BBBBBB": { phase: "combat" },
        "rooms/CCCCCC": { phase: "lobby" } });
    await assert.rejects(R.save(db, "AAAAAA", "CCCCCC", "AAAAAA", "t"), /uso/);
    const results = await Promise.allSettled([
        R.save(db, "AAAAAA", "SHARED", "AAAAAA", "t1"), R.save(db, "BBBBBB", "SHARED", "BBBBBB", "t2")
    ]);
    assert.equal(results.filter(x => x.status === "fulfilled").length, 1);
    assert.equal((await db.ref("rooms/CCCCCC").get()).val().phase, "lobby");
    assert(!R.valid("../abc")); assert(!R.valid("12345"));
});
test("Battle Royale salvo retoma e registra o vencedor uma única vez", async () => {
    const db = new MemoryDb(), state = { format: "ffa", players: ["A","B","C"].map((name, i) =>
        ({ name, hero: { nome: "H" + i }, wins: 0 })), matches: [{ type: "ffa", players: [0,1,2] }],
        matchIndex: 0, timer: { accumulatedMs: 10, paused: false, runStartTime: 100 } };
    await R.createQuick(db, "BR2026", state, "session", 150);
    const ref = db.ref("rooms/BR2026");
    const result = await ref.transaction(room => R.quickOutcome(room, 0, 1, 200));
    assert(result.committed); assert.equal(result.snapshot.val().phase, "post-game");
    assert.equal(result.snapshot.val().quickState.players[1].wins, 1);
    assert.equal((await ref.transaction(room => R.quickOutcome(room, 0, 0, 201))).committed, false);
    const room = result.snapshot.val();
    await Promise.all([R.publishQuick(db, room, n => n), R.publishQuick(db, room, n => n)]);
    await R.publishQuick(db, room, n => n);
    assert.equal((await db.ref("heroStats/H1").get()).val().wins, 1);
    assert.equal((await db.ref("heroStats/H0").get()).val().losses, 1);
    assert.equal((await db.ref("posts/savedquick_session_0").get()).val().participants[1].won, true);
});
test("equipes compartilhadas mantêm a próxima partida e seus resultados", async () => {
    const db = new MemoryDb(), players = ["A","B","C","D"].map((name, i) => ({ name, hero: { nome: "H" + i } }));
    const state = { format: "team", mapBoxIds: ["cobble-fog"], players, teams: [{ members: [0,1], wins: 0 }, { members: [2,3], wins: 0 }],
        matches: [{ type: "team", teamA: 0, teamB: 1 }], matchIndex: 0, timer: { paused: true, accumulatedMs: 12 } };
    await R.createQuick(db, "TEAM01", state, "team", 100);
    const room = (await db.ref("rooms/TEAM01").get()).val(), next = R.quickOutcome(room, 0, 2, 200);
    assert.deepEqual(room.quickState.mapBoxIds, ["cobble-fog"]);
    assert.deepEqual(next.quickState.mapBoxIds, ["cobble-fog"]);
    assert.equal(next.quickState.teams[1].wins, 1); assert.equal(next.quickEvents[0].participants.filter(p => p.won).length, 2);
});

test("partida rápida salva não ocupa personagens de outra sala; término libera a reserva", async () => {
    const state = { players: [{ name: "A", hero: { nome: "H1" } }, { name: "B", hero: { nome: "H2" } }], timer: { paused: true } };
    const db = new MemoryDb({ "rooms/ACTIVE": { phase: "single-pick", p1Cards: [{ nome: "H1" }] } });
    await assert.rejects(R.createQuick(db, "QUICK1", state, "s"), /já estão em uso/);
    assert.equal(await db.ref("rooms/QUICK1").get().then(s => s.val()), null);
    await db.ref("rooms/ACTIVE").transaction(r => ({ ...r, phase: "post-game" }));
    const results = await Promise.allSettled([R.createQuick(db, "QUICK1", state, "s"), R.createQuick(db, "QUICK2", state, "t")]);
    assert.equal(results.filter(x => x.status === "fulfilled").length, 1);
});
