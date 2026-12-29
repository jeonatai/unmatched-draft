(async function () {
    const root = document.getElementById("summary-content");
    const code = (new URLSearchParams(location.search).get("t") || "").toLowerCase();
    const el = (tag, cls, text) => {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text != null) node.textContent = text;
        return node;
    };
    if (!/^[a-z0-9]{8,12}$/.test(code)) { root.replaceChildren(el("p", "", "Código de torneio inválido.")); return; }
    try {
        const [snapshot, aliasSnap] = await Promise.all([
            db.ref("posts/" + TournamentSummaryData.postId(code)).get(),
            db.ref("playerRankingHidden/__aliasesV1").get().catch(() => null)
        ]);
        const post = snapshot.val(), data = post?.tournamentSummary;
        if (post?.kind !== "tournament-summary" || !data) { root.replaceChildren(el("p", "", "Resumo não encontrado.")); return; }
        const aliases = aliasSnap?.val() || {}, name = n => PlayerIdentity.resolve(n, aliases);
        root.replaceChildren(el("p", "summary-eyebrow", "🏆 Resumo de torneio"), el("h1", "", data.title));
        if (post.timestamp) root.append(el("p", "", new Date(post.timestamp).toLocaleString("pt-BR")));
        if (data.manualArchive) root.append(el("p", "", "Registro manual de torneio já realizado. Não gera novos resultados individuais."));
        else if (data.manualFinish) root.append(el("p", "", "Encerrado manualmente pelo administrador. Os confrontos originalmente registrados foram preservados."));
        root.append(el("h2", "", "Pódio"));
        const podium = el("div", "podium"), medals = ["🥇", "🥈", "🥉"];
        (data.podium || []).forEach(p => {
            const card = el("div", "place place-" + p.place);
            card.append(el("small", "", (medals[p.place - 1] || "") + " " + p.place + "º lugar"), el("b", "", name(p.name)));
            podium.append(card);
        });
        root.append(podium);
        if (data.participants?.length) root.append(el("h2", "", "Participantes"), el("p", "", data.participants.map(name).join(" · ")));
        root.append(el("h2", "", "Histórico do torneio"));
        if (!data.rounds?.length) root.append(el("p", "", "Nenhum confronto registrado."));
        (data.rounds || []).forEach(round => {
            const section = el("details");
            section.open = true; section.append(el("summary", "", round.label || "Rodada " + round.round));
            (round.matches || []).forEach(match => {
                const card = el("div", "match");
                if (match.stage) card.append(el("small", "summary-eyebrow", match.stage));
                card.append(el("b", "", name(match.a) + (match.b ? " × " + name(match.b) : " · Folga")));
                if (match.winner) card.append(el("div", "", "🏆 " + name(match.winner)));
                if (match.pending) card.append(el("div", "", "Sem resultado registrado."));
                if (match.skipped) card.append(el("div", "", "Confronto pulado pelo administrador."));
                if (match.map) card.append(el("div", "fight", "🗺️ " + match.map));
                (match.fights || []).forEach(f => {
                    const duration = Math.floor((Number(f.durationMs) || 0) / 1000);
                    const time = Math.floor(duration / 60) + ":" + String(duration % 60).padStart(2, "0");
                    card.append(el("div", "fight", "Combate " + f.number + " · " + (f.heroA || "?") + " × " +
                        (f.heroB || "?") + (f.winner ? " · 🏆 " + name(f.winner) : "") + (duration ? " · " + time : "")));
                });
                section.append(card);
            });
            root.append(section);
        });
    } catch (error) { root.replaceChildren(el("p", "", "Não foi possível carregar o resumo. Verifique a conexão.")); }
})();

