"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const I = require("./player-identity.js");
const H = require("./hero-draw.js");
const S = require("./tournament-summary-data.js");
const C = require("./tournament-core.js");
const G = require("./player-stats.js");
const fs = require("node:fs");
const vm = require("node:vm");

test("associa grafias e renomeia sem editar partidas, inclusive em cadeia", () => {
    const aliases = { ...I.mergeEntries(["Caique", "Caíque"], "Caique Silva") };
    const original = { participants: [{ name: "Caíque" }, { name: "Ana" }], combats: [{ winnerName: "Caíque" }] };
    const displayed = I.displayPost(original, aliases);
    assert.equal(displayed.participants[0].name, "Caique Silva");
    assert.equal(displayed.combats[0].winnerName, "Caique Silva");
    assert.equal(original.participants[0].name, "Caíque");
    Object.assign(aliases, I.mergeEntries(["Caique Silva"], "Caíque S."));
    assert.equal(I.resolve("Caique", aliases), "Caíque S.");
    Object.assign(aliases, I.mergeEntries(["Caíque S."], "CAÍQUE S."));
    assert.equal(I.resolve("Caíque", aliases), "CAÍQUE S.");
    assert.throws(() => I.mergeEntries(["A"], "   "));
});
test("não une nomes semelhantes sem seleção explícita", () => {
    const aliases = I.mergeEntries(["João"], "João Silva");
    assert.equal(I.resolve("João Carlos", aliases), "João Carlos");
});
test("salas abertas bloqueiam heróis, inclusive antigas e partidas rápidas salvas", () => {
    const rooms = {
        A: { phase: "playing", createdAt: 1, p1Cards: [{ nome: "A" }], roll: { picks: { s0: "B" } } },
        B: { phase: "quick-combat", quickState: { players: [{ hero: { nome: "C" } }] } },
        C: { phase: "post-game", p1Cards: [{ nome: "D" }] },
        D: { phase: "roll", roll: { picks: { s0: "E" } } }
    };
    assert.deepEqual(new Set(H.activeHeroes(rooms, "D")), new Set(["A", "B", "C"]));
    assert.deepEqual(H.available(["A", "B", "B", "C", "D"], ["D"], H.activeHeroes(rooms, "D")), []);
    assert.equal(H.pick(["X", "Y"], n => { assert.equal(n, 2); return 1; }), "Y");
    assert.equal(H.pick([], () => { throw Error(); }), null);
});
test("resumo só existe para torneios novos finalizados e não entra nas estatísticas", () => {
    const meta = { summaryVersion: 1, title: "Copa", finishedAt: 123, players: { p0: { name: "Ana" }, p1: { name: "Bia" } },
        placements: { first: "p1", second: "p0" } };
    const spec = { a: "p0", b: "p1", round: 1, mode: "single", liveId: "r1m0", placement: "final" };
    const matches = { x: { spec, results: { 1: { winner: "p1", durationMs: 5000 } }, sealed: { 1: { p0: "A", p1: "B" } } } };
    const schedule = { 1: { m0: { a: "p0", b: "p1", room: "x" } } };
    const post = S.build("abcdef23", meta, schedule, matches, C);
    assert.equal(post.tournamentSummary.rounds[0].matches[0].fights[0].heroB, "B");
    assert.equal(post.tournamentSummary.rounds[0].matches[0].stage, "Final");
    assert.deepEqual(post.tournamentSummary.podium.map(p => p.name), ["Bia", "Ana"]);
    assert.deepEqual(G.expand(post), []);
    assert.equal(S.build("old", { ...meta, summaryVersion: undefined }, schedule, matches, C), null);
    const posts = { tvs_abcdef23: post };
    assert.deepEqual(S.awards(posts).get("Bia"), [1, 0, 0]);
    assert.deepEqual(S.awards(posts).get("Ana"), [0, 1, 0]);
    assert.equal(S.awardTitles(posts, "Bia")[0].title, "Copa");
});
test("sorteios simultâneos em salas distintas reservam heróis diferentes", async () => {
    const app = fs.readFileSync(__dirname + "/app.js", "utf8");
    const pick = app.slice(app.indexOf("function applyRollPick("), app.indexOf("// ---------- tela da roleta ----------"));
    const reserve = app.slice(app.indexOf("async function pickRoomSlot("), app.indexOf("async function onRollStop()"));
    const rooms = Object.fromEntries(["A", "B"].map(id => [id, { phase: "roll", roll: {
        ring: ["X", "Y", "Z", "W"], slots: [{ key: "s0" }, { key: "s1" }], picks: {}
    } }]));
    let queue = Promise.resolve();
    const db = { ref: () => ({ transaction: fn => {
        const work = queue.then(() => { const next = fn(structuredClone(rooms));
            if (!next) return { committed: false };
            Object.keys(rooms).forEach(k => delete rooms[k]); Object.assign(rooms, next);
            return { committed: true };
        });
        queue = work.catch(() => {}); return work;
    } }) };
    const make = id => {
        const context = { db, roomRef: { key: id }, HeroDraw: H, secureRandomInt: () => 0,
            finalizeRollUpdates: r => ({ phase: "done", selected: r.roll.picks }) };
        vm.runInNewContext(pick + reserve + ";this.reserve = pickRoomSlot;", context);
        return context.reserve;
    };
    const [a, b] = await Promise.all([make("A")("s0"), make("B")("s0")]);
    assert.notEqual(a, b);
    assert.equal(rooms.A.roll.picks.s0, a);
    assert.equal(rooms.B.roll.picks.s0, b);
});
test("troféus seguem nomes associados e não contam duas vezes a mesma pessoa", () => {
    const aliases = I.mergeEntries(["Ana", "Anna"], "Ana Silva");
    const posts = { a: { kind: "tournament-summary", tournamentSummary: { title: "Copa", code: "abcdef23",
        podium: [{ place: 1, name: "Ana" }, { place: 2, name: "Anna" }] } } };
    assert.deepEqual(S.awards(posts, n => I.resolve(n, aliases)).get("Ana Silva"), [1, 0, 0]);
});

