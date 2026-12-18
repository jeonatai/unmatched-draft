/* Simulador local: usa as mesmas regras de sorteio, escolhas e classificação. */
(function (root, factory) {
    const api = factory(typeof module === "object" && module.exports ? require("./tournament-core.js") : root.TournamentCore);
    if (typeof module === "object" && module.exports) module.exports = api;
    else root.TournamentSimulation = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (C) {
    function create(input, heroes) {
        const meta = C.create(input, "simulacao-local", heroes);
        return { meta, schedule: {}, matches: {}, pools: { 1: C.deal(meta, Object.keys(meta.players)) },
            log: [], step: 0, done: false };
    }
    function suggested(meta, analysis) {
        let ids = analysis ? analysis.active.slice() : Object.keys(meta.players);
        if (meta.elimination === "swiss" && analysis) ids.sort((a, b) => analysis.points[b] - analysis.points[a]);
        const result = [];
        function solve(left) {
            if (!left.length) {
                try { C.validatePairs(meta, analysis, result); return result.map(p => p.slice()); } catch (_) { return null; }
            }
            const [a, ...rest] = left;
            for (let i = 0; i < rest.length; i++) {
                result.push([a, rest[i]]);
                const found = solve(rest.filter((_, j) => i !== j));
                if (found) return found;
                result.pop();
            }
            if (left.length % 2 === 1) {
                result.push([a, null]); const found = solve(rest); if (found) return found; result.pop();
            }
            return null;
        }
        return solve(ids);
    }
    function next(sim, random = C.randomInt) {
        if (sim.done) return "Simulação encerrada.";
        const a = C.analyze(sim.meta, sim.schedule, sim.matches);
        if (!a.current || a.complete) {
            if (a.finished) { sim.done = true; return log("Torneio concluído."); }
            const pairs = suggested(sim.meta, a.current ? a : null);
            if (!pairs) { sim.done = true; return log("Não há combinação válida para a próxima rodada."); }
            const round = a.current + 1, map = {};
            if (round > 1 && sim.meta.heroMode === "round") sim.pools[round] = C.deal(sim.meta, pairs.flat().filter(Boolean), random);
            pairs.forEach(([p, q], i) => {
                if (!q) { map["m" + i] = { a: p }; return; }
                const room = "npc" + round + "m" + i;
                map["m" + i] = { a: p, b: q, room };
                sim.matches[room] = { spec: { a: p, b: q, round, poolRound: sim.meta.heroMode === "fixed" ? "1" : String(round),
                    mode: sim.meta.mode, ban: sim.meta.ban }, draft: {}, sealed: {}, started: {}, results: {} };
            });
            sim.schedule[round] = map;
            return log("Rodada " + round + " preparada com confrontos de teste.");
        }
        for (const pair of Object.values(sim.schedule[a.current])) {
            if (!pair.room) continue;
            const m = sim.matches[pair.room], spec = m.spec, st = C.matchState(spec, m);
            if (st.phase === "finished") continue;
            const name = p => sim.meta.players[p].name;
            if (st.phase === "ready") { m.begun = Date.now(); return log(name(spec.a) + " × " + name(spec.b) + " iniciou."); }
            if (st.phase === "starting") { m.started[st.fightNo] = Date.now(); return log("Combate iniciado."); }
            if (st.phase === "playing") {
                const winner = random(2) ? spec.a : spec.b;
                m.results[st.fightNo] = { winner, endedAt: Date.now(), durationMs: 300000 + random(1800000) };
                return log(name(winner) + " venceu o combate " + st.fightNo + ".");
            }
            const pools = sim.pools[spec.poolRound] || {};
            for (const pid of [spec.a, spec.b]) {
                const other = pid === spec.a ? spec.b : spec.a;
                const action = C.choices(spec, m, pid, pools[pid], pools[other]);
                if (!action || !action.heroes.length) continue;
                const hero = action.heroes[random(action.heroes.length)];
                if (action.kind === "choose") {
                    m.sealed[action.fightNo] ||= {}; m.sealed[action.fightNo][pid] = hero;
                } else {
                    const key = { save: "saves", ban: "bans", final: "finals" }[action.kind];
                    m.draft[key] ||= {}; m.draft[key][pid] = hero;
                }
                return log(name(pid) + " escolheu uma ação de " + action.kind + ".");
            }
            throw Error("A simulação não encontrou uma ação válida.");
        }
        throw Error("Rodada de teste inconsistente.");
        function log(text) { sim.log.unshift(text); sim.log = sim.log.slice(0, 80); sim.step++; return text; }
    }
    function round(sim, random = C.randomInt) {
        const initial = C.analyze(sim.meta, sim.schedule, sim.matches).current;
        for (let i = 0; i < 1000 && !sim.done; i++) {
            next(sim, random);
            const a = C.analyze(sim.meta, sim.schedule, sim.matches);
            if (a.current > initial && initial > 0) break;
            if (a.complete && a.current) break;
        }
        return sim;
    }
    return { create, next, round, suggested };
});
