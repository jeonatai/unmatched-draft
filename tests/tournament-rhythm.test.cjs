"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const C = require("../assets/js/tournament-core.js"), S = require("../assets/js/tournament-simulator.js");
const heroes = Array.from({ length: 30 }, (_, i) => "Herói " + i);
function create(elimination, roundExecution, poolSize = 2, mode = "single") {
    return S.create({ title: "Copa", date: 1000, names: ["A","B","C","D"], mode, poolSize,
        ban: false, elimination, roundExecution, swissRounds: 3, heroMode: "round", excluded: [] }, heroes);
}
test("limite de exclusões considera jogadores e formato", () => {
    assert.deepEqual(C.heroCapacity(30, 8, 2, 14), { required: 16, available: 16, maxExcluded: 14, valid: true });
    assert.equal(C.heroCapacity(30, 8, 4, 0).valid, false);
    assert.equal(C.heroCapacity(30, 4, 4, 15).valid, false);
    assert.throws(() => C.create({ title: "Copa", date: 1, names: ["A","B"], mode: "single", poolSize: 2,
        elimination: "single", heroMode: "round", roundExecution: "invalid" }, "admin", heroes));
});
for (const system of ["single", "double", "swiss"]) for (const mode of ["single", "bestof3"]) {
    test(system + " · " + mode + " · simultâneo e sequencial", () => {
        for (const rhythm of ["parallel", "sequential"]) {
            const s = create(system, rhythm, mode === "bestof3" ? 4 : 2, mode);
            S.prepare(s, [["p0","p1"],["p2","p3"]]); S.revealAll(s);
            const pairs = S.currentPairs(s);
            S.beginRound(s, 100, pairs[1].room);
            assert.equal(!!s.matches[pairs[0].room].begun, rhythm === "parallel");
            assert.equal(s.matches[pairs[1].room].begun, 100);
            if (rhythm === "sequential") {
                assert.throws(() => S.beginRound(s, 110, pairs[0].room));
                S.autoDraft(s, n => 0);
                const room = pairs[1].room;
                while (!C.matchState(s.matches[room].spec, s.matches[room]).winner) {
                    S.report(s, room, "p2", 200); S.autoDraft(s, n => 0);
                }
                assert.deepEqual(C.startable(s.meta, pairs, s.matches).map(p => p.room), [pairs[0].room]);
                S.beginRound(s, 300, pairs[0].room);
            }
        }
    });
}
