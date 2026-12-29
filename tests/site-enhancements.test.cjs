"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const I = require("../assets/js/player-identity.js");
const H = require("../assets/js/hero-draw.js");
const S = require("../assets/js/tournament-summary-data.js");
const C = require("../assets/js/tournament-core.js");
const G = require("../assets/js/player-stats.js");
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
test("troféus seguem nomes associados e não contam duas vezes a mesma pessoa", () => {
    const aliases = I.mergeEntries(["Ana", "Anna"], "Ana Silva");
    const posts = { a: { kind: "tournament-summary", tournamentSummary: { title: "Copa", code: "abcdef23",
        podium: [{ place: 1, name: "Ana" }, { place: 2, name: "Anna" }] } } };
    assert.deepEqual(S.awards(posts, n => I.resolve(n, aliases)).get("Ana Silva"), [1, 0, 0]);
});

test("catálogo tem numeração fixa e sorteio sem reposição por número", () => {
    const catalog = vm.runInNewContext(fs.readFileSync(__dirname + "/../assets/js/hero-catalog.js", "utf8") + ";PERSONAGENS");
    assert.deepEqual(Array.from(catalog, x => x.numero), Array.from({ length: 63 }, (_, i) => i + 1));
    const blocked = [catalog[0].nome, catalog[1].nome];
    const picked = H.drawNumbered(catalog, 61, blocked, null, n => n - 1);
    assert.equal(new Set(picked.map(h => h.numero)).size, 61);
    assert(picked.every(h => !blocked.includes(h.nome)));
    assert.throws(() => H.drawNumbered(catalog, 62, blocked, null, () => 0), /não há personagens/i);
    assert.deepEqual(H.drawNumbered(catalog, 1, [], [catalog[10].nome], () => 0).map(h => h.numero), [11]);
    assert.throws(() => H.drawNumbered(catalog, 1, [catalog[10].nome], [catalog[10].nome], () => 0), /não há personagens/i);
});
test("sorteio direto reserva todas as vagas sem colisões ou alocação parcial", async () => {
    const app = fs.readFileSync(__dirname + "/../assets/js/app.js", "utf8");
    const catalog = vm.runInNewContext(fs.readFileSync(__dirname + "/../assets/js/hero-catalog.js", "utf8") + ";PERSONAGENS");
    const context = { PERSONAGENS: catalog, HeroDraw: H, CatalogReleases: require("../assets/js/catalog-releases.js"), secureRandomInt: () => 0 };
    vm.runInNewContext(app.slice(app.indexOf("function drawUniqueHeroes("), app.indexOf("// Compatibilidade com salas")) + ";this.start = dealRoomHeroes;", context);
    const rooms = { A: { phase: "lobby", rouletteEnabled: false }, B: { phase: "lobby", rouletteEnabled: true },
        C: { phase: "lobby", rouletteEnabled: false } };
    let queue = Promise.resolve();
    const db = { ref: () => ({ transaction: fn => {
        const work = queue.then(() => {
            const next = fn(structuredClone(rooms));
            if (next === undefined) return { committed: false };
            Object.assign(rooms, structuredClone(next)); return { committed: true };
        });
        queue = work.catch(() => {}); return work;
    } }) };
    const deal = id => H.changeRoom(db, id, (room, blocked, _, rotation) => ({ ...room, ...context.start(room, "single", [1,1,2,2], "single-pick", blocked, rotation) }));
    await Promise.all([deal("A"), deal("B")]);
    assert.equal(rooms.A.phase, "single-pick");
    assert.equal(rooms.A.roll, null);
    assert.equal(rooms.B.phase, "single-pick");
    assert.equal(rooms.B.roll, null);
    assert.equal(H.activeHeroes(rooms).length, 8);
    assert.equal(H.activeHeroes(rooms, "B").length, 4);
    rooms.C.heroPool = [...H.activeHeroes(rooms), catalog.find(h => !H.activeHeroes(rooms).includes(h.nome)).nome];
    await assert.rejects(deal("C"), /não há personagens/i);
    assert.equal(rooms.C.phase, "lobby");
    assert.equal(rooms.C.p1Cards, undefined);
    rooms.A.phase = "post-game";
    rooms.C.heroPool = H.activeHeroes({ A: { ...rooms.A, phase: "single-pick" } });
    await deal("C");
    assert.equal(rooms.C.phase, "single-pick");
});

