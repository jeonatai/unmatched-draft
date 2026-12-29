"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../assets/js/tournament-core.js");
const S = require("../assets/js/tournament-simulator.js");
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

test("seis jogadores completam seis rodadas e avançam para as semifinais", () => {
    const s = S.create(input({ names: ["A", "B", "C", "D", "E", "F"], swissRounds: 6 }), heroes);
    for (let round = 1; round <= 6; round++) {
        const a = S.analyze(s), pairs = S.suggested(s.meta, a.current ? a : null);
        assert(pairs);
        S.prepare(s, pairs, random); S.revealAll(s); S.beginRound(s, 100); S.autoDraft(s, random);
        for (const p of S.currentPairs(s)) S.report(s, p.room, p.a, 200);
    }
    const a = S.analyze(s);
    assert.equal(a.current, 6); assert.equal(a.nextStage, "semifinal");
    assert.equal(Object.values(a.points).reduce((x, y) => x + y, 0), 18);
    S.prepare(s, S.suggested(s.meta, a), random);
    assert.equal(S.analyze(s).current, 7); assert.equal(S.analyze(s).complete, false);
});

test("reencontro necessário antes da quinta rodada não bloqueia o suíço", () => {
    const meta = C.create(input({ names: ["A","B","C","D","E","F"] }), "admin", heroes);
    const schedule = {}, matches = {};
    for (let r = 1; r <= 3; r++) {
        schedule[r] = {};
        for (let i = 0; i < 3; i++) {
            const a = "p" + i, b = "p" + (3 + (i + r - 1) % 3), room = "r" + r + "m" + i;
            schedule[r]["m" + i] = { a, b, room };
            matches[room] = { spec: { a, b, mode: "single" }, results: { 1: { winner: a, endedAt: 2 } } };
        }
    }
    const a = C.analyze(meta, schedule, matches), pairs = C.suggestPairs(meta, a, random);
    assert(pairs); assert(C.validatePairs(meta, a, pairs));
    assert(pairs.some(([x,y]) => a.opponents[[x,y].sort().join("|")]));
});

test("decisões administrativas pontuam sem inventar combates e permitem pular", () => {
    const meta = C.create(input({ names: ["A","B","C","D"], swissRounds: 1 }), "admin", heroes);
    const schedule = { 1: { m0: { a: "p0", b: "p1", room: "x" }, m1: { a: "p2", b: "p3", room: "y" } } };
    const matches = {
        x: { spec: { a: "p0", b: "p1", mode: "bestof3", administrative: { fightNo: 2, winner: "p1" } },
            results: { 1: { winner: "p0", endedAt: 2 } } },
        y: { spec: { a: "p2", b: "p3", mode: "single", administrative: { fightNo: 1, skipped: true } } }
    };
    const a = C.analyze(meta, schedule, matches);
    assert(a.complete); assert.equal(a.points.p1, 1); assert.equal(a.points.p0, 0);
    assert.equal(a.points.p2, 0); assert.equal(C.matchState(matches.x.spec, matches.x).fights.length, 1);
    assert.deepEqual(C.startable({ roundExecution: "parallel" }, schedule[1], matches), []);
    const live = { x: { a: "p0", b: "p1", round: 1, state: "finished", scoreA: 1, scoreB: 0, winner: "p1" },
        y: { a: "p2", b: "p3", round: 1, state: "finished", scoreA: 0, scoreB: 0, skipped: true } };
    assert.deepEqual(C.publicStandings(meta, live), a.ranking);
});

test("rótulos de semifinais, final e terceiro lugar", () => {
    const meta = { semifinalRound: 7 };
    assert.equal(C.feedStage(meta, { round: 7, liveId: "r7m0" }), "Semifinal 1");
    assert.equal(C.feedStage(meta, { round: 7, liveId: "r7m1" }), "Semifinal 2");
    assert.equal(C.feedStage(meta, { round: 8, placement: "final" }), "Final");
    assert.equal(C.feedStage(meta, { round: 8, placement: "third" }), "3º lugar");
    assert.equal(C.feedStage(meta, { round: 3 }), "");
});

test("contador inclui salas e torneios abertos", () => {
    const { countOpenRooms } = require("../assets/js/live-rooms.js");
    assert.equal(countOpenRooms({ a: { phase: "playing" }, b: { phase: "post-game" }, c: { phase: "waiting" } },
        { x: { status: "running" }, y: { status: "cancelled" }, z: { status: "setup" } }), 4);
});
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

test("pareamento suíço válido em 720 torneios, incluindo número ímpar e 32 rodadas", () => {
    let seed = 27642;
    const rng = n => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) % n);
    for (let count = 2; count <= 32; count++) for (let iteration = 0; iteration < (count <= 8 ? 24 : 23); iteration++) {
        const meta = C.create(input({ names: Array.from({ length: count }, (_, i) => "J" + i), swissRounds: 32 }), "admin", heroes);
        const schedule = {}, matches = {};
        for (let r = 1; r <= 32; r++) {
            const a = r === 1 ? null : C.analyze(meta, schedule, matches);
            const pairs = C.suggestPairs(meta, a, rng);
            assert(C.validatePairs(meta, a, pairs), count + " jogadores, rodada " + r);
            schedule[r] = Object.fromEntries(pairs.map(([a, b], i) => {
                const room = "r" + r + "m" + i;
                if (b) matches[room] = { spec: { a, b, mode: "single" }, results: { 1: { winner: rng(2) ? a : b } } };
                return ["m" + i, { a, b, ...(b ? { room } : {}) }];
            }));
        }
        const a = C.analyze(meta, schedule, matches);
        assert(Math.max(...Object.values(a.byes)) - Math.min(...Object.values(a.byes)) <= 1);
    }
});
test("a segunda folga deve ir a quem recebeu menos, inclusive após todos terem recebido uma", () => {
    const meta = C.create(input({ names: ["A", "B", "C"] }), "admin", heroes);
    const a = { current: 4, nextStage: "swiss", active: ["p0", "p1", "p2"], points: {}, byes: { p0: 2, p1: 1, p2: 1 }, opponents: {}, meetings: {} };
    assert.throws(() => C.validatePairs(meta, a, [["p0", null], ["p1","p2"]]), /menos folgas/);
    assert(C.validatePairs(meta, a, C.suggestPairs(meta, a, random)));
});
test("dupla eliminação não admite folgas excedentes na primeira rodada", () => {
    const meta = C.create(input({ names: ["A","B","C","D","E"], elimination: "double" }), "admin", heroes);
    assert.throws(() => C.validatePairs(meta, null, [["p0","p1"],["p2",null],["p3",null],["p4",null]]), /folga/);
});
