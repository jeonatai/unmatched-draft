// Resultados de uma Melhor de 3: o histórico é a única fonte do placar.
(function (root, factory) {
    const api = factory();
    if (typeof module === "object" && module.exports) module.exports = api;
    else root.SeriesResults = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    const logsOf = room => Object.values(room?.combatLogs || {}).filter(Boolean);
    const name = (room, role) => room.playerNames?.[role - 1] || "Jogador " + role;
    const norm = v => String(v || "").trim().normalize("NFC").toLocaleLowerCase("pt-BR");
    function winnerOf(log, room) {
        const w = Number(log?.winner);
        if (w === 1 || w === 2) return w;
        const label = norm(log?.winnerName);
        if (label && norm(name(room, 1)) !== norm(name(room, 2))) {
            if (label === norm(name(room, 1))) return 1;
            if (label === norm(name(room, 2))) return 2;
        }
        return 0;
    }
    const fingerprint = room => JSON.stringify(logsOf(room).map(l => [l.round, l.winner, l.winnerName, l.statsRevision || 0, l.p1Hero, l.p2Hero]));
    function tally(room, logs, lookup) {
        const scores = [0, 0], used = [[], []];
        for (const l of logs) {
            const w = winnerOf(l, room);
            if (!w) throw Error("Há um combate sem vencedor identificado. Corrija esse resultado antes de continuar.");
            scores[w - 1]++;
            const heroName = w === 1 ? l.p1Hero : l.p2Hero;
            if (heroName && heroName !== "?" && !used[w-1].some(h => h.nome === heroName)) {
                const field = "p" + w;
                const hero = [...(room[field + "Final"] || []), ...(room[field + "Cards"] || []), ...(room[field + "Used"] || [])].find(h => h?.nome === heroName)
                    || lookup(heroName) || { nome: heroName };
                used[w - 1].push(hero);
            }
        }
        return { p1Score: scores[0], p2Score: scores[1], p1Used: used[0], p2Used: used[1] };
    }
    function finalized(room, logs, scores, lookup, key, now, early = false) {
        const w = scores.p1Score === scores.p2Score ? 0 : scores.p1Score > scores.p2Score ? 1 : 2;
        const last = logs.at(-1);
        const deciding = w ? [...logs].reverse().find(l => winnerOf(l, room) === w) || last : last;
        const hero = (role, log) => {
            const n = log?.["p" + role + "Hero"];
            return n && n !== "?" ? lookup(n) || { nome: n } : room["p" + role + "CombatChoice"] || null;
        };
        return { ...room, ...scores, combatLogs: logs, phase: "post-game", winner: w || null, winnerTeam: null, isDraw: !w,
            finalWinnerHero: w ? hero(w, deciding) : null, finalLoserHero: w ? hero(3 - w, deciding) : null,
            finalP1Hero: !w ? hero(1, last) : null, finalP2Hero: !w ? hero(2, last) : null,
            matchDurationMs: logs.reduce((sum, l) => sum + (Number(l.durationMs) || 0), 0),
            combatTimer: null, p1CombatChoice: null, p2CombatChoice: null, matchPosted: false,
            postKey: key, finishedAt: now };
    }
    function register(room, expectedRound, expectedHeroes, winner, event, now, elapsed, timer, lookup, postKey) {
        if (!room || room.mode !== "bestof3" || room.phase !== "combat" || ![1,2].includes(winner)) return;
        const logs = logsOf(room), a = room.p1CombatChoice?.nome, b = room.p2CombatChoice?.nome;
        if (logs.length !== expectedRound || logs.length >= 3 || !a || !b || a !== expectedHeroes[0] || b !== expectedHeroes[1]) return;
        const before = tally(room, logs, lookup);
        if (before.p1Score >= 2 || before.p2Score >= 2) return;
        logs.push({ round: logs.length + 1, p1Hero: a, p2Hero: b, winner, winnerName: name(room, winner),
            durationMs: elapsed, mapName: room.currentMap?.nome || null, statsId: event, statsRevision: 1, statsBaseWinner: 0 });
        const scores = tally(room, logs, lookup);
        if (scores.p1Score >= 2 || scores.p2Score >= 2) return finalized(room, logs, scores, lookup, postKey, now);
        return { ...room, ...scores, combatLogs: logs, p1CombatChoice: null, p2CombatChoice: null, currentMap: null, combatTimer: timer, startingPlayer: null };
    }
    function correct(room, expectedFingerprint, index, winner, event, now, lookup, postKey) {
        if (!room || room.mode !== "bestof3" || room.phase !== "combat" || ![1, 2].includes(winner) || fingerprint(room) !== expectedFingerprint) return;
        const logs = logsOf(room), log = logs[index];
        if (!log) return;
        const old = winnerOf(log, room);
        // A primeira correção de uma sala antiga reaproveita os contadores já gravados.
        logs[index] = { ...log, winner, winnerName: name(room, winner), statsId: log.statsId || event,
            statsRevision: (Number(log.statsRevision) || 0) + 1, statsBaseWinner: log.statsId ? Number(log.statsBaseWinner) || 0 : old };
        const scores = tally(room, logs, lookup);
        if (scores.p1Score >= 2 || scores.p2Score >= 2) return finalized(room, logs, scores, lookup, postKey, now);
        const next = { ...room, ...scores, combatLogs: logs };
        // Mudou quem venceu o último combate: a escolha de quem começa passa para o outro jogador.
        const timer = room.combatTimer, started = timer && (!timer.paused || timer.accumulatedMs > 0);
        if (index === logs.length - 1 && old !== winner && room.startingPlayer && !started) next.startingPlayer = null;
        // Não altera o duelo já revelado: a partida pode estar sendo jogada.
        // Antes da revelação, libera uma escolha que ficou inválida pela correção.
        if (!room.p1CombatChoice || !room.p2CombatChoice) {
            for (const role of [1,2]) {
                const field = "p" + role;
                if (next[field + "CombatChoice"] && next[field + "Used"].some(h => h.nome === next[field + "CombatChoice"].nome))
                    next[field + "CombatChoice"] = null;
            }
        }
        return next;
    }
    // Do 2º combate em diante, quem venceu o anterior decide quem começa.
    function starterChooser(room) {
        if (room?.mode !== "bestof3" || room.phase !== "combat") return 0;
        const logs = logsOf(room);
        return logs.length ? winnerOf(logs.at(-1), room) : 0;
    }
    function chooseStarter(room, expectedRound, role, starter) {
        if (!room || logsOf(room).length !== expectedRound || starterChooser(room) !== role || room.startingPlayer || ![1, 2].includes(starter)) return;
        return { ...room, startingPlayer: starter };
    }
    function early(room, expected, lookup, key, now) {
        if (!room || room.mode !== "bestof3" || room.phase !== "combat" || fingerprint(room) !== expected) return;
        const logs = logsOf(room), scores = tally(room, logs, lookup);
        return finalized(room, logs, scores, lookup, key, now, true);
    }
    // O marcador fica no mesmo nó das estatísticas do herói: uma repetição ou
    // revisão atrasada não duplica nem desfaz uma correção posterior.
    function applyHeroRevision(current, log, role, heroKey) {
        const hero = log["p" + role + "Hero"], opponent = log["p" + (3 - role) + "Hero"];
        const version = Number(log.statsRevision) || 0, id = log.statsId, winner = Number(log.winner);
        if (!id || !version || !hero || hero === "?" || ![1,2].includes(winner)) return;
        const node = current || { name: hero, wins: 0, losses: 0 };
        const previous = node.seriesResultsV1?.[id];
        if (previous && Number(previous.revision) >= version) return;
        const old = previous ? Number(previous.winner) : Number(log.statsBaseWinner) || 0;
        const verdict = w => w === role ? "wins" : w === 3 - role ? "losses" : null;
        const change = (rec, field, delta) => { if (field) rec[field] = Math.max(0, (Number(rec[field]) || 0) + delta); };
        if (old !== winner) {
            change(node, verdict(old), -1); change(node, verdict(winner), 1);
            if (opponent && opponent !== "?" && opponent !== hero) {
                node.vs ||= {};
                const k = heroKey(opponent), rec = node.vs[k] || { name: opponent, wins: 0, losses: 0 };
                change(rec, verdict(old), -1); change(rec, verdict(winner), 1);
                rec.name = opponent; node.vs[k] = rec;
            }
        }
        node.name = hero;
        node.seriesResultsV1 ||= {};
        node.seriesResultsV1[id] = { revision: version, winner };
        return node;
    }
    return { logsOf, winnerOf, fingerprint, tally, register, correct, early, applyHeroRevision, starterChooser, chooseStarter };
});
