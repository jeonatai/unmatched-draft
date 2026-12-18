/* Interface de torneios com Firebase Auth e Realtime Database. */
(function () {
    "use strict";
    const $ = id => document.getElementById(id);
    const dialog = $("tournament-dialog"), content = $("t-content"), title = $("t-title"), notice = $("t-notice");
    const C = window.TournamentCore, F = window.TournamentFirebase, Sim = window.TournamentSimulation;
    const state = { screen: "", code: "", pid: "", admin: false, last: "", pairRows: [], sim: null };
    let busy = false, poll = null, tick = null, livePoll = null, liveBusy = false;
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
    function screen(name, label) {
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
        screen("menu", "Torneios");
        content.append(help("Crie um torneio ou entre com o código."),
            actions(button("Criar torneio", () => requireAdmin(createForm), ""),
                button("Entrar com código", joinForm), button("Testar com NPCs", () => requireAdmin(testForm))));
    }
    function requireAdmin(next) {
        run(async () => {
            if (await F.adminUser()) { next(); return; }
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
    function joinForm() {
        screen("join", "Entrar no torneio");
        const code = input("text", "", "Código de 8 caracteres"); code.maxLength = 8; code.required = true;
        const form = el("form", "t-form"), submit = el("button", "", "Continuar"); submit.type = "submit";
        form.append(field("Código do torneio", code), actions(submit, button("Voltar", menu)));
        form.addEventListener("submit", e => { e.preventDefault(); run(() => openLobby(code.value)); }); content.append(form);
    }
    function formatFields() {
        const format = select([["single2", "1v1 · 2 personagens por jogador"], ["single4", "1v1 · 4 personagens por jogador"],
            ["bestof3", "Melhor de 3 · 4 personagens por jogador"]], "single2");
        const ban = input("checkbox"); ban.checked = false; ban.disabled = true;
        const toggle = el("label", "t-check"); toggle.append(ban, el("span", "", "Com banimento"));
        const update = () => { ban.disabled = format.value === "single2"; ban.checked = format.value === "bestof3"; };
        format.addEventListener("change", update);
        const system = select([["single", "Eliminação normal"], ["double", "Dupla eliminação"], ["swiss", "Sistema suíço"]], "single");
        const rounds = input("number", "1"); rounds.min = "1"; rounds.max = "32";
        const roundsField = field("Rodadas suíças", rounds); roundsField.hidden = true;
        system.addEventListener("change", () => { roundsField.hidden = system.value !== "swiss"; });
        const heroMode = select([["round", "Novo sorteio por rodada"], ["fixed", "Personagens fixos até o fim"]], "round");
        const read = () => ({ mode: format.value === "bestof3" ? "bestof3" : "single",
            poolSize: format.value === "single2" ? 2 : 4, ban: ban.checked && !ban.disabled,
            elimination: system.value, swissRounds: Number(rounds.value), heroMode: heroMode.value });
        return { nodes: [field("Formato dos confrontos", format), toggle, field("Sistema do torneio", system), roundsField,
            field("Sorteio de personagens", heroMode)], read };
    }
    function createForm() {
        screen("create", "Criar torneio");
        const form = el("form", "t-form"), nameInput = input("text", "", "Nome do torneio"), date = input("datetime-local", localDate(Date.now() + 86400000));
        nameInput.required = date.required = true; nameInput.maxLength = 80;
        const formats = formatFields(), count = select(Array.from({ length: 31 }, (_, i) => [String(i + 2), (i + 2) + " jogadores"]), "4");
        const names = el("div", "t-stack"), values = [];
        function namesForm() {
            names.replaceChildren();
            for (let i = 0; i < Number(count.value); i++) {
                const n = input("text", values[i] || "", "Nome do jogador " + (i + 1)); n.required = true; n.maxLength = 40;
                n.addEventListener("input", () => { values[i] = n.value; }); names.append(field("Jogador " + (i + 1), n));
            }
        }
        count.addEventListener("change", namesForm); namesForm();
        const selected = new Set(heroes()), grid = el("div", "t-hero-grid"), search = input("search", "", "Pesquisar personagem");
        const group = card("Personagens disponíveis"), countText = help("");
        const updateCount = () => { countText.textContent = selected.size + " personagens disponíveis."; };
        function drawGrid() {
            grid.replaceChildren();
            PERSONAGENS.filter(h => C.norm(h.nome).includes(C.norm(search.value))).forEach(h => {
                const label = el("label", "t-hero-label"), check = input("checkbox"); check.className = ""; check.checked = selected.has(h.nome);
                check.addEventListener("change", () => { if (check.checked) selected.add(h.nome); else selected.delete(h.nome); updateCount(); });
                const img = el("img"); img.src = h.img; img.alt = ""; img.loading = "lazy";
                label.append(check, img, el("span", "", h.nome)); grid.append(label);
            });
        }
        search.addEventListener("input", drawGrid); drawGrid(); updateCount();
        group.append(help("Desmarque os personagens que devem ficar fora do sorteio."), search,
            actions(button("Marcar todos", () => { heroes().forEach(h => selected.add(h)); drawGrid(); updateCount(); }),
                button("Desmarcar todos", () => { selected.clear(); drawGrid(); updateCount(); })), grid, countText);
        const submit = el("button", "", "Criar torneio"); submit.type = "submit";
        form.append(field("Nome do torneio", nameInput), field("Data e horário", date), ...formats.nodes,
            field("Quantidade de jogadores", count), names, group, actions(submit, button("Voltar", menu)));
        form.addEventListener("submit", e => { e.preventDefault(); run(async () => {
            const code = await F.create({ title: nameInput.value, date: new Date(date.value).getTime(), ...formats.read(),
                names: values.slice(0, Number(count.value)), excluded: heroes().filter(h => !selected.has(h)) }, heroes());
            await openLobby(code); message("Torneio criado. Compartilhe o código com os jogadores.");
        }); }); content.append(form);
    }
    async function openLobby(raw) {
        const code = F.cleanCode(raw); await F.checkRules();
        const meta = await F.meta(code); C.assert(meta, "Torneio não encontrado.");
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
        const poolRound = meta.heroMode === "fixed" ? 1 : (assignment?.round || (meta.status === "setup" ? 1 : 0));
        const pool = own && poolRound && drawn[poolRound]?.[own] ?
            await F.read("player", code, "pools/" + poolRound + "/" + own) : [];
        return { meta, members, drawn, own, isAdmin, assignment, poolRound, pool: pool || [] };
    }
    async function refreshLobby(force) {
        const code = state.code, v = await lobbyData();
        if (state.screen !== "lobby" || state.code !== code) return;
        const signature = JSON.stringify(v);
        if (!force && signature === state.last) return;
        state.last = signature; state.pid = v.own; state.admin = v.isAdmin; renderLobby(v);
    }
    function renderLobby(v) {
        const { meta, members, drawn, own, isAdmin, assignment, poolRound, pool } = v;
        title.textContent = meta.title; content.replaceChildren();
        const c = card(), status = ({ setup: "Preparação", running: "Em andamento", finished: "Finalizado", cancelled: "Cancelado" })[meta.status];
        c.append(el("div", "t-title-row", status + " · Código " + state.code.toUpperCase()),
            help(dateText(meta.date) + " · " + (meta.mode === "bestof3" ? "Melhor de 3" : "1v1") +
                " · " + meta.poolSize + " personagens · " + (meta.ban ? "Com banimento" : "Sem banimento")),
            actions(button("Copiar convite", copyInvite), button("Voltar ao menu", menu)));
        if (isAdmin) c.append(actions(button("Painel do administrador", () => run(() => adminPanel()))));
        else c.append(actions(button("Acesso de administrador", () => adminLogin(() => openLobby(state.code)))));
        content.append(c);
        const roster = card("Jogadores");
        Object.entries(meta.players).forEach(([id, p]) => {
            const row = el("div", "t-roster-item");
            row.append(button(p.name + (id === own ? " · você" : ""), () => playerLoginForm(id, p, !!members[id])),
                el("small", "", (members[id] ? "Cadastrado" : "Aguardando senha") +
                    (drawn[poolRound || 1]?.[id] ? " · Sorteou" : "")));
            roster.append(row);
        }); content.append(roster);
        if (own) {
            const mine = card("Seu espaço · " + name(meta, own));
            if (poolRound && ["setup", "running"].includes(meta.status) && !drawn[poolRound]?.[own])
                mine.append(actions(button("Sortear meus personagens", () => run(async () => {
                    await F.draw(state.code, own, poolRound); await refreshLobby(true);
                }), "")));
            if (pool.length) mine.append(heroGrid(pool));
            if (assignment && meta.status === "running") mine.append(actions(button("Abrir meu confronto", () => run(() => openMatch(true)), "")));
            if (!assignment && meta.status === "running") mine.append(help("Aguarde o próximo confronto ou a definição do administrador."));
            mine.append(actions(button("Sair do jogador", () => run(async () => { await F.playerLogout(); await refreshLobby(true); }))));
            content.append(mine);
        }
        if (meta.champions?.length) content.append(card("Campeão: " + meta.champions.map(id => name(meta, id)).join(", ")));
    }
    function heroGrid(list) {
        const grid = el("div", "t-hero-grid");
        (list || []).forEach(h => { const item = el("div", "t-hero-label"), hero = PERSONAGENS.find(x => x.nome === h);
            if (hero) { const img = el("img"); img.src = hero.img; img.alt = ""; img.loading = "lazy"; item.append(img); }
            item.append(el("span", "", h)); grid.append(item); }); return grid;
    }
    function playerLoginForm(pid, p, registered) {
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
            await F.playerLogin(state.code, pid, pass.value); pass.value = confirm.value = ""; await openLobby(state.code);
        }); }); content.append(form); pass.focus();
    }
    async function copyInvite() {
        const url = new URL(location.href); url.search = ""; url.hash = ""; url.searchParams.set("tournament", state.code.toUpperCase());
        try { await navigator.clipboard.writeText(url.toString()); message("Convite copiado."); }
        catch (_) { window.prompt("Copie o convite", url.toString()); }
    }
    async function openMatch(first = false) {
        const code = state.code, pid = state.pid, v = await F.openPlayer(code, pid, first);
        C.assert(v.record, "Nenhum confronto atribuído.");
        screen("match", "Meu confronto"); state.last = JSON.stringify(v); renderMatch(v); startPolling();
    }
    function renderMatch(v) {
        const { meta, record, state: st, action } = v, spec = record.spec;
        const c = card(name(meta, spec.a) + " × " + name(meta, spec.b));
        c.append(help("Rodada " + spec.round + " · " + phaseLabel(st.phase) + " · " + st.score[spec.a] + " × " + st.score[spec.b]));
        if (st.phase === "ready") c.append(actions(button("Iniciar confronto", () => matchAction("begin"), "")));
        if (action) {
            const labels = { save: "Salve um personagem", ban: "Bana um personagem adversário", final: "Escolha o segundo personagem",
                choose: "Escolha seu personagem para o combate" };
            c.append(help(labels[action.kind]));
            const grid = el("div", "t-hero-grid");
            action.heroes.forEach(h => {
                const b = button("", () => {
                    if (window.confirm(labels[action.kind] + ": " + h + "?")) matchAction("choose", h);
                }, "t-hero");
                const hero = PERSONAGENS.find(x => x.nome === h);
                if (hero) { const img = el("img"); img.src = hero.img; img.alt = ""; b.append(img); }
                b.append(el("span", "", h)); grid.append(b);
            }); c.append(grid);
        } else if (["save", "ban", "final", "choose", "starting"].includes(st.phase)) c.append(help("Aguardando o outro jogador."));
        if (st.phase === "playing") {
            const picks = record.sealed[st.fightNo] || {};
            c.append(heroGrid([picks[spec.a], picks[spec.b]].filter(Boolean)));
            const clock = el("span", "t-clock", duration(Date.now() - st.startedAt)); clock.dataset.tStart = String(st.startedAt);
            const line = help("Tempo · "); line.append(clock); c.append(line);
            c.append(actions(...[spec.a, spec.b].map(p => button(name(meta, p) + " venceu", () => {
                if (window.confirm("Registrar a vitória de " + name(meta, p) + "?")) matchAction("report", p);
            }, ""))));
        }
        if (st.winner) c.append(el("strong", "", "Vencedor: " + name(meta, st.winner)));
        if (st.fights.length) {
            const history = el("details"); history.append(el("summary", "t-help", "Combates registrados"));
            st.fights.forEach(f => history.append(help("Combate " + f.number + " · " + name(meta, f.winner) + " · " +
                (f.heroes[spec.a] || "?") + " × " + (f.heroes[spec.b] || "?") + " · " + duration(f.durationMs))));
            c.append(history);
        }
        content.replaceChildren(c, actions(button("Voltar ao torneio", () => run(() => openLobby(state.code)))));
        if (v.warning) message(v.warning);
    }
    function matchAction(kind, value) {
        run(async () => {
            const v = await F.playerAction(state.code, state.pid, kind, value);
            if (state.screen !== "match") return;
            state.last = JSON.stringify(v); renderMatch(v); if (v.warning) message(v.warning);
        });
    }
    function startPolling() {
        clearInterval(poll); clearInterval(tick);
        poll = setInterval(() => {
            if (!dialog.open || busy) return;
            if (state.screen === "lobby") refreshLobby(false).catch(e => message(friendly(e)));
            if (state.screen === "match") {
                const code = state.code, pid = state.pid;
                F.openPlayer(code, pid).then(v => {
                    if (state.screen !== "match" || state.code !== code || !v.record) return;
                    const sig = JSON.stringify(v); if (sig !== state.last) { state.last = sig; renderMatch(v); }
                }).catch(e => message(friendly(e)));
            }
        }, 6000);
        tick = setInterval(() => {
            if (dialog.open) dialog.querySelectorAll("[data-t-start]").forEach(n => { n.textContent = duration(Date.now() - Number(n.dataset.tStart)); });
        }, 1000);
    }

    function nameList(meta, ids) { return (ids || []).map(id => name(meta, id)).join(", "); }
    function adminBack() { return button("Voltar ao torneio", () => run(() => openLobby(state.code))); }
    async function adminPanel() {
        const b = await F.bundle(state.code), a = C.analyze(b.meta, b.schedule, b.matches || {});
        screen("admin", "Painel do administrador");
        const top = card(b.meta.title);
        top.append(help("Código do torneio: " + b.code.toUpperCase() + " · Rodada " + b.meta.round),
            actions(button("Copiar convite", copyInvite), button("Atualizar painel", () => run(adminPanel)), adminBack()));
        content.append(top);
        const people = card("Participantes");
        Object.entries(b.meta.players).forEach(([pid, p]) => {
            const row = el("div", "t-roster-item t-title-row");
            row.append(el("span", "", p.name + " · " + (b.members?.[pid] ? "Cadastrado" : "Aguardando senha")
                + (b.drawn?.[b.meta.heroMode === "fixed" ? 1 : Math.max(1, b.meta.round)]?.[pid] ? " · Sorteou" : "")),
                actions(button("Renomear", () => renameForm(b, pid)), button("Redefinir senha", () => run(async () => {
                    if (!window.confirm("Redefinir a senha de " + p.name + "? A pessoa precisará cadastrar uma nova.")) return;
                    await F.resetPassword(b.code, pid); await adminPanel();
                })))); people.append(row);
        }); content.append(people);
        const controls = card("Controle do torneio");
        if (b.meta.status === "setup" && !b.meta.round)
            controls.append(actions(button("Definir confrontos da rodada 1", () => pairEditor(b, 1, false), "")));
        if (b.meta.status === "setup" && b.meta.round === 1)
            controls.append(actions(button("Iniciar torneio", () => run(async () => { await F.start(b.code); await adminPanel(); }), "")));
        if (b.meta.status === "running" && a.complete && !a.finished)
            controls.append(actions(button("Definir próxima rodada", () => pairEditor(b, a.current + 1, false), "")));
        if (b.meta.status === "running" && a.finished)
            controls.append(actions(button("Finalizar torneio", () => run(async () => { await F.finish(b.code); await adminPanel(); }), "")));
        if (a.finished) controls.append(help("Classificação final: " + nameList(b.meta, a.champions)));
        if (b.meta.elimination === "swiss")
            controls.append(help("Pontuação: " + Object.keys(b.meta.players).sort((x, y) => a.points[y] - a.points[x])
                .map(p => name(b.meta, p) + " " + a.points[p]).join(" · ")));
        if (["setup", "running"].includes(b.meta.status))
            controls.append(actions(button("Cancelar torneio", () => run(async () => {
                if (!window.confirm("Cancelar o torneio? Os resultados registrados serão mantidos.")) return;
                await F.status(b.code, "cancelled"); await adminPanel();
            }), "t-danger")));
        if (b.meta.status === "cancelled") controls.append(actions(button("Reabrir torneio", () => run(async () => {
            await F.status(b.code, "reopen"); await adminPanel();
        }), "")));
        controls.append(actions(button("Reenviar resultados ao feed", () => run(async () => {
            await F.republish(b.code); message("Resultados sincronizados."); 
        })), button("Sair do administrador", () => run(async () => { await F.adminLogout(); await openLobby(b.code); }))));
        content.append(controls);
        for (const [round, pairs] of Object.entries(b.schedule || {}).sort(([x], [y]) => Number(x) - Number(y))) {
            const r = card("Rodada " + round);
            r.append(actions(button("Corrigir confrontos", () => pairEditor(b, Number(round), true))));
            for (const p of Object.values(pairs)) {
                if (!p.b) { r.append(help(name(b.meta, p.a) + " · Folga")); continue; }
                const m = b.matches?.[p.room], st = C.matchState(m.spec, m), row = card(name(b.meta, p.a) + " × " + name(b.meta, p.b));
                row.classList.add("t-match");
                row.append(help("Sala " + p.room.toUpperCase() + " · " + phaseLabel(st.phase) + " · " + st.score[p.a] + " × " + st.score[p.b]));
                row.append(actions(button("Copiar código", () => {
                    const value = p.room.toUpperCase();
                    if (navigator.clipboard) navigator.clipboard.writeText(value).then(() => message("Código copiado.")).catch(() => window.prompt("Código da sala", value));
                    else window.prompt("Código da sala", value);
                })));
                st.fights.forEach(f => row.append(help("Combate " + f.number + " · " + name(b.meta, f.winner) + " · " + duration(f.durationMs)),
                    actions(button("Corrigir resultado", () => resultForm(b, p.room, f)))));
                r.append(row);
            }
            content.append(r);
        }
        startPolling();
    }
    function pairEditor(b, round, correcting) {
        const earlier = Object.fromEntries(Object.entries(b.schedule || {}).filter(([r]) => Number(r) < round));
        const analysis = round > 1 ? C.analyze(b.meta, earlier, b.matches || {}) : null;
        const ids = analysis ? analysis.active : Object.keys(b.meta.players);
        screen("pairs", (correcting ? "Corrigir" : "Definir") + " rodada " + round);
        const form = el("form", "t-form"), rows = el("div", "t-stack"), data = [];
        const opts = [["", "Selecione"], ...ids.map(p => [p, name(b.meta, p)])];
        function add(a = "", q = "") {
            const row = el("div", "t-pair"), left = select(opts, a), right = select([["", "Folga"], ...opts.slice(1)], q);
            const item = { left, right, row }; data.push(item);
            row.append(left, el("span", "", "×"), right, button("Remover", () => {
                data.splice(data.indexOf(item), 1); row.remove();
            })); rows.append(row);
        }
        if (correcting && b.schedule?.[round]) Object.values(b.schedule[round]).forEach(p => add(p.a, p.b || ""));
        else for (let i = 0; i < ids.length; i += 2) add(ids[i], ids[i + 1] || "");
        const submit = el("button", "", "Salvar confrontos"); submit.type = "submit";
        form.append(help("Escolha manualmente os adversários. Cada jogador ativo deve aparecer uma vez."),
            correcting ? help("Confrontos alterados serão reiniciados e rodadas seguintes serão removidas. Os confrontos mantidos preservam seus resultados.") : help("Os confrontos serão visíveis no torneio após salvar."),
            rows, actions(button("Adicionar confronto", () => add()), submit, button("Voltar", () => run(adminPanel))));
        form.addEventListener("submit", e => { e.preventDefault(); run(async () => {
            const pairs = data.map(x => [x.left.value, x.right.value || null]);
            C.validatePairs(b.meta, analysis, pairs);
            if (correcting) {
                if (!window.confirm("Reiniciar os confrontos alterados e apagar as rodadas seguintes?")) return;
                await F.correctPairs(b.code, round, pairs);
            } else await F.pair(b.code, pairs);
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
        const form = el("form", "t-form"), formats = formatFields();
        const count = select(Array.from({ length: 11 }, (_, i) => [String(i + 2), String(i + 2)]), "4");
        const submit = el("button", "", "Iniciar simulação"); submit.type = "submit";
        form.append(help("Simulação local. Nenhum resultado será enviado ao feed."), field("Quantidade de NPCs", count),
            ...formats.nodes, actions(submit, button("Voltar", menu)));
        form.addEventListener("submit", e => { e.preventDefault(); run(() => {
            state.sim = Sim.create({ title: "Teste local", date: Date.now(), ...formats.read(),
                names: Array.from({ length: Number(count.value) }, (_, i) => "NPC " + (i + 1)), excluded: [] }, heroes());
            renderSim();
        }); }); content.append(form);
    }
    function renderSim() {
        screen("simulation", "Simulação local");
        const s = state.sim, a = C.analyze(s.meta, s.schedule, s.matches), c = card("NPCs · Rodada " + a.current);
        c.append(help(s.done ? "Simulação encerrada." : "Avance uma ação por vez ou conclua a rodada."));
        if (a.champions.length) c.append(help("Campeões: " + nameList(s.meta, a.champions)));
        if (s.schedule[a.current]) Object.values(s.schedule[a.current]).forEach(p => {
            const m = p.room && s.matches[p.room], st = m && C.matchState(m.spec, m);
            c.append(help(name(s.meta, p.a) + " × " + (p.b ? name(s.meta, p.b) : "Folga")
                + (st ? " · " + phaseLabel(st.phase) + " · " + st.score[p.a] + " × " + st.score[p.b] : "")));
        });
        c.append(actions(button("Próxima ação", () => { Sim.next(s); renderSim(); }, ""),
            button("Concluir rodada", () => { Sim.round(s); renderSim(); }), button("Novo teste", testForm), button("Sair", menu)));
        content.append(c);
        const log = card("Atividade"); s.log.forEach(x => log.append(help(x))); content.append(log);
    }
    function launch(raw) {
        if (!$("live-rooms-dialog")?.open && !dialog.open) dialog.showModal();
        else if (!dialog.open) { $("live-rooms-dialog").close(); dialog.showModal(); }
        run(() => openLobby(raw));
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
            data.forEach(({ meta, matches, drawn }, i) => {
                const t = entries[i], c = card(meta.title);
                c.append(help(dateText(meta.date) + " · " + (meta.mode === "bestof3" ? "Melhor de 3" : "1v1")
                    + " · " + (meta.elimination === "swiss" ? "Suíço" : meta.elimination === "double" ? "Dupla eliminação" : "Eliminação normal")));
                const r = meta.heroMode === "fixed" ? 1 : Math.max(1, meta.round);
            c.append(help("Já sortearam: " + (nameList(meta, Object.keys(drawn[r] || {})) || "Ninguém")));
                Object.values(matches || {}).forEach(m => {
                    const row = el("div", "t-live-match"), status = help(phaseLabel(m.state) + " · " + (m.scoreA || 0) + " × " + (m.scoreB || 0));
                    row.append(help("Rodada " + m.round + " · " + name(meta, m.a) + " × " + name(meta, m.b)), status);
                    if (m.startedAt) { const timer = el("span", "t-clock", duration(Date.now() - m.startedAt)); timer.dataset.tStart = String(m.startedAt); status.append(" · ", timer); }
                    if (m.heroA && m.heroB) row.append(help(m.heroA + " × " + m.heroB));
                    if (Object.keys(m.history || {}).length) {
                        const history = el("details"); history.append(el("summary", "t-help", "Combates anteriores"));
                        Object.entries(m.history).forEach(([n, f]) => history.append(help("Combate " + n + " · " + f.heroA + " × " + f.heroB
                            + " · venceu " + name(meta, f.winner) + " · " + duration(f.durationMs))));
                        row.append(history);
                    }
                    c.append(row);
                });
                c.append(actions(button("Abrir torneio", () => launch(t.code)))); list.append(c);
            }); block.hidden = false;
        } catch (e) {
            if (live.open) { list.replaceChildren(help(friendly(e))); block.hidden = false; }
        } finally { liveBusy = false; }
    }
    $("btn-go-tournament")?.addEventListener("click", () => { if (!dialog.open) dialog.showModal(); menu(); });
    $("t-close")?.addEventListener("click", () => dialog.close());
    dialog?.addEventListener("close", () => { clearInterval(poll); clearInterval(tick); state.screen = ""; });
    const live = $("live-rooms-dialog");
    if (live) {
        new MutationObserver(() => {
            clearInterval(livePoll);
            if (live.open) { updateLive(); livePoll = setInterval(updateLive, 15000); }
        }).observe(live, { attributes: true, attributeFilter: ["open"] });
        setInterval(() => { if (live.open) live.querySelectorAll("[data-t-start]").forEach(n => { n.textContent = duration(Date.now() - Number(n.dataset.tStart)); }); }, 1000);
    }
    window.openTournamentByCode = launch;
    const incoming = new URLSearchParams(location.search).get("tournament");
    if (incoming) launch(incoming);
})();
