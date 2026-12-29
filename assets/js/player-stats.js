// Converte uma Melhor de 3 em resultados de combate apenas para as estatísticas.
// O feed original, seus comentários e o placar da série permanecem intactos.
;(function (root, factory) {
    const api = factory(root);
    if (typeof module === "object" && module.exports) module.exports = api;
    else root.PlayerStatsGames = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
    const canonicalHeroName = name => (typeof module === "object" && module.exports ? require("./catalog-releases.js") : root.CatalogReleases)?.canonicalHeroName(name) ?? name;
    const list = value => Array.isArray(value) ? value : Object.values(value || {});
    const norm = value => String(value || "").trim().replace(/\s+/g, " ").toLocaleLowerCase("pt-BR");

    function combatWinner(combat, participants) {
        if (!combat) return null;
        if (combat.winner === 1 || combat.winner === "1") return 0;
        if (combat.winner === 2 || combat.winner === "2") return 1;
        const name = norm(combat.winnerName);
        const names = participants.map(p => norm(p?.name));
        if (name && names[0] !== names[1]) {
            if (name === names[0]) return 0;
            if (name === names[1]) return 1;
        }
        if (combat.isDraw === true || name === "empate") return "draw";
        return null;
    }

    function seriesScore(participants) {
        for (const participant of participants) {
            const match = String(participant?.note || "").match(/^\s*(\d+)\s*[x×]\s*(\d+)(?:\s|$|\()/i);
            if (!match) continue;
            const score = [Number(match[1]), Number(match[2])];
            if (score.every(n => n >= 0 && n <= 2) && score[0] + score[1] > 0 && score[0] + score[1] <= 3) return score;
        }
        return null;
    }

    function expand(post) {
        if (!post || post.kind === "tournament-summary") return [];
        if (String(post.mode || "").trim().toLowerCase() !== "bestof3") return [post];
        const participants = list(post.participants);
        if (participants.length !== 2 || participants.some(p => !norm(p?.name))) return [];
        const combats = list(post.combats).filter(c => c && typeof c === "object");
        const outcomes = combats.map(c => combatWinner(c, participants));
        const score = seriesScore(participants);
        const known = [outcomes.filter(w => w === 0).length, outcomes.filter(w => w === 1).length];
        const unknownCount = outcomes.filter(w => w === null).length;
        const canUseScore = score && !outcomes.includes("draw") &&
            (!combats.length || score[0] + score[1] === combats.length) &&
            known[0] <= score[0] && known[1] <= score[1];
        const remaining = canUseScore ? [score[0] - known[0], score[1] - known[1]] : null;

        // Só atribui um resultado ao combate quando o placar permite identificá-lo.
        if (remaining && unknownCount && (remaining[0] === 0 || remaining[1] === 0)) {
            const side = remaining[0] ? 0 : 1;
            outcomes.forEach((winner, i) => { if (winner === null) outcomes[i] = side; });
        }

        function makeGame(combat, winner, round, inferred, usageOnly) {
            const result = winner === "draw" ? "draw" : winner === 0 || winner === 1 ? "decided" : "unknown";
            const heroes = combat ? [combat.p1Hero || "?", combat.p2Hero || "?"] : ["?", "?"];
            const winnerName = result === "decided" ? participants[winner].name : null;
            const log = combat ? { ...combat, winnerName } : null;
            return {
                ...post,
                mode: "single",
                participants: participants.map((p, i) => {
                    const copy = { ...p, hero: heroes[i], won: result === "decided" ? i === winner : null };
                    if (result === "draw") copy.note = "Empate";
                    else delete copy.note;
                    return copy;
                }),
                combats: log ? [log] : [],
                durationMs: combat ? Number(combat.durationMs) || 0 : 0,
                statSeries: true,
                statSeriesRound: round,
                statResult: result,
                statInferred: !!inferred,
                statUsageOnly: !!usageOnly
            };
        }

        // Quando o placar informa os totais mas não a ordem das vitórias, os
        // resultados são recuperados sem atribuí-los a heróis ou rodadas.
        const ambiguous = !!(remaining && unknownCount && remaining[0] && remaining[1]);
        const games = combats.map((combat, i) => {
            const round = Number(combat.round) > 0 ? Number(combat.round) : i + 1;
            return makeGame(combat, outcomes[i], round, false, ambiguous && outcomes[i] === null);
        });
        if (ambiguous) {
            remaining.forEach((count, side) => {
                for (let i = 0; i < count; i++) games.push(makeGame(null, side, null, true, false));
            });
        } else if (!combats.length && remaining) {
            remaining.forEach((count, side) => {
                for (let i = 0; i < count; i++) games.push(makeGame(null, side, null, true, false));
            });
        }
        return games;
    }

    return { canonicalHeroName, expand, combatWinner };
});

