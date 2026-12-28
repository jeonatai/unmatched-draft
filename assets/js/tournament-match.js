/* Confronto do torneio em página própria. As ações usam a identidade do jogador no Firebase. */
(function () {
    "use strict";
    const F = window.TournamentFirebase, C = window.TournamentCore, U = window.TournamentMatchUtils;
    const $ = id => document.getElementById(id);
    const content = $("tm-content"), notice = $("tm-notice"), connection = $("tm-connection");
    const params = new URLSearchParams(location.search);
    let code, room, pid = "", adminViewing = false, view = null, stop = null, refreshTimer, busy = false, pending = false;
    let signature = "", selectionKey = "", shortlist = "", selectedHero = "", clock = null, clockStart = 0;
    const names = (meta, id) => meta?.players?.[id]?.name || "Jogador";
    function el(tag, cls = "", text = "") {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text !== "") node.textContent = text;
        return node;
    }
    function btn(text, fn, cls = "") {
        const node = el("button", cls, text); node.type = "button"; node.addEventListener("click", fn); return node;
    }
    function inform(text = "") { notice.textContent = text; notice.hidden = !text; }
    function friendly(error) {
        if (/auth\/(invalid-credential|wrong-password|user-not-found)/.test(error?.code || "")) return "Nome ou senha incorretos.";
        if (/permission.?denied/i.test((error?.code || "") + " " + (error?.message || ""))) return "Acesso negado. Confira o jogador e as regras do Firebase.";
        if (/network/.test(error?.code || "")) return "Sem conexão. Verifique a internet e tente novamente.";
        return error?.message || "Não foi possível carregar o confronto.";
    }
    async function run(fn) {
        if (busy) return;
        busy = true; content.setAttribute("aria-busy", "true"); inform();
        try { await fn(); } catch (e) { inform(friendly(e)); }
        finally {
            busy = false; content.removeAttribute("aria-busy");
            if (pending) { pending = false; schedule(); }
        }
    }
    function status(online) {
        connection.textContent = online ? "Conectado" : "Reconectando…";
        connection.classList.toggle("is-offline", !online);
    }
    function watch() {
        if (stop) stop();
        stop = F.watch(code, { pid, admin: adminViewing, room: view?.room || "" }, schedule, status, () => {
            status(false); inform("A atualização foi interrompida. Tentando reconectar…");
        });
    }
    function schedule() {
        clearTimeout(refreshTimer);
        refreshTimer = setTimeout(() => {
            if (busy) { pending = true; return; }
            if (pid) run(() => refresh());
        }, 300);
    }
    function title(meta, text = "Confronto") {
        $("tm-title").textContent = text;
        $("tm-subtitle").textContent = meta?.title || "Torneio";
    }
    function backLink() {
        const link = new URL("index.html", location.href);
        link.searchParams.set("tournament", code);
        $("tm-back").href = link.toString();
    }
    async function init() {
        code = U.tournamentCode(params.get("t")); room = U.roomCode(params.get("room"));
        backLink(); await F.checkRules();
        const meta = await F.meta(code);
        if (!meta) throw Error("Torneio não encontrado.");
        title(meta);
        const admin = F.adminUser ? await F.adminUser() : null;
        if (admin && admin.uid === meta.ownerUid) {
            const viewer = params.get("viewer");
            if (viewer) {
                adminViewing = true;
                try { if (await enter(viewer)) return; }
                catch (e) { await loginScreen(meta); inform(friendly(e)); return; }
            }
            await loginScreen(meta); return;
        }
        const resumed = await F.resumePlayer(code);
        if (resumed && await enter(resumed.pid, false)) return;
        await loginScreen(meta);
    }
    async function enter(player, showMismatch = true) {
        const next = adminViewing ? await F.adminPlayerView(code, player) : await F.openPlayer(code, player, true);
        if (!U.matchesRoom(next, room)) {
            if (showMismatch) inform("Este jogador não participa deste confronto.");
            return false;
        }
        pid = player; view = next; if (!adminViewing) F.rememberPlayer(code, player);
        signature = ""; selectionKey = shortlist = selectedHero = ""; render(next); watch(); return true;
    }
    async function loginScreen(meta) {
        pid = ""; view = null; selectionKey = shortlist = selectedHero = ""; if (stop) { stop(); stop = null; }
        const admin = F.adminUser ? await F.adminUser() : null;
        adminViewing = !!admin && admin.uid === meta.ownerUid;
        title(meta, adminViewing ? "Visualizar confronto" : "Entrar no confronto"); status(navigator.onLine !== false);
        const members = await F.members(code), ready = F.pinStatus ? await F.pinStatus(code) : {};
        const form = el("form", "tm-login"), label = el("label", "", "Seu nome"), select = el("select");
        select.required = true; select.append(new Option("Selecione seu nome", ""));
        Object.entries(meta.players || {}).forEach(([id, p]) => {
            const option = new Option(p.name, id);
            if (adminViewing) option.disabled = !members[id] || ready[id] !== members[id];
            select.append(option);
        });
        label.append(select);
        const submit = el("button", "", adminViewing ? "Visualizar" : "Continuar"); submit.type = "submit";
        form.append(el("p", "tm-hint", adminViewing ? "Somente jogadores que já cadastraram senha ficam disponíveis para visualização." :
            "Selecione seu nome e informe sua senha numérica."), label, submit);
        form.addEventListener("submit", event => { event.preventDefault(); run(async () => {
            const player = select.value;
            if (adminViewing) { if (!await enter(player)) await loginScreen(meta); return; }
            passwordScreen(meta, player, !!members[player], !!members[player] && ready[player] === members[player]);
        }); });
        content.replaceChildren(form);
    }
    function passwordScreen(meta, player, registered, ready) {
        title(meta, (ready ? "Entrar como " : "Cadastrar senha · ") + names(meta, player));
        const form = el("form", "tm-login"), label = el("label", "", ready ? "Senha do jogador" : "Nova senha numérica"), pass = el("input");
        const confirm = el("input"), old = el("input");
        for (const control of [pass, confirm]) {
            control.type = "password"; control.required = true; control.minLength = 4; control.maxLength = 15;
            control.inputMode = "numeric"; control.pattern = "[0-9]{4,15}";
        }
        pass.autocomplete = ready ? "current-password" : "new-password"; confirm.autocomplete = "new-password"; label.append(pass);
        const submit = el("button", "", ready ? "Entrar" : "Cadastrar e entrar"); submit.type = "submit";
        form.append(el("p", "tm-hint", ready ? "Use a senha cadastrada para acessar neste aparelho." : "Crie uma senha de 4 a 15 dígitos."), label);
        if (!ready) {
            const confirmation = el("label", "", "Repita a nova senha"); confirmation.append(confirm); form.append(confirmation);
            if (registered) {
                const previous = el("label", "", "Senha anterior (se necessário)"); old.type = "password"; old.autocomplete = "current-password"; previous.append(old);
                form.append(el("p", "tm-hint", "Use o aparelho original, a senha anterior ou peça a liberação ao administrador."), previous);
            }
        }
        form.append(submit, btn("Escolher outro nome", () => run(() => loginScreen(meta)), "btn-secondary"));
        form.addEventListener("submit", event => { event.preventDefault(); run(async () => {
            if (!ready) C.assert(pass.value === confirm.value, "As senhas não coincidem.");
            await F.playerLogin(code, player, pass.value, old.value); pass.value = confirm.value = old.value = "";
            if (!await enter(player)) await loginScreen(meta);
        }); });
        content.replaceChildren(form); pass.focus();
    }
    async function refresh() {
        let next;
        try { next = adminViewing ? await F.adminPlayerView(code, pid) : await F.openPlayer(code, pid); }
        catch (e) {
            if (adminViewing) await loginScreen(await F.meta(code));
            throw e;
        }
        if (!U.matchesRoom(next, room)) {
            if (stop) { stop(); stop = null; }
            clock = null; clockStart = 0;
            content.replaceChildren(el("p", "tm-hint", "Este confronto foi alterado pelo administrador."),
                btn("Escolher jogador", () => run(() => loginScreen(next.meta)), "btn-secondary"));
            inform("Volte ao torneio para consultar o confronto atualizado."); return;
        }
        const oldRoom = view?.room; view = next;
        if (JSON.stringify(next) !== signature) render(next);
        if (oldRoom !== next.room) watch();
        if (next.warning) inform(next.warning);
    }
    function heroCard(heroName, player, index, first) {
        const card = el("div", "fighter-card player-" + (index + 1)), hero = PERSONAGENS.find(h => h.nome === heroName);
        if (hero?.img) {
            const img = el("img", "card-image"); img.src = hero.img; img.alt = heroName; img.decoding = "async";
            img.addEventListener("error", () => img.replaceWith(el("div", "tm-art-fallback", "Arte indisponível")), { once: true });
            card.append(img);
        }
        card.append(el("span", "", heroName || "Personagem"), el("small", "fighter-player-name", player));
        const starter = el("small", "tm-first", first ? "Joga primeiro" : "");
        if (!first) starter.setAttribute("aria-hidden", "true");
        card.append(starter);
        const badge = el("div", "matchup-odds-badge odds-none", "…"); card.append(badge);
        return { card, badge };
    }
    function key(name) { return btoa(unescape(encodeURIComponent(name))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, ""); }
    const oddsCache = new Map();
    function oddsBadge(badge, pct, sub) {
        badge.className = "matchup-odds-badge odds-" + (pct == null ? "none" : pct >= 60 ? "good" : pct >= 45 ? "mid" : "bad");
        badge.replaceChildren(el("span", "", pct == null ? "—" : pct + "%"), el("small", "odds-sub", sub));
    }
    async function odds(a, b, left, right, note) {
        if (!a || !b || a === b) { oddsBadge(left, null, "sem dados"); oddsBadge(right, null, "sem dados"); return; }
        const cacheKey = a + "\n" + b;
        if (!oddsCache.has(cacheKey)) {
            const ka = key(a), kb = key(b), read = path => db.ref("heroStats/" + path).once("value").then(s => Number(s.val()) || 0);
            oddsCache.set(cacheKey, (async () => {
                const [aw, al, bw, bl] = await Promise.all([read(ka + "/vs/" + kb + "/wins"), read(ka + "/vs/" + kb + "/losses"),
                    read(kb + "/vs/" + ka + "/wins"), read(kb + "/vs/" + ka + "/losses")]);
                const wa = Math.max(aw, bl), wb = Math.max(bw, al), total = wa + wb;
                if (total) return { direct: true, a: [wa, total], b: [wb, total] };
                const [ga, la, gb, lb] = await Promise.all([read(ka + "/wins"), read(ka + "/losses"), read(kb + "/wins"), read(kb + "/losses")]);
                return { direct: false, a: [ga, ga + la], b: [gb, gb + lb] };
            })());
        }
        try {
            const result = await oddsCache.get(cacheKey);
            for (const [badge, pair] of [[left, result.a], [right, result.b]]) {
                const [wins, games] = pair, label = games === 1 ? "jogo" : "jogos";
                oddsBadge(badge, games ? Math.round(wins / games * 100) : null,
                    games ? (result.direct ? "" : "geral · ") + games + " " + label : "sem dados");
            }
            if (!result.direct) note.hidden = false;
        } catch (_) {
            oddsCache.delete(cacheKey);
            oddsBadge(left, null, "sem dados"); oddsBadge(right, null, "sem dados");
        }
    }
    function mapCard(spec, meta) {
        if (!spec.map) return null;
        const box = el("div", "tm-map");
        if (spec.map.img) { const img = el("img"); img.src = spec.map.img; img.alt = "Mapa " + spec.map.nome; img.addEventListener("error", () => img.remove(), { once: true }); box.append(img); }
        box.append(el("strong", "", "🗺️ " + spec.map.nome));
        if (spec.first) box.append(el("small", "", "Joga primeiro · " + names(meta, spec.first)));
        return box;
    }
    function action(kind, value) {
        if (adminViewing) return;
        return run(async () => {
            const next = await F.playerAction(code, pid, kind, value);
            if (!U.matchesRoom(next, room)) throw Error("O confronto foi alterado pelo administrador.");
            view = next; render(next); if (next.warning) inform(next.warning);
        });
    }
    function render(v) {
        signature = JSON.stringify(v);
        const { meta, record, state: st } = v, spec = record.spec;
        title(meta, names(meta, spec.a) + " × " + names(meta, spec.b));
        const phaseKey = [pid, v.room, st.phase, st.fightNo, v.action?.kind || ""].join(":");
        if (phaseKey !== selectionKey) { selectionKey = phaseKey; shortlist = selectedHero = ""; }
        if (shortlist && !v.action?.heroes.includes(shortlist)) shortlist = "";
        clock = null; clockStart = 0;
        const fragment = document.createDocumentFragment(), hud = el("div", "tm-hud");
        clock = el("span", "tm-clock", "⏱️ 00:00"); hud.append(clock);
        if (st.phase === "playing") clockStart = Number(st.startedAt) || 0;
        if (!adminViewing && st.phase === "ready" && !C.managedStarts(meta)) hud.append(btn("▶️ Iniciar", () => action("begin")));
        else hud.append(el("span", "tm-status", ({ ready: "Aguardando início", playing: "Em combate", finished: "Finalizado",
            save: "Escolha de heróis", ban: "Banimento", final: "Escolha final", choose: "Escolha de herói", starting: "Preparando" })[st.phase] || ""));
        fragment.append(hud);
        if (adminViewing) fragment.append(el("p", "tm-admin-view", "Visualizando " + names(meta, pid) + " · Administrador (somente leitura)"));
        if (spec.mode === "bestof3") fragment.append(el("div", "tm-score",
            names(meta, spec.a) + " " + st.score[spec.a] + " × " + st.score[spec.b] + " " + names(meta, spec.b)));
        if (st.phase === "playing") {
            const picks = record.sealed?.[st.fightNo] || {};
            fragment.append(el("h2", "tm-title", "🔥 CONFRONTO! 🔥"));
            const row = el("div", "matchup-versus"), a = heroCard(picks[spec.a], names(meta, spec.a), 0, spec.first === spec.a),
                b = heroCard(picks[spec.b], names(meta, spec.b), 1, spec.first === spec.b);
            row.append(a.card, el("div", "vs", "VS"), b.card); fragment.append(row);
            const note = el("p", "odds-note", "Sem embates desses personagens"); note.hidden = true; fragment.append(note);
            odds(picks[spec.a], picks[spec.b], a.badge, b.badge, note);
            const map = mapCard(spec, meta); if (map) fragment.append(map);
            const judge = el("div", "judge-buttons");
            [spec.a, spec.b].forEach(p => judge.append(btn("Venceu " + names(meta, p), () => {
                if (window.confirm("Registrar a vitória de " + names(meta, p) + "?")) action("report", p);
            })));
            if (!adminViewing) fragment.append(judge);
        } else if (v.action && adminViewing) {
            fragment.append(el("h2", "tm-title", "Escolhas disponíveis para " + names(meta, pid)),
                el("p", "tm-hint", v.action.heroes.join(" · ") || "Nenhum personagem disponível."));
        } else if (v.action) {
            const choice = U.choices(v, pid, shortlist), labels = { save: "Salve um personagem",
                ban: "Escolha um personagem adversário para banir", final: "Escolha o segundo personagem",
                choose: "Escolha seu personagem para este combate" };
            if (!choice.heroes.includes(selectedHero)) selectedHero = "";
            const box = el("div", "tm-choices"), grid = el("div", "cards-grid"), cards = new Map();
            box.append(el("h2", "tm-title", choice.shortlisting ? "Escolha o segundo finalista" : labels[choice.kind]));
            box.append(el("p", "tm-hint", choice.heroes.length
                ? "Selecione um personagem e confirme abaixo."
                : "Nenhum personagem disponível para esta escolha."));
            const confirm = btn("Confirmar escolha", async () => {
                if (busy || !selectedHero) return;
                if (choice.shortlisting) {
                    shortlist = selectedHero; selectedHero = ""; render(v); return;
                }
                const hero = selectedHero;
                confirm.disabled = true;
                await action("choose", hero);
                confirm.disabled = !selectedHero;
            }, "tm-choice-confirm");
            function updateSelection() {
                for (const [hero, card] of cards) {
                    const active = hero === selectedHero;
                    card.classList.toggle("selected", active);
                    card.setAttribute("aria-pressed", String(active));
                }
                confirm.disabled = busy || !selectedHero;
            }
            choice.heroes.forEach(h => {
                const card = btn("", () => { if (!busy) { selectedHero = h; updateSelection(); } }, "card");
                const hero = PERSONAGENS.find(p => p.nome === h);
                if (hero?.img) { const img = el("img", "card-image"); img.src = hero.img; img.alt = ""; img.loading = "lazy"; card.append(img); }
                card.append(el("span", "", h)); cards.set(h, card); grid.append(card);
            });
            updateSelection(); box.append(grid, confirm);
            if (shortlist) box.append(btn("Voltar à escolha", () => { shortlist = selectedHero = ""; render(v); }, "btn-secondary"));
            fragment.append(box);
        } else {
            const labels = { ready: "Aguardando o administrador iniciar o confronto.", finished: "Confronto finalizado.",
                save: "Aguardando o outro jogador salvar o personagem.", ban: "Aguardando o banimento do adversário.",
                final: "Aguardando a escolha do adversário.", choose: "Aguardando a escolha secreta do adversário.",
                starting: "Preparando o combate…" };
            fragment.append(el("p", "tm-hint", labels[st.phase] || "Aguardando o confronto."));
            const map = mapCard(spec, meta); if (map) fragment.append(map);
            if (st.winner) fragment.append(el("h2", "tm-title", "🏆 Vencedor: " + names(meta, st.winner)));
        }
        if (st.fights.length) {
            const history = el("details", "tm-history"); history.append(el("summary", "", "Combates registrados"));
            st.fights.forEach(f => history.append(el("p", "", "Combate " + f.number + " · " + names(meta, f.winner) +
                " venceu · " + U.duration(f.durationMs))));
            fragment.append(history);
        }
        fragment.append(btn(adminViewing ? "Visualizar outro jogador" : "Trocar jogador", () => run(async () => {
            if (!adminViewing && F.playerLogout) { F.forgetActive?.(code); await F.playerLogout(); }
            await loginScreen(meta);
        }), "btn-secondary tm-switch"));
        content.replaceChildren(fragment); updateClock();
    }
    function updateClock() { if (clock && clockStart) clock.textContent = "⏱️ " + U.duration(Date.now() - clockStart); }
    setInterval(updateClock, 1000);
    window.addEventListener("online", () => { if (pid) schedule(); });
    window.addEventListener("offline", () => status(false));
    window.addEventListener("pagehide", () => { if (stop) stop(); });
    window.addEventListener("pageshow", event => { if (event.persisted && pid) { watch(); schedule(); } });
    run(init);
})();
