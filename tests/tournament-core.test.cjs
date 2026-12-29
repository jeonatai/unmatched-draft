
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../assets/js/tournament-core.js");
const S = require("../assets/js/tournament-simulator.js");
const heroes = Array.from({ length: 70 }, (_, i) => "Herói " + i);
const input = extra => ({ title: "Teste", date: Date.now(), names: ["Ana", "Bia", "Caio", "Dani"],
    mode: "single", poolSize: 4, ban: false, elimination: "single", heroMode: "round", excluded: [], ...extra });
function rng() {
    let seed = 12345678;
    return n => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return Math.floor(seed / 4294967296 * n); };
}
test("semifinal tem formato próprio e exige heróis suficientes", () => {
    for (const [semifinalFormat, expected] of [
        ["bestof3ban", { mode: "bestof3", poolSize: 4, ban: true }],
        ["single4ban", { mode: "single", poolSize: 4, ban: true }],
        ["single4", { mode: "single", poolSize: 4, ban: false }]
    ]) {
        const m = C.create(input({ poolSize: 2, semifinalFormat }), "admin", heroes);
        assert.deepEqual(C.formatFor(m, true), expected);
        assert.deepEqual(C.formatFor(m, false), { mode: "single", poolSize: 2, ban: false });
        assert.throws(() => C.create(input({ poolSize: 2, semifinalFormat }), "admin", heroes.slice(0, 15)));
    }
    assert.throws(() => C.create(input({ semifinalFormat: "invalid" }), "admin", heroes));
});
for (const heroMode of ["fixed", "round"]) for (const semifinalFormat of ["bestof3ban", "single4ban", "single4"]) {
    test("semifinal " + semifinalFormat + " · " + heroMode + " e final no formato geral", () => {
        const s = S.create(input({ poolSize: 2, heroMode, semifinalFormat, roundExecution: "parallel" }), heroes), random = rng();
        S.prepare(s, [["p0", "p1"], ["p2", "p3"]], random);
        assert.equal(s.meta.semifinalRound, 1);
        S.autoSemifinal(s, random);
        const semifinal = S.currentPairs(s), pools = s.pools.sd1;
        assert.equal(new Set(Object.values(pools).flat()).size, 16);
        assert.equal(s.semifinalDraft.public.status, "ready");
        for (const p of semifinal) {
            const spec = s.matches[p.room].spec;
            assert.equal(spec.mode, semifinalFormat === "bestof3ban" ? "bestof3" : "single");
            assert.equal(spec.ban, semifinalFormat !== "single4");
        }
        S.revealAll(s); S.beginRound(s, 100); S.autoDraft(s, random);
        for (const p of semifinal) {
            while (!C.matchState(s.matches[p.room].spec, s.matches[p.room]).winner) {
                S.report(s, p.room, p.a, 200); S.autoDraft(s, random);
            }
        }
        const a = S.analyze(s); assert(a.complete); assert(!a.finished);
        S.prepare(s, S.suggested(s.meta, a), random);
        const final = s.matches[S.currentPairs(s)[0].room].spec;
        assert.equal(final.mode, "single"); assert.equal(final.ban, false);
        assert.equal(final.poolRound, heroMode === "fixed" ? "1" : "2");
    });
}
test("suíço usa formato especial só nas semifinais e dupla permite marcação manual", () => {
    for (const elimination of ["swiss", "double"]) {
        const s = S.create(input({ poolSize: 2, elimination, swissRounds: 1, semifinalFormat: "bestof3ban" }), heroes), random = rng();
        S.prepare(s, [["p0", "p1"], ["p2", "p3"]], random, elimination === "double");
        const room = S.currentPairs(s)[0].room, spec = s.matches[room].spec;
        assert.equal(spec.mode, elimination === "double" ? "bestof3" : "single");
        if (elimination === "double") assert.equal(s.meta.semifinalRound, 1);
    }
});
for (const elimination of ["single", "double", "swiss"]) for (const playoffHeroMode of ["round", "semifinal"]) {
    for (const heroMode of ["fixed", "round"]) test("pódio · " + [elimination, playoffHeroMode, heroMode].join(" · "), () => {
        const random = rng(), s = S.create(input({ poolSize: 2, elimination, swissRounds: 1, heroMode,
            semifinalFormat: "single4ban", playoffHeroMode, roundExecution: "parallel" }), heroes);
        const finish = () => {
            S.revealAll(s); S.beginRound(s, 100); S.autoDraft(s, random);
            for (const p of S.currentPairs(s).filter(p => p.room)) {
                while (!C.matchState(s.matches[p.room].spec, s.matches[p.room]).winner) {
                    S.report(s, p.room, p.a, 200); S.autoDraft(s, random);
                }
            }
        };
        if (elimination === "swiss") { S.prepare(s, [["p0","p1"],["p2","p3"]], random); finish(); }
        S.prepare(s, [["p0","p1"],["p2","p3"]], random, elimination === "double");
        const semiRound = s.meta.semifinalRound, semiKey = C.roundPool(s.meta, semiRound);
        S.autoSemifinal(s, random);
        const semiPool = structuredClone(s.pools[semiKey]);
        finish();
        const a = S.analyze(s); assert.equal(a.nextStage, "final"); assert(!a.finished);
        assert.throws(() => C.validatePairs(s.meta, a, [["p0","p1"],["p2","p3"]]));
        S.prepare(s, S.suggested(s.meta, a), random);
        const pairs = S.currentPairs(s), key = s.matches[pairs[0].room].spec.poolRound;
        assert.deepEqual(pairs.map(p => p.placement), ["final", "third"]);
        if (playoffHeroMode === "semifinal") { assert.equal(key, semiKey); assert.deepEqual(s.pools[key], semiPool); }
        else { assert.match(key, /^pf/); assert.equal(new Set(Object.values(s.pools[key]).flat()).size, 16); }
        finish();
        const done = S.analyze(s); assert(done.finished); assert.equal(new Set(Object.values(done.placements)).size, 4);
        assert.equal(done.placements.first, pairs[0].a); assert.equal(done.placements.third, pairs[1].a);
    });
}
test("sorteio distribui sem repetição e respeita exclusões", () => {
    const m = C.create(input({ excluded: [heroes[0]] }), "admin", heroes);
    const pool = C.deal(m, Object.keys(m.players), rng()), all = Object.values(pool).flat();
    assert.equal(all.length, 16); assert.equal(new Set(all).size, 16); assert(!all.includes(heroes[0]));
    assert.throws(() => C.create(input({ excluded: heroes.slice(0, 60) }), "admin", heroes));
});
test("semifinal registra heróis jogados, desempata por moeda e respeita a prioridade", () => {
    const m = C.create(input({ elimination: "swiss", swissRounds: 2 }), "admin", heroes);
    const [A,B,D,E,F,G,H] = heroes;
    const schedule = { 1: { m0: { a:"p0", b:"p1", room:"a" }, m1: { a:"p2", b:"p3", room:"b" } },
        2: { m0: { a:"p0", b:"p2", room:"c" }, m1: { a:"p1", b:"p3", room:"d" } } };
    const match = (a,b,w,x,y) => ({ spec: { a,b,mode:"single" }, sealed: { 1: { [a]:x, [b]:y } },
        results: { 1: { winner:w, endedAt:100 } } });
    const matches = { a:match("p0","p1","p0",A,B), b:match("p2","p3","p2",D,E),
        c:match("p0","p2","p0",F,G), d:match("p1","p3","p1",A,H) };
    const pools = { 1: { p0:[A,heroes[10]], p1:[B,heroes[11]], p2:[D], p3:[E] },
        2: { p0:[F], p1:[A], p2:[G], p3:[H] } };
    const draft = C.createSemifinalDraft(m, schedule, matches, pools, ["p0","p1","p2","p3"], 3, () => 0);
    assert.deepEqual(draft.public.order, ["p0","p1","p2","p3"]);
    assert.deepEqual(draft.public.seeds.p1, { points:1, losses:1 });
    assert.equal(draft.public.coins.length, 1);
    assert.equal(draft.history.players.p0.draws.r1.heroes[1], heroes[10]);
    assert(!Object.values(draft.options.p0.heroes).includes(heroes[10]));
    assert.throws(() => C.pickSemifinal(draft, "p1", "h0"));
    C.pickSemifinal(draft, "p0", "h0");
    assert.throws(() => C.pickSemifinal(draft, "p1", "h0"));
    C.pickSemifinal(draft, "p1", "h1"); C.pickSemifinal(draft, "p2", "h2"); C.pickSemifinal(draft, "p3", "h3");
    const pool = C.finishSemifinalDraft(m, draft, rng());
    assert.deepEqual(Object.values(pool).map(x => x.length), [4,4,4,4]);
    assert.equal(new Set(Object.values(pool).flat()).size, 16);
    assert.equal(pool.p0[0], A); assert.equal(pool.p1[0], B);
});
test("jogador sem herói disponível pode seguir para o sorteio de quatro", () => {
    const m = C.create(input({}), "admin", heroes);
    const d = { public: { status:"picking", order:["p0","p1","p2","p3"], picks:{} }, options: {
        p0:{ heroes:{ h0:heroes[0] } }, p1:{ heroes:{ h0:heroes[0] } }, p2:{ heroes:{} }, p3:{ heroes:{} } } };
    C.pickSemifinal(d,"p0","h0"); assert.throws(() => C.pickSemifinal(d,"p1","h0"));
    for (const p of ["p1","p2","p3"]) C.pickSemifinal(d,p,"-");
    const pool = C.finishSemifinalDraft(m,d,rng());
    assert.equal(new Set(Object.values(pool).flat()).size,16); assert.equal(pool.p1.length,4);
});
test("a prioridade usa menos confrontos perdidos antes da moeda", () => {
    const m = C.create(input({ names:["A","B","C","D","E"] }), "admin", heroes);
    const schedule = { 1:{ m0:{a:"p0",b:"p2",room:"a"}, m1:{a:"p1",b:"p3",room:"b"} },
        2:{ m0:{a:"p0",b:"p4",room:"c"} } };
    const match = (a,b,w) => ({ spec:{a,b,mode:"bestof3"}, results:{1:{winner:w},2:{winner:w}} });
    const matches = { a:match("p0","p2","p0"), b:match("p1","p3","p1"), c:match("p0","p4","p4") };
    const seed = C.seedSemifinal(m,schedule,matches,["p0","p1","p2","p3"],3,() => 0);
    assert.equal(seed.order[0],"p1"); assert.equal(seed.order[1],"p0");
    assert.deepEqual(seed.seeds.p0,{points:1,losses:1});
});
test("torneio de três jogadores também produz pódio ao terminar", () => {
    for (const elimination of ["single", "double", "swiss"]) {
        const s = S.create(input({ names:["Ana","Bia","Caio"], elimination, swissRounds:3, poolSize:2 }), heroes);
        const random = rng();
        for (let i=0; i<1000 && !s.done; i++) S.next(s,random);
        const a = S.analyze(s);
        assert(a.finished); assert.equal(new Set([a.placements.first,a.placements.second,a.placements.third]).size,3);
        assert.deepEqual(S.analyze(s).placements,a.placements);
    }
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

test("arena sorteia primeiro e mapas sem repetir até esgotar", () => {
    const maps = ["A", "B", "C", "D"].map(nome => ({ nome, img: nome + ".webp" }));
    const pairs = [["p0", "p1"], ["p2", "p3"], ["p4", "p5"], ["p6", null]];
    const arena = C.arenaPlan(pairs, maps, ["A"], () => 0);
    assert.deepEqual(arena.map(x => x?.map.nome || null), ["B", "C", "D", null]);
    assert.deepEqual(arena.map(x => x?.first || null), ["p0", "p2", "p4", null]);
    const exhausted = C.arenaPlan(pairs, maps.slice(0, 3), ["A", "B", "C"], () => 0);
    assert.equal(new Set(exhausted.filter(Boolean).map(x => x.map.nome)).size, 3);
});

test("suíço sugere pares e permite seis rodadas para seis jogadores", () => {
    const meta = C.create(input({ names: ["A", "B", "C", "D", "E", "F"], elimination: "swiss", swissRounds: 6 }), "admin", heroes);
    const a = { active: Object.keys(meta.players), current: 1, nextStage: "swiss", points: { p0: 1, p1: 1 },
        byes: {}, opponents: { "p0|p1": true }, meetings: { "p0|p1": 1 } };
    const pairs = C.suggestPairs(meta, a, () => 0);
    assert(C.validatePairs(meta, a, pairs));
    assert(!pairs.some(p => p.includes("p0") && p.includes("p1")));
    a.current = 5;
    // O histórico real, não apenas o número da rodada, determina se é necessário repetir.
    assert.throws(() => C.validatePairs(meta, a, [["p0", "p1"], ["p2", "p3"], ["p4", "p5"]]));
    for (const p of a.active) for (const q of a.active) if (p !== q) a.opponents[[p, q].sort().join("|")] = true;
    assert(C.validatePairs(meta, a, [["p0", "p1"], ["p2", "p3"], ["p4", "p5"]]));
});
