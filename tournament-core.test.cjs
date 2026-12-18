
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("./tournament-core.js");
const S = require("./tournament-simulator.js");
const heroes = Array.from({ length: 70 }, (_, i) => "Herói " + i);
const input = extra => ({ title: "Teste", date: Date.now(), names: ["Ana", "Bia", "Caio", "Dani"],
    mode: "single", poolSize: 4, ban: false, elimination: "single", heroMode: "round", excluded: [], ...extra });
function rng() {
    let seed = 12345678;
    return n => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return Math.floor(seed / 4294967296 * n); };
}
test("sorteio distribui sem repetição e respeita exclusões", () => {
    const m = C.create(input({ excluded: [heroes[0]] }), "admin", heroes);
    const pool = C.deal(m, Object.keys(m.players), rng()), all = Object.values(pool).flat();
    assert.equal(all.length, 16); assert.equal(new Set(all).size, 16); assert(!all.includes(heroes[0]));
    assert.throws(() => C.create(input({ excluded: heroes.slice(0, 60) }), "admin", heroes));
});
test("o vencedor não pode reutilizar seu herói, o perdedor pode", () => {
    const spec = { a: "p0", b: "p1", mode: "bestof3", ban: false };
    const m = { begun: 1, sealed: { 1: { p0: "A", p1: "B" } }, results: { 1: { winner: "p0", endedAt: 2 } } };
    assert.deepEqual(C.choices(spec, m, "p0", ["A", "C"], []).heroes, ["C"]);
    assert.deepEqual(C.choices(spec, m, "p1", ["B", "D"], []).heroes, ["B", "D"]);
});
test("banimento respeita personagens salvos e escolhas", () => {
    const spec = { a: "p0", b: "p1", mode: "bestof3", ban: true };
    const m = { begun: 1, draft: { saves: { p0: "A", p1: "E" } } };
    assert.deepEqual(C.choices(spec, m, "p0", ["A","B","C","D"], ["E","F","G","H"]).heroes, ["F","G","H"]);
    m.draft.bans = { p0: "F", p1: "B" };
    assert.deepEqual(C.choices(spec, m, "p0", ["A","B","C","D"], []).heroes, ["C","D"]);
    m.draft.finals = { p0: "C", p1: "G" };
    assert.deepEqual(C.choices(spec, m, "p0", ["A","B","C","D"], []).heroes, ["A","C"]);
});
test("pareamentos suíços impedem repetição e folga indevida", () => {
    const m = C.create(input({ elimination: "swiss", swissRounds: 3 }), "admin", heroes);
    const a = { active: Object.keys(m.players), opponents: { "p0|p1": true }, byes: {} };
    assert.throws(() => C.validatePairs(m, a, [["p0","p1"],["p2","p3"]]));
    assert(C.validatePairs(m, a, [["p0","p2"],["p1","p3"]]));
});

test("histórico mostra somente encontros concluídos antes da rodada escolhida", () => {
    const meta = C.create(input({ mode: "bestof3", poolSize: 4, elimination: "double" }), "admin", heroes);
    const schedule = {
        1: { m0: { a: "p0", b: "p1", room: "one" }, m1: { a: "p2" } },
        2: { m0: { a: "p1", b: "p0", room: "two" } },
        3: { m0: { a: "p0", b: "p1", room: "unfinished" } },
        4: { m0: { a: "p0", b: "p1", room: "future" } }
    };
    const matches = {
        one: { results: { 1: { winner: "p0" }, 2: { winner: "p1" }, 3: { winner: "p0" } } },
        two: { results: { 1: { winner: "p1" }, 2: { winner: "p1" } } },
        unfinished: { results: { 1: { winner: "p0" } } },
        future: { results: { 1: { winner: "p0" }, 2: { winner: "p0" } } }
    };
    const expected = [{ round: 1, winner: "p0", winnerScore: 2, loserScore: 1 },
        { round: 2, winner: "p1", winnerScore: 2, loserScore: 0 }];
    assert.deepEqual(C.previousMeetings(meta, schedule, matches, "p0", "p1", 4), expected);
    assert.deepEqual(C.previousMeetings(meta, schedule, matches, "p1", "p0", 4), expected);
    assert.deepEqual(C.previousMeetings(meta, schedule, matches, "p0", "p2", 4), []);
    assert.deepEqual(C.previousMeetings(meta, schedule, matches, "p0", "p1", 1), []);
    assert.deepEqual(C.previousMeetings(meta, schedule, matches, "p0", "", 4), []);
});
for (const cfg of [
    { poolSize: 2 }, { poolSize: 4, ban: true }, { mode: "bestof3", poolSize: 4, ban: true },
    { mode: "bestof3", poolSize: 4, ban: false, heroMode: "fixed" },
    { elimination: "double", poolSize: 2 }, { elimination: "swiss", swissRounds: 3, poolSize: 2 }
]) test("simulação completa " + JSON.stringify(cfg), () => {
    const s = S.create(input(cfg), heroes), random = rng();
    for (let i = 0; i < 1000 && !s.done; i++) S.next(s, random);
    assert.equal(s.done, true);
    const a = C.analyze(s.meta, s.schedule, s.matches);
    assert.equal(a.finished, true); assert(a.champions.length > 0);
    for (const m of Object.values(s.matches)) {
        const st = C.matchState(m.spec, m);
        assert.equal(st.phase, "finished");
        for (const p of [m.spec.a, m.spec.b]) {
            const wins = st.fights.filter(f => f.winner === p).map(f => f.heroes[p]);
            assert.equal(new Set(wins).size, wins.length);
        }
    }
});
