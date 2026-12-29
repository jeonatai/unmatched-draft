// Resumo público de torneios concluídos. Não inclui contas, senhas ou escolhas privadas.
(function (root, factory) {
    const api = factory();
    if (typeof module === "object" && module.exports) module.exports = api;
    else root.TournamentSummaryData = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    const postId = code => "tvs_" + String(code).toLowerCase();
    function build(code, meta, schedule, matches, core, now = Date.now()) {
        if (!meta || meta.summaryVersion !== 1 || !meta.placements?.first) return null;
        const name = id => id && meta.players?.[id]?.name || "";
        const podium = ["first", "second", "third"].map((place, i) => ({
            place: i + 1, name: name(meta.placements[place])
        })).filter(p => p.name);
        const rounds = Object.entries(schedule || {}).sort(([a], [b]) => Number(a) - Number(b)).map(([round, pairs]) => ({
            round: Number(round), label: core.roundLabel(meta, round),
            matches: Object.values(pairs || {}).map(p => {
                const m = p.room && matches?.[p.room], spec = m?.spec || { ...p, round };
                const st = m ? core.matchState(spec, m) : null;
                const stage = core.feedStage(meta, spec) || (!p.b ? "Folga" : "");
                return { stage, a: name(p.a), b: name(p.b), winner: name(p.b ? st?.winner : p.a),
                    ...(p.b && !st?.winner && !st?.skipped ? { pending: true } : {}),
                    skipped: !!st?.skipped, map: spec.map?.nome || "",
                    fights: (st?.fights || []).map(f => ({ number: f.number, winner: name(f.winner),
                        heroA: f.heroes?.[spec.a] || "", heroB: f.heroes?.[spec.b] || "",
                        durationMs: Math.max(0, Number(f.durationMs) || 0) })) };
            })
        }));
        const history = meta.manualArchive ? Object.entries(meta.manualHistory || {}).sort(([a], [b]) => Number(a) - Number(b))
            .filter(([, matches]) => matches).map(([round, matches]) => ({
                round: Number(round), label: "Rodada " + round,
                matches: Object.values(matches).map(m => ({ a: name(m.a), b: name(m.b), winner: name(m.winner), fights: [] }))
            })) : rounds;
        return { kind: "tournament-summary", timestamp: Number(meta.finishedAt) || now,
            tournamentSummary: { code, title: meta.title, podium, rounds: history,
                ...(meta.manualFinish ? { manualFinish: true } : {}), ...(meta.manualArchive ? { manualArchive: true } : {}),
                participants: Object.values(meta.players).map(p => p.name) } };
    }
    function awards(posts, resolve = x => x) {
        const result = new Map();
        Object.values(posts || {}).filter(p => p?.kind === "tournament-summary").forEach(p => {
            const used = new Set();
            for (const entry of p.tournamentSummary?.podium || []) {
                const name = resolve(entry.name), place = Number(entry.place);
                if (!name || ![1, 2, 3].includes(place) || used.has(name)) continue;
                used.add(name);
                const row = result.get(name) || [0, 0, 0];
                row[place - 1]++; result.set(name, row);
            }
        });
        return result;
    }
    function awardTitles(posts, player, resolve = x => x) {
        const wanted = resolve(player), titles = [];
        Object.values(posts || {}).filter(p => p?.kind === "tournament-summary").forEach(p => {
            const s = p.tournamentSummary;
            const place = (s?.podium || []).find(entry => resolve(entry.name) === wanted && [1, 2, 3].includes(Number(entry.place)));
            if (place) titles.push({ place: Number(place.place), title: s.title, code: s.code, timestamp: p.timestamp || 0 });
        });
        return titles.sort((a, b) => b.timestamp - a.timestamp);
    }
    return { postId, build, awards, awardTitles };
});