test("rotação compartilhada dá espaço a todos mesmo em sorteios repetidos", () => {
    const catalog = vm.runInNewContext(fs.readFileSync(__dirname + "/../assets/js/hero-catalog.js", "utf8") + ";PERSONAGENS");
    const counts = {}, all = [];
    for (let i = 0; i < 63; i++) all.push(H.drawNumbered(catalog, 1, [], null, n => n - 1, counts)[0].numero);
    assert.equal(new Set(all).size, 63);
    assert.equal(Math.max(...Object.values(counts)), 1);
    const chosen = H.drawNumbered(catalog, 2, [catalog[0].nome], null, () => 0, counts);
    assert.equal(new Set(chosen.map(h => h.numero)).size, 2);
    assert(chosen.every(h => h.numero !== 1));
    const copy = { ...counts };
    assert.throws(() => H.drawNumbered(catalog, 2, [], [catalog[1].nome], () => 0, counts), /não há personagens/i);
    assert.deepEqual(counts, copy);
});
test("sala antiga em sorteio avança automaticamente preservando reservas válidas", () => {
    const app = fs.readFileSync(__dirname + "/../assets/js/app.js", "utf8");
    const catalog = vm.runInNewContext(fs.readFileSync(__dirname + "/../assets/js/hero-catalog.js", "utf8") + ";PERSONAGENS");
    const context = { PERSONAGENS: catalog, HeroDraw: H, CatalogReleases: require("../assets/js/catalog-releases.js"), secureRandomInt: () => 0 };
    vm.runInNewContext(app.slice(app.indexOf("function drawUniqueHeroes("), app.indexOf("let legacyDrawPending")) + ";this.complete = completeLegacyDraw;", context);
    const names = catalog.slice(0,4).map(h => h.nome);
    const room = { phase: "roll", roll: { kind:"single", next:"single-pick", slots:[{key:"s0",role:1},{key:"s1",role:1},{key:"s2",role:2},{key:"s3",role:2}], reserved:{s0:names[0],s1:names[1],s2:names[2],s3:names[3]} } };
    const next = context.complete(room, [names[1]], {});
    assert.equal(next.phase, "single-pick"); assert.equal(next.roll, null);
    assert.equal(next.p1Cards[0].nome, names[0]);
    assert.equal(next.p2Cards[0].nome, names[2]);
    assert.equal(new Set([...next.p1Cards,...next.p2Cards].map(h=>h.nome)).size,4);
    assert(![...next.p1Cards,...next.p2Cards].some(h=>h.nome===names[1]));
});

test("encerramento manual mantém partidas reais e deixa confronto pendente sem vitória inventada", () => {
    const meta = C.manualArchive({ title: "Copa", date: 1000, names: ["Ana", "Bia", "Caio"], elimination: "single",
        placements: { first: "p0", second: "p1", third: "p2" } }, "admin");
    delete meta.manualArchive;
    const schedule = { 1: { m0: { a: "p0", b: "p1", room: "a" }, m1: { a: "p2" } },
        2: { m0: { a: "p0", b: "p2", room: "b" } } };
    const matches = { a: { spec: { a: "p0", b: "p1", mode: "single", round: 1 }, results: { 1: { winner: "p0", durationMs: 5000 } } },
        b: { spec: { a: "p0", b: "p2", mode: "single", round: 2 } } };
    const previous = JSON.stringify({ schedule, matches });
    const a = C.analyze(meta, schedule, matches);
    assert(a.finished); assert.equal(a.complete, false); assert.equal(a.placements.first, "p0");
    const post = S.build("abcdef23", meta, schedule, matches, C);
    assert.equal(post.tournamentSummary.rounds[0].matches[0].fights[0].winner, "Ana");
    assert.equal(post.tournamentSummary.rounds[1].matches[0].pending, true);
    assert.equal(post.tournamentSummary.rounds[1].matches[0].winner, "");
    assert.equal(JSON.stringify({ schedule, matches }), previous);
});
test("registro manual aceita 32 participantes sem depender de heróis, valida pódio e não duplica estatísticas", () => {
    const input = { title: "Copa", date: 1000, names: Array.from({ length: 32 }, (_, i) => "J" + i), elimination: "swiss",
        placements: { first: "p0", second: "p1", third: "p3" }, history: [{ round: 2, a: "p0", b: "p1", winner: "p0" }] };
    const meta = C.manualArchive(input, "admin");
    const post = S.build("abcdef23", meta, {}, {}, C);
    assert.equal(meta.status, "finished"); assert.equal(post.tournamentSummary.participants.length, 32);
    assert.equal(post.tournamentSummary.rounds[0].matches[0].winner, "J0");
    assert.deepEqual(G.expand(post), []); assert.deepEqual(S.awards({ post }).get("J0"), [1, 0, 0]);
    assert.throws(() => C.manualArchive({ ...input, placements: { first: "p0", second: "p0" } }, "admin"));
    assert.throws(() => C.manualArchive({ ...input, history: [{ round: 1, a: "p0", b: "p1", winner: "p2" }] }, "admin"));
});
