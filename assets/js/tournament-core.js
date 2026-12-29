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
    const maxSwissRounds = 32;
    function heroCapacity(total, players, poolSize, excluded = 0) {
        const required = players * poolSize;
        return { required, available: total - excluded, maxExcluded: Math.max(0, total - required),
            valid: Number.isInteger(players) && players >= 2 && [2, 4].includes(poolSize) && total - excluded >= required };
    }
    const semifinalFormats = ["inherit", "bestof3ban", "single4ban", "single4"];
    const playoffHeroModes = ["inherit", "round", "semifinal"];
    function formatFor(meta, semifinal = false) {
        const f = semifinal && meta.semifinalFormat;
        if (f === "bestof3ban") return { mode: "bestof3", poolSize: 4, ban: true };
        if (f === "single4ban") return { mode: "single", poolSize: 4, ban: true };
        if (f === "single4") return { mode: "single", poolSize: 4, ban: false };
        return { mode: meta.mode, poolSize: semifinal && (meta.semifinalDraftVersion || (meta.playoffHeroMode && meta.playoffHeroMode !== "inherit")) ? 4 : meta.poolSize, ban: !!meta.ban };
    }
    function tournamentCapacity(total, players, poolSize, excluded = 0, semifinalFormat = "inherit", playoffHeroMode = "inherit") {
        const c = heroCapacity(total, players, poolSize, excluded);
        const four = semifinalFormat !== "inherit" || playoffHeroMode !== "inherit";
        const required = Math.max(c.required, players >= 4 ? 16 : players >= 3 && four ? players * 4 : 0);
        return { required, available: c.available, maxExcluded: Math.max(0, total - required),
            valid: c.valid && c.available >= required && semifinalFormats.includes(semifinalFormat) && playoffHeroModes.includes(playoffHeroMode) };
    }
    function isSemifinal(meta, analysis, pairs, marked = false) {
        if (analysis?.nextStage === "final") return false;
        if (meta.elimination === "swiss") return analysis?.nextStage === "semifinal";
        const count = analysis ? analysis.active.length : Object.keys(meta.players).length;
        const possible = [3, 4].includes(count) && pairs.length === 2;
        return possible && (meta.elimination === "single" || marked);
    }
    function roundPool(meta, round, semifinal = Number(meta.semifinalRound) === Number(round)) {
        if (semifinal && meta.semifinalDraftVersion) return "sd" + round;
        if (!semifinal && Number(meta.podiumRound) === Number(round)) {
            if (meta.playoffHeroMode === "semifinal") return roundPool(meta, meta.semifinalRound, true);
            if (meta.playoffHeroMode === "round") return "pf" + round;
        }
        const f = formatFor(meta, semifinal);
        if (semifinal && f.poolSize > meta.poolSize) return "sf" + round;
        return meta.heroMode === "fixed" ? "1" : String(round);
    }
    function poolNumber(key) { return Number(String(key).replace(/^(sf|pf|sd)/, "")); }
    function preparePool(meta, round, ids, pools = {}, drawn = {}, random = randomInt) {
        const semi = Number(meta.semifinalRound) === Number(round), key = roundPool(meta, round, semi);
        if (key.startsWith("sd")) return { key, pool: pools[key] || null, flags: drawn[key] || {} };
        if (!semi && Number(meta.podiumRound) === Number(round) && meta.playoffHeroMode === "semifinal")
            return { key, pool: pools[key], flags: drawn[key] || {} };
        const size = !semi && Number(meta.podiumRound) === Number(round) && meta.playoffHeroMode === "round" ? 4 : formatFor(meta, semi).poolSize;
        const old = pools[key] || {};
        if (key === "1") return { key, pool: pools[key], flags: drawn[key] || {} };
        const pool = Object.fromEntries(ids.filter(id => Array.isArray(old[id]) && old[id].length === size).map(id => [id, old[id]]));
        const missing = ids.filter(id => !pool[id]), used = new Set(Object.values(pool).flat());
        if (key.startsWith("sf") && meta.heroMode === "fixed") {
            for (const id of missing) {
                const original = (pools[1]?.[id] || []).slice(0, meta.poolSize);
                assert(original.length === meta.poolSize && original.every(h => !used.has(h)), "Personagens fixos indisponíveis.");
                pool[id] = original; original.forEach(h => used.add(h));
            }
            const available = shuffle(meta.eligible.filter(h => !used.has(h)), random);
            for (const id of missing) while (pool[id].length < size) {
                assert(available.length, "Personagens insuficientes para a semifinal.");
                pool[id] = [...pool[id], available.pop()];
            }
        } else if (missing.length) {
            Object.assign(pool, deal({ ...meta, eligible: meta.eligible.filter(h => !used.has(h)) }, missing, random, size));
        }
        const flags = key.startsWith("sf") && meta.heroMode === "fixed"
            ? Object.fromEntries(ids.filter(id => drawn[1]?.[id]).map(id => [id, true]))
            : Object.fromEntries(ids.filter(id => old[id] && drawn[key]?.[id]).map(id => [id, true]));
        return { key, pool, flags };
    }
    function heroHistory(meta, schedule, matches, pools, beforeRound = Infinity) {
        const players = Object.fromEntries(Object.keys(meta.players).map(id => [id, { draws: {}, fights: {}, played: [] }]));
        for (const [r, pairs] of entries(schedule).sort(([a], [b]) => Number(a) - Number(b))) {
            const round = Number(r); if (round >= beforeRound) continue;
            for (const p of values(pairs)) {
                const m = p.room ? matches?.[p.room] : null;
                const key = m?.spec?.poolRound || roundPool(meta, round);
                for (const id of [p.a, p.b].filter(Boolean)) {
                    const heroes = pools?.[key]?.[id];
                    if (players[id] && Array.isArray(heroes)) players[id].draws["r" + round] = { pool: key, heroes: heroes.slice() };
                }
                if (!m) continue;
                for (const fight of matchState(m.spec, m).fights) for (const id of [p.a, p.b]) {
                    const hero = fight.heroes?.[id]; if (!players[id] || !hero) continue;
                    players[id].fights["r" + round + "f" + fight.number] = { hero, won: fight.winner === id };
                    if (!players[id].played.includes(hero)) players[id].played.push(hero);
                }
            }
        }
        return { players };
    }
    function seedSemifinal(meta, schedule, matches, ids, beforeRound, random = randomInt) {
        const seeds = Object.fromEntries(ids.map(id => [id, { points: 0, losses: 0 }]));
        for (const [r, pairs] of entries(schedule)) {
            if (Number(r) >= beforeRound) continue;
            for (const p of values(pairs)) {
                if (!p.b) { if (meta.elimination === "swiss" && seeds[p.a]) seeds[p.a].points++; continue; }
                const m = matches?.[p.room]; if (!m) continue;
                const st = matchState(m.spec, m); if (!st.winner) continue;
                if (seeds[st.winner]) seeds[st.winner].points++;
                const loser = st.winner === p.a ? p.b : p.a;
                if (seeds[loser]) seeds[loser].losses++;
            }
        }
        const sorted = ids.slice().sort((a, b) => seeds[b].points - seeds[a].points || seeds[a].losses - seeds[b].losses);
        const order = [], coins = [];
        for (let i = 0; i < sorted.length;) {
            let j = i + 1;
            while (j < sorted.length && seeds[sorted[j]].points === seeds[sorted[i]].points && seeds[sorted[j]].losses === seeds[sorted[i]].losses) j++;
            const tied = sorted.slice(i, j);
            while (tied.length > 1) {
                const bits = Math.ceil(Math.log2(tied.length)); let index, flips = [];
                do {
                    index = 0;
                    for (let n = 0; n < bits; n++) { const bit = random(2); flips.push(bit ? "coroa" : "cara"); index = index * 2 + bit; }
                } while (index >= tied.length);
                const chosen = tied.splice(index, 1)[0];
                coins.push({ tied: [...tied, chosen], flips, chosen }); order.push(chosen);
            }
            order.push(...tied); i = j;
        }
        return { order, seeds, coins };
    }
    function finalPlacements(meta, schedule, matches, random = randomInt) {
        const ids = Object.keys(meta.players), seeded = seedSemifinal(meta, schedule, matches, ids, Infinity, random);
        const eliminated = {}, losses = Object.fromEntries(ids.map(id => [id, 0]));
        if (meta.elimination !== "swiss") {
            for (const [r, pairs] of entries(schedule).sort(([a], [b]) => Number(a) - Number(b))) for (const p of values(pairs)) {
                const m = matches?.[p.room]; if (!p.b || !m) continue;
                const winner = matchState(m.spec, m).winner; if (!winner) continue;
                const loser = winner === p.a ? p.b : p.a;
                if (++losses[loser] === (meta.elimination === "double" ? 2 : 1)) eliminated[loser] = Number(r);
            }
            const priority = new Map(seeded.order.map((id, i) => [id, i]));
            seeded.order.sort((a, b) => (eliminated[b] ?? Infinity) - (eliminated[a] ?? Infinity) || priority.get(a) - priority.get(b));
        }
        const [first, second, third, fourth] = seeded.order;
        return { placements: { first: first || null, second: second || null, third: third || null, fourth: fourth || null }, coins: seeded.coins };
    }
    function createSemifinalDraft(meta, schedule, matches, pools, ids, round, random = randomInt) {
        assert(ids.length === 4 && new Set(ids).size === 4 && meta.eligible.length >= 16, "São necessários quatro jogadores e 16 heróis disponíveis.");
        const history = heroHistory(meta, schedule, matches, pools, round);
        const { order, seeds, coins } = seedSemifinal(meta, schedule, matches, ids, round, random);
        const options = {};
        for (const id of order) {
            const heroes = {};
            for (const hero of history.players[id].played) {
                const index = meta.eligible.indexOf(hero); if (index >= 0) heroes["h" + index] = hero;
            }
            options[id] = { count: Object.keys(heroes).length, heroes };
        }
        return { round, history, options, public: { status: "picking", order, seeds, coins, picks: {} } };
    }
    function draftTurn(draft) { return (draft?.public?.order || []).find(id => !draft.public.picks?.[id]) || null; }
    function draftOptions(draft, id) {
        const used = new Set(Object.values(draft?.public?.picks || {}));
        return Object.fromEntries(entries(draft?.options?.[id]?.heroes).filter(([key]) => !used.has(key)));
    }
    function pickSemifinal(draft, id, key) {
        assert(draft?.public?.status === "picking" && draftTurn(draft) === id, "Aguarde sua vez de escolher.");
        const options = draftOptions(draft, id);
        assert(key === "-" ? !Object.keys(options).length : !!options[key], "Escolha um herói disponível.");
        draft.public.picks ||= {}; draft.public.picks[id] = key;
    }
    function finishSemifinalDraft(meta, draft, random = randomInt) {
        const order = draft?.public?.order || [], picks = draft?.public?.picks || {};
        assert(draft?.public?.status === "picking" && order.length === 4 && order.every(id => picks[id]), "Aguarde todas as escolhas.");
        const selected = order.filter(id => picks[id] !== "-").map(id => draft.options[id].heroes[picks[id]]);
        assert(selected.every(Boolean) && new Set(selected).size === selected.length, "Escolhas inválidas.");
        const remaining = shuffle(meta.eligible.filter(h => !selected.includes(h)), random), pool = {};
        for (const id of order) {
            pool[id] = picks[id] === "-" ? [] : [draft.options[id].heroes[picks[id]]];
            while (pool[id].length < 4) { assert(remaining.length, "Heróis insuficientes."); pool[id].push(remaining.pop()); }
        }
        return pool;
    }
    function execution(meta) {
        return meta.roundExecution || (meta.elimination === "swiss" ? "parallel" : "sequential");
    }
    function managedStarts(meta) { return !!meta.roundExecution || meta.elimination === "swiss"; }
    function startable(meta, pairs, matches) {
        const rooms = Object.values(pairs || {}).filter(p => p.room && matches[p.room]?.spec);
        const pending = rooms.filter(p => !matches[p.room].begun && matchState(matches[p.room].spec, matches[p.room]).phase !== "finished");
        const running = rooms.some(p => matches[p.room].begun && matchState(matches[p.room].spec, matches[p.room]).phase !== "finished");
        return execution(meta) === "sequential" && running ? [] : pending;
    }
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
        assert(input.roundExecution == null || ["parallel", "sequential"].includes(input.roundExecution), "Ritmo de rodadas inválido.");
        const ban = !!input.ban && poolSize === 4;
        const excluded = new Set(input.excluded || []);
        assert([...excluded].every(h => allHeroes.includes(h)), "Personagem inválido.");
        const eligible = [...new Set(allHeroes)].filter(h => !excluded.has(h));
        const semifinalFormat = input.semifinalFormat || "inherit";
        const playoffHeroMode = input.playoffHeroMode || "inherit";
        assert(semifinalFormats.includes(semifinalFormat), "Formato de semifinal inválido.");
        assert(playoffHeroModes.includes(playoffHeroMode), "Sorteio das finais inválido.");
        assert(tournamentCapacity(new Set(allHeroes).size, names.length, poolSize, excluded.size, semifinalFormat, playoffHeroMode).valid, "Personagens insuficientes para as rodadas sem repetição.");
        const swissRounds = elimination === "swiss" ? Number(input.swissRounds) : null;
        assert(elimination !== "swiss" || (Number.isInteger(swissRounds) && swissRounds >= 1 &&
            swissRounds <= maxSwissRounds), "Quantidade de rodadas suíças inválida.");
        return { ownerUid, title, date: input.date, createdAt: now, summaryVersion: 1, mode, poolSize, ban, elimination, semifinalFormat, playoffHeroMode,
            heroMode: input.heroMode, roundExecution: input.roundExecution || (elimination === "swiss" ? "parallel" : "sequential"),
            swissRounds, swissPlayoffs: elimination === "swiss" && names.length >= 4, eligible, status: "setup", round: 0,
            players: Object.fromEntries(names.map((name, i) => ["p" + i, { name, generation: "1" }])) };
    }
    function manualPlacements(meta, input) {
        const first = input.first, second = input.second, third = input.third || null;
        const ids = [first, second, third].filter(Boolean);
        assert(first && second && ids.every(id => Object.hasOwn(meta.players, id)) && new Set(ids).size === ids.length,
            "Escolha campeão e vice diferentes; o terceiro lugar é opcional.");
        return { first, second, ...(third ? { third } : {}) };
    }
    function manualArchive(input, ownerUid, now = Date.now()) {
        const title = String(input.title || "").trim(), names = (input.names || []).map(n => String(n || "").trim().replace(/\s+/g, " "));
        assert(ownerUid && title && title.length <= 80 && Number.isSafeInteger(input.date) && input.date > 0 && input.date <= now,
            "Informe título e data de realização válidos (não futura).");
        assert(names.length >= 2 && names.length <= 32 && names.every(n => n && n.length <= 40 && !/[<>\u0000-\u001f]/.test(n)) &&
            new Set(names.map(norm)).size === names.length, "Informe de 2 a 32 nomes diferentes.");
        assert(["single", "double", "swiss"].includes(input.elimination), "Sistema inválido.");
        const players = Object.fromEntries(names.map((name, i) => ["p" + i, { name, generation: "1" }]));
        const placements = manualPlacements({ players }, input.placements || {});
        const history = input.history || [];
        assert(Array.isArray(history) && history.length <= 512, "Informe no máximo 512 confrontos.");
        const rounds = {};
        for (const item of history) {
            const round = Number(item.round), a = item.a, b = item.b, winner = item.winner;
            assert(Number.isInteger(round) && round >= 1 && round <= 64 && a !== b &&
                Object.hasOwn(players, a) && Object.hasOwn(players, b) && [a, b].includes(winner), "Confronto manual inválido.");
            (rounds[round] ||= []).push({ a, b, winner });
        }
        return { ownerUid, title, date: input.date, createdAt: now, finishedAt: input.date, summaryVersion: 1,
            mode: "single", poolSize: 2, ban: false, elimination: input.elimination, heroMode: "round", status: "finished",
            round: 0, players, placements, champions: [placements.first], manualFinish: true, manualArchive: true,
            ...(history.length ? { manualHistory: rounds } : {}) };
    }
    function deal(meta, ids, random = randomInt, size = meta.poolSize) {
        const pool = shuffle(meta.eligible, random);
        assert(pool.length >= ids.length * size, "Personagens insuficientes para esta rodada.");
        assert(new Set(ids).size === ids.length, "Jogadores repetidos.");
        return Object.fromEntries(ids.map((id, i) => [id, pool.slice(i * size, (i + 1) * size)]));
    }
    // Emparelhamento máximo em grafo geral (caminhos aumentantes e contração de ciclos ímpares).
    // A busca é polinomial: não depende de um limite de tentativas ou da ordem do sorteio.
    function completeMatching(ids, allowed, priority) {
        const n = ids.length, match = Array(n).fill(-1);
        const edges = ids.map((a, i) => ids.map((b, j) => j).filter(j => j !== i && allowed(a, ids[j]))
            .sort((j, k) => priority(a, ids[j], ids[k])));
        function augment(root) {
            const parent = Array(n).fill(-1), base = ids.map((_, i) => i), used = Array(n).fill(false);
            const queue = [root]; used[root] = true;
            function common(a, b) {
                const visited = new Set();
                while (true) { a = base[a]; visited.add(a); if (match[a] === -1) break; a = parent[match[a]]; }
                while (!visited.has(base[b])) b = parent[match[base[b]]];
                return base[b];
            }
            function mark(v, b, child, cycle) {
                while (base[v] !== b) {
                    cycle[base[v]] = cycle[base[match[v]]] = true;
                    parent[v] = child; child = match[v]; v = parent[match[v]];
                }
            }
            for (let head = 0; head < queue.length; head++) {
                const v = queue[head];
                for (const u of edges[v]) {
                    if (base[v] === base[u] || match[v] === u) continue;
                    if (u === root || (match[u] !== -1 && parent[match[u]] !== -1)) {
                        const b = common(v, u), cycle = Array(n).fill(false);
                        mark(v, b, u, cycle); mark(u, b, v, cycle);
                        for (let i = 0; i < n; i++) if (cycle[base[i]]) {
                            base[i] = b; if (!used[i]) { used[i] = true; queue.push(i); }
                        }
                    } else if (parent[u] === -1) {
                        parent[u] = v;
                        if (match[u] === -1) {
                            for (let x = u; x !== -1;) {
                                const prev = parent[x], next = match[prev];
                                match[x] = prev; match[prev] = x; x = next;
                            }
                            return;
                        }
                        const next = match[u]; used[next] = true; queue.push(next);
                    }
                }
            }
        }
        for (let i = 0; i < n; i++) if (match[i] === -1) augment(i);
        return match.some(i => i === -1) ? null : ids.flatMap((id, i) => i < match[i] ? [[id, ids[match[i]]]] : []);
    }
    // Prioriza adversários de pontuação próxima e evita reencontros e folgas repetidas.
    function suggestPairs(meta, analysis = null, random = randomInt) {
        if (analysis?.nextStage === "final" && analysis.podium)
            return [analysis.podium.finalists.slice(), analysis.podium.thirdPlacePlayers.slice()];
        let ids = (analysis?.active || Object.keys(meta.players)).slice();
        if (analysis?.nextStage === "semifinal") {
            const certain = analysis.mustQualify || [];
            ids = [...certain, ...shuffle(analysis.candidates.filter(id => !certain.includes(id)), random)].slice(0, 4);
            ids = shuffle(ids, random);
        } else ids = shuffle(ids, random);
        if (meta.elimination === "swiss" && analysis?.nextStage === "swiss") {
            const points = analysis.points || {}, opponents = analysis.opponents || {};
            const byeCount = id => analysis.byes?.[id] || 0;
            const byeOrder = ids.slice().sort((a, b) => byeCount(a) - byeCount(b) || (points[a] || 0) - (points[b] || 0));
            const byes = ids.length % 2 ? byeOrder.filter(id => byeCount(id) === byeCount(byeOrder[0])) : [null];
            const key = (a, b) => [a, b].sort().join("|");
            const priority = (a, b, c) => (analysis.meetings?.[key(a, b)] || 0) - (analysis.meetings?.[key(a, c)] || 0) ||
                Math.abs((points[a] || 0) - (points[b] || 0)) - Math.abs((points[a] || 0) - (points[c] || 0));
            // Só admite reencontros quando nenhum emparelhamento sem reencontro é possível.
            for (const allowRepeats of [false, true]) for (const bye of byes) {
                const ordered = ids.filter(id => id !== bye).sort((a, b) => (points[b] || 0) - (points[a] || 0));
                const pairs = completeMatching(ordered, (a, b) => allowRepeats || !opponents[key(a, b)], priority);
                if (pairs) return bye ? [[bye, null], ...pairs] : pairs;
            }
            return null;
        }
        if (meta.elimination === "double" && analysis && ids.length > 2) {
            const groups = new Map();
            ids.forEach(id => { const n = analysis.losses[id] || 0; if (!groups.has(n)) groups.set(n, []); groups.get(n).push(id); });
            return [...groups.values()].flatMap(group => {
                const pairs = []; for (let i = 0; i < group.length; i += 2) pairs.push([group[i], group[i + 1] || null]); return pairs;
            });
        }
        const pairs = []; for (let i = 0; i < ids.length; i += 2) pairs.push([ids[i], ids[i + 1] || null]);
        return pairs;
    }
    function arenaPlan(pairs, maps, usedMaps = [], random = randomInt) {
        assert(Array.isArray(maps) && maps.length, "Nenhum mapa disponível para o torneio.");
        const unique = [...new Map(maps.filter(m => m && m.nome && m.img).map(m => [m.nome, m])).values()];
        assert(unique.length, "Nenhum mapa disponível para o torneio.");
        let used = new Set(usedMaps), roundUsed = new Set();
        return pairs.map(([a, b]) => {
            if (!b) return null;
            let available = unique.filter(m => !used.has(m.nome) && !roundUsed.has(m.nome));
            if (!available.length) available = unique.filter(m => !roundUsed.has(m.nome));
            if (!available.length) available = unique;
            const map = available[random(available.length)];
            used.add(map.nome); roundUsed.add(map.nome);
            return { first: random(2) ? b : a, map: { nome: map.nome, img: map.img } };
        });
    }
    function matchState(spec, record = {}) {
        const { a, b, mode, ban } = spec;
        const draft = record.draft || {}, saves = draft.saves || {}, bans = draft.bans || {}, finals = draft.finals || {};
        const results = record.results || {}, started = record.started || {}, sealed = record.sealed || {};
        const score = { [a]: 0, [b]: 0 }, fights = [];
        for (let n = 1; n <= (mode === "bestof3" ? 3 : 1); n++) {
            const decision = spec.administrative;
            if (decision?.fightNo === n) {
                const winner = [a, b].includes(decision.winner) ? decision.winner : null;
                if (winner || decision.skipped) return { phase: "finished", winner, skipped: !!decision.skipped,
                    administrative: true, score, fights, fightNo: n };
            }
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
    function hasPlayoffs(meta) {
        return meta.elimination === "swiss" && Object.keys(meta.players || {}).length >= 4 &&
            (meta.swissPlayoffs === true || (meta.swissPlayoffs == null && meta.status !== "finished"));
    }
    function roundLabel(meta, round) {
        const n = Number(round);
        if (n === Number(meta.podiumRound)) return "Final e 3º lugar";
        if (n === Number(meta.semifinalRound)) return "Semifinais";
        if (meta.elimination === "swiss" && hasPlayoffs(meta)) {
            if (n === Number(meta.swissRounds) + 1) return "Semifinais";
            if (n === Number(meta.swissRounds) + 2) return "Final";
        }
        return "Rodada " + n;
    }
    function feedStage(meta, spec) {
        if (spec.placement === "final") return "Final";
        if (spec.placement === "third") return "3º lugar";
        if (Number(meta.semifinalRound) === Number(spec.round)) {
            const index = String(spec.liveId || "").match(/m(\d+)$/);
            if (index && Number(index[1]) < 2) return "Semifinal " + (Number(index[1]) + 1);
            return "Semifinal";
        }
        return "";
    }
    function placementLabel(value) { return value === "final" ? "Final" : value === "third" ? "Disputa de 3º lugar" : ""; }
    function pairPlacement(podium, a, b) {
        if (!podium || !a || !b) return "";
        if ([a, b].every(p => podium.finalists.includes(p))) return "final";
        if ([a, b].every(p => podium.thirdPlacePlayers.includes(p))) return "third";
        return "";
    }
    function semifinalPodium(meta, schedule, matches) {
        const round = Number(meta.semifinalRound || (hasPlayoffs(meta) ? Number(meta.swissRounds) + 1 : 0));
        const pairs = values(schedule?.[round]);
        if (!round || pairs.length !== 2 || pairs.some(p => !p.a || !p.b || !p.room)) return null;
        if (new Set(pairs.flatMap(p => [p.a, p.b])).size !== 4) return null;
        const finalists = [], thirdPlacePlayers = [];
        for (const p of pairs) {
            const m = matches?.[p.room];
            if (!m) return null;
            const winner = matchState(m.spec || { a: p.a, b: p.b, mode: meta.mode, ban: meta.ban }, m).winner;
            if (!winner) return null;
            finalists.push(winner); thirdPlacePlayers.push(winner === p.a ? p.b : p.a);
        }
        return { round, finalists, thirdPlacePlayers };
    }
    function standings(meta, points = {}) {
        const rows = Object.keys(meta.players).map(id => ({ id, points: Number(points[id]) || 0 }));
        rows.sort((a, b) => b.points - a.points);
        rows.forEach((row, i) => { row.rank = i && row.points === rows[i - 1].points ? rows[i - 1].rank : i + 1; });
        return rows;
    }
    function publicStandings(meta, live) {
        const points = Object.fromEntries(Object.keys(meta.players).map(id => [id, 0]));
        for (const m of values(live)) {
            if (!m || Number(m.round) > Number(meta.swissRounds) || !(m.a in points)) continue;
            if (m.state === "bye") points[m.a]++;
            else if (m.state === "finished" && m.b in points && !m.skipped &&
                ([m.a, m.b].includes(m.winner) || Number(m.scoreA) !== Number(m.scoreB))) {
                points[[m.a, m.b].includes(m.winner) ? m.winner : Number(m.scoreA) > Number(m.scoreB) ? m.a : m.b]++;
            }
        }
        return standings(meta, points);
    }

    // Somente confrontos concluídos antes da rodada que está sendo definida.
    function previousMeetings(meta, schedule, matches, a, b, beforeRound) {
        if (!a || !b || a === b) return [];
        const meetings = [];
        for (const [round, pairs] of entries(schedule).sort(([x], [y]) => Number(x) - Number(y))) {
            if (!Number.isFinite(Number(round)) || Number(round) >= Number(beforeRound)) continue;
            for (const p of values(pairs)) {
                if (!p || !p.room || !((p.a === a && p.b === b) || (p.a === b && p.b === a))) continue;
                const record = matches?.[p.room];
                if (!record) continue;
                const st = matchState(record.spec || { a: p.a, b: p.b, mode: meta.mode, ban: meta.ban }, record);
                if (st.winner) meetings.push({ round: Number(round), winner: st.winner,
                    winnerScore: st.score[st.winner], loserScore: st.score[st.winner === a ? b : a] });
            }
        }
        return meetings;
    }
    function analyze(meta, schedule, matches = {}) {
        const ids = Object.keys(meta.players), losses = Object.fromEntries(ids.map(p => [p, 0]));
        const points = { ...losses }, byes = { ...losses }, opponents = {}, meetings = {};
        const rounds = entries(schedule).sort(([a], [b]) => Number(a) - Number(b));
        const swiss = meta.elimination === "swiss", playoffs = hasPlayoffs(meta), limit = Number(meta.swissRounds);
        let complete = false, current = 0;
        const winners = {};
        for (const [r, pairs] of rounds) {
            current = Number(r); complete = true; winners[current] = [];
            for (const pair of values(pairs)) {
                if (!pair.b) {
                    if (!swiss || current <= limit) {
                        byes[pair.a]++; if (swiss) points[pair.a]++;
                    }
                    winners[current].push(pair.a); continue;
                }
                if (swiss && current <= limit) {
                    const key = [pair.a, pair.b].sort().join("|"); opponents[key] = true; meetings[key] = (meetings[key] || 0) + 1;
                }
                const record = matches[pair.room] || {};
                const st = matchState(record.spec || { a: pair.a, b: pair.b, mode: meta.mode, ban: meta.ban }, record);
                if (st.skipped && swiss && current <= limit) continue;
                if (!st.winner) { complete = false; continue; }
                winners[current].push(st.winner);
                const loser = st.winner === pair.a ? pair.b : pair.a;
                if (swiss) { if (current <= limit) points[st.winner]++; }
                else losses[loser]++;
            }
            if (!complete) break;
        }
        const ranking = standings(meta, points);
        let active, finished, champions = [], nextStage = "";
        let mustQualify = [], candidates = [];
        if (swiss) {
            active = ids.slice();
            if (playoffs && complete && current >= limit) {
                const cutoff = ranking[3].points;
                mustQualify = ranking.filter(r => r.points > cutoff).map(r => r.id);
                candidates = ranking.filter(r => r.points >= cutoff).map(r => r.id);
                if (current === limit) { active = candidates.slice(); nextStage = "semifinal"; }
                else if (current === limit + 1) { active = winners[current].slice(); nextStage = "final"; }
                else { active = winners[current].slice(); champions = active.slice(); }
            } else if (complete && current >= limit) {
                active = ranking.filter(r => r.points === ranking[0].points).map(r => r.id);
                champions = active.slice();
            }
            finished = complete && (playoffs ? current >= limit + 2 : current >= limit);
            if (!finished && !nextStage) nextStage = current < limit ? "swiss" :
                current === limit + 1 ? "semifinal" : current === limit + 2 ? "final" : "swiss";
        } else {
            active = ids.filter(id => losses[id] < (meta.elimination === "double" ? 2 : 1));
            finished = complete && active.length === 1;
            if (finished) champions = active.slice();
        }
        const podium = semifinalPodium(meta, schedule, matches);
        let placements = null;
        if (podium && current === podium.round && complete) {
            active = [...podium.finalists, ...podium.thirdPlacePlayers];
            finished = false; champions = []; nextStage = "final";
        } else if (podium && current === podium.round + 1) {
            const results = values(schedule[current]).map(p => ({ pair: p,
                kind: pairPlacement(podium, p.a, p.b),
                winner: p.room && matches[p.room] ? matchState(matches[p.room].spec, matches[p.room]).winner : null }));
            const final = results.find(r => r.kind === "final"), third = results.find(r => r.kind === "third");
            const needsThird = !!meta.podiumRound;
            finished = complete && !!final?.winner && (!needsThird || !!third?.winner);
            champions = finished ? [final.winner] : [];
            active = finished ? champions.slice() : [...podium.finalists, ...podium.thirdPlacePlayers];
            nextStage = "";
            if (finished) placements = { first: final.winner, second: final.winner === final.pair.a ? final.pair.b : final.pair.a,
                third: third?.winner || null, fourth: third?.winner ? (third.winner === third.pair.a ? third.pair.b : third.pair.a) : null };
        }
        if (meta.status === "finished" && meta.manualFinish && meta.placements?.first) {
            finished = true; placements = meta.placements; champions = [placements.first]; nextStage = ""; active = champions.slice();
        }
        if (finished && !placements && meta.placements) { placements = meta.placements; champions = [placements.first]; }
        return { losses, points, byes, opponents, meetings, active, complete, current, finished, champions,
            ranking, nextStage, mustQualify, candidates, podium, placements };
    }
    function validatePairs(meta, analysis, pairs) {
        const active = analysis ? analysis.active : Object.keys(meta.players);
        assert(Array.isArray(pairs) && pairs.length && pairs.some(p => p[1]), "Defina pelo menos um confronto.");
        assert(pairs.every(p => Array.isArray(p) && p.length === 2 && p[0]), "Selecione os jogadores de cada confronto.");
        const ids = pairs.flat().filter(Boolean);
        assert(new Set(ids).size === ids.length, "Cada jogador só pode aparecer uma vez.");
        if (analysis?.nextStage === "final" && analysis.podium) {
            const kinds = pairs.map(([a, b]) => pairPlacement(analysis.podium, a, b));
            assert(pairs.length === 2 && kinds.includes("final") && kinds.includes("third"),
                "Os vencedores disputam a final e os perdedores disputam o 3º lugar.");
            return true;
        }
        if (meta.elimination === "swiss" && analysis?.nextStage === "semifinal") {
            assert(pairs.length === 2 && pairs.every(p => p[1]) && ids.length === 4 &&
                ids.every(p => analysis.candidates.includes(p)) && analysis.mustQualify.every(p => ids.includes(p)),
                "Selecione os quatro melhores. Empates na última vaga são decididos pelo administrador.");
            return true;
        }
        if (meta.elimination === "swiss" && analysis?.nextStage === "final") {
            assert(pairs.length === 1 && ids.length === 2 && ids.every(p => active.includes(p)),
                "A final deve reunir os dois vencedores das semifinais.");
            return true;
        }
        assert(ids.length === active.length && ids.every(p => active.includes(p)), "Inclua cada jogador ativo uma única vez.");
        if (meta.elimination === "single")
            assert(pairs.filter(p => !p[1]).length === active.length % 2, "Use folga apenas quando houver número ímpar.");
        if (meta.elimination === "swiss") {
            assert(pairs.filter(p => !p[1]).length === active.length % 2, "O suíço permite uma folga apenas com número ímpar.");
            const suggested = analysis && suggestPairs(meta, analysis, () => 0);
            const needsRepeat = !!suggested?.some(([a, b]) => b && analysis.opponents[[a, b].sort().join("|")]);
            if (analysis) for (const [a, b] of pairs) {
                if (b) assert(!analysis.opponents[[a, b].sort().join("|")] || needsRepeat, "O confronto já ocorreu.");
                else assert((analysis.byes[a] || 0) === Math.min(...active.map(p => analysis.byes[p] || 0)), "Dê a folga a alguém que recebeu menos folgas.");
            }
        }
        if (meta.elimination === "double" && active.length > 2) {
            const loss = id => analysis?.losses?.[id] || 0;
            for (const [a, b] of pairs) if (b) assert(loss(a) === loss(b), "Jogue com o mesmo número de derrotas.");
            for (const n of new Set(active.map(loss))) assert(pairs.filter(([a, b]) => !b && loss(a) === n).length ===
                active.filter(id => loss(id) === n).length % 2, "Use folga apenas em grupos com número ímpar.");
        }
        if (active.length === 2) assert(pairs.length === 1 && pairs[0][1], "A final precisa de dois jogadores.");
        return true;
    }
    return { norm, values, entries, assert, randomInt, shuffle, code, maxSwiss, maxSwissRounds, heroCapacity, tournamentCapacity, semifinalFormats, playoffHeroModes, formatFor, isSemifinal, roundPool, poolNumber, preparePool, heroHistory, seedSemifinal, finalPlacements, createSemifinalDraft, draftTurn, draftOptions, pickSemifinal, finishSemifinalDraft, execution, managedStarts, startable, create, manualPlacements, manualArchive, deal, suggestPairs, arenaPlan, matchState, choices, hasPlayoffs, roundLabel, feedStage, placementLabel, pairPlacement, semifinalPodium, standings, publicStandings, previousMeetings, analyze, validatePairs };
});
