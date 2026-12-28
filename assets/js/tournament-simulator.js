/* Simulação local com os mesmos sorteios e validações do torneio. */
(function (root, factory) {
    const api = factory(typeof module === "object" && module.exports ? require("./tournament-core.js") : root.TournamentCore);
    if (typeof module === "object" && module.exports) module.exports = api;
    else root.TournamentSimulation = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (C) {
    const log = (s, message) => { s.log.unshift(message); s.log = s.log.slice(0, 100); return message; };
    const analyze = s => C.analyze(s.meta, s.schedule, s.matches);
    const currentPairs = s => Object.values(s.schedule[analyze(s).current] || {});
    const poolRound = (s, round) => C.roundPool(s.meta, round);
    function create(input, heroes) {
        const meta = C.create(input, "simulacao-local", heroes);
        return { meta, schedule: {}, matches: {}, pools: { 1: C.deal(meta, Object.keys(meta.players)) },
            revealed: {}, log: [], done: false };
    }
    function suggested(meta, analysis) {
        if (analysis?.nextStage === "final" && analysis.podium) return [analysis.podium.finalists.slice(), analysis.podium.thirdPlacePlayers.slice()];
        if (meta.elimination === "swiss" && analysis?.nextStage === "swiss")
            return C.suggestPairs(meta, analysis, () => 0);
        let ids = analysis ? analysis.active.slice() : Object.keys(meta.players);
        if (analysis?.nextStage === "semifinal") ids = analysis.ranking.filter(r => analysis.candidates.includes(r.id)).slice(0, 4).map(r => r.id);
        else if (meta.elimination === "swiss" && analysis) ids.sort((a, b) => analysis.points[b] - analysis.points[a]);
        const result = []; let attempts = 0;
        function solve(left) {
            if (++attempts > 150000) return null;
            if (!left.length) {
                try { C.validatePairs(meta, analysis, result); return result.map(p => p.slice()); } catch (_) { return null; }
            }
            const [a, ...rest] = left;
            for (let i = 0; i < rest.length; i++) {
                const b = rest[i];
                if (analysis && meta.elimination === "swiss" && !["semifinal","final"].includes(analysis.nextStage) &&
                    analysis.opponents[[a,b].sort().join("|")]) continue;
                if (analysis && meta.elimination === "double" && left.length > 2 && analysis.losses[a] !== analysis.losses[b]) continue;
                result.push([a, b]); const found = solve(rest.filter((_, j) => i !== j));
                if (found) return found; result.pop();
            }
            if (left.length % 2 === 1) {
                result.push([a, null]); const found = solve(rest); if (found) return found; result.pop();
            }
            return null;
        }
        return solve(ids);
    }
    function prepare(s, pairs, random = C.randomInt, markedSemifinal = false) {
        const a = analyze(s);
        C.assert(!a.current || (a.complete && !a.finished), "Conclua a rodada atual primeiro.");
        C.validatePairs(s.meta, a.current ? a : null, pairs);
        const round = a.current + 1, map = {};
        const semi = C.isSemifinal(s.meta, a.current ? a : null, pairs, markedSemifinal);
        if (semi) {
            s.meta.semifinalRound = round;
            if (pairs.length === 2 && pairs.every(p => p[1])) {
                s.meta.podiumRound = round + 1; s.meta.semifinalDraftVersion = 1;
                s.semifinalDraft = C.createSemifinalDraft(s.meta, s.schedule, s.matches, s.pools, pairs.flat(), round, random);
            }
        }
        if (a.nextStage === "final" && a.podium) { s.meta.semifinalRound = a.podium.round; s.meta.podiumRound = round; }
        const prepared = C.preparePool(s.meta, round, pairs.flat().filter(Boolean), s.pools, s.revealed, random);
        if (prepared.pool) s.pools[prepared.key] = prepared.pool;
        s.revealed[prepared.key] = prepared.flags;
        const format = C.formatFor(s.meta, semi);
        pairs.forEach(([p, q], i) => {
            if (!q) { map["m" + i] = { a: p }; return; }
            const room = "npc" + round + "m" + i;
            const placement = a.nextStage === "final" ? C.pairPlacement(a.podium, p, q) : "";
            map["m" + i] = { a: p, b: q, room, ...(placement ? { placement } : {}) };
            s.matches[room] = { spec: { a: p, b: q, round, poolRound: prepared.key,
                mode: format.mode, ban: format.ban, ...(placement ? { placement } : {}) }, draft: {}, sealed: {}, started: {}, results: {} };
        });
        s.schedule[round] = map; s.meta.round = round;
        return log(s, C.roundLabel(s.meta, round) + " preparada.");
    }
    function pickSemifinal(s, pid, key) { C.pickSemifinal(s.semifinalDraft, pid, key); return log(s, s.meta.players[pid].name + " escolheu na semifinal."); }
    function finishSemifinal(s, random = C.randomInt) {
        const d = s.semifinalDraft, pool = C.finishSemifinalDraft(s.meta, d, random), key = "sd" + d.round;
        s.pools[key] = pool; s.revealed[key] = Object.fromEntries(d.public.order.map(id => [id, true]));
        d.public.status = "ready"; return log(s, "Heróis restantes sorteados para as semifinais.");
    }
    function autoSemifinal(s, random = C.randomInt) {
        const d = s.semifinalDraft;
        while (C.draftTurn(d)) {
            const pid = C.draftTurn(d), keys = Object.keys(C.draftOptions(d, pid));
            pickSemifinal(s, pid, keys.length ? keys[random(keys.length)] : "-");
        }
        return finishSemifinal(s, random);
    }
    function reveal(s, pid) {
        const a = analyze(s), r = poolRound(s, Math.max(1, a.current));
        C.assert(s.pools[r]?.[pid], "Jogador sem sorteio nesta rodada.");
        s.revealed[r] ||= {}; s.revealed[r][pid] = true;
        return log(s, s.meta.players[pid].name + " revelou os personagens.");
    }
    function revealAll(s) {
        if (s.semifinalDraft?.public?.status === "picking") autoSemifinal(s);
        const a = analyze(s), r = poolRound(s, Math.max(1, a.current));
        s.revealed[r] ||= {};
        Object.keys(s.pools[r] || {}).forEach(p => { s.revealed[r][p] = true; });
        return log(s, "Personagens revelados nesta rodada.");
    }
    function beginRound(s, now = Date.now(), room = null) {
        C.assert(s.semifinalDraft?.public?.status !== "picking", "Conclua as escolhas das semifinais.");
        const a = analyze(s), pairs = currentPairs(s).filter(p => p.room);
        C.assert(a.current && pairs.length, "Defina os confrontos primeiro.");
        const available = C.startable(s.meta, pairs, s.matches);
        const selected = C.execution(s.meta) === "parallel" ? available : available.filter(p => p.room === (room || available[0]?.room));
        C.assert(selected.length, "Não há confronto disponível para iniciar.");
        for (const p of selected) {
            const m = s.matches[p.room], r = m.spec.poolRound;
            C.assert(s.revealed[r]?.[p.a] && s.revealed[r]?.[p.b], "Todos os jogadores dos confrontos devem revelar seus personagens.");
        }
        for (const p of selected) s.matches[p.room].begun = now;
        return log(s, selected.length > 1 ? "Confrontos liberados juntos." : "Confronto liberado.");
    }
    function choice(s, room, pid) {
        const m = s.matches[room]; if (!m) return null;
        const other = m.spec.a === pid ? m.spec.b : m.spec.a, pools = s.pools[m.spec.poolRound] || {};
        return C.choices(m.spec, m, pid, pools[pid] || [], pools[other] || []);
    }
    function choose(s, room, pid, hero) {
        const m = s.matches[room], action = choice(s, room, pid);
        C.assert(m && action && action.heroes.includes(hero), "Escolha indisponível.");
        if (action.kind === "choose") { m.sealed[action.fightNo] ||= {}; m.sealed[action.fightNo][pid] = hero; }
        else { const key = { save: "saves", ban: "bans", final: "finals" }[action.kind]; m.draft[key] ||= {}; m.draft[key][pid] = hero; }
        return log(s, s.meta.players[pid].name + " escolheu " + hero + ".");
    }
    function startReady(s, now = Date.now()) {
        for (const p of currentPairs(s)) {
            if (!p.room) continue;
            const m = s.matches[p.room], st = C.matchState(m.spec, m);
            if (st.phase === "starting") m.started[st.fightNo] = now;
        }
    }
    function autoDraft(s, random = C.randomInt) {
        const pairs = currentPairs(s).filter(p => p.room);
        for (let guard = 0; guard < 12; guard++) {
            let changed = false;
            for (const p of pairs) for (const pid of [p.a, p.b]) {
                const a = choice(s, p.room, pid);
                if (a?.heroes.length) { choose(s, p.room, pid, a.heroes[random(a.heroes.length)]); changed = true; }
            }
            if (!changed) break;
        }
        startReady(s); return log(s, "Escolhas automáticas concluídas.");
    }
    function report(s, room, winner, now = Date.now(), random = C.randomInt) {
        const m = s.matches[room]; C.assert(m, "Confronto não encontrado.");
        const st = C.matchState(m.spec, m);
        C.assert(st.phase === "playing" && [m.spec.a, m.spec.b].includes(winner), "Resultado indisponível.");
        m.results[st.fightNo] = { winner, endedAt: now, durationMs: Math.max(0, now - st.startedAt) };
        const end = analyze(s);
        if (end.finished && !end.placements) {
            const result = C.finalPlacements(s.meta, s.schedule, s.matches, random);
            s.meta.placements = result.placements; s.meta.placementCoins = result.coins;
        }
        return log(s, s.meta.players[winner].name + " venceu o combate " + st.fightNo + ".");
    }
    function next(s, random = C.randomInt) {
        const a = analyze(s);
        if (a.finished) { s.done = true; return log(s, "Torneio concluído."); }
        if (!a.current || a.complete) {
            const pairs = suggested(s.meta, a.current ? a : null);
            if (!pairs) { s.done = true; return log(s, "Não há combinação válida para a próxima rodada."); }
            return prepare(s, pairs, random);
        }
        const pairs = currentPairs(s).filter(p => p.room), r = poolRound(s, a.current);
        if (pairs.some(p => !s.revealed[r]?.[p.a] || !s.revealed[r]?.[p.b])) return revealAll(s);
        const active = pairs.filter(p => s.matches[p.room].begun && !C.matchState(s.matches[p.room].spec, s.matches[p.room]).winner);
        if (!active.length && pairs.some(p => !s.matches[p.room].begun)) return beginRound(s);
        const playing = active.find(p => C.matchState(s.matches[p.room].spec, s.matches[p.room]).phase === "playing");
        const waiting = active.some(p => !["playing","finished"].includes(C.matchState(s.matches[p.room].spec, s.matches[p.room]).phase));
        if (waiting) { autoDraft(s, random); if (!pairs.some(p => ["playing","finished"].includes(C.matchState(s.matches[p.room].spec, s.matches[p.room]).phase))) throw Error("Escolha indisponível."); return "Escolhas concluídas."; }
        if (playing) return report(s, playing.room, random(2) ? playing.a : playing.b, Date.now(), random);
        throw Error("Rodada inconsistente.");
    }
    function round(s, random = C.randomInt) {
        let target = analyze(s).current;
        if (!target || analyze(s).complete) target++;
        for (let i = 0; i < 2000 && !s.done; i++) {
            next(s, random); const a = analyze(s);
            if (a.current >= target && a.complete) { if (a.finished) s.done = true; break; }
        }
        return s;
    }
    return { create, analyze, currentPairs, poolRound, suggested, prepare, reveal, revealAll, beginRound, choice, choose,
        pickSemifinal, finishSemifinal, autoSemifinal, startReady, autoDraft, report, next, round };
});
