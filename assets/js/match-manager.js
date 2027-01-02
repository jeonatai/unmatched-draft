(function () {
    "use strict";
    const D = window.MatchData;
    const byId = id => document.getElementById(id);
    const make = (tag, cls, text) => {
        const el = document.createElement(tag);
        if (cls) el.className = cls;
        if (text != null) el.textContent = text;
        return el;
    };
    const button = (text, cls, action) => {
        const el = make("button", cls, text);
        el.type = "button";
        if (action) el.addEventListener("click", action);
        return el;
    };
    const field = (label, input) => {
        const wrap = make("div", "mm-field");
        const caption = make("label", "mm-label", label);
        if (input.id) caption.htmlFor = input.id;
        wrap.append(caption, input);
        return wrap;
    };
    const input = (type, value, cls) => {
        const el = make("input", cls || "mm-input");
        el.type = type;
        el.value = value == null ? "" : value;
        return el;
    };
    const option = (value, text) => {
        const el = make("option", "", text);
        el.value = value;
        return el;
    };
    const localDate = ts => {
        const d = new Date(ts);
        const pad = n => String(n).padStart(2, "0");
        return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes());
    };
    const heroNames = () => new Set(PERSONAGENS.map(h => h.nome));
    const heroByName = name => PERSONAGENS.find(h => h.nome === name);
    let pickerCounter = 0;
    let addDraft = null;
    let edit = null;

    function heroPicker(value, onChange) {
        const wrap = make("div", "mm-hero-picker");
        const toggle = button("", "mm-hero-toggle");
        const panel = make("div", "mm-hero-panel");
        panel.hidden = true;
        const searchWrap = make("div", "mm-search-wrap");
        const ghost = make("div", "mm-search-ghost");
        ghost.setAttribute("aria-hidden", "true");
        const typed = make("span", "mm-ghost-typed");
        const suffix = make("span", "mm-ghost-suffix");
        ghost.append(typed, suffix);
        const search = input("search", "", "mm-input mm-search");
        search.id = "mm-hero-search-" + (++pickerCounter);
        search.placeholder = "Pesquisar personagem";
        search.autocomplete = "off";
        search.setAttribute("aria-label", "Pesquisar personagem");
        searchWrap.append(ghost, search);
        const grid = make("div", "mm-hero-grid");
        const empty = make("p", "mm-empty", "Nenhum personagem encontrado.");
        empty.hidden = true;
        const hint = make("p", "mm-search-hint", "Digite para filtrar ou deslize pelos personagens.");
        const count = make("span", "mm-result-count");
        count.setAttribute("aria-live", "polite");
        panel.append(searchWrap, hint, count, grid, empty);
        const heroes = PERSONAGENS.slice().sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
        let selected = value || "";
        let suggestion = "";
        function paintToggle() {
            toggle.replaceChildren();
            const hero = heroByName(selected);
            if (hero) {
                const img = make("img", "mm-selected-image");
                setThumb(img, hero.img, 160);
                img.alt = "";
                toggle.append(img);
            }
            toggle.append(make("span", "mm-toggle-label", selected || "Escolher personagem"));
            toggle.append(make("span", "mm-toggle-chevron", panel.hidden ? "⌄" : "⌃"));
            toggle.setAttribute("aria-expanded", String(!panel.hidden));
        }
        function close() {
            panel.hidden = true;
            paintToggle();
        }
        function choose(name) {
            selected = name;
            onChange(name);
            close();
            toggle.focus({ preventScroll: true });
        }
        function results() {
            const query = D.norm(search.value);
            const found = heroes.filter(h => D.norm(h.nome).includes(query));
            suggestion = query ? found.find(h => D.norm(h.nome).startsWith(query) && D.norm(h.nome).length > query.length)?.nome || "" : "";
            typed.textContent = search.value;
            suffix.textContent = suggestion ? suggestion.slice(search.value.length) : "";
            grid.replaceChildren();
            found.forEach(hero => {
                const item = button("", "mm-hero-item", () => choose(hero.nome));
                item.setAttribute("aria-label", hero.nome);
                const img = make("img", "mm-hero-art");
                setThumb(img, hero.img, 160);
                img.alt = "";
                img.loading = "lazy";
                img.addEventListener("error", () => { img.classList.add("mm-image-missing"); });
                item.append(img, make("span", "mm-hero-name", hero.nome));
                grid.append(item);
            });
            empty.hidden = found.length > 0;
            count.textContent = found.length + (found.length === 1 ? " personagem" : " personagens");
            grid.scrollTop = 0;
        }
        search.addEventListener("input", results);
        search.addEventListener("keydown", e => {
            if ((e.key === "ArrowRight" || e.key === "Tab") && suggestion &&
                search.selectionStart === search.value.length && search.selectionEnd === search.value.length) {
                e.preventDefault();
                search.value = suggestion;
                results();
            } else if (e.key === "Enter") {
                e.preventDefault();
                const found = heroes.filter(h => D.norm(h.nome).includes(D.norm(search.value)));
                if (found.length === 1) choose(found[0].nome);
                else grid.querySelector("button")?.focus();
            } else if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                close();
                toggle.focus();
            }
        });
        toggle.addEventListener("click", () => {
            const opening = panel.hidden;
            document.querySelectorAll(".mm-hero-panel:not([hidden])").forEach(other => {
                if (other !== panel) {
                    other.hidden = true;
                    other.parentElement.querySelector(".mm-hero-toggle")?.setAttribute("aria-expanded", "false");
                    const chevron = other.parentElement.querySelector(".mm-toggle-chevron");
                    if (chevron) chevron.textContent = "⌄";
                }
            });
            panel.hidden = !opening;
            if (opening) {
                search.value = "";
                results();
                search.focus({ preventScroll: true });
                panel.scrollIntoView({ block: "nearest", behavior: "smooth" });
            }
            paintToggle();
        });
        wrap.append(toggle, panel);
        paintToggle();
        return wrap;
    }

    function durationField(round, label) {
        const box = make("div", "mm-field");
        box.append(make("span", "mm-label", label));
        const row = make("div", "mm-duration");
        const seconds = Math.floor((round.durationMs || 0) / 1000);
        const mins = input("number", Math.floor(seconds / 60));
        const secs = input("number", seconds % 60);
        [mins, secs].forEach((el, i) => {
            el.min = "0";
            el.step = "1";
            if (i === 1) el.max = "59";
            el.setAttribute("aria-label", label + (i ? " em segundos" : " em minutos"));
            el.addEventListener("input", () => {
                const m = Number(mins.value), s = Number(secs.value);
                round.durationMs = Number.isInteger(m) && m >= 0 && Number.isInteger(s) && s >= 0 && s < 60
                    ? (m * 60 + s) * 1000 : NaN;
            });
        });
        row.append(mins, make("span", "", "min"), secs, make("span", "", "s"));
        box.append(row);
        return box;
    }

    function winnerLabel(draft, value) {
        if (value === "draw") return "Empate";
        if (draft.format === "team") return "Equipe " + (value === "0" ? "A" : "B");
        return draft.players[Number(value)]?.name.trim() || "Jogador " + (Number(value) + 1);
    }
    function winnerSelect(draft, value, onChange, allowDraw) {
        const select = make("select", "mm-input mm-winner-select");
        select.append(option("", "Selecione o vencedor"));
        const count = draft.format === "team" ? 2 : draft.players.length;
        for (let i = 0; i < count; i++) {
            const o = option(String(i), winnerLabel(draft, String(i)));
            o.dataset.winnerIndex = String(i);
            select.append(o);
        }
        if (allowDraw) select.append(option("draw", "Empate"));
        select.value = value;
        select.addEventListener("change", () => onChange(select.value));
        return select;
    }
    function updateWinnerLabels(root, draft) {
        root.querySelectorAll("[data-winner-index]").forEach(o => {
            o.textContent = winnerLabel(draft, o.dataset.winnerIndex);
        });
    }
    function playerFields(root, draft) {
        const section = make("section", "mm-section");
        section.append(make("h3", "mm-heading", "Jogadores"));
        draft.players.forEach((p, i) => {
            const card = make("div", "mm-player-card");
            const team = draft.format === "team" ? " · Equipe " + (p.team === 0 ? "A" : "B") : "";
            card.append(make("div", "mm-card-title", "Jogador " + (i + 1) + team));
            const name = input("text", p.name);
            name.id = "mm-player-name-" + i + "-" + (++pickerCounter);
            name.placeholder = "Nome do jogador";
            name.addEventListener("input", () => {
                p.name = name.value;
                updateWinnerLabels(root.closest(".match-manager") || root, draft);
            });
            card.append(field("Nome", name));
            if (draft.format !== "bestof3") {
                const heroField = make("div", "mm-field");
                heroField.append(make("span", "mm-label", "Personagem"), heroPicker(p.hero, h => { p.hero = h; }));
                card.append(heroField);
            }
            section.append(card);
        });
        root.append(section);
        section.querySelectorAll("input[type=text]").forEach(attachPlayerNameAutocomplete);
    }
    function seriesFields(root, draft) {
        root.replaceChildren();
        const section = make("section", "mm-section");
        section.append(make("h3", "mm-heading", "Combates da Melhor de 3"));
        const early = input("checkbox", "", "mm-checkbox");
        early.checked = draft.early;
        const earlyLabel = make("label", "mm-check-label");
        earlyLabel.append(early, make("span", "", "Encerrar antes de alguém chegar a duas vitórias"));
        section.append(earlyLabel);
        early.addEventListener("change", () => { draft.early = early.checked; seriesFields(root, draft); });
        if (draft.early) {
            const count = make("select", "mm-input");
            [1, 2, 3].forEach(n => count.append(option(String(n), n + (n === 1 ? " combate" : " combates"))));
            count.value = String(draft.earlyCount);
            count.addEventListener("change", () => { draft.earlyCount = Number(count.value); seriesFields(root, draft); });
            section.append(field("Quantidade de combates disputados", count));
        }
        const rounds = D.activeRounds(draft);
        const score = [0, 0];
        rounds.forEach(r => { if (r.winner === "0" || r.winner === "1") score[Number(r.winner)]++; });
        section.append(make("p", "mm-score", "Placar parcial · " + score[0] + " × " + score[1]));
        rounds.forEach((round, i) => {
            const card = make("div", "mm-round-card");
            card.append(make("div", "mm-card-title", "Combate " + (i + 1)));
            round.heroes.forEach((hero, side) => {
                const f = make("div", "mm-field");
                f.append(make("span", "mm-label", winnerLabel(draft, String(side)) + " · personagem"),
                    heroPicker(hero, h => { round.heroes[side] = h; }));
                card.append(f);
            });
            card.append(durationField(round, "Tempo do combate"));
            const select = winnerSelect(draft, round.winner, val => {
                round.winner = val;
                if (D.activeRounds(draft).length !== rounds.length) seriesFields(root, draft);
                else {
                    const s = [0, 0];
                    D.activeRounds(draft).forEach(r => { if (r.winner === "0" || r.winner === "1") s[Number(r.winner)]++; });
                    section.querySelector(".mm-score").textContent = "Placar parcial · " + s[0] + " × " + s[1];
                }
            }, false);
            card.append(field("Vencedor do combate", select));
            section.append(card);
        });
        root.append(section);
    }
    function renderForm(root, draft, isAdd) {
        root.replaceChildren();
        if (isAdd) {
            const mode = make("select", "mm-input");
            [["1v1", "1v1"], ["team", "Equipe 2v2"], ["bestof3", "Melhor de 3"]].forEach(([v, t]) => mode.append(option(v, t)));
            mode.value = draft.format;
            mode.addEventListener("change", () => {
                const next = D.newDraft(mode.value, draft.timestamp);
                next.players.forEach((p, i) => {
                    if (draft.players[i]) { p.name = draft.players[i].name; p.hero = draft.players[i].hero; }
                });
                addDraft = next;
                renderForm(root, next, true);
            });
            root.append(field("Formato da partida", mode));
        } else {
            const label = draft.format === "bestof3" ? "Melhor de 3" : draft.format === "team" ? "Equipe 2v2" : draft.format === "ffa" ? "Todos contra todos" : "1v1";
            root.append(make("div", "mm-format-tag", label));
        }
        const date = input("datetime-local", localDate(draft.timestamp));
        date.addEventListener("input", () => { draft.timestamp = new Date(date.value).getTime(); });
        root.append(field("Data e hora da partida", date));
        playerFields(root, draft);
        if (draft.format === "bestof3") {
            const rounds = make("div", "mm-rounds");
            root.append(rounds);
            seriesFields(rounds, draft);
        } else {
            const result = make("section", "mm-section");
            result.append(make("h3", "mm-heading", "Resultado"));
            result.append(durationField(draft.rounds[0], "Tempo da partida"));
            result.append(field("Vencedor", winnerSelect(draft, draft.winner, v => { draft.winner = v; }, true)));
            root.append(result);
        }
        const error = make("p", "match-manager-error mm-form-error");
        error.setAttribute("role", "alert");
        error.hidden = true;
        root.append(error);
    }
    function showError(root, message) {
        const el = root.querySelector(".mm-form-error");
        if (!el) return;
        el.textContent = message;
        el.hidden = !message;
        if (message) el.scrollIntoView({ block: "nearest" });
    }
    function fingerprint(p) {
        return JSON.stringify([p.mode, p.timestamp, p.durationMs, p.participants, p.combats]);
    }

    // As alterações do post e dos contadores são enviadas juntas ao Firebase.
    async function commit(postId, oldPost, newPost) {
        const before = oldPost ? aggregateHeroStatsFromPosts({ x: oldPost }).agg : {};
        const after = newPost ? aggregateHeroStatsFromPosts({ x: newPost }).agg : {};
        const updates = {};
        const base = "posts/" + postId;
        if (!newPost) updates[base] = null;
        else if (!oldPost) updates[base] = newPost;
        else ["participants", "mode", "combats", "durationMs", "timestamp"].forEach(k => { updates[base + "/" + k] = newPost[k]; });
        const inc = firebase.database.ServerValue.increment;
        const names = [...new Set([...Object.keys(before), ...Object.keys(after)])];
        const current = {};
        await Promise.all(names.map(async name => {
            current[name] = (await db.ref("heroStats/" + heroKey(name)).once("value")).val() || {};
        }));
        function change(path, count, delta) {
            const amount = delta < 0 ? Math.max(-Number(count || 0), delta) : delta;
            if (amount) updates[path] = inc(amount);
        }
        names.forEach(name => {
            const a = before[name] || { wins: 0, losses: 0, vs: {} };
            const b = after[name] || { wins: 0, losses: 0, vs: {} };
            const key = heroKey(name), prefix = "heroStats/" + key, cur = current[name];
            if (b.wins !== a.wins || b.losses !== a.losses) updates[prefix + "/name"] = name;
            change(prefix + "/wins", cur.wins, b.wins - a.wins);
            change(prefix + "/losses", cur.losses, b.losses - a.losses);
            new Set([...Object.keys(a.vs), ...Object.keys(b.vs)]).forEach(opp => {
                const av = a.vs[opp] || { wins: 0, losses: 0 };
                const bv = b.vs[opp] || { wins: 0, losses: 0 };
                if (av.wins === bv.wins && av.losses === bv.losses) return;
                const vp = prefix + "/vs/" + heroKey(opp);
                const vc = cur.vs?.[heroKey(opp)] || {};
                updates[vp + "/name"] = opp;
                change(vp + "/wins", vc.wins, bv.wins - av.wins);
                change(vp + "/losses", vc.losses, bv.losses - av.losses);
            });
        });
        await db.ref().update(updates);
        refreshAfterMatchChange();
    }
    function validNames(draft) {
        const allowed = heroNames();
        draft.players.forEach(p => { if (p.original?.hero) allowed.add(p.original.hero); });
        draft.rounds.forEach(r => (r.heroes || []).forEach(h => {
            if (r.original && (r.original.p1Hero === h || r.original.p2Hero === h)) allowed.add(h);
        }));
        return D.validate(draft, allowed);
    }
    function openAdd() {
        addDraft = D.newDraft("1v1", Date.now());
        renderForm(byId("add-match-manager"), addDraft, true);
    }
    async function submitAdd() {
        if (!addDraft) return;
        const root = byId("add-match-manager"), btn = byId("btn-submit-add-match");
        const error = validNames(addDraft);
        showError(root, error);
        if (error) return;
        btn.disabled = true;
        try {
            const id = db.ref("posts").push().key;
            await commit(id, null, D.build(addDraft));
            addDraft = null;
            alert("Partida registrada no feed e nas estatísticas.");
            showScreen("screen-tools");
        } catch (e) {
            showError(root, "Não foi possível registrar a partida. Verifique a conexão e tente novamente.");
        } finally { btn.disabled = false; }
    }
    async function openEdit(postId) {
        if (!ensureAdmin()) return;
        let post;
        try { post = (await db.ref("posts/" + postId).once("value")).val(); }
        catch (e) { alert("Não foi possível abrir a partida. Verifique a conexão."); return; }
        if (!post) { alert("Esta partida não existe mais."); return; }
        if (/^[A-Z2-9]{8}$/.test(String(post.tournament?.code || "")) && window.openTournamentByCode) {
            window.openTournamentByCode(post.tournament.code); return;
        }
        const draft = D.fromPost(post);
        draft.players.forEach(p => { p.hero = CatalogReleases.canonicalHeroName(p.hero); });
        draft.rounds.forEach(r => { r.heroes = r.heroes.map(CatalogReleases.canonicalHeroName); });
        edit = { id: postId, old: post, draft };
        renderForm(byId("match-edit-fields"), edit.draft, false);
        const dialog = byId("match-edit-modal");
        if (!dialog.open) dialog.showModal();
        dialog.scrollTop = 0;
    }
    function closeEdit() {
        const dialog = byId("match-edit-modal");
        if (dialog.open) dialog.close();
        edit = null;
    }
    async function checkCurrent(ctx) {
        const current = (await db.ref("posts/" + ctx.id).once("value")).val();
        if (!current || fingerprint(current) !== fingerprint(ctx.old)) {
            throw new Error("A partida mudou ou foi excluída em outro dispositivo. Feche e abra a edição novamente.");
        }
    }
    async function saveEdit() {
        if (!edit) return;
        const ctx = edit, root = byId("match-edit-fields"), btn = byId("me-save");
        const error = validNames(ctx.draft);
        showError(root, error);
        if (error) return;
        btn.disabled = true;
        byId("me-delete").disabled = true;
        try {
            await checkCurrent(ctx);
            await commit(ctx.id, ctx.old, D.build(ctx.draft));
            closeEdit();
        } catch (e) {
            showError(root, e.message?.startsWith("A partida mudou") ? e.message : "Não foi possível salvar. Verifique a conexão e tente novamente.");
        } finally { btn.disabled = false; byId("me-delete").disabled = false; }
    }
    async function deleteEdit() {
        if (!edit || !window.confirm("Excluir esta partida definitivamente? O feed e as estatísticas serão atualizados.")) return;
        const ctx = edit, btn = byId("me-delete");
        btn.disabled = true;
        byId("me-save").disabled = true;
        try {
            await checkCurrent(ctx);
            await commit(ctx.id, ctx.old, null);
            closeEdit();
        } catch (e) {
            showError(byId("match-edit-fields"), e.message?.startsWith("A partida mudou") ? e.message : "Não foi possível excluir a partida. Verifique a conexão.");
        } finally { btn.disabled = false; byId("me-save").disabled = false; }
    }
    async function hideEdit() {
        if (!edit || !window.confirm("Ocultar esta partida do feed e do ranking de jogadores?")) return;
        const ctx = edit, btn = byId("me-hide");
        btn.disabled = true;
        try {
            await checkCurrent(ctx);
            await db.ref("posts/" + ctx.id + "/hidden").set(true);
            closeEdit();
        } catch (e) {
            showError(byId("match-edit-fields"), e.message?.startsWith("A partida mudou") ? e.message : "Não foi possível ocultar a partida.");
        } finally { btn.disabled = false; }
    }
    byId("me-hide").addEventListener("click", hideEdit);
    byId("me-cancel").addEventListener("click", closeEdit);
    byId("me-save").addEventListener("click", saveEdit);
    byId("me-delete").addEventListener("click", deleteEdit);
    byId("match-edit-modal").addEventListener("close", () => { if (!byId("match-edit-modal").open) edit = null; });
    window.openMatchEdit = openEdit;
    window.MatchManager = { openAdd, submitAdd, closeEdit };
})();
