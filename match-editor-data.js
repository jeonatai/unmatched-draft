(function (root) {
    "use strict";
    const list = value => Array.isArray(value) ? value : Object.values(value || {});
    const norm = value => String(value || "").trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
    const clean = value => String(value || "").trim();
    const teamOf = (p, i, post) => {
        const note = norm(p && p.note);
        if (/equipe\s*a\b/.test(note)) return 0;
        if (/equipe\s*b\b/.test(note)) return 1;
        if (Number.isInteger(p && p.team) && p.team >= 0 && p.team <= 1) return p.team;
        if (post.mode === "team") return i % 2;
        return i < 2 ? 0 : 1;
    };
    function formatOf(post) {
        const p = list(post.participants).filter(Boolean);
        if (post.mode === "bestof3") return "bestof3";
        if (["team", "manual-team", "2v2"].includes(post.mode) ||
            (p.length === 4 && (p.filter(x => x.won).length === 2 || p.some(x => /equipe [ab]/i.test(x.note || ""))))) return "team";
        return p.length > 2 ? "ffa" : "1v1";
    }
    function newDraft(format, timestamp) {
        const count = format === "team" ? 4 : 2;
        return {
            format, mode: format === "team" ? "manual-team" : format === "bestof3" ? "bestof3" : "manual-1v1",
            timestamp: timestamp || Date.now(), winner: "",
            players: Array.from({ length: count }, (_, i) => ({
                name: "", hero: "", team: format === "team" ? Math.floor(i / 2) : null, original: {}
            })),
            rounds: Array.from({ length: format === "bestof3" ? 3 : 1 }, () => ({
                heroes: ["", ""], winner: "", durationMs: 0, original: {}
            })),
            early: false, earlyCount: 2
        };
    }
    function fromPost(post) {
        const format = formatOf(post);
        const participants = list(post.participants).filter(Boolean).slice();
        const combats = list(post.combats).filter(Boolean);
        const minimum = format === "team" ? 4 : 2;
        while (participants.length < minimum) {
            const i = participants.length;
            const hero = format === "team" ? "" : (i === 0 ? combats[0]?.p1Hero : combats[0]?.p2Hero);
            participants.push({ name: "", hero: hero || "" });
        }
        const draft = newDraft(format, post.timestamp);
        draft.mode = post.mode || draft.mode;
        draft.players = participants.map((p, i) => ({
            name: clean(p.name), hero: clean(p.hero), team: format === "team" ? teamOf(p, i, post) : null, original: p
        }));
        const winnerIndex = participants.findIndex(p => p.won);
        const isDraw = participants.some(p => /empate/i.test(p.note || ""));
        draft.winner = winnerIndex < 0 ? (isDraw ? "draw" : "") : format === "team" ? String(draft.players[winnerIndex].team) : String(winnerIndex);
        if (format === "bestof3") {
            draft.rounds = Array.from({ length: 3 }, (_, i) => {
                const c = combats[i] || {};
                const idx = participants.findIndex(p => p.name === c.winnerName);
                const side = idx >= 0 ? idx : (c.winner === 1 ? 0 : c.winner === 2 ? 1 : "");
                return { heroes: combats[i] ? [clean(c.p1Hero || participants[0]?.hero), clean(c.p2Hero || participants[1]?.hero)] : ["", ""],
                    winner: side === "" ? "" : String(side), durationMs: Number(c.durationMs) || 0, original: c };
            });
            const a = draft.rounds.slice(0, combats.length).filter(r => r.winner === "0").length;
            const b = draft.rounds.slice(0, combats.length).filter(r => r.winner === "1").length;
            draft.early = combats.length > 0 && Math.max(a, b) < 2;
            draft.earlyCount = Math.max(1, Math.min(3, combats.length || 2));
        } else {
            const c = combats[0] || {};
            draft.rounds = [{ heroes: draft.players.map(p => p.hero), winner: draft.winner,
                durationMs: Number(post.durationMs ?? c.durationMs) || 0, original: c }];
        }
        return draft;
    }
    function activeRounds(draft) {
        if (draft.format !== "bestof3") return draft.rounds.slice(0, 1);
        const count = draft.early ? Number(draft.earlyCount) :
            (draft.rounds[0].winner !== "" && draft.rounds[1].winner !== "" &&
             draft.rounds[0].winner !== draft.rounds[1].winner ? 3 : 2);
        return draft.rounds.slice(0, count);
    }
    function validate(draft, heroes) {
        const players = draft.players;
        const expected = draft.format === "team" ? 4 : draft.format === "ffa" ? 3 : 2;
        if (players.length < expected || (draft.format !== "ffa" && players.length !== expected)) return "Confira a quantidade de jogadores.";
        const names = players.map(p => norm(p.name));
        if (names.some(n => !n)) return "Preencha o nome de todos os jogadores.";
        if (new Set(names).size !== names.length) return "Use um nome diferente para cada jogador.";
        const validHero = name => !!clean(name) && name !== "?" && (!heroes || heroes.has(name));
        const rounds = activeRounds(draft);
        if (draft.format === "bestof3") {
            if (rounds.some(r => r.heroes.length !== 2 || r.heroes.some(h => !validHero(h)))) return "Escolha os dois heróis de cada combate.";
            if (rounds.some(r => !["0", "1"].includes(r.winner))) return "Informe o vencedor de cada combate.";
            let a = 0, b = 0;
            for (let i = 0; i < rounds.length; i++) {
                if (rounds[i].winner === "0") a++; else b++;
                if (Math.max(a, b) === 2 && i !== rounds.length - 1) return "A série termina quando alguém chega a duas vitórias.";
            }
            if (!draft.early && Math.max(a, b) < 2) return "A Melhor de 3 precisa de duas vitórias.";
        } else {
            if (players.some(p => !validHero(p.hero))) return "Escolha o herói de cada jogador.";
            const allowed = draft.format === "team" ? ["0", "1", "draw"] : [...players.map((_, i) => String(i)), "draw"];
            if (!allowed.includes(draft.winner)) return "Escolha o vencedor ou empate.";
        }
        if (!Number.isFinite(draft.timestamp) || draft.timestamp <= 0) return "Informe uma data e hora válidas.";
        if (rounds.some(r => !Number.isFinite(r.durationMs) || r.durationMs < 0)) return "Informe tempos válidos.";
        return "";
    }
    function build(draft) {
        const rounds = activeRounds(draft);
        const isSeries = draft.format === "bestof3";
        const isTeam = draft.format === "team";
        const score = [0, 0];
        if (isSeries) rounds.forEach(r => { if (r.winner === "0" || r.winner === "1") score[Number(r.winner)]++; });
        const winner = isSeries ? (score[0] === score[1] ? "draw" : String(score[0] > score[1] ? 0 : 1)) : draft.winner;
        const players = draft.players.map((p, i) => {
            const result = { ...p.original, name: clean(p.name), hero: isSeries ? rounds[rounds.length - 1].heroes[i] : p.hero,
                colorClass: p.original?.colorClass || "player-" + (i + 1),
                won: winner !== "draw" && (isTeam ? String(p.team) === winner : String(i) === winner) };
            if (isSeries) result.note = score[0] + " x " + score[1] + (winner === "draw" ? " (Empate)" : "");
            else if (isTeam) result.note = "Equipe " + (p.team === 0 ? "A" : "B") + (winner === "draw" ? " (Empate)" : "");
            else if (winner === "draw") result.note = "Empate";
            else if (/empate|equipe [ab]/i.test(result.note || "")) delete result.note;
            return result;
        });
        const combats = rounds.map((r, i) => {
            const c = { ...r.original, round: i + 1, durationMs: r.durationMs };
            if (isSeries) {
                c.p1Hero = r.heroes[0]; c.p2Hero = r.heroes[1]; c.winnerName = players[Number(r.winner)].name;
            } else if (isTeam) {
                c.p1Hero = draft.players.filter(p => p.team === 0).map(p => p.hero).join(" & ");
                c.p2Hero = draft.players.filter(p => p.team === 1).map(p => p.hero).join(" & ");
                c.winnerName = winner === "draw" ? null : "Equipe " + (winner === "0" ? "A" : "B");
            } else {
                if (players.length === 2) { c.p1Hero = players[0].hero; c.p2Hero = players[1].hero; }
                c.winnerName = winner === "draw" ? null : players[Number(winner)].name;
            }
            return c;
        });
        return { participants: players, mode: draft.mode, combats,
            durationMs: rounds.reduce((sum, r) => sum + r.durationMs, 0), timestamp: draft.timestamp };
    }
    const api = { list, norm, formatOf, newDraft, fromPost, activeRounds, validate, build };
    root.MatchData = api;
    if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
