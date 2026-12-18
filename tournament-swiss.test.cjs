"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("./tournament-core.js");
const S = require("./tournament-simulator.js");
const heroes = Array.from({ length: 100 }, (_, i) => "Herói " + i);
const input = (extra = {}) => ({ title: "Copa suíça", date: 1000, names: Array.from({ length: 11 }, (_, i) => "NPC " + i),
    mode: "single", poolSize: 2, ban: false, elimination: "swiss", swissRounds: 6, heroMode: "round", excluded: [], ...extra });
const random = n => 0;
test("seis rodadas com folgas, pontos, semifinais e final", () => {
    const s = S.create(input(), heroes);
    for (let round = 1; round <= 8; round++) {
        const before = S.analyze(s), pairs = S.suggested(s.meta, before.current ? before : null);
        assert(pairs); S.prepare(s, pairs, random);
        assert.equal(S.analyze(s).current, round);
        S.revealAll(s); S.beginRound(s, 100); S.autoDraft(s, random);
        const rooms = S.currentPairs(s).filter(p => p.room);
        assert(rooms.every(p => s.matches[p.room].begun === 100));
        assert(rooms.every(p => C.matchState(s.matches[p.room].spec, s.matches[p.room]).phase === "playing"));
        for (const p of rooms) S.report(s, p.room, p.a, 200);
        const a = S.analyze(s);
        assert(a.complete);
        assert.deepEqual(C.publicStandings(s.meta, publicLive(s)), a.ranking);
        if (round === 6) {
            assert.equal(a.nextStage, "semifinal"); assert.equal(a.finished, false);
            assert.equal(Object.values(a.points).reduce((x, y) => x + y, 0), 36);
            assert.equal(Object.values(a.byes).reduce((x, y) => x + y, 0), 6);
        }
        if (round === 7) { assert.equal(rooms.length, 2); assert.equal(a.nextStage, "final"); }
        if (round === 8) { assert.equal(rooms.length, 2); assert(a.finished); assert.equal(a.champions.length, 1);
            assert.equal(new Set(Object.values(a.placements)).size, 4); }
    }
});
function publicLive(s) {
    const live = {};
    for (const [round, pairs] of Object.entries(s.schedule)) for (const [key, p] of Object.entries(pairs)) {
        if (!p.room) { live[round + key] = { a: p.a, round: Number(round), state: "bye" }; continue; }
        const m = s.matches[p.room], st = C.matchState(m.spec, m);
        live[round + key] = { a: p.a, b: p.b, round: Number(round), state: st.phase, scoreA: st.score[p.a], scoreB: st.score[p.b] };
    }
    return live;
}
test("empate na quarta vaga é escolhido pelo administrador", () => {
    const m = C.create(input({ names: ["A","B","C","D","E","F"] , swissRounds: 1 }), "admin", heroes);
    const points = { p0: 3, p1: 2, p2: 1, p3: 1, p4: 1, p5: 0 };
    const ranking = C.standings(m, points);
    const a = { nextStage: "semifinal", ranking, candidates: ["p0","p1","p2","p3","p4"], mustQualify: ["p0","p1"] };
    assert(C.validatePairs(m, a, [["p0","p4"],["p1","p3"]]));
    assert.throws(() => C.validatePairs(m, a, [["p2","p4"],["p1","p3"]]));
    assert.throws(() => C.validatePairs(m, a, [["p0","p5"],["p1","p3"]]));
    assert.deepEqual(ranking.map(r => r.rank), [1,2,3,3,3,6]);
});
test("não inicia antes dos sorteios e permite escolha manual", () => {
    const s = S.create(input({ names: ["A","B","C","D"], swissRounds: 3 }), heroes);
    S.prepare(s, [["p0","p2"],["p1","p3"]], random);
    assert.throws(() => S.beginRound(s));
    S.revealAll(s); S.beginRound(s, 100);
    const room = S.currentPairs(s)[0].room, a = S.choice(s, room, "p0");
    S.choose(s, room, "p0", a.heroes[0]);
    S.autoDraft(s, random);
    assert.equal(C.matchState(s.matches[room].spec, s.matches[room]).phase, "playing");
});
