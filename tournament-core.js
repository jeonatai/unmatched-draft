/* Regras puras do torneio. Não contém senhas nem acessa o banco. */
;(function (root, factory) {
    const api = factory();
    if (typeof module === "object" && module.exports) module.exports = api;
    else root.TournamentCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    "use strict";
    const norm = s => String(s || "").trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").replace(/\s+/g, " ");
    const entries = x => Object.entries(x || {});
    const values = x => Object.values(x || {});
    const assert = (ok, message) => { if (!ok) throw Error(message); };
    function randomInt(n, rng = globalThis.crypto) {
        assert(Number.isSafeInteger(n) && n > 0 && n <= 4294967296 && rng, "Sorteio indisponível.");
        const limit = Math.floor(4294967296 / n) * n, a = new Uint32Array(1);
        do { rng.getRandomValues(a); } while (a[0] >= limit);
        return a[0] % n;
    }
    function shuffle(items, random = randomInt) {
        const a = items.slice();
        for (let i = a.length - 1; i > 0; i--) { const j = random(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
        return a;
    }
    function code(random = randomInt, length = 8) {
        const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
        return Array.from({ length }, () => alphabet[random(alphabet.length)]).join("");
    }
    function maxSwiss(n) { return n % 2 ? n : n - 1; }
    function create(input, ownerUid, allHeroes, now = Date.now()) {
        const title = String(input.title || "").trim();
        const names = (input.names || []).map(n => String(n || "").trim().replace(/\s+/g, " "));
        const mode = input.mode, poolSize = Number(input.poolSize), elimination = input.elimination;
        assert(ownerUid, "Entre como administrador.");
        assert(title && title.length <= 80 && Number.isSafeInteger(input.date) && input.date > 0, "Informe nome e data válidos.");
        assert(names.length >= 2 && names.length <= 32 && names.every(n => n && n.length <= 40 && !/[<>\u0000-\u001f]/.test(n)) &&
            new Set(names.map(norm)).size === names.length, "Informe de 2 a 32 nomes diferentes.");
        assert(["single", "bestof3"].includes(mode) && [2, 4].includes(poolSize) &&
            (mode !== "bestof3" || poolSize === 4), "Formato inválido.");
        assert(["single", "double", "swiss"].includes(elimination), "Sistema inválido.");
        assert(["fixed", "round"].includes(input.heroMode), "Regra de personagens inválida.");
        const ban = !!input.ban && poolSize === 4;
        const excluded = new Set(input.excluded || []);
        assert([...excluded].every(h => allHeroes.includes(h)), "Personagem inválido.");
        const eligible = [...new Set(allHeroes)].filter(h => !excluded.has(h));
        assert(eligible.length >= names.length * poolSize, "Personagens insuficientes para a primeira rodada sem repetição.");
        const swissRounds = elimination === "swiss" ? Number(input.swissRounds) : null;
        assert(elimination !== "swiss" || (Number.isInteger(swissRounds) && swissRounds >= 1 &&
            swissRounds <= maxSwiss(names.length)), "Quantidade de rodadas suíças inválida.");
        return { ownerUid, title, date: input.date, createdAt: now, mode, poolSize, ban, elimination,
            heroMode: input.heroMode, swissRounds, eligible, status: "setup", round: 0,
            players: Object.fromEntries(names.map((name, i) => ["p" + i, { name, generation: "1" }])) };
    }
    function deal(meta, ids, random = randomInt) {
        const pool = shuffle(meta.eligible, random);
        assert(pool.length >= ids.length * meta.poolSize, "Personagens insuficientes para esta rodada.");
        assert(new Set(ids).size === ids.length, "Jogadores repetidos.");
        return Object.fromEntries(ids.map((id, i) => [id, pool.slice(i * meta.poolSize, (i + 1) * meta.poolSize)]));
    }
    function matchState(spec, record = {}) {
        const { a, b, mode, ban } = spec;
        const draft = record.draft || {}, saves = draft.saves || {}, bans = draft.bans || {}, finals = draft.finals || {};
        const results = record.results || {}, started = record.started || {}, sealed = record.sealed || {};
        const score = { [a]: 0, [b]: 0 }, fights = [];
        for (let n = 1; n <= (mode === "bestof3" ? 3 : 1); n++) {
            const r = results[n];
            if (!r || ![a, b].includes(r.winner)) break;
            const durationMs = Number.isFinite(r.durationMs) ? r.durationMs : Math.max(0, Number(r.endedAt || 0) - Number(started[n] || r.endedAt || 0));
            fights.push({ number: n, winner: r.winner, heroes: sealed[n] || {}, durationMs, endedAt: r.endedAt });
            score[r.winner]++;
            if (score[r.winner] >= (mode === "bestof3" ? 2 : 1)) {
                return { phase: "finished", winner: r.winner, score, fights, fightNo: n };
            }
        }
        const fightNo = fights.length + 1;
        if (!record.begun) return { phase: "ready", score, fights, fightNo };
        const both = o => !!o[a] && !!o[b];
        if (ban && !both(saves)) return { phase: "save", score, fights, fightNo };
        if (ban && !both(bans)) return { phase: "ban", score, fights, fightNo };
        if (ban && mode === "bestof3" && !both(finals)) return { phase: "final", score, fights, fightNo };
        if (started[fightNo]) return { phase: "playing", startedAt: started[fightNo], score, fights, fightNo };
        if (both(sealed[fightNo] || {})) return { phase: "starting", score, fights, fightNo };
        return { phase: "choose", score, fights, fightNo };
    }
    function choices(spec, record, playerId, ownPool = [], otherPool = []) {
        const { a, b, mode, ban } = spec;
        assert([a, b].includes(playerId), "Você não participa deste confronto.");
        const other = playerId === a ? b : a, state = matchState(spec, record);
        const draft = record.draft || {}, saves = draft.saves || {}, bans = draft.bans || {}, finals = draft.finals || {};
        if (state.phase === "save" && !saves[playerId]) return { kind: "save", heroes: ownPool };
        if (state.phase === "ban" && !bans[playerId]) return { kind: "ban", heroes: otherPool.filter(h => h !== saves[other]) };
        if (state.phase === "final" && !finals[playerId]) return { kind: "final", heroes: ownPool.filter(h => h !== saves[playerId] && h !== bans[other]) };
        if (state.phase === "choose" && !record.sealed?.[state.fightNo]?.[playerId]) {
            let pool = ban && mode === "bestof3" ? [saves[playerId], finals[playerId]].filter(Boolean) : ownPool;
            if (ban) pool = pool.filter(h => h !== bans[other]);
            const won = state.fights.filter(f => f.winner === playerId).map(f => f.heroes[playerId]);
            return { kind: "choose", fightNo: state.fightNo, heroes: pool.filter(h => !won.includes(h)) };
        }
        return null;
    }
    function analyze(meta, schedule, matches) {
        const ids = Object.keys(meta.players), losses = Object.fromEntries(ids.map(p => [p, 0]));
        const points = { ...losses }, byes = { ...losses }, opponents = {};
        const rounds = entries(schedule).sort(([a], [b]) => Number(a) - Number(b));
        let complete = false, current = 0;
        for (const [r, pairs] of rounds) {
            current = Number(r); complete = true;
            for (const pair of values(pairs)) {
                if (!pair.b) { byes[pair.a]++; if (meta.elimination === "swiss") points[pair.a]++; continue; }
                const key = [pair.a, pair.b].sort().join("|"); opponents[key] = true;
                const record = matches[pair.room] || {}, st = matchState({ a: pair.a, b: pair.b, mode: meta.mode, ban: meta.ban }, record);
                if (!st.winner) { complete = false; continue; }
                const loser = st.winner === pair.a ? pair.b : pair.a;
                if (meta.elimination === "swiss") points[st.winner]++;
                else losses[loser]++;
            }
            if (!complete) break;
        }
        const active = ids.filter(id => meta.elimination === "swiss" || losses[id] < (meta.elimination === "double" ? 2 : 1));
        const finished = complete && (meta.elimination === "swiss" ? current >= meta.swissRounds : active.length === 1);
        const top = Math.max(0, ...Object.values(points));
        const champions = finished ? (meta.elimination === "swiss" ? ids.filter(id => points[id] === top) : active) : [];
        return { losses, points, byes, opponents, active, complete, current, finished, champions };
    }
    function validatePairs(meta, analysis, pairs) {
        const active = analysis ? analysis.active : Object.keys(meta.players);
        assert(Array.isArray(pairs) && pairs.length && pairs.some(p => p[1]), "Defina pelo menos um confronto.");
        const ids = pairs.flat().filter(Boolean);
        assert(pairs.every(p => Array.isArray(p) && p.length === 2 && p[0]) &&
            ids.length === active.length && new Set(ids).size === ids.length && ids.every(p => active.includes(p)),
            "Inclua cada jogador ativo uma única vez.");
        if (meta.elimination === "single")
            assert(pairs.filter(p => !p[1]).length === active.length % 2, "Use folga apenas quando houver número ímpar.");
        if (meta.elimination === "swiss") {
            assert(pairs.filter(p => !p[1]).length === active.length % 2, "O suíço permite uma folga apenas com número ímpar.");
            if (analysis) for (const [a, b] of pairs) {
                if (b) assert(!analysis.opponents[[a, b].sort().join("|")], "O confronto já ocorreu.");
                else if (analysis.byes[a]) assert(!active.some(p => !analysis.byes[p]), "Dê a folga a alguém que ainda não recebeu.");
            }
        }
        if (meta.elimination === "double" && analysis && active.length > 2) {
            for (const [a, b] of pairs) if (b) assert(analysis.losses[a] === analysis.losses[b], "Jogue com o mesmo número de derrotas.");
        }
        if (active.length === 2) assert(pairs.length === 1 && pairs[0][1], "A final precisa de dois jogadores.");
        return true;
    }
    return { norm, values, entries, assert, randomInt, shuffle, code, maxSwiss, create, deal, matchState, choices, analyze, validatePairs };
});
