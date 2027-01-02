/* Interface de torneios com Firebase Auth e Realtime Database. */
(function () {
    "use strict";
    const $ = id => document.getElementById(id);
    const dialog = $("tournament-dialog"), content = $("t-content"), title = $("t-title"), notice = $("t-notice");
    const C = window.TournamentCore, F = window.TournamentFirebase, Sim = window.TournamentSimulation, U = window.TournamentMatchUtils;
    if (F.configureMaps && typeof MAPAS_TODOS !== "undefined") F.configureMaps(MAPAS_TODOS);
    const state = { screen: "", code: "", pid: "", room: "", entryCode: "", admin: false, last: "", pairRows: [], sim: null };
    let busy = false, poll = null, tick = null, livePoll = null, liveBusy = false, adminRefreshing = false, lastAdminFetch = 0;
    let unwatch = null, pendingWatch = null;
    let deleteTarget = null, deletingTournament = false;
    const heroes = () => PERSONAGENS.map(h => h.nome);
    const el = (tag, cls = "", text = "") => {
        const n = document.createElement(tag); if (cls) n.className = cls; if (text !== "") n.textContent = text; return n;
    };
    function button(text, fn, cls = "t-secondary") {
        const b = el("button", cls, text); b.type = "button"; b.addEventListener("click", fn); return b;
    }
    function input(type, value = "", placeholder = "") {
        const n = el("input", "t-input"); n.type = type; n.value = value; n.placeholder = placeholder; return n;
    }
    function field(label, control) { const n = el("label", "t-field"); n.append(el("span", "", label), control); return n; }
    function option(value, label) { const n = el("option", "", label); n.value = value; return n; }
    function select(options, value) {
        const n = el("select", "t-input"); options.forEach(([v, l]) => n.append(option(v, l))); if (value != null) n.value = value; return n;
    }
    function actions(...items) { const n = el("div", "t-actions"); n.append(...items); return n; }
    function card(heading) { const n = el("section", "t-card t-stack"); if (heading) n.append(el("h3", "", heading)); return n; }
    function help(text) { return el("p", "t-help", text); }
    function podiumCard(meta, places) {
        const c = card("Pódio do torneio"), podium = el("div", "t-podium");
        for (const [rank, key, medal, caption] of [[2, "second", "🥈", "Vice-campeão"], [1, "first", "🏆", "Campeão"], [3, "third", "🥉", "3º lugar"]]) {
            if (!places?.[key]) continue;
            const item = el("div", "t-podium-place t-podium-" + rank);
            item.append(el("span", "t-podium-medal", medal), el("strong", "t-podium-name", name(meta, places[key])),
                el("span", "t-podium-caption", caption),
                el("div", "t-podium-step", rank + "º")); podium.append(item);
        }
        c.append(podium); return c;
    }
    function heroForKey(meta, key) { return key && key !== "-" ? meta.eligible?.[Number(String(key).slice(1))] || "Herói" : "Sem escolha"; }
    function draftSummary(meta, draft) {
        const c = card("Escolha de heróis · Semifinais"), pub = draft?.public;
        if (!pub) return c;
        c.append(help("Prioridade por pontos, depois menos confrontos perdidos. Empates restantes são decididos por moeda."));
        (pub.order || []).forEach((id, i) => {
            const seed = pub.seeds?.[id] || {}, picked = pub.picks?.[id];
            c.append(help((i + 1) + "º · " + name(meta, id) + " · " + (seed.points || 0) + " pts · " + (seed.losses || 0) + " derrotas · " +
                (picked ? heroForKey(meta, picked) : "Aguardando escolha")));
        });
        const coins = Object.values(pub.coins || {});
        if (coins.length) c.append(help("Desempate por moeda · " + coins.map(x => name(meta, x.chosen) + " (" + Object.values(x.flips || {}).join(", ") + ")").join(" · ")));
        return c;
    }
    function downloadJson(data, filename) {
        const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
        const a = el("a"); a.href = url; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    function screen(name, label) {
        if (state.screen !== name) { stopWatching(); if (content) content.scrollTop = 0; }
        state.screen = name; state.last = ""; title.textContent = label; content.replaceChildren(); message("");
    }
    function message(text) { notice.textContent = text || ""; notice.hidden = !text; }
    function friendly(e) {
        const code = String(e?.code || "");
        if (/auth\/(invalid-credential|wrong-password|user-not-found)/.test(code)) return "Nome ou senha incorretos.";
        if (/auth\/(operation-not-allowed|configuration-not-found)/.test(code)) return "Ative E-mail/senha no Firebase Authentication.";
        if (/auth\/too-many-requests/.test(code)) return "Muitas tentativas. Aguarde um pouco.";
        if (/permission.?denied/i.test(code + " " + e?.message)) return "Acesso negado. Confira as regras do Firebase e a conta de acesso.";
        if (/auth\/network-request-failed/.test(code)) return "Sem conexão com o Firebase.";
        return e?.message || "Não foi possível concluir a ação.";
    }
    async function run(fn) {
        if (busy) return; busy = true; dialog.setAttribute("aria-busy", "true"); message("");
        try { await fn(); } catch (e) { message(friendly(e)); }
        finally { busy = false; dialog.removeAttribute("aria-busy"); }
    }
    function dateText(ms) { return new Date(ms).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }); }
    function localDate(ms) {
        const d = new Date(ms), pad = n => String(n).padStart(2, "0");
        return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes());
    }
    function duration(ms) {
        const s = Math.max(0, Math.floor((Number(ms) || 0) / 1000)), pad = n => String(n).padStart(2, "0");
        return (s >= 3600 ? pad(Math.floor(s / 3600)) + ":" : "") + pad(Math.floor(s / 60) % 60) + ":" + pad(s % 60);
    }
    const phaseLabel = phase => ({ ready: "Pronto para iniciar", save: "Salvando personagens", ban: "Banimentos",
        final: "Escolhendo segundo personagem", choose: "Escolha de personagem", starting: "Preparando combate",
        playing: "Em combate", finished: "Finalizado" })[phase] || phase;
    const name = (meta, id) => meta.players?.[id]?.name || "Jogador";
    function menu() {
        state.entryCode = "";
        screen("menu", "Torneios");
        content.append(help("Crie um torneio ou retome um dos torneios abertos."),
            actions(button("Criar torneio", () => requireAdmin(createForm), ""),
                button("Entrar com código", joinForm), button("Testar com NPCs", () => requireAdmin(testForm))));
        const open = card("Torneios abertos"), list = el("div", "t-open-list");
        open.append(list); content.append(open);
        const recovery = card("Recuperação de torneios"), recoveryList = el("div", "t-open-list");
        recovery.append(help("Administradores podem reabrir torneios cancelados ou encerrar torneios com o pódio real sem apagar o histórico."), recoveryList,
            actions(button("Localizar torneio pelo código", joinForm))); content.append(recovery);
        if (F.list && F.adminUser) Promise.all([F.list(), F.adminUser()]).then(([index, admin]) => {
            if (!admin || state.screen !== "menu") return;
            Object.values(index).filter(t => t.status === "cancelled").sort((a, b) => b.date - a.date).forEach(t =>
                recoveryList.append(button(t.title + " · Cancelado · " + t.code.toUpperCase(), () => run(() => openLobby(t.code)))));
        }).catch(() => {});
        if (F.list) F.list().then(index => {
            if (state.screen !== "menu") return;
            const entries = Object.values(index).filter(t => ["setup", "running"].includes(t.status))
                .sort((a, b) => Number(isRemembered(b.code)) - Number(isRemembered(a.code)) || b.date - a.date);
            if (!entries.length) list.append(help("Nenhum torneio aberto no momento."));
            entries.forEach(t => list.append(button(t.title + " · " + t.code.toUpperCase(), () => run(() => openLobby(t.code)))));
        }).catch(() => { if (state.screen === "menu") list.append(help("Não foi possível carregar a lista. Você ainda pode entrar pelo código.")); });
    }
    function isRemembered(code) { try { return !!localStorage.getItem("unmatched_tournament_seen_" + code); } catch (_) { return false; } }
    function remember(code) { try { localStorage.setItem("unmatched_tournament_seen_" + code, "1"); } catch (_) {} }
    function requireAdmin(next) {
        run(async () => {
            if (await F.adminUser()) { await next(); return; }
            adminLogin(next);
        });
    }
    function adminLogin(next) {
        screen("adminLogin", "Acesso de administrador");
        const form = el("form", "t-form"), email = input("email", "", "E-mail da conta autorizada"), pass = input("password");
        email.required = pass.required = true; email.autocomplete = "username"; pass.autocomplete = "current-password";
        const submit = el("button", "", "Entrar como administrador"); submit.type = "submit";
        form.append(help("Use a conta de administrador cadastrada no Firebase Authentication."),
            field("E-mail", email), field("Senha do administrador", pass), actions(submit, button("Voltar", menu)));
        form.addEventListener("submit", e => { e.preventDefault(); run(async () => {
            await F.adminLogin(email.value, pass.value); pass.value = ""; await next();
        }); });
        content.append(form); email.focus();
    }
    async function releaseBoxesForm() {
        screen("releaseBoxes", "Liberar caixas");
        const catalog = window.CatalogReleases;
        if (!catalog) { content.append(help("O catálogo não foi carregado. Atualize a página.")); return; }
        const loading = help("Consultando disponibilidade das caixas…"); content.append(loading);
        let records;
        try { records = await F.listCatalogReleases(); }
        catch (e) {
            loading.textContent = friendly(e);
            const link = el("a", "t-secondary", "Configurar regras do Firebase");
            link.href = "tournament-setup.html"; link.target = "_blank"; link.rel = "noopener";
            content.append(actions(link, button("Tentar novamente", () => run(releaseBoxesForm))));
            return;
        }
        if (state.screen !== "releaseBoxes") return;
        window.applyCatalogReleases?.(records);
        content.replaceChildren(help("A liberação é permanente e sincronizada em todos os aparelhos. Os heróis e mapas entram no catálogo de novas partidas e torneios."));
        for (const box of catalog.pending) {
            const current = records[box.id], panel = card();
            const header = el("div", "t-release-header"), cover = el("img", "t-release-cover");
            cover.src = box.img; cover.alt = box.nome; cover.loading = "lazy"; cover.referrerPolicy = "no-referrer";
            const desc = el("div", "t-stack");
            desc.append(el("h3", "", box.nome), el("span", current ? "t-release-status released" : "t-release-status", current ? "Disponível" : "Indisponível"),
                help(box.heroes.length + " heróis · " + box.maps.length + " mapas"));
            header.append(cover, desc); panel.append(header, help(box.herois.join(" · ")));
            const mapSizes = [["geral", "Somente sorteio geral"], ["grande", "Grande (também em equipe)"], ["pequena", "Pequeno"]];
            const map1 = select(mapSizes, current?.map1 || "geral"), map2 = select(mapSizes, current?.map2 || "geral");
            map1.disabled = map2.disabled = !!current;
            panel.append(field(box.maps[0].nome, map1), field(box.maps[1].nome, map2));
            if (!current) {
                panel.append(help("Como o tamanho dos mapas não foi informado, confirme se são grandes para incluí-los no sorteio de equipes."),
                    actions(button("Liberar " + box.nome, () => run(async () => {
                        if (!window.confirm("Liberar " + box.nome + " para todos os jogadores?")) return;
                        const updated = await F.releaseCatalogBox(box.id, map1.value, map2.value);
                        window.applyCatalogReleases?.(updated);
                        await releaseBoxesForm();
                        message(box.nome + " liberada com sucesso.");
                    }), "")));
            } else panel.append(help("Liberada em " + dateText(current.releasedAt)));
            content.append(panel);
        }
        content.append(actions(button("Voltar às ferramentas", () => dialog.close())));
    }
    function placementFields(meta, initial = {}) {
        const opts = [["", "Selecione"], ...Object.entries(meta.players).map(([id, p]) => [id, p.name])];
        const first = select(opts, initial.first || ""), second = select(opts, initial.second || "");
        const third = select([["", "Não informado / sem disputa"], ...opts.slice(1)], initial.third || "");
        first.required = second.required = true;
        return { nodes: [field("Campeão (1º lugar)", first), field("Vice-campeão (2º lugar)", second),
            ...(Object.keys(meta.players).length >= 3 ? [field("3º lugar (opcional)", third)] : [])],
            read: () => ({ first: first.value, second: second.value, third: third.value || null }) };
    }
    function manualTournamentForm() {
        screen("manualTournament", "Adicionar torneio manualmente");
        const form = el("form", "t-form"), nameInput = input("text"), date = input("datetime-local", localDate(Date.now()));
        const names = el("textarea", "t-input"); names.rows = 6; names.placeholder = "Um nome por linha";
        nameInput.maxLength = 80; nameInput.required = date.required = names.required = true;
        const system = select([["single", "Eliminação normal"], ["double", "Dupla eliminação"], ["swiss", "Sistema suíço"]]);
        const next = el("button", "", "Continuar"); next.type = "submit";
        form.append(help("Registre um torneio já realizado no histórico e no pódio, sem criar novas partidas ou alterar estatísticas individuais."),
            field("Nome do torneio", nameInput), field("Data de realização", date), field("Sistema", system),
            field("Participantes (2 a 32, um por linha)", names), actions(next, button("Voltar", menu)));
        form.addEventListener("submit", e => { e.preventDefault(); run(async () => {
            const list = names.value.split(/\r?\n/).map(x => x.trim().replace(/\s+/g, " ")).filter(Boolean);
            C.assert(list.length >= 2 && list.length <= 32 && list.every(x => x.length <= 40 && !/[<>\u0000-\u001f]/.test(x)) &&
                new Set(list.map(C.norm)).size === list.length, "Informe de 2 a 32 nomes diferentes.");
            const data = { title: nameInput.value.trim(), date: new Date(date.value).getTime(), names: list, elimination: system.value, code: C.code() };
            C.assert(data.title && data.title.length <= 80 && Number.isSafeInteger(data.date) && data.date > 0 && data.date <= Date.now(), "Informe título e data válidos.");
            manualTournamentResults(data);
        }); });
        content.append(form);
    }
    function manualTournamentResults(data) {
        screen("manualTournamentResults", "Resultados do torneio");
        const meta = { players: Object.fromEntries(data.names.map((name, i) => ["p" + i, { name }])) };
        const places = placementFields(meta), form = el("form", "t-form"), history = el("div", "t-stack"), items = [];
        const opts = [["", "Selecione"], ...Object.entries(meta.players).map(([id, p]) => [id, p.name])];
        function add() {
            const row = card("Confronto"), round = input("number", "1"), a = select(opts, ""), b = select(opts, ""), winner = select(opts, "");
            round.min = "1"; round.max = "64"; round.required = a.required = b.required = winner.required = true;
            const item = { round, a, b, winner }; items.push(item);
            row.append(field("Rodada", round), field("Jogador 1", a), field("Jogador 2", b), field("Vencedor", winner),
                actions(button("Remover confronto", () => { items.splice(items.indexOf(item), 1); row.remove(); })));
            history.append(row);
        }
        const submit = el("button", "", "Publicar torneio"); submit.type = "submit";
        form.append(help(data.title + " · " + dateText(data.date)), ...places.nodes,
            help("Histórico opcional: registre somente os confrontos e vencedores que você conhece."),
            history, actions(button("Adicionar confronto", add)), actions(submit, button("Voltar", manualTournamentForm)));
        form.addEventListener("submit", e => { e.preventDefault(); run(async () => {
            const placements = C.manualPlacements(meta, places.read());
            const fights = items.map(x => ({ round: Number(x.round.value), a: x.a.value, b: x.b.value, winner: x.winner.value }));
            C.manualArchive({ ...data, placements, history: fights }, "preview");
            if (!window.confirm("Publicar o torneio e seu pódio? Nenhuma partida individual será criada.")) return;
            const code = await F.createManual({ ...data, placements, history: fights });
            await openLobby(code); message("Torneio registrado com sucesso.");
        }); });
        content.append(form);
    }
    function manualFinishForm(b) {
        screen("manualFinish", "Finalizar manualmente");
        const form = el("form", "t-form"), places = placementFields(b.meta, b.meta.placements || {}), decisions = [];
        const submit = el("button", "", "Confirmar encerramento"); submit.type = "submit";
        form.append(help("Informe o pódio real de " + b.meta.title + ". As rodadas, salas, sorteios e resultados existentes serão mantidos. Confrontos sem resultado conhecido ficam pendentes."),
            ...places.nodes);
        const pending = el("details", "t-card t-stack"); pending.append(el("summary", "", "Registrar vencedores de confrontos pendentes (opcional)"));
        for (const [round, pairs] of Object.entries(b.schedule || {})) for (const p of Object.values(pairs || {})) {
            const m = b.matches?.[p.room]; if (!m?.spec || C.matchState(m.spec, m).phase === "finished") continue;
            const choice = select([["", "Sem resultado registrado"], [p.a, name(b.meta, p.a)], [p.b, name(b.meta, p.b)]], "");
            pending.append(field(C.roundLabel(b.meta, round) + " · " + name(b.meta, p.a) + " × " + name(b.meta, p.b), choice));
            decisions.push({ room: p.room, choice });
        }
        if (decisions.length) form.append(pending);
        form.append(actions(submit, button("Voltar", () => run(() => adminPanel()))));
        form.addEventListener("submit", e => { e.preventDefault(); run(async () => {
            const result = C.manualPlacements(b.meta, places.read());
            if (!window.confirm("Encerrar este torneio com o pódio informado? Os confrontos deixarão de aceitar novos resultados.")) return;
            await F.finishManual(b.code, result, decisions.filter(x => x.choice.value).map(x => ({ room: x.room, winner: x.choice.value }))); await adminPanel(); message("Pódio publicado. Histórico preservado.");
        }); });
        content.append(form);
    }
    function joinForm() {
        screen("join", "Entrar no torneio");
        const code = input("text", "", "Código de 8 caracteres"); code.maxLength = 8; code.required = true;
        const form = el("form", "t-form"), submit = el("button", "", "Continuar"); submit.type = "submit";
        form.append(field("Código do torneio", code), actions(submit, button("Voltar", menu)));
        form.addEventListener("submit", e => { e.preventDefault(); run(() => openLobby(code.value)); }); content.append(form);
    }
    const semiOptions = () => [["inherit", "Usar o formato geral"], ["bestof3ban", "Melhor de 3 · 4 personagens · com banimento"],
        ["single4ban", "1v1 · 4 personagens · com banimento"], ["single4", "1v1 · 4 personagens · sem banimento"]];
    function semiLabel(value) { return semiOptions().find(([v]) => v === (value || "inherit"))?.[1] || "Formato geral"; }
    const playoffOptions = () => [["inherit", "Seguir o sorteio geral"], ["round", "Sortear novamente na final e no 3º lugar"],
        ["semifinal", "Manter os 4 heróis da semifinal"]];
    function playoffLabel(value) { return playoffOptions().find(([v]) => v === (value || "inherit"))?.[1] || "Sorteio geral"; }
    function formatFields(initialCount = 4) {
        const format = select([["single2", "1v1 · 2 personagens por jogador"], ["single4", "1v1 · 4 personagens por jogador"],
            ["bestof3", "Melhor de 3 · 4 personagens por jogador"]], "single2");
        const ban = input("checkbox"); ban.checked = false; ban.disabled = true;
        const toggle = el("label", "t-check"); toggle.append(ban, el("span", "", "Com banimento"));
        const update = () => { ban.disabled = format.value === "single2"; ban.checked = format.value === "bestof3"; };
        format.addEventListener("change", update);
        const system = select([["single", "Eliminação normal"], ["double", "Dupla eliminação"], ["swiss", "Sistema suíço"]], "single");
        const rounds = input("number", "6"); rounds.min = "1";
        function updateCount(n) { rounds.max = String(C.maxSwissRounds || 32); rounds.value = String(Math.min(6, C.maxSwissRounds || 32)); }
        updateCount(initialCount);
        const roundsField = field("Rodadas suíças", rounds); roundsField.hidden = true;
        const playoffHelp = help("Com 4 ou mais jogadores, os quatro melhores vão às semifinais. O sorteio evita reencontros até esgotar os adversários possíveis. Empates na última vaga são decididos pelo administrador.");
        roundsField.append(playoffHelp);
        system.addEventListener("change", () => { roundsField.hidden = system.value !== "swiss"; });
        const heroMode = select([["round", "Novo sorteio por rodada"], ["fixed", "Personagens fixos até o fim"]], "round");
        const rhythm = select([["parallel", "Simultâneos"], ["sequential", "Um confronto por vez"]], "parallel");
        const semifinal = select(semiOptions(), "inherit");
        const playoff = select(playoffOptions(), "inherit");
        const read = () => ({ mode: format.value === "bestof3" ? "bestof3" : "single",
            poolSize: format.value === "single2" ? 2 : 4, ban: ban.checked && !ban.disabled,
            semifinalFormat: semifinal.value, playoffHeroMode: playoff.value, elimination: system.value, swissRounds: Number(rounds.value), heroMode: heroMode.value, roundExecution: rhythm.value });
        const advanced = el("details", "t-advanced"), extra = el("div", "t-stack");
        advanced.append(el("summary", "", "Opções avançadas"), extra);
        extra.append(field("Formato das semifinais", semifinal), help("A final e as demais rodadas usam o formato geral."),
            field("Sorteio da final e do 3º lugar", playoff), help("As opções de playoff usam quatro heróis por jogador na semifinal."),
            field("Sorteio de personagens", heroMode), field("Início dos confrontos", rhythm));
        return { nodes: [field("Formato dos confrontos", format), toggle, field("Sistema do torneio", system), roundsField, advanced], read, updateCount,
            onChange: fn => { format.addEventListener("change", fn); semifinal.addEventListener("change", fn); playoff.addEventListener("change", fn); } };
    }
    function heroPicker(formats, count) {
        const selected = new Set(heroes()), group = el("details", "t-card t-picker"), grid = el("div", "t-hero-grid");
        group.append(el("summary", "", "Personagens disponíveis · editar seleção"));
        const search = input("search", "", "Pesquisar personagem"), info = help("");
        function capacity() { const f = formats.read(); return C.tournamentCapacity(heroes().length, Number(count.value), f.poolSize, heroes().length - selected.size, f.semifinalFormat, f.playoffHeroMode); }
        function update() {
            const c = capacity(), excluded = heroes().length - selected.size;
            info.textContent = "São necessários " + c.required + " personagens sem repetição. Disponíveis: " + c.available +
                " · Excluídos: " + excluded + " de " + c.maxExcluded + " permitidos." +
                (c.valid ? "" : " Reduza os jogadores ou escolha um formato com menos personagens.");
            grid.querySelectorAll("input").forEach(n => { n.disabled = n.checked && selected.size <= c.required; });
        }
        function draw() {
            grid.replaceChildren();
            PERSONAGENS.filter(h => C.norm(h.nome).includes(C.norm(search.value))).forEach(h => {
                const label = el("label", "t-hero-label"), check = input("checkbox"); check.className = "";
                check.checked = selected.has(h.nome);
                check.addEventListener("change", () => { if (check.checked) selected.add(h.nome); else selected.delete(h.nome); update(); });
                const img = el("img"); if (window.setThumb) window.setThumb(img, h.img, 160); else img.src = h.img; img.alt = ""; img.loading = "lazy";
                label.append(check, img, el("span", "", h.nome)); grid.append(label);
            }); update();
        }
        search.addEventListener("input", draw); count.addEventListener("change", update); formats.onChange(update);
        group.append(info, search, actions(button("Marcar todos", () => { heroes().forEach(h => selected.add(h)); draw(); })), grid);
        draw();
        return { group, excluded: () => heroes().filter(h => !selected.has(h)), valid: () => capacity().valid };
    }
    function createForm() {
        screen("create", "Criar torneio");
        const form = el("form", "t-form"), nameInput = input("text", "", "Nome do torneio"), date = input("datetime-local", localDate(Date.now() + 86400000));
        nameInput.required = date.required = true; nameInput.maxLength = 80;
        const formats = formatFields(8), count = select(Array.from({ length: 31 }, (_, i) => [String(i + 2), (i + 2) + " jogadores"]), "8");
        const names = el("div", "t-stack"), values = [];
        function namesForm() {
            names.replaceChildren();
            for (let i = 0; i < Number(count.value); i++) {
                const n = input("text", values[i] || "", "Nome do jogador " + (i + 1)); n.required = true; n.maxLength = 40;
                n.addEventListener("input", () => { values[i] = n.value; }); names.append(field("Jogador " + (i + 1), n));
            }
        }
        count.addEventListener("change", () => { namesForm(); formats.updateCount(Number(count.value)); }); namesForm();
        const picker = heroPicker(formats, count);
        const submit = el("button", "", "Criar torneio"); submit.type = "submit";
        form.append(field("Nome do torneio", nameInput), field("Data e horário", date),
            field("Quantidade de jogadores", count), names, ...formats.nodes, picker.group, actions(submit, button("Voltar", menu)));
        form.addEventListener("submit", e => { e.preventDefault(); run(async () => {
            C.assert(picker.valid(), "Personagens insuficientes para esta configuração.");
            const code = await F.create({ title: nameInput.value, date: new Date(date.value).getTime(), ...formats.read(),
                names: values.slice(0, Number(count.value)), excluded: picker.excluded() }, heroes());
            try { await F.autoPair(code); } catch (e) { await openLobby(code); message(friendly(e)); return; }
            await openLobby(code); message("Torneio criado. A primeira rodada já está preparada.");
        }); }); content.append(form);
    }
    async function openLobby(raw) {
        const code = F.cleanCode(raw); await F.checkRules();
        const meta = await F.meta(code); C.assert(meta, "Torneio não encontrado.");
        remember(code); if (F.resumePlayer) await F.resumePlayer(code);
        state.code = code; state.pid = ""; state.admin = false; screen("lobby", meta.title);
        await refreshLobby(true); startPolling();
    }
    async function lobbyData() {
        const code = state.code;
        const [meta, members, drawn, identity, admin] = await Promise.all([
            F.meta(code), F.members(code), F.drawn(code), F.playerIdentity(code), F.adminUser()]);
        C.assert(meta, "Torneio não encontrado.");
        const own = identity?.pid || "", isAdmin = !!admin && meta.ownerUid === admin.uid;
        const assignment = own ? await F.read("player", code, "assignments/" + own) : null;
        const poolRound = assignment?.poolRound || (meta.heroMode === "fixed" ? "1" : (assignment?.round || (meta.status === "setup" ? "1" : "")));
        const pool = own && poolRound && drawn[poolRound]?.[own] ?
            await F.read("player", code, "pools/" + poolRound + "/" + own) : [];
        const liveMatches = meta.elimination === "swiss" ? await F.liveMatches(code) : {};
        let semifinal = null;
        if (meta.semifinalDraftVersion) {
            try { semifinal = await F.semifinalView(code, own); }
            catch (e) { semifinal = { error: friendly(e) }; }
        }
        return { meta, members, drawn, own, isAdmin, assignment, poolRound, pool: pool || [], liveMatches, semifinal };
    }
    async function refreshLobby(force) {
        const code = state.code, v = await lobbyData();
        if (state.screen !== "lobby" || state.code !== code) return;
        const signature = JSON.stringify(v);
        if (!force && signature === state.last) return;
        state.last = signature; state.pid = v.own; state.admin = v.isAdmin; renderLobby(v);
    }
    function renderLobby(v) {
        const { meta, members, drawn, own, isAdmin, assignment, poolRound, pool, liveMatches, semifinal } = v;
        title.textContent = meta.title; content.replaceChildren();
        const c = card(), status = ({ setup: "Preparação", running: "Em andamento", finished: "Finalizado", cancelled: "Cancelado" })[meta.status];
        c.append(el("div", "t-title-row", status + " · Código " + state.code.toUpperCase()),
            help(dateText(meta.date) + " · " + (meta.mode === "bestof3" ? "Melhor de 3" : "1v1") +
                " · " + meta.poolSize + " personagens · " + (meta.ban ? "Com banimento" : "Sem banimento")),
            help("Semifinais: " + semiLabel(meta.semifinalFormat)),
            help("Final e 3º lugar · " + playoffLabel(meta.playoffHeroMode)),
            actions(button("Copiar convite", copyInvite), button("Voltar ao menu", menu)));
        if (isAdmin) c.append(actions(button("Painel do administrador", () => run(() => adminPanel()))));
        else c.append(actions(button("Acesso de administrador", () => adminLogin(() => openLobby(state.code)))));
        if (meta.manualFinish) c.append(help(meta.manualArchive ? "Registro manual de torneio realizado." : "Torneio encerrado manualmente; os resultados existentes foram preservados."));
        if (meta.status === "finished" && meta.placements?.first) {
            const link = el("a", "t-secondary", "Ver resumo e histórico"); link.href = "tournament-summary.html?t=" + encodeURIComponent(state.code);
            c.append(link);
        }
        content.append(c);
        const roster = card("Jogadores");
        Object.entries(meta.players).forEach(([id, p]) => {
            const row = el("div", "t-roster-item");
            if (meta.status === "finished" || meta.status === "cancelled") row.append(el("span", "", p.name));
            else row.append(button(p.name + (id === own ? " · você" : ""), () => playerLoginForm(id, p, !!members[id])),
                el("small", "", (members[id] ? "Cadastrado" : "Aguardando senha") +
                    (drawn[poolRound || 1]?.[id] ? " · Sorteou" : "")));
            roster.append(row);
        }); content.append(roster);
        if (own && ["setup", "running"].includes(meta.status)) {
            const mine = card("Seu espaço · " + name(meta, own));
            const picking = semifinal?.public?.status === "picking" && String(poolRound).startsWith("sd");
            if (picking) {
                const turn = C.draftTurn({ public: semifinal.public });
                if (turn === own) {
                    const used = new Set(Object.values(semifinal.public.picks || {}));
                    const options = Object.entries(semifinal.options?.heroes || {}).filter(([key]) => !used.has(key));
                    mine.append(help(options.length ? "Escolha um herói que você já jogou." : "Nenhum herói disponível do seu histórico. Você receberá quatro no sorteio."));
                    if (options.length) {
                        const pick = select(options.map(([key, hero]) => [key, hero]));
                        mine.append(field("Herói do histórico", pick), actions(button("Confirmar herói", () => run(async () => {
                            await F.chooseSemifinal(state.code, own, pick.value); await refreshLobby(true);
                        }), "")));
                    } else mine.append(actions(button("Continuar sem pré-escolha", () => run(async () => {
                        await F.chooseSemifinal(state.code, own, "-"); await refreshLobby(true);
                    }), "")));
                } else mine.append(help(turn ? "Aguardando a escolha de " + name(meta, turn) + "." : "Escolhas concluídas. Aguardando o administrador finalizar o sorteio."));
            }
            if (!picking && poolRound && ["setup", "running"].includes(meta.status) && !drawn[poolRound]?.[own])
                mine.append(actions(button("Sortear meus personagens", () => run(async () => {
                    await F.draw(state.code, own, poolRound); await refreshLobby(true);
                }), "")));
            if (pool.length) mine.append(heroGrid(pool));
            if (assignment && meta.status === "running") mine.append(actions(button("Abrir meu confronto", () => run(() => openMatch(true)), "")));
            if (!assignment && meta.status === "running") mine.append(help("Aguarde o próximo confronto ou a definição do administrador."));
            mine.append(actions(button("Sair do jogador", () => run(async () => {
                if (F.forgetActive) F.forgetActive(state.code); await F.playerLogout(); await refreshLobby(true);
            }))));
            content.append(mine);
        }
        if (semifinal?.error) content.append(help(semifinal.error));
        else if (["setup", "running"].includes(meta.status) && semifinal?.public?.status === "picking") content.append(draftSummary(meta, semifinal));
        if (meta.elimination === "swiss" && !meta.manualArchive) content.append(standingsCard(meta, C.publicStandings(meta, liveMatches)));
        if (meta.placements?.first) content.append(podiumCard(meta, meta.placements));
        else if (meta.champions?.length) content.append(card("Campeão: " + meta.champions.map(id => name(meta, id)).join(", ")));
    }
    function standingsCard(meta, ranking) {
        const c = card("Classificação suíça"), table = el("div", "t-standings");
        c.append(help("Vitória ou folga vale 1 ponto. Empates mantêm a mesma posição."));
        table.append(el("div", "t-standing t-standing-head", "Posição · Jogador · Pontos"));
        ranking.forEach(r => {
            const row = el("div", "t-standing");
            row.append(el("span", "", r.rank + "º · " + name(meta, r.id)), el("strong", "", r.points + " pts"));
            table.append(row);
        });
        c.append(table); return c;
    }
    function heroGrid(list) {
        const grid = el("div", "t-hero-grid");
        (list || []).forEach(h => { const item = el("div", "t-hero-label"), hero = PERSONAGENS.find(x => x.nome === (window.CatalogReleases?.canonicalHeroName(h) || h));
            if (hero) { const img = el("img"); if (window.setThumb) window.setThumb(img, hero.img, 160); else img.src = hero.img; img.alt = ""; img.loading = "lazy"; item.append(img); }
            item.append(el("span", "", hero?.nome || h)); grid.append(item); }); return grid;
    }
    function playerLoginForm(pid, p, registered) {
        if (!F.deviceLogin) return legacyPlayerLogin(pid, p, registered);
        run(async () => {
            try { await F.deviceLogin(state.code, pid); await openLobby(state.code); }
            catch (e) {
                if (/outro aparelho/.test(e.message || "")) { legacyPlayerLogin(pid, p, true); message(friendly(e)); }
                else throw e;
            }
        });
    }
    function legacyPlayerLogin(pid, p, registered) {
        screen("playerLogin", (registered ? "Entrar como " : "Cadastrar ") + p.name);
        const form = el("form", "t-form"), pass = input("password"), confirm = input("password");
        pass.required = true; pass.minLength = 8; pass.maxLength = 128; pass.autocomplete = registered ? "current-password" : "new-password";
        confirm.required = !registered; confirm.minLength = 8; confirm.maxLength = 128; confirm.autocomplete = "new-password";
        const submit = el("button", "", registered ? "Entrar" : "Cadastrar e entrar"); submit.type = "submit";
        form.append(field(registered ? "Sua senha" : "Crie uma senha de pelo menos 8 caracteres", pass));
        if (!registered) form.append(field("Repita a senha", confirm));
        form.append(actions(submit, button("Voltar", () => run(() => openLobby(state.code)))));
        form.addEventListener("submit", e => { e.preventDefault(); run(async () => {
            if (!registered) C.assert(pass.value === confirm.value, "As senhas não coincidem.");
            await F.playerLogin(state.code, pid, pass.value); if (F.rememberPlayer) F.rememberPlayer(state.code, pid);
            pass.value = confirm.value = ""; await openLobby(state.code);
            if (state.entryCode) await openMatch(true);
        }); }); content.append(form); pass.focus();
    }
    async function copyInvite() {
        const url = new URL(location.href); url.search = ""; url.hash = ""; url.searchParams.set("tournament", state.code.toUpperCase());
        try { await navigator.clipboard.writeText(url.toString()); message("Convite copiado."); }
        catch (_) { window.prompt("Copie o convite", url.toString()); }
    }
    function goToMatch(code, room) {
        location.assign(U.matchUrl(code, room, location.href));
    }
    async function openMatch(first = false) {
        const code = state.code, pid = state.pid, v = await F.openPlayer(code, pid, first);
        C.assert(v.record, "Nenhum confronto atribuído.");
        if (state.entryCode) C.assert(U.matchesRoom(v, state.entryCode), "Este nome não participa da sala informada.");
        goToMatch(code, v.record.spec.entryCode || v.room);
    }
    function stopWatching() {
        if (unwatch) unwatch(); unwatch = null;
        clearTimeout(pendingWatch); pendingWatch = null; clearInterval(tick); tick = null;
    }
    function queueRefresh() {
        clearTimeout(pendingWatch);
        pendingWatch = setTimeout(async () => {
            if (!dialog.open || !["lobby", "admin"].includes(state.screen)) return;
            if (busy || adminRefreshing || (state.screen === "admin" && (content.querySelector?.(".t-code-editor[open]") ||
                (content.contains?.(document.activeElement) && ["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement?.tagName))))) { queueRefresh(); return; }
            const { screen: view, code, pid } = state;
            try {
                if (view === "lobby") await refreshLobby(false);
                else if (view === "admin") {
                    adminRefreshing = true;
                    const b = await F.bundle(code);
                    if (state.screen === view && state.code === code && JSON.stringify(b) !== state.last) await adminPanel(b);
                }
            } catch (e) { if (navigator.onLine !== false) message(friendly(e)); }
            finally { adminRefreshing = false; }
        }, 500);
    }
    function startPolling() {
        stopWatching();
        const connection = $("t-connection");
        if (F.watch) unwatch = F.watch(state.code, { admin: state.screen === "admin", pid: state.pid,
            room: "" }, queueRefresh, online => {
            if (connection) { connection.hidden = online; connection.textContent = online ? "" : "Sem conexão. Tentando reconectar automaticamente…"; }
            if (online) queueRefresh();
        }, () => { if (navigator.onLine !== false) message("A atualização foi interrompida. Verifique a conexão e tente novamente."); });
        tick = setInterval(() => {
            if (dialog.open) dialog.querySelectorAll("[data-t-start]").forEach(n => { n.textContent = duration(Date.now() - Number(n.dataset.tStart)); });
        }, 1000);
    }

    function nameList(meta, ids) { return (ids || []).map(id => name(meta, id)).join(", "); }
    function adminBack() { return button("Voltar ao torneio", () => run(() => openLobby(state.code))); }
    async function adminPanel(supplied) {
        let b = supplied || await F.bundle(state.code);
        const warnings = [], open = ["setup", "running"].includes(b.meta.status);
        if (open && F.prepareArena && Object.values(b.matches || {}).some(m => m.spec?.round === b.meta.round &&
            C.matchState(m.spec, m).phase !== "finished" && (!m.spec.entryCode || !m.spec.map || !m.spec.first))) {
            try { await F.prepareArena(b.code); b = await F.bundle(b.code); }
            catch (e) { warnings.push("Preparação das salas: " + friendly(e)); }
        }
        const a = C.analyze(b.meta, b.schedule, b.matches || {}), scroll = content.scrollTop || 0;
        if (b.meta.status === "running" && b.meta.elimination === "swiss" && a.complete &&
            a.nextStage === "semifinal" && a.current >= Number(b.meta.swissRounds) && !b.meta.semifinalRound) {
            try { await F.autoPair(b.code); return adminPanel(); }
            catch (e) { warnings.push("Preparação das semifinais: " + friendly(e)); }
        }
        if (open && b.semifinalDraft?.public?.status === "picking" && !C.draftTurn(b.semifinalDraft)) {
            try { await F.completeSemifinalDraft(b.code); return adminPanel(); }
            catch (e) { warnings.push("Sorteio das semifinais: " + friendly(e)); }
        }
        screen("admin", "Painel do administrador"); state.last = JSON.stringify(b); lastAdminFetch = Date.now();
        const top = card(b.meta.title);
        top.append(help("Código do torneio: " + b.code.toUpperCase() + " · Rodada " + b.meta.round),
            actions(button("Copiar convite", copyInvite), adminBack()));
        content.append(top);
        if (warnings.length) content.append(help(warnings.join(" · ")));
        if (b.meta.manualFinish) {
            content.append(help(b.meta.manualArchive ? "Registro manual de torneio realizado." : "Encerramento manual. Histórico preservado."));
            const link = el("a", "t-secondary", "Ver resumo e histórico"); link.href = "tournament-summary.html?t=" + encodeURIComponent(b.code); content.append(link);
        }
        if (b.semifinalDraft) content.append(draftSummary(b.meta, b.semifinalDraft));
        const people = el("details", "t-card t-stack"); people.append(el("summary", "", "Participantes · " + Object.keys(b.meta.players).length));
        Object.entries(b.meta.players).forEach(([pid, p]) => {
            const row = el("div", "t-roster-item t-title-row");
            if (b.meta.manualArchive) { row.append(el("span", "", p.name), button("Renomear", () => renameForm(b, pid))); people.append(row); return; }
            row.append(el("span", "", p.name + " · " + (b.members?.[pid] ? "Cadastrado" : "Aguardando senha")
                + (b.drawn?.[b.assignments?.[pid]?.poolRound || (b.meta.heroMode === "fixed" ? 1 : Math.max(1, b.meta.round))]?.[pid] ? " · Sorteou" : "")),
                actions(button("Renomear", () => renameForm(b, pid)), button("Liberar outro aparelho", () => run(async () => {
                    if (!window.confirm("Liberar " + p.name + " em outro aparelho? O acesso anterior será encerrado.")) return;
                    await F.resetPassword(b.code, pid); await adminPanel();
                })))); people.append(row);
        }); content.append(people);
        if (b.meta.elimination === "swiss" && !b.meta.manualArchive) content.append(standingsCard(b.meta, a.ranking));
        const controls = card("Controle do torneio");
        if (open && b.semifinalDraft?.public?.status === "picking") {
            const pending = !!C.draftTurn(b.semifinalDraft);
            controls.append(help(pending ? "Se alguém não conseguir escolher, o administrador pode completar apenas as escolhas pendentes." : "Todas as escolhas foram registradas. Conclua o sorteio."),
                actions(button(pending ? "Completar escolhas pendentes" : "Concluir sorteio das semifinais", () => run(async () => {
                    if (pending && !window.confirm("Sortear as escolhas pendentes, preservando as já confirmadas?")) return;
                    await F.completeSemifinalDraft(b.code, pending); await adminPanel();
                }), "")));
        }
        if (["setup", "running", "cancelled"].includes(b.meta.status) || b.meta.manualFinish) {
            controls.append(actions(button(b.meta.status === "finished" ? "Corrigir pódio manual" : "Finalizar manualmente", () => manualFinishForm(b))));
            if (open) controls.append(help("Se a rodada travar, repare os vínculos das salas sem alterar confrontos ou resultados."),
                actions(button("Reparar rodada atual", () => run(async () => {
                    const problems = await F.recoverRound(b.code); await adminPanel();
                    message(problems.length ? "Vínculos atualizados. Pendências: " + problems.join(" ") : "Vínculos e painel ao vivo sincronizados.");
                }))));
        }
        if (b.meta.status === "setup" && !b.meta.round)
            controls.append(actions(button("Preparar primeira rodada", () => run(async () => { await F.autoPair(b.code); await adminPanel(); }), "")));
        if (b.meta.status === "setup" && b.meta.round === 1) {
            const ready = Object.keys(b.meta.players).every(p => b.members?.[p] && b.drawn?.[b.assignments?.[p]?.poolRound || "1"]?.[p]);
            const start = button("Iniciar torneio e rodada", () => run(async () => { await F.start(b.code); await F.startRound(b.code); await adminPanel(); }), "");
            start.disabled = !ready || b.semifinalDraft?.public?.status === "picking";
            controls.append(actions(start)); if (!ready) controls.append(help("Aguardando os jogadores entrarem e sortearem."));
        }
        if (b.meta.status === "running" && a.complete && !a.finished)
            controls.append(actions(button(a.nextStage === "semifinal" ? "Preparar semifinais" : a.nextStage === "final" ? (a.podium ? "Preparar final e 3º lugar" : "Preparar final") : "Preparar próxima rodada",
                () => run(async () => { await F.autoPair(b.code); await adminPanel(); }), ""), button("Escolher confrontos", () => pairEditor(b, a.current + 1, false))));
        const advanced = el("details", "t-advanced"), settings = el("div", "t-stack");
        advanced.append(el("summary", "", "Ajustes avançados"), settings);
        if (["setup", "running"].includes(b.meta.status)) {
            if (b.meta.elimination === "swiss" && !b.meta.semifinalRound) {
                const rounds = input("number", String(b.meta.swissRounds));
                rounds.min = String(Math.max(1, b.meta.round)); rounds.max = String(C.maxSwissRounds);
                settings.append(field("Quantidade de rodadas suíças", rounds), actions(button("Salvar rodadas", () => run(async () => {
                    await F.setSwissRounds(b.code, Number(rounds.value)); await adminPanel();
                }))));
            }
            const rhythm = select([["parallel", "Simultâneos"], ["sequential", "Um confronto por vez"]], C.execution(b.meta));
            settings.append(field("Início dos confrontos", rhythm), actions(button("Salvar ritmo", () => run(async () => {
                await F.setExecution(b.code, rhythm.value); await adminPanel();
            }))));
            const semifinal = select(semiOptions(), b.meta.semifinalFormat || "inherit");
            const semiRound = b.meta.semifinalRound || Object.keys(b.schedule || {}).find(r => C.roundLabel(b.meta, r) === "Semifinais");
            const started = Object.values(b.schedule?.[semiRound] || {}).some(p => p.room && b.matches?.[p.room]?.begun);
            const saveSemi = button("Salvar formato das semifinais", () => run(async () => {
                await F.setSemifinalFormat(b.code, semifinal.value); await adminPanel();
            }));
            semifinal.disabled = saveSemi.disabled = !!started;
            settings.append(field("Formato das semifinais", semifinal), help(started ? "A semifinal já começou." :
                "Pode ser alterado até o início das semifinais. Se mudar a quantidade de personagens, pode ser necessário sortear novamente."), actions(saveSemi));
            const playoff = select(playoffOptions(), b.meta.playoffHeroMode || "inherit");
            const podiumRound = b.meta.podiumRound || (semiRound ? Number(semiRound) + 1 : null);
            const locked = !!(podiumRound && b.schedule?.[podiumRound]);
            const savePlayoff = button("Salvar sorteio da final e do 3º lugar", () => run(async () => {
                await F.setPlayoffHeroMode(b.code, playoff.value); await adminPanel();
            }));
            playoff.disabled = savePlayoff.disabled = locked;
            settings.append(field("Sorteio da final e do 3º lugar", playoff), help(locked ? "Os confrontos já foram definidos." :
                "Escolha até definir a final e a disputa de 3º lugar."), actions(savePlayoff));
        }
        if (b.meta.status === "running" && !a.complete && C.managedStarts(b.meta)) {
            const pairs = Object.values(b.schedule?.[a.current] || {}).filter(p => p.room);
            const available = C.startable(b.meta, pairs, b.matches || {});
            if (available.length) {
                const ready = p => {
                    const m = b.matches[p.room]; return b.drawn?.[m.spec.poolRound]?.[p.a] && b.drawn?.[m.spec.poolRound]?.[p.b];
                };
                const begin = p => run(async () => { await F.startRound(b.code, p?.room || null); await adminPanel(); });
                if (C.execution(b.meta) === "parallel") {
                    const btn = button("Iniciar todos os confrontos", () => begin(), "");
                    btn.disabled = !available.every(ready); controls.append(actions(btn));
                } else for (const p of available) {
                    const btn = button("Iniciar " + name(b.meta, p.a) + " × " + name(b.meta, p.b), () => begin(p), "");
                    btn.disabled = !ready(p); controls.append(actions(btn));
                }
                if (!available.every(ready)) controls.append(help("Aguarde os jogadores sortearem seus personagens."));
            }
        }
        if (b.meta.elimination === "swiss") settings.append(actions(button("Sincronizar painel ao vivo", () => run(async () => {
            await F.syncLive(b.code); message("Painel ao vivo sincronizado.");
        }))));
        if (b.meta.status === "running" && !a.complete && b.meta.elimination === "swiss" &&
            a.current <= Number(b.meta.swissRounds)) {
            const pending = Object.values(b.schedule?.[a.current] || {}).filter(p => p.room &&
                b.matches?.[p.room]?.spec && C.matchState(b.matches[p.room].spec, b.matches[p.room]).phase !== "finished");
            if (pending.length) controls.append(actions(button("Pular pendentes da rodada", () => run(async () => {
                if (!window.confirm("Pular os confrontos pendentes sem atribuir pontos?")) return;
                await F.resolveMatches(b.code, pending.map(p => ({ room: p.room, winner: null }))); await adminPanel();
            }))));
        }
        if (b.meta.status === "running" && a.finished)
            controls.append(actions(button("Finalizar torneio", () => run(async () => { await F.finish(b.code); await adminPanel(); }), "")));
        if (a.finished && !a.placements) controls.append(help("Classificação final: " + nameList(b.meta, a.champions)));
        if (b.meta.elimination === "swiss" && !b.meta.manualArchive)
            controls.append(help("Pontuação: " + Object.keys(b.meta.players).sort((x, y) => a.points[y] - a.points[x])
                .map(p => name(b.meta, p) + " " + a.points[p]).join(" · ")));
        if (["setup", "running"].includes(b.meta.status))
            settings.append(actions(button("Cancelar torneio", () => run(async () => {
                if (!window.confirm("Cancelar o torneio? Os resultados registrados serão mantidos.")) return;
                await F.status(b.code, "cancelled"); await adminPanel();
            }), "t-danger")));
        if (b.meta.status === "cancelled") settings.append(actions(button("Reabrir torneio", () => run(async () => {
            await F.status(b.code, "reopen"); await adminPanel();
        }), "")));
        settings.append(actions(button("Baixar histórico JSON", () => run(async () => { downloadJson(await F.downloadHistory(b.code), "torneio-" + b.code + "-historico.json"); })), button("Reenviar resultados ao feed", () => run(async () => {
            await F.republish(b.code); message("Resultados sincronizados."); 
        })), button("Sair do administrador", () => run(async () => { await F.adminLogout(); await openLobby(b.code); }))));
        controls.append(advanced); content.append(controls);
        if (a.finished && a.placements) content.append(podiumCard(b.meta, a.placements));
        for (const [round, pairs] of Object.entries(b.schedule || {}).sort(([x], [y]) => Number(x) - Number(y))) {
            const current = Number(round) === Number(b.meta.round);
            const r = current ? card(C.roundLabel(b.meta, round)) : el("details", "t-card t-history-round");
            if (!current) r.append(el("summary", "", C.roundLabel(b.meta, round)));
            if (open) {
                const edit = el("details", "t-advanced"); edit.append(el("summary", "", "Opções da rodada"),
                    actions(button("Corrigir confrontos", () => pairEditor(b, Number(round), true)))); r.append(edit);
            }
            for (const p of Object.values(pairs)) {
                if (!p.b) { r.append(help(name(b.meta, p.a) + " · Folga")); continue; }
                const m = b.matches?.[p.room], row = card(name(b.meta, p.a) + " × " + name(b.meta, p.b));
                if (!m?.spec) { row.append(help("Registro de sala ausente. O confronto foi preservado; use o encerramento manual se não puder recuperar seu resultado.")); r.append(row); continue; }
                const st = C.matchState(m.spec, m);
                row.classList.add("t-match");
                if (p.placement) row.append(help(C.placementLabel(p.placement)));
                if (m.spec.map) row.append(help("Mapa · " + m.spec.map.nome + " · Primeiro · " + name(b.meta, m.spec.first)));
                row.append(help("Sala " + (m.spec.entryCode || p.room).toUpperCase() + " · " + phaseLabel(st.phase) + " · " + st.score[p.a] + " × " + st.score[p.b]));
                if (open) row.append(roomCodeControl(b, p.room));
                const options = el("details", "t-advanced"); options.append(el("summary", "", "Opções da sala"));
                options.append(actions(button("Copiar código", () => {
                    const value = (m.spec.entryCode || p.room).toUpperCase();
                    if (navigator.clipboard) navigator.clipboard.writeText(value).then(() => message("Código copiado.")).catch(() => window.prompt("Código da sala", value));
                    else window.prompt("Código da sala", value);
                })));
                if (current && b.meta.status === "running" && !st.winner && !st.skipped)
                    options.append(actions(button("Definir vencedor pelo admin", () => resolveForm(b, p.room))));
                if (current && b.meta.status === "running" && st.administrative)
                    options.append(actions(button("Alterar decisão do admin", () => resolveForm(b, p.room))));
                if (st.administrative) options.append(help(st.skipped ? "Confronto pulado pelo administrador." :
                    "Vencedor definido pelo administrador: " + name(b.meta, st.winner)));
                st.fights.forEach(f => {
                    options.append(help("Combate " + f.number + " · " + name(b.meta, f.winner) + " · " + duration(f.durationMs)));
                    if (!b.meta.manualFinish) options.append(actions(button("Corrigir resultado", () => resultForm(b, p.room, f))));
                });
                row.append(options);
                r.append(row);
            }
            content.append(r);
        }
        content.scrollTop = scroll; startPolling();
    }
    function roomCodeControl(b, room) {
        const editor = el("details", "t-code-editor"), summary = el("summary", "", "Personalizar código");
        const form = el("form", "t-form"), code = input("text", (b.matches[room].spec.entryCode || "").toUpperCase());
        code.required = true; code.minLength = code.maxLength = 6; code.pattern = "[A-Za-z0-9]{6}";
        code.autocomplete = "off"; code.autocapitalize = "characters"; code.spellcheck = false;
        const submit = el("button", "", "Salvar código"); submit.type = "submit";
        form.append(field("Código da sala · 6 letras ou números", code),
            help("Ao salvar, o código anterior deixa de funcionar."), actions(submit));
        form.addEventListener("submit", e => { e.preventDefault(); run(async () => {
            await F.setRoomCode(b.code, room, code.value);
            await adminPanel(); message("Código da sala atualizado.");
        }); });
        editor.append(summary, form); return editor;
    }
    function pairEditor(b, round, correcting, simulated = false) {
        const earlier = Object.fromEntries(Object.entries(b.schedule || {}).filter(([r]) => Number(r) < round));
        const analysis = round > 1 ? C.analyze(b.meta, earlier, b.matches || {}) : null;
        const ids = analysis ? analysis.active : Object.keys(b.meta.players);
        screen("pairs", (correcting ? "Corrigir · " : "Definir · ") + C.roundLabel(b.meta, round));
        const form = el("form", "t-form"), rows = el("div", "t-stack"), data = [];
        const markSemi = input("checkbox"); markSemi.checked = Number(b.meta.semifinalRound) === round;
        const semiChoice = el("label", "t-check"); semiChoice.append(markSemi, el("span", "", "Esta rodada é a semifinal"));
        const canMark = b.meta.elimination === "double" && analysis?.nextStage !== "final" && [3, 4].includes(ids.length);
        const opts = [["", "Selecione"], ...ids.map(p => [p, name(b.meta, p) + (analysis && b.meta.elimination === "swiss" ? " · " + analysis.points[p] + " pts" : "")])];
        function add(a = "", q = "") {
            const itemBox = el("div", "t-pair-item"), row = el("div", "t-pair");
            const left = select(opts, a), right = select([["", "Folga"], ...opts.slice(1)], q);
            const history = el("p", "t-pair-history"); history.setAttribute("role", "status");
            function updateHistory() {
                const meetings = C.previousMeetings(b.meta, b.schedule, b.matches, left.value, right.value, round);
                const placement = analysis?.nextStage === "final" ? C.placementLabel(C.pairPlacement(analysis.podium, left.value, right.value)) : "";
                history.hidden = !meetings.length && !placement;
                history.textContent = [placement, ...meetings.map(m => "Já se enfrentaram · " + C.roundLabel(b.meta, m.round)
                    + " · " + name(b.meta, m.winner) + " venceu (" + m.winnerScore + " × " + m.loserScore + ")")
                ].filter(Boolean).join(" | ");
            }
            left.addEventListener("change", updateHistory); right.addEventListener("change", updateHistory); updateHistory();
            const item = { left, right, row: itemBox }; data.push(item);
            row.append(left, el("span", "", "×"), right, button("Remover", () => {
                data.splice(data.indexOf(item), 1); itemBox.remove();
            })); itemBox.append(row, history); rows.append(itemBox);
        }
        if (correcting && b.schedule?.[round]) {
            const existing = Object.values(b.schedule[round]); existing.forEach(p => add(p.a, p.b || ""));
            if (analysis?.nextStage === "final" && analysis.podium && existing.length === 1) add(...analysis.podium.thirdPlacePlayers);
        }
        else {
            const suggestions = simulated ? Sim.suggested(b.meta, analysis) : C.suggestPairs(b.meta, analysis);
            if (suggestions) suggestions.forEach(([a, q]) => add(a, q || ""));
            else add();
        }
        const submit = el("button", "", "Salvar confrontos"); submit.type = "submit";
        form.append(help(analysis?.nextStage === "final" && analysis.podium ? "Os vencedores das semifinais disputam a final. Os perdedores disputam o 3º lugar."
            : analysis?.nextStage === "semifinal"
                ? "Selecione os quatro classificados e forme as duas semifinais. Em caso de empate na última vaga, escolha quem avança."
                : "Escolha manualmente os adversários. Cada jogador ativo deve aparecer uma vez."),
            correcting ? help("Confrontos alterados serão reiniciados e rodadas seguintes serão removidas. Os confrontos mantidos preservam seus resultados.") : help("Os confrontos serão visíveis no torneio após salvar."),
            ...(canMark ? [semiChoice, help("Na dupla eliminação, marque apenas se esta rodada for a semifinal.")] : []),
            rows, actions(button("Adicionar confronto", () => add()), submit, button("Voltar", () => simulated ? renderSim() : run(adminPanel))));
        form.addEventListener("submit", e => { e.preventDefault(); run(async () => {
            const pairs = data.map(x => [x.left.value, x.right.value || null]);
            C.validatePairs(b.meta, analysis, pairs);
            if (simulated) { Sim.prepare(state.sim, pairs, C.randomInt, canMark && markSemi.checked); renderSim(); return; }
            if (correcting) {
                if (!window.confirm("Reiniciar os confrontos alterados e apagar as rodadas seguintes?")) return;
                await F.correctPairs(b.code, round, pairs, canMark && markSemi.checked);
            } else await F.pair(b.code, pairs, canMark && markSemi.checked);
            await adminPanel();
        }); }); content.append(form);
    }
    function renameForm(b, pid) {
        screen("rename", "Renomear jogador");
        const form = el("form", "t-form"), n = input("text", name(b.meta, pid)); n.required = true; n.maxLength = 40;
        const submit = el("button", "", "Salvar nome"); submit.type = "submit";
        form.append(field("Nome", n), help("O nome será atualizado nos resultados deste torneio."),
            actions(submit, button("Voltar", () => run(adminPanel))));
        form.addEventListener("submit", e => { e.preventDefault(); run(async () => {
            await F.rename(b.code, pid, n.value); await adminPanel();
        }); }); content.append(form);
    }
    function resolveForm(b, room) {
        const spec = b.matches[room].spec;
        screen("resolve", "Definir vencedor");
        const form = el("form", "t-form"), winner = select([spec.a, spec.b].map(p => [p, name(b.meta, p)]), spec.a);
        const submit = el("button", "", "Salvar decisão"); submit.type = "submit";
        form.append(field("Vencedor do confronto", winner),
            help("A decisão vale para a classificação. Combates ainda não jogados não geram estatísticas no feed."),
            actions(submit, button("Voltar", () => run(adminPanel))));
        form.addEventListener("submit", e => { e.preventDefault(); run(async () => {
            if (!window.confirm("Confirmar o vencedor escolhido pelo administrador?")) return;
            await F.resolveMatches(b.code, [{ room, winner: winner.value }]); await adminPanel();
        }); }); content.append(form);
    }
    function resultForm(b, room, f) {
        const spec = b.matches[room].spec;
        screen("result", "Corrigir combate " + f.number);
        const form = el("form", "t-form"), winner = select([spec.a, spec.b].map(p => [p, name(b.meta, p)]), f.winner);
        const seconds = input("number", String(Math.round(f.durationMs / 1000))); seconds.min = "0"; seconds.max = "604800"; seconds.required = true;
        const submit = el("button", "", "Salvar resultado"); submit.type = "submit";
        form.append(field("Vencedor", winner), field("Duração em segundos", seconds),
            help("Alterar o vencedor pode invalidar combates e rodadas posteriores."),
            actions(submit, button("Voltar", () => run(adminPanel))));
        form.addEventListener("submit", e => { e.preventDefault(); run(async () => {
            if (!window.confirm("Confirmar a correção do resultado?")) return;
            await F.correctResult(b.code, room, f.number, winner.value, Number(seconds.value) * 1000); await adminPanel();
        }); }); content.append(form);
    }
    function testForm() {
        screen("testCreate", "Testar torneio com NPCs");
        const form = el("form", "t-form"), formats = formatFields(8);
        const count = select(Array.from({ length: 31 }, (_, i) => [String(i + 2), String(i + 2)]), "8");
        const title = input("text", "Teste local", "Nome do torneio"); title.required = true; title.maxLength = 80;
        const npcNames = Array.from({ length: 32 }, (_, i) => "NPC " + (i + 1));
        const roster = card("Nomes dos NPCs"), nameGrid = el("div", "t-grid");
        function editNpcNames() {
            nameGrid.replaceChildren();
            for (let i = 0; i < Number(count.value); i++) {
                const n = input("text", npcNames[i], "NPC " + (i + 1)); n.required = true; n.maxLength = 40;
                n.addEventListener("input", () => { npcNames[i] = n.value; });
                nameGrid.append(field("NPC " + (i + 1), n));
            }
        }
        roster.append(help("Edite os nomes para usar na simulação local."), nameGrid);
        count.addEventListener("change", editNpcNames); editNpcNames();
        const picker = heroPicker(formats, count);
        count.addEventListener("change", () => formats.updateCount(Number(count.value)));
        const submit = el("button", "", "Iniciar simulação"); submit.type = "submit";
        form.append(help("Simulação local. Nenhum resultado será enviado ao feed."), field("Nome do torneio", title), field("Quantidade de NPCs", count),
            roster, ...formats.nodes, picker.group, actions(submit, button("Voltar", menu)));
        form.addEventListener("submit", e => { e.preventDefault(); run(() => {
            C.assert(picker.valid(), "Personagens insuficientes para esta configuração.");
            state.sim = Sim.create({ title: title.value, date: Date.now(), ...formats.read(),
                names: npcNames.slice(0, Number(count.value)), excluded: picker.excluded() }, heroes());
            renderSim();
        }); }); content.append(form);
    }
    function renderSim() {
        screen("simulation", "Simulação local");
        const s = state.sim, a = Sim.analyze(s), round = a.current, c = card(s.meta.title + " · " + (round ? C.roundLabel(s.meta, round) : "Preparação"));
        c.append(help("Teste local com NPCs. Os confrontos podem acontecer ao mesmo tempo."));
        if (a.finished && !a.placements) c.append(el("strong", "", "Campeão: " + nameList(s.meta, a.champions)));
        else if (!round || a.complete) {
            const next = a.nextStage === "semifinal" ? "Definir semifinais" : a.nextStage === "final" ? (a.podium ? "Definir final e 3º lugar" : "Definir final") : "Definir confrontos";
            c.append(actions(button(next, () => pairEditor(s, round + 1, false, true), "")));
        }
        content.append(c);
        if (a.finished && a.placements) content.append(podiumCard(s.meta, a.placements));
        const pendingDraft = s.semifinalDraft?.public?.status === "picking";
        if (pendingDraft) {
            const d = s.semifinalDraft, turn = C.draftTurn(d), panel = draftSummary(s.meta, d);
            if (turn) {
                const options = Object.entries(C.draftOptions(d, turn));
                if (options.length) {
                    const pick = select(options.map(([key, hero]) => [key, hero]));
                    panel.append(field("Escolha de " + name(s.meta, turn), pick), actions(button("Confirmar escolha", () => {
                        Sim.pickSemifinal(s, turn, pick.value); if (!C.draftTurn(d)) Sim.finishSemifinal(s); renderSim();
                    }, "")));
                } else panel.append(actions(button("Continuar sem pré-escolha", () => {
                    Sim.pickSemifinal(s, turn, "-"); if (!C.draftTurn(d)) Sim.finishSemifinal(s); renderSim();
                })));
            }
            panel.append(actions(button("Concluir escolhas com NPCs", () => { Sim.autoSemifinal(s); renderSim(); })));
            content.append(panel);
        }
        if (s.meta.elimination === "swiss") content.append(standingsCard(s.meta, a.ranking));
        if (!a.finished && !pendingDraft) {
            const r = Sim.poolRound(s, Math.max(1, round)), pools = s.pools[r] || {}, reveal = card("Personagens · " + (String(r) === "1" && s.meta.heroMode === "fixed" ? "fixos" : "rodada " + Math.max(1, round)));
            reveal.append(actions(button("Revelar todos", () => { Sim.revealAll(s); renderSim(); })));
            for (const [pid, pool] of Object.entries(pools)) {
                const row = card(name(s.meta, pid));
                if (s.revealed[r]?.[pid]) row.append(heroGrid(pool));
                else row.append(actions(button("Revelar personagens", () => { Sim.reveal(s, pid); renderSim(); })));
                reveal.append(row);
            }
            content.append(reveal);
        }
        const pairs = Sim.currentPairs(s);
        if (round && pairs.length && !a.complete && !pendingDraft) {
            const group = card("Confrontos simultâneos");
            const rooms = pairs.filter(p => p.room), available = C.startable(s.meta, rooms, s.matches);
            if (available.length && C.execution(s.meta) === "parallel") group.append(actions(button("Iniciar todos os confrontos", () => run(() => {
                Sim.beginRound(s); renderSim();
            }), "")));
            if (C.execution(s.meta) === "sequential") for (const p of available) group.append(actions(button(
                "Iniciar " + name(s.meta, p.a) + " × " + name(s.meta, p.b), () => run(() => {
                    Sim.beginRound(s, Date.now(), p.room); renderSim();
                }), "")));
            if (rooms.some(p => s.matches[p.room].begun)) group.append(actions(button("Escolher personagens automaticamente", () => run(() => {
                Sim.autoDraft(s); renderSim();
            }))));
            for (const p of pairs) {
                if (!p.room) { group.append(help(name(s.meta, p.a) + " · Folga")); continue; }
                const m = s.matches[p.room], st = C.matchState(m.spec, m), row = card(name(s.meta, p.a) + " × " + name(s.meta, p.b));
                if (p.placement) row.append(help(C.placementLabel(p.placement)));
                row.append(help(phaseLabel(st.phase) + " · " + st.score[p.a] + " × " + st.score[p.b]));
                if (m.begun && !["playing", "finished"].includes(st.phase)) for (const pid of [p.a, p.b]) {
                    const action = Sim.choice(s, p.room, pid);
                    if (!action?.heroes.length) continue;
                    const pick = select(action.heroes.map(h => [h, h]));
                    row.append(field(name(s.meta, pid) + " · " + ({ save: "Salvar", ban: "Banir", final: "Segundo personagem", choose: "Escolher" })[action.kind], pick),
                        actions(button("Confirmar escolha", () => run(() => {
                            Sim.choose(s, p.room, pid, pick.value); Sim.startReady(s); renderSim();
                        }))));
                }
                if (st.phase === "playing") {
                    const picks = m.sealed[st.fightNo] || {};
                    row.append(heroGrid([picks[p.a], picks[p.b]].filter(Boolean)), actions(...[p.a, p.b].map(pid =>
                        button(name(s.meta, pid) + " venceu", () => run(() => { Sim.report(s, p.room, pid); renderSim(); }), ""))));
                }
                if (st.winner) row.append(help("Vencedor: " + name(s.meta, st.winner)));
                group.append(row);
            }
            group.append(actions(button("Concluir rodada com NPCs", () => run(() => { Sim.round(s); renderSim(); }))));
            content.append(group);
        }
        content.append(actions(button("Novo teste", testForm), button("Sair", menu)));
        const log = card("Atividade"); s.log.forEach(x => log.append(help(x))); content.append(log);
    }
    function launch(raw) {
        if (!$("live-rooms-dialog")?.open && !dialog.open) dialog.showModal();
        else if (!dialog.open) { $("live-rooms-dialog").close(); dialog.showModal(); }
        run(() => openLobby(raw));
    }
    async function tournamentEntry(raw, entry = "") {
        const code = F.cleanCode(raw); await F.checkRules();
        const meta = await F.meta(code); C.assert(meta, "Torneio não encontrado.");
        state.code = code; state.entryCode = String(entry || "").toLowerCase(); remember(code);
        screen("entry", "Entrar · " + meta.title);
        const form = el("form", "t-form"), player = select([["", "Selecione seu nome"], ...Object.entries(meta.players).map(([id, p]) => [id, p.name])], "");
        player.required = true;
        const submit = el("button", "", "Entrar"); submit.type = "submit";
        form.append(help("Neste aparelho, basta selecionar seu nome para continuar."), field("Seu nome", player),
            actions(submit, button("Voltar", menu)));
        form.addEventListener("submit", e => { e.preventDefault(); run(async () => {
            try { await F.deviceLogin(code, player.value); }
            catch (error) {
                if (/outro aparelho/.test(error.message || "")) {
                    state.pid = player.value; legacyPlayerLogin(player.value, meta.players[player.value], true); message(friendly(error)); return;
                }
                throw error;
            }
            await openLobby(code);
            if (state.entryCode) await openMatch(true);
        }); }); content.append(form);
    }
    function launchEntry(raw, entry = "") {
        if (!dialog.open) { if ($("live-rooms-dialog")?.open) $("live-rooms-dialog").close(); dialog.showModal(); }
        run(() => tournamentEntry(raw, entry));
    }
    function resetTournamentDelete() {
        deleteTarget = null;
        const form = $("t-live-delete-form"), email = $("t-live-delete-email"), pass = $("t-live-delete-password"), error = $("t-live-delete-error");
        if (form) form.hidden = true;
        if (email) email.value = "";
        if (pass) pass.value = "";
        if (error) { error.textContent = ""; error.hidden = true; }
    }
    function requestTournamentDelete(code, title) {
        if (deletingTournament) return;
        resetTournamentDelete(); deleteTarget = { code, title };
        const form = $("t-live-delete-form"), notice = $("t-live-delete-notice");
        $("t-live-delete-title").textContent = "Destruir torneio · " + title;
        if (notice) notice.hidden = true;
        form.hidden = false; $("t-live-delete-email").focus();
        form.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
    async function updateLive() {
        const live = $("live-rooms-dialog"), block = $("live-tournaments-block"), list = $("live-tournaments-list");
        if (!live?.open || !block || liveBusy) return;
        liveBusy = true;
        try {
            const index = await F.list(), entries = Object.values(index).filter(t => ["setup", "running"].includes(t.status));
            const data = await Promise.all(entries.map(t => F.live(t.code)));
            if (!live.open) return;
            list.replaceChildren();
            if (!data.length) list.append(help("Nenhum torneio aberto."));
            data.forEach(({ meta, matches }, i) => {
                if (!meta) return;
                const t = entries[i], c = card(), header = el("div", "t-live-tournament-header");
                const trash = button("🗑", () => requestTournamentDelete(t.code, meta.title), "t-live-delete-button");
                trash.type = "button"; trash.title = "Destruir torneio com acesso de administrador";
                trash.setAttribute("aria-label", "Destruir o torneio " + meta.title);
                header.append(el("h3", "", meta.title), trash); c.append(header, help("Código · " + t.code.toUpperCase()));
                if (meta.elimination === "swiss") c.append(standingsCard(meta, C.publicStandings(meta, matches)));
                else c.append(help("Rodada " + meta.round + " · " + (meta.status === "setup" ? "Preparação" : "Em andamento")));
                c.append(actions(button("Entrar no torneio", () => launchEntry(t.code), ""))); list.append(c);
            }); block.hidden = false;
        } catch (e) {
            if (live.open) { list.replaceChildren(help(friendly(e))); block.hidden = false; }
        } finally { liveBusy = false; }
    }
    function scheduleLive() {
        clearTimeout(livePoll); livePoll = setTimeout(updateLive, 600);
    }
    $("btn-go-release-boxes")?.addEventListener("click", () => {
        // A senha legada abre o painel; Firebase Auth controla a alteração global.
        if (typeof ensureAdmin !== "function" || !ensureAdmin(true)) return;
        if (!dialog.open) dialog.showModal();
        requireAdmin(releaseBoxesForm);
    });
    $("btn-go-add-tournament")?.addEventListener("click", () => { if (!dialog.open) dialog.showModal(); requireAdmin(manualTournamentForm); });
    $("btn-go-tournament")?.addEventListener("click", () => { if (!dialog.open) dialog.showModal(); menu(); });
    $("t-close")?.addEventListener("click", () => dialog.close());
    dialog?.addEventListener("close", () => { stopWatching(); state.screen = ""; });
    const live = $("live-rooms-dialog");
    $("t-live-delete-cancel")?.addEventListener("click", () => { if (!deletingTournament) resetTournamentDelete(); });
    $("t-live-delete-form")?.addEventListener("submit", async event => {
        event.preventDefault(); if (!deleteTarget || deletingTournament) return;
        const target = deleteTarget, email = $("t-live-delete-email"), pass = $("t-live-delete-password");
        const error = $("t-live-delete-error"), confirm = $("t-live-delete-confirm"), notice = $("t-live-delete-notice");
        deletingTournament = true; confirm.disabled = true; error.hidden = true;
        try {
            await F.destroy(target.code, email.value, pass.value);
            resetTournamentDelete(); notice.textContent = "Torneio destruído. Os resultados publicados permanecem no feed."; notice.hidden = false;
            await updateLive();
        } catch (e) { error.textContent = friendly(e); error.hidden = false; pass.value = ""; }
        finally { deletingTournament = false; confirm.disabled = false; }
    });
    if (live) {
        let stopLive = null;
        new MutationObserver(() => {
            clearTimeout(livePoll); if (stopLive) stopLive(); stopLive = null;
            if (live.open) { updateLive(); if (F.watchLive) stopLive = F.watchLive(scheduleLive, () => {}); }
            else if (!deletingTournament) resetTournamentDelete();
        }).observe(live, { attributes: true, attributeFilter: ["open"] });
    }
    window.openTournamentByCode = launch;
    window.openTournamentRoom = (code, entry) => goToMatch(code, entry);
    const incoming = new URLSearchParams(location.search).get("tournament");
    if (incoming) { const entry = new URLSearchParams(location.search).get("match"); if (entry) { try { goToMatch(incoming, entry); } catch (_) { launch(incoming); } } else launch(incoming); }
})();
