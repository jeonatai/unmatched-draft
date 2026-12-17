(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const dialog = $("tournament-dialog"), content = $("t-content"), title = $("t-title"), notice = $("t-notice");
  const state = { screen: "", code: "", view: null, playerToken: "", adminToken: "", pairDraft: null };
  let busy = false, poll = null, tick = null, livePoll = null, liveBusy = false;
  const norm = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").trim();
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };
  function btn(text, action, cls = "") {
    const b = el("button", cls, text); b.type = "button";
    b.addEventListener("click", action); return b;
  }
  function input(type, value = "", placeholder = "") {
    const i = el("input", "t-input"); i.type = type; i.value = value; i.placeholder = placeholder; return i;
  }
  function field(label, control) {
    const f = el("label", "t-field"); f.append(el("span", "", label), control); return f;
  }
  function option(value, text) { const o = el("option", "", text); o.value = value; return o; }
  function actions(...items) { const row = el("div", "t-actions"); row.append(...items); return row; }
  function card(heading) {
    const c = el("section", "t-card t-stack");
    if (heading) c.append(el("h3", "", heading)); return c;
  }
  function message(text) { notice.textContent = text || ""; notice.hidden = !text; }
  function screen(name, heading) {
    state.screen = name; title.textContent = heading; content.replaceChildren(); message("");
  }
  function storage(code, role, value) {
    const key = "unmatched_tournament_" + code + "_" + role;
    try {
      if (value === undefined) return sessionStorage.getItem(key) || "";
      if (value) sessionStorage.setItem(key, value); else sessionStorage.removeItem(key);
    } catch (_) {}
    return "";
  }
  function localDate(ms) {
    const d = new Date(ms), pad = x => String(x).padStart(2, "0");
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }
  function dateLabel(ms) { return new Date(ms).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }); }
  function duration(ms) {
    const sec = Math.max(0, Math.floor((Number(ms) || 0) / 1000)), h = Math.floor(sec / 3600);
    const pad = n => String(n).padStart(2, "0");
    return (h ? pad(h) + ":" : "") + pad(Math.floor(sec / 60) % 60) + ":" + pad(sec % 60);
  }
  async function api(action, data = {}) {
    const url = window.TOURNAMENT_API_URL;
    if (!url) throw Error("Configure o endereço do servidor gratuito em tournament-config.js.");
    const controller = new AbortController(), timeout = setTimeout(() => controller.abort(), 65000);
    try {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...data }), signal: controller.signal });
      let body;
      try { body = await res.json(); } catch (_) { throw Error("O servidor de torneios não respondeu corretamente."); }
      if (!res.ok || body.error) throw Error(body.error?.message || "Não foi possível concluir a operação.");
      return body.result;
    } catch (e) {
      if (e.name === "AbortError" || e instanceof TypeError) throw Error("Sem conexão com o servidor de torneios.");
      throw e;
    } finally { clearTimeout(timeout); }
  }
  async function run(fn) {
    if (busy) return;
    busy = true; dialog.setAttribute("aria-busy", "true"); message("");
    try { await fn(); } catch (e) { message(e.message || "Ocorreu um erro."); }
    finally { busy = false; dialog.removeAttribute("aria-busy"); }
  }
  function credentials() { return { code: state.code, playerToken: state.playerToken, adminToken: state.adminToken }; }
  function showDialog() { if (!dialog.open) dialog.showModal(); }
  function stop() {
    clearInterval(poll); clearInterval(tick); poll = tick = null;
    state.screen = ""; state.view = null; state.pairDraft = null;
    content.replaceChildren();
  }
  function startTimers() {
    clearInterval(poll); clearInterval(tick);
    poll = setInterval(() => {
      if (!document.hidden && dialog.open && state.screen === "tournament" && !busy) refresh(false).catch(() => {});
    }, 20000);
    tick = setInterval(() => {
      dialog.querySelectorAll("[data-t-start]").forEach(node => {
        node.textContent = duration(Date.now() - Number(node.dataset.tStart));
      });
    }, 1000);
  }
  function menu() {
    screen("menu", "Torneios");
    content.append(el("p", "t-help", "Crie uma eliminatória ou entre usando o código do torneio."),
      actions(btn("Criar torneio", createForm), btn("Entrar com código", joinForm, "t-secondary")));
  }
  function joinForm() {
    screen("join", "Entrar em torneio");
    const code = input("text", "", "Ex. ABCD2345"); code.maxLength = 8; code.autocapitalize = "characters";
    content.append(field("Código do torneio", code),
      actions(btn("Continuar", () => run(() => openTournament(code.value))), btn("Voltar", menu, "t-secondary")));
  }
  function createForm() {
    screen("create", "Criar torneio");
    const form = el("form", "t-form");
    const name = input("text", "", "Nome do torneio"); name.required = true; name.maxLength = 80;
    const date = input("datetime-local", localDate(Date.now() + 86400000)); date.required = true;
    const mode = el("select", "t-input");
    mode.append(option("single", "1v1 · 2 personagens por jogador"), option("bestof3", "Melhor de 3 · 4 personagens por jogador"));
    const elimination = el("select", "t-input");
    elimination.append(option("single", "Normal · eliminado após 1 derrota"), option("double", "Dupla · eliminado após 2 derrotas"),
      option("swiss", "Suíço · pontos por rodada"));
    const count = el("select", "t-input"), names = el("div", "t-stack"), nameValues = [];
    for (let n = 2; n <= 32; n++) count.append(option(String(n), n + " jogadores"));
    const swissRounds = input("number", "1"); swissRounds.min = "1"; swissRounds.step = "1";
    const swissField = field("Quantidade de rodadas suíças", swissRounds);
    const heroMode = el("select", "t-input");
    heroMode.append(option("round", "Novo sorteio a cada rodada"), option("fixed", "Personagens fixos até o fim"));
    let customRounds = false;
    function updateSwiss() {
      const n = Number(count.value), max = n % 2 ? n : n - 1;
      swissRounds.max = String(max);
      if (!customRounds || Number(swissRounds.value) > max) swissRounds.value = String(Math.min(max, Math.ceil(Math.log2(n)) + 1));
      swissField.hidden = elimination.value !== "swiss";
      swissRounds.required = !swissField.hidden;
    }
    swissRounds.addEventListener("input", () => { customRounds = true; });
    elimination.addEventListener("change", updateSwiss);
    function renderNames() {
      names.replaceChildren();
      for (let i = 0; i < Number(count.value); i++) {
        const name = input("text", nameValues[i] || "", "Nome do jogador " + (i + 1));
        name.required = true; name.maxLength = 40;
        name.addEventListener("input", () => { nameValues[i] = name.value; });
        names.append(field("Jogador " + (i + 1), name));
      }
    }
    const password = input("password", "", "Senha de administrador dos torneios"); password.autocomplete = "current-password"; password.required = true; password.minLength = 12; password.maxLength = 128;
    const heroSection = card("Personagens disponíveis");
    const search = input("search", "", "Pesquisar personagem");
    const grid = el("div", "t-hero-grid"), counter = el("p", "t-help");
    const selected = new Set(PERSONAGENS.map(h => h.nome));
    function updateCount() {
      const needed = Number(count.value) * (mode.value === "single" ? 2 : 4);
      counter.textContent = selected.size + " disponíveis · " + needed + " necessários na primeira rodada" +
        (selected.size < needed ? " · Selecione mais personagens ou reduza os jogadores." : "");
    }
    function drawHeroes() {
      grid.replaceChildren();
      PERSONAGENS.slice().sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))
        .filter(h => norm(h.nome).includes(norm(search.value))).forEach(h => {
          const label = el("label", "t-hero-label"), check = el("input");
          check.type = "checkbox"; check.checked = selected.has(h.nome);
          check.addEventListener("change", () => { if (check.checked) selected.add(h.nome); else selected.delete(h.nome); updateCount(); });
          const img = el("img"); img.src = h.img; img.alt = ""; img.loading = "lazy";
          label.append(check, img, el("span", "", h.nome)); grid.append(label);
        });
    }
    search.addEventListener("input", drawHeroes); count.addEventListener("change", () => { renderNames(); updateCount(); updateSwiss(); }); mode.addEventListener("change", updateCount);
    heroSection.append(el("p", "t-help", "Desmarque os personagens que devem ficar fora do sorteio."), search,
      actions(btn("Marcar todos", () => { PERSONAGENS.forEach(h => selected.add(h.nome)); drawHeroes(); updateCount(); }, "t-secondary"),
        btn("Desmarcar todos", () => { selected.clear(); drawHeroes(); updateCount(); }, "t-secondary")), grid, counter);
    renderNames(); drawHeroes(); updateCount(); updateSwiss();
    const submit = el("button", "", "Criar torneio"); submit.type = "submit";
    form.append(field("Nome do torneio", name), field("Data e horário", date), field("Formato dos confrontos", mode), field("Sistema do torneio", elimination), swissField,
      field("Personagens", heroMode),
      field("Quantidade de jogadores", count), names, el("p", "t-help", "Os nomes poderão registrar uma senha ao entrar."),
      heroSection, field("Senha de administrador dos torneios", password), actions(submit, btn("Voltar", menu, "t-secondary")));
    form.addEventListener("submit", e => {
      e.preventDefault(); run(async () => {
        const result = await api("create", { title: name.value, date: new Date(date.value).getTime(), mode: mode.value, elimination: elimination.value,
          heroMode: heroMode.value, swissRounds: elimination.value === "swiss" ? Number(swissRounds.value) : null,
          names: Array.from(names.querySelectorAll("input"), i => i.value.trim()),
          excluded: PERSONAGENS.filter(h => !selected.has(h.nome)).map(h => h.nome), password: password.value });
        storage(result.code, "admin", result.adminToken); password.value = "";
        showRecovery(result.code, result.ownerKey);
      });
    });
    content.append(form);
  }
  function showRecovery(code, key) {
    screen("recovery", "Guarde a chave do criador");
    const value = input("text", key); value.readOnly = true;
    content.append(el("p", "t-help", "Esta chave identifica o criador. Guarde-a em local privado para administrar o torneio em outro dispositivo."),
      field("Chave de recuperação", value), actions(btn("Copiar chave", async () => {
        try { await navigator.clipboard.writeText(key); message("Chave copiada."); }
        catch (_) { value.focus(); value.select(); message("Selecione e copie a chave."); }
      }, "t-secondary"), btn("Abrir torneio", () => run(() => openTournament(code)))));
  }
  async function openTournament(rawCode) {
    const code = String(rawCode || "").trim().toUpperCase();
    if (!/^[A-Z2-9]{8}$/.test(code)) throw Error("Informe um código de 8 caracteres.");
    state.code = code; state.playerToken = storage(code, "player"); state.adminToken = storage(code, "admin");
    state.view = null; state.pairDraft = null; state.pairDirty = false;
    screen("tournament", "Torneio");
    content.append(el("p", "t-help", "Carregando torneio…"));
    try { await refresh(true); startTimers(); }
    catch (e) {
      content.append(actions(btn("Tentar novamente", () => run(() => openTournament(code)), "t-secondary"),
        btn("Voltar", menu, "t-secondary")));
      throw e;
    }
  }
  async function refresh(force) {
    const code = state.code;
    const result = await api("get", credentials());
    if (state.code !== code || state.screen !== "tournament" || !dialog.open) return;
    const v = result.tournament;
    if (state.playerToken && !v.playerId) { state.playerToken = ""; storage(code, "player", ""); }
    if (state.adminToken && !v.admin) { state.adminToken = ""; storage(code, "admin", ""); }
    if (force || !state.view || state.view.revision !== v.revision ||
      state.view.playerId !== v.playerId || state.view.admin !== v.admin) {
      const started = state.view?.status === "setup" && v.status === "running";
      state.view = v; renderTournament(v);
      if (started) message("O torneio começou! Confira seu confronto na rodada atual.");
    }
  }
  async function command(action, extra = {}) {
    const result = await api(action, { ...credentials(), ...extra });
    await refresh(true);
    if (result.publicationPending) message("Resultado salvo. O administrador pode reenviar a publicação pendente.");
  }
  function shareLink() {
    const url = new URL(window.location.href); url.search = ""; url.hash = "";
    url.searchParams.set("tournament", state.code); return url.toString();
  }
  async function copyInvite() {
    const link = shareLink();
    try { await navigator.clipboard.writeText(link); message("Link copiado."); }
    catch (_) { window.prompt("Copie o link do torneio", link); }
  }
  function nameOf(v, id) { return id ? (v.names[id] || "Jogador") : "A definir"; }
  function stateLabel(s) {
    return ({ waiting: "Aguardando jogadores ou sorteio", ready: "Pronto para iniciar", draft: "Banimentos e escolhas",
      choosing: "Escolha secreta", playing: "Em combate", finished: "Finalizado", bye: "Avança sem combate", cancelled: "Cancelado" })[s] || s;
  }
  function readinessLabel(s) {
    return ({ drawn: "Sorteou · aguardando iniciar a rodada", needsDraw: "Aguardando sorteio", needsLogin: "Aguardando entrada", pairing: "Aguardando chaveamento",
      playing: "Em combate", draft: "Em banimentos", choosing: "Escolhendo personagem", bye: "Folga", finished: "Confronto finalizado",
      eliminated: "Eliminado", ended: "Torneio encerrado" })[s] || "Aguardando";
  }
  function matchCard(v, m, round) {
    const c = card(); c.classList.add("t-match"); if (m.state === "playing") c.classList.add("t-playing");
    const top = el("div", "t-title-row");
    top.append(el("h4", "", nameOf(v, m.slots[0]) + " × " + nameOf(v, m.slots[1])),
      el("span", "t-pill" + (m.state === "playing" ? " t-active" : ""), stateLabel(m.state)));
    c.append(top);
    if (v.mode === "bestof3") c.append(el("p", "t-help", "Placar · " + (m.score[m.slots[0]] || 0) + " × " + (m.score[m.slots[1]] || 0)));
    if (m.state === "playing") {
      const arena = el("div", "t-arena");
      m.slots.forEach((p, i) => {
        if (i) arena.append(el("span", "t-versus", "VS"));
        const side = el("div", "t-arena-side"), hero = PERSONAGENS.find(h => h.nome === m.heroes[p]);
        if (hero) { const img = el("img"); img.src = hero.img; img.alt = ""; side.append(img); }
        side.append(el("strong", "", nameOf(v, p)), el("span", "t-help", m.heroes[p] || "?")); arena.append(side);
      });
      c.append(arena);
      const clock = el("span", "t-clock", duration(Date.now() - m.startedAt)); clock.dataset.tStart = String(m.startedAt);
      const line = el("p", "t-help", "Tempo · "); line.append(clock); c.append(line);
    }
    if (m.fights.length) {
      const history = el("details"); history.append(el("summary", "t-help", "Combates anteriores (" + m.fights.length + ")"));
      m.fights.forEach(f => history.append(el("p", "t-help", "Combate " + f.number + " · " +
        nameOf(v, m.slots[0]) + " com " + (f.heroes[m.slots[0]] || "?") + " × " +
        nameOf(v, m.slots[1]) + " com " + (f.heroes[m.slots[1]] || "?") + " · venceu " + nameOf(v, f.winner) + " · " + duration(f.durationMs))));
      c.append(history);
    }
    if (m.winner) c.append(el("p", "t-help", "Avança · " + nameOf(v, m.winner)));
    const participant = !!v.playerId && m.slots.includes(v.playerId);
    if (participant && m.state === "ready") c.append(actions(btn("Iniciar combate", () => run(() => command("begin", { matchId: m.id })))));
    if (participant && m.action) {
      const labels = { save: "Salvar um personagem", ban: "Banir um personagem do oponente",
        final: "Escolher o segundo personagem", choose: "Escolher personagem para este combate" };
      const choices = el("div", "t-hero-grid");
      m.action.heroes.forEach(h => choices.append(heroButton(h, () => {
        if (window.confirm(labels[m.action.kind] + " · " + h + "?")) run(() => command("choose", { matchId: m.id, hero: h }));
      })));
      c.append(el("p", "t-help", labels[m.action.kind]), choices);
    } else if (participant && ["draft", "choosing"].includes(m.state)) c.append(el("p", "t-help", "Aguardando a escolha do oponente."));
    if (m.state === "playing" && (participant || v.admin)) {
      const buttons = m.slots.map(winnerId => btn(nameOf(v, winnerId) + " venceu", () => {
        if (window.confirm("Registrar a vitória de " + nameOf(v, winnerId) + "?")) {
          run(() => command("report", { matchId: m.id, winnerId, fightNo: m.fightNo, startedAt: m.startedAt, asAdmin: !participant && v.admin }));
        }
      }, "t-secondary"));
      c.append(actions(...buttons));
    }
    return c;
  }
  function heroButton(name, action) {
    const b = btn("", action, "t-hero"), h = PERSONAGENS.find(x => x.nome === name);
    if (h) { const img = el("img"); img.src = h.img; img.alt = ""; img.loading = "lazy"; b.append(img); }
    b.append(el("span", "", name)); return b;
  }
  function backToTournament() {
    screen("tournament", "Torneio"); renderTournament(state.view);
  }
  function correctionMenu(v) {
    screen("corrections", "Correções do administrador");
    content.append(el("p", "t-help", "Revise confrontos e resultados. Correções de vencedores podem exigir que as rodadas seguintes sejam jogadas novamente."));
    v.rounds.forEach(r => {
      const section = card("Rodada " + r.number);
      const canPair = r.matches.every(m => !!m.slots[0]) && v.rounds.filter(x => x.number < r.number)
        .every(x => x.matches.every(m => ["finished", "bye"].includes(m.state)));
      if (canPair) section.append(actions(btn("Corrigir confrontos", () => pairCorrection(v, r), "t-secondary")));
      r.matches.forEach(m => {
        if (!m.fights.length && !["draft", "choosing", "playing"].includes(m.state)) return;
        const label = nameOf(v, m.slots[0]) + " × " + nameOf(v, m.slots[1]);
        section.append(el("strong", "t-help", label));
        m.fights.forEach(f => section.append(actions(btn("Corrigir combate " + f.number + " · venceu " + nameOf(v, f.winner),
          () => resultCorrection(v, m, f), "t-secondary"))));
        section.append(actions(btn("Reiniciar confronto", () => run(async () => {
          if (!window.confirm("Reiniciar este confronto e remover as rodadas posteriores? Os resultados afetados sairão do feed.")) return;
          const result = await api("resetMatch", { ...credentials(), revision: v.revision, matchId: m.id });
          screen("tournament", "Torneio"); await refresh(true); message(result.publicationPending ? "Confronto reiniciado. Reenvie a publicação pendente pelo acesso admin." : "Confronto reiniciado.");
        }), "t-secondary")));
      });
      content.append(section);
    });
    content.append(actions(btn("Atualizar dados", () => run(async () => {
      screen("tournament", "Torneio"); await refresh(true);
      if (state.view?.admin) correctionMenu(state.view);
    }), "t-secondary"), btn("Voltar ao torneio", backToTournament, "t-secondary")));
  }
  function parseDuration(value) {
    const parts = value.trim().split(":");
    if (parts.length < 2 || parts.length > 3 || parts.some(p => !/^\d+$/.test(p)) ||
      Number(parts.at(-1)) > 59 || (parts.length === 3 && Number(parts[1]) > 59)) return null;
    const seconds = parts.reduce((n, p) => n * 60 + Number(p), 0);
    return seconds <= 604800 ? seconds * 1000 : null;
  }
  function resultCorrection(v, m, f) {
    screen("correctionResult", "Corrigir combate " + f.number);
    const winner = el("select", "t-input");
    m.slots.forEach(p => winner.append(option(p, nameOf(v, p)))); winner.value = f.winner;
    const initial = duration(f.durationMs), time = input("text", initial, "MM:SS ou HH:MM:SS");
    const form = el("form", "t-form"), save = el("button", "", "Salvar correção"); save.type = "submit";
    form.append(el("p", "t-help", nameOf(v, m.slots[0]) + " × " + nameOf(v, m.slots[1])),
      field("Vencedor", winner), field("Tempo (MM:SS ou HH:MM:SS)", time),
      el("p", "t-help", "Ao mudar o vencedor, as rodadas posteriores serão removidas e precisarão ser refeitas. O feed e as estatísticas serão ajustados."),
      actions(save, btn("Voltar", () => correctionMenu(v), "t-secondary")));
    form.addEventListener("submit", e => {
      e.preventDefault(); run(async () => {
        const ms = time.value === initial ? f.durationMs : parseDuration(time.value);
        if (ms === null) throw Error("Informe um tempo válido de até 7 dias.");
        if (!window.confirm("Salvar esta correção? Se o vencedor mudar, rodadas posteriores serão removidas.")) return;
        const result = await api("correctResult", { ...credentials(), revision: v.revision, matchId: m.id, fightNo: f.number, winnerId: winner.value, durationMs: ms });
        screen("tournament", "Torneio"); await refresh(true); message(result.publicationPending ? "Correção salva. Reenvie a publicação pendente pelo acesso admin." : "Resultado corrigido.");
      });
    });
    content.append(form);
  }
  function pairCorrection(v, round) {
    screen("correctionPairs", "Corrigir confrontos · rodada " + round.number);
    const ids = [...new Set(round.matches.flatMap(m => m.slots).filter(Boolean))];
    const pairs = round.matches.map(m => m.slots.slice()), form = el("form", "t-form"), rows = el("div", "t-stack");
    function drawRows() {
      rows.replaceChildren();
      pairs.forEach((pair, i) => {
        const row = el("div", "t-pair");
        [0, 1].forEach(side => {
          const select = el("select", "t-input"); select.setAttribute("aria-label", "Jogador " + (side + 1));
          select.append(option("", side ? "Folga" : "Selecione"));
          ids.forEach(id => select.append(option(id, nameOf(v, id)))); select.value = pair[side] || "";
          select.addEventListener("change", () => { pair[side] = select.value || null; });
          if (side) row.append(el("span", "", "×")); row.append(select);
        });
        rows.append(row, actions(btn("Remover linha", () => { pairs.splice(i, 1); drawRows(); }, "t-secondary")));
      });
    }
    drawRows();
    const save = el("button", "", "Salvar novos confrontos"); save.type = "submit";
    form.append(el("p", "t-help", "Reorganize os jogadores desta rodada. Os confrontos alterados serão reiniciados e as rodadas posteriores serão removidas, inclusive resultados publicados."), rows,
      actions(btn("Adicionar linha", () => { pairs.push([null, null]); drawRows(); }, "t-secondary")),
      actions(save, btn("Voltar", () => correctionMenu(v), "t-secondary")));
    form.addEventListener("submit", e => {
      e.preventDefault(); run(async () => {
        if (!window.confirm("Reiniciar os confrontos alterados e remover as rodadas posteriores?")) return;
        const result = await api("correctPairs", { ...credentials(), revision: v.revision, round: round.number, pairs });
        screen("tournament", "Torneio"); await refresh(true); message(result.publicationPending ? "Correção salva. Reenvie a publicação pendente pelo acesso admin." : "Confrontos corrigidos.");
      });
    });
    content.append(form);
  }
  function chooseName(v, p) {
    screen("login", p.registered ? "Entrar como " + p.name : "Registrar senha de " + p.name);
    const form = el("form", "t-form"), pass = input("password");
    pass.autocomplete = p.registered ? "current-password" : "new-password"; pass.minLength = p.registered ? 1 : 8; pass.maxLength = 128; pass.required = true;
    const submit = el("button", "", p.registered ? "Entrar" : "Registrar e entrar"); submit.type = "submit";
    form.append(field(p.registered ? "Sua senha" : "Crie uma senha de pelo menos 8 caracteres", pass),
      actions(submit, btn("Voltar", () => { screen("tournament", "Torneio"); renderTournament(v); }, "t-secondary")));
    form.addEventListener("submit", e => {
      e.preventDefault(); run(async () => {
        const r = await api(p.registered ? "login" : "register", { code: v.code, playerId: p.id, password: pass.value });
        state.playerToken = r.playerToken; storage(v.code, "player", r.playerToken); pass.value = "";
        screen("tournament", "Torneio"); await refresh(true); startTimers();
      });
    });
    content.append(form); pass.focus();
  }
  function adminLogin(v) {
    screen("adminLogin", "Acesso de administrador");
    const form = el("form", "t-form"), pass = input("password"), key = input("password");
    pass.required = true; pass.minLength = 12; pass.maxLength = 128; pass.autocomplete = "current-password"; key.required = true; key.autocomplete = "off";
    const submit = el("button", "", "Entrar como administrador"); submit.type = "submit";
    form.append(field("Senha de administrador dos torneios", pass), field("Chave do criador", key), actions(submit, btn("Voltar", () => {
      screen("tournament", "Torneio"); renderTournament(v);
    }, "t-secondary")));
    form.addEventListener("submit", e => { e.preventDefault(); run(async () => {
      const r = await api("adminLogin", { code: v.code, password: pass.value, ownerKey: key.value });
      state.adminToken = r.adminToken; storage(v.code, "admin", r.adminToken); pass.value = "";
      screen("tournament", "Torneio"); await refresh(true); startTimers();
    }); });
    content.append(form); pass.focus();
  }
  function pairingEditor(v) {
    const section = card("Definir confrontos da primeira rodada");
    if (!state.pairDraft) {
      let size = 2; while (size < v.players.length) size *= 2;
      state.pairDraft = v.pairings.length ? v.pairings.map(p => p.slice()) :
        Array.from({ length: v.manualPairing ? Math.ceil(v.players.length / 2) : size / 2 }, () => [null, null]);
    }
    state.pairDraft.forEach((pair, i) => {
      const row = el("div", "t-pair");
      [0, 1].forEach(side => {
        const select = el("select", "t-input"); select.setAttribute("aria-label", "Confronto " + (i + 1) + " lado " + (side + 1));
        select.append(option("", side === 1 ? "Folga" : "Selecione"));
        v.players.forEach(p => select.append(option(p.id, p.name)));
        select.value = pair[side] || "";
        select.addEventListener("change", () => { state.pairDraft[i][side] = select.value || null; });
        if (side === 1) row.append(el("span", "", "×"));
        row.append(select);
      });
      section.append(row);
    });
    section.append(actions(btn("Salvar confrontos", () => run(async () => {
      await api("pair", { ...credentials(), pairings: state.pairDraft });
      state.pairDraft = null; await refresh(true); message("Confrontos salvos.");
    }))));
    const canStart = v.pairings.length && v.players.every(p => p.registered && p.drawn);
    const start = btn("Iniciar torneio", () => run(async () => {
      if (window.confirm("Iniciar o torneio com os confrontos salvos?")) {
        await api("start", credentials()); state.pairDraft = null; await refresh(true);
      }
    }));
    start.disabled = !canStart;
    section.append(el("p", "t-help", "Todos precisam registrar a senha e sortear antes do início."), actions(start));
    return section;
  }
  function nextPairingEditor(v) {
    const section = card("Definir próximos confrontos");
    const active = v.players.filter(p => (v.losses[p.id] || 0) < (v.elimination === "double" ? 2 : 1));
    const final = active.length === 2;
    const groups = final || v.elimination !== "double" ? [active] : [0, 1].map(n => active.filter(p => (v.losses[p.id] || 0) === n));
    const rows = groups.flatMap(group => Array.from({ length: Math.ceil(group.length / 2) }, () => group));
    if (!state.pairDraft) {
      state.pairDraft = rows.map(() => [null, null]);
    }
    section.append(el("p", "t-help", final ? (v.elimination === "double" ? "Final · se o invicto perder, haverá uma nova final." : "Escolha os dois finalistas.") : "Escolha os adversários. Grupos ímpares recebem uma folga."));
    state.pairDraft.forEach((pair, i) => {
      const row = el("div", "t-pair");
      [0, 1].forEach(side => {
        const select = el("select", "t-input");
        select.setAttribute("aria-label", "Confronto " + (i + 1) + " lado " + (side + 1));
        select.append(option("", side ? "Folga" : "Selecione"));
        (rows[i] || active).forEach(p => select.append(option(p.id, p.name)));
        select.value = pair[side] || "";
        select.addEventListener("change", () => { state.pairDraft[i][side] = select.value || null; });
        if (side) row.append(el("span", "", "×")); row.append(select);
      });
      section.append(row);
    });
    section.append(actions(btn("Confirmar próxima rodada", () => run(async () => {
      await api("pair", { ...credentials(), pairings: state.pairDraft });
      state.pairDraft = null; await refresh(true); message("Próxima rodada definida.");
    }))));
    return section;
  }
  function manualEditor(v, setup) {
    const section = card(setup ? "Definir confrontos da primeira rodada" : "Definir próximos confrontos");
    const swiss = v.elimination === "swiss";
    const active = setup || swiss ? v.players.slice() : v.players.filter(p => (v.losses[p.id] || 0) < (v.elimination === "double" ? 2 : 1));
    if (swiss) active.sort((a, b) => (v.standings.find(s => s.id === b.id)?.points || 0) - (v.standings.find(s => s.id === a.id)?.points || 0) || a.name.localeCompare(b.name, "pt-BR"));
    const split = !setup && v.elimination === "double" && active.length > 2;
    const groups = split ? [0, 1].map(loss => active.filter(p => (v.losses[p.id] || 0) === loss)) : [active];
    if (!state.pairDraft) {
      state.pairDraft = setup && v.pairings.length ? v.pairings.map(p => ({ a: p[0], b: p[1], group: 0, bye: !p[1] })) :
        groups.flatMap((g, group) => g.length ? [{ a: null, b: null, group, bye: g.length === 1 }] : []);
    }
    section.append(el("p", "t-help", swiss ? "Agrupe jogadores com pontuação semelhante quando possível. Não repita confrontos. Com número ímpar, escolha uma folga de 1 ponto." :
      "Selecione cada confronto ou folga conforme o chaveamento externo. Inclua cada jogador ativo uma única vez."));
    groups.forEach((group, g) => {
      if (!group.length) return;
      if (split) section.append(el("strong", "t-help", g + " derrota(s)"));
      state.pairDraft.filter(p => p.group === g).forEach(pair => {
        const row = el("div", "t-pair");
        function picker(side) {
          const select = el("select", "t-input"); select.setAttribute("aria-label", side === "a" ? "Primeiro jogador" : "Adversário");
          select.append(option("", "Selecione o jogador"));
          group.forEach(p => select.append(option(p.id, p.name + (swiss ? " · " + (v.standings.find(s => s.id === p.id)?.points || 0) + " pt" : ""))));
          select.value = pair[side] || "";
          select.addEventListener("change", () => { pair[side] = select.value || null; state.pairDirty = true; }); return select;
        }
        row.append(picker("a"), el("span", "", pair.bye ? "·" : "×"), pair.bye ? el("span", "t-help", "Folga") : picker("b"));
        section.append(row, actions(btn("Remover linha", () => {
          state.pairDraft.splice(state.pairDraft.indexOf(pair), 1); state.pairDirty = true; renderTournament(v);
        }, "t-secondary")));
      });
      section.append(actions(...(swiss && active.length % 2 === 0 ? [false] : [false, true]).map(bye => btn(bye ? "Adicionar folga" : "Adicionar confronto", () => {
        state.pairDraft.push({ a: null, b: null, group: g, bye }); state.pairDirty = true; renderTournament(v);
      }, "t-secondary"))));
    });
    section.append(actions(btn(setup ? "Salvar confrontos" : "Confirmar próxima rodada", () => run(async () => {
      const pairs = state.pairDraft.map(p => [p.a, p.bye ? null : p.b]);
      await api("pair", { ...credentials(), pairings: pairs });
      state.pairDraft = null; state.pairDirty = false; await refresh(true); message("Confrontos salvos.");
    }))));
    if (setup) {
      const start = btn("Iniciar torneio", () => run(async () => {
        if (state.pairDirty) { message("Salve os confrontos antes de iniciar."); return; }
        if (window.confirm("Iniciar o torneio com os confrontos salvos?")) {
          await api("start", credentials()); state.pairDraft = null; await refresh(true);
        }
      }));
      start.disabled = !v.pairings.length || !v.players.every(p => p.registered && p.drawn);
      section.append(el("p", "t-help", "Salve os confrontos e aguarde todos registrarem a senha e realizarem o sorteio."), actions(start));
    }
    return section;
  }
  function renderTournament(v) {
    title.textContent = v.title; content.replaceChildren();
    const header = card();
    const line = el("div", "t-title-row");
    line.append(el("span", "t-pill", "Código " + v.code), el("span", "t-pill" + (v.status === "running" ? " t-active" : ""),
      v.status === "setup" ? "Preparação" : v.status === "running" ? "Em andamento" : v.status === "cancelled" ? "Cancelado" : "Finalizado"));
    const system = v.elimination === "swiss" ? "Suíço · " + v.swissRounds + " rodadas" : v.elimination === "double" ? "Dupla eliminação" : "Eliminação normal";
    header.append(line, el("p", "t-help", dateLabel(v.date) + " · " + (v.mode === "single" ? "1v1" : "Melhor de 3") + " · " + system +
      " · " + (v.heroMode === "fixed" ? "Personagens fixos" : "Novo sorteio por rodada")),
      actions(btn("Copiar convite", copyInvite, "t-secondary"),
        btn(state.playerToken ? "Trocar jogador" : "Entrar com meu nome", () => rosterLogin(v), "t-secondary"),
        btn(v.admin ? "Admin ativo" : "Acesso admin", () => v.admin ? message("Acesso de administrador ativo.") : adminLogin(v), "t-secondary")));
    content.append(header);
    if (v.admin && ["running", "finished"].includes(v.status)) {
      header.append(actions(btn("Corrigir torneio", () => correctionMenu(v), "t-secondary")));
    }
    if (v.admin && v.status === "cancelled") {
      header.append(actions(btn("Reabrir torneio", () => run(async () => {
        if (!window.confirm("Reabrir este torneio cancelado?")) return;
        await api("reopen", { ...credentials(), revision: v.revision }); await refresh(true); message("Torneio reaberto.");
      }), "t-secondary")));
    }
    if (v.status === "running") header.append(el("p", "t-help", "Torneio iniciado · acompanhe seus confrontos abaixo."));
    if (v.playerId) {
      const mine = card("Seu espaço · " + nameOf(v, v.playerId));
      if (v.nextDrawRound) mine.append(actions(btn("Sortear personagens da rodada " + v.nextDrawRound,
        () => run(() => command("draw", { round: v.nextDrawRound })))));
      Object.entries(v.ownPools).sort((a, b) => Number(b[0]) - Number(a[0])).forEach(([r, heroes]) => {
        const d = el("details"); if (Number(r) === Math.max(...Object.keys(v.ownPools).map(Number))) d.open = true;
        d.append(el("summary", "t-help", v.heroMode === "fixed" ? "Seus personagens fixos" : "Seus personagens · rodada " + r));
        const grid = el("div", "t-hero-grid"); heroes.forEach(h => {
          const item = el("div", "t-hero-label"), hero = PERSONAGENS.find(x => x.nome === h);
          if (hero) { const img = el("img"); img.src = hero.img; img.alt = ""; img.loading = "lazy"; item.append(img); }
          item.append(el("span", "", h)); grid.append(item);
        }); d.append(grid); mine.append(d);
      });
      mine.append(actions(btn("Sair do jogador", () => run(async () => {
        await api("logout", { ...credentials(), role: "player" });
        state.playerToken = ""; storage(v.code, "player", ""); await refresh(true);
      }), "t-secondary")));
      content.append(mine);
    }
    const roster = card("Jogadores");
    roster.append(el("p", "t-help", "Toque no seu nome para cadastrar ou entrar com a senha."));
    const grid = el("div", "t-roster");
    v.players.forEach(p => {
      const item = el("div", "t-roster-item");
      item.append(btn(p.name, () => chooseName(v, p), "t-secondary"));
      item.append(el("small", "", (p.registered ? "Senha criada" : "Aguardando cadastro") + (p.drawn ? " · Sorteado" : "") +
        (v.elimination === "double" && v.status !== "setup" ? " · " + (v.losses[p.id] || 0) + " derrota(s)" : "")));
      if (v.admin && p.registered && ["setup", "running"].includes(v.status)) item.append(btn("Redefinir senha", () => {
        if (window.confirm("Redefinir a senha de " + p.name + "?")) run(() => command("reset", { playerId: p.id }));
      }, "t-secondary"));
      grid.append(item);
    });
    roster.append(grid); content.append(roster);
    if (v.elimination === "swiss") {
      const standings = card("Classificação · Sistema suíço");
      standings.append(el("p", "t-help", "Vitória e folga valem 1 ponto. Derrota vale 0. Empates permanecem empatados."));
      v.standings.forEach(s => standings.append(el("p", "t-help", "#" + s.rank + " · " + nameOf(v, s.id) + " · " + s.points + " ponto(s)")));
      content.append(standings);
    }
    if (v.status === "setup") {
      if (v.pairings.length) {
        const pairs = card("Confrontos definidos");
        v.pairings.forEach(p => pairs.append(el("p", "t-help", nameOf(v, p[0]) + " × " + (p[1] ? nameOf(v, p[1]) : "Folga"))));
        content.append(pairs);
      }
      if (v.admin) content.append(v.manualPairing ? manualEditor(v, true) : pairingEditor(v));
    }
    if (v.champion) content.append(card("🏆 Campeão · " + nameOf(v, v.champion)));
    if (v.champions?.length > 1) content.append(card("🏆 Primeiro lugar empatado · " + v.champions.map(id => nameOf(v, id)).join(", ")));
    if (v.awaitingPairing) content.append(v.admin ? (v.manualPairing ? manualEditor(v, false) : nextPairingEditor(v)) : card("Aguardando o administrador definir a próxima rodada"));
    v.rounds.forEach(r => {
      const section = card("Rodada " + r.number);
      r.matches.forEach(m => section.append(matchCard(v, m, r.number))); content.append(section);
    });
    if (v.admin) content.append(actions(btn("Sair do admin", () => run(async () => {
      await api("logout", { ...credentials(), role: "admin" });
      state.adminToken = ""; storage(v.code, "admin", ""); await refresh(true);
    }), "t-secondary")));
    if (v.admin) content.append(actions(btn("Gerar nova chave do criador", () => {
      if (window.confirm("Gerar uma nova chave e invalidar a anterior?")) run(async () => {
        const r = await api("rotateOwnerKey", credentials());
        state.adminToken = r.adminToken; storage(v.code, "admin", r.adminToken); showRecovery(v.code, r.ownerKey);
      });
    }, "t-secondary")));
    if (v.admin && v.open) content.append(actions(btn("Cancelar torneio", () => {
      if (window.confirm("Cancelar este torneio para todos? Os combates já registrados permanecerão no feed.")) {
        run(() => command("cancel"));
      }
    }, "t-danger")));
    if (v.admin) content.append(actions(btn("Reenviar resultados pendentes", () => run(async () => {
      const r = await api("republish", credentials()); message(r.published + " resultado(s) reenviado(s)." + (r.pending ? " Ainda há resultados pendentes. Tente novamente." : ""));
    }), "t-secondary")));
  }
  function rosterLogin(v) {
    screen("roster", "Escolha seu nome");
    const list = el("div", "t-roster");
    v.players.forEach(p => list.append(btn(p.name + (p.registered ? " · entrar" : " · cadastrar senha"),
      () => chooseName(v, p), "t-secondary")));
    content.append(list, actions(btn("Voltar", () => { screen("tournament", "Torneio"); renderTournament(v); }, "t-secondary")));
  }
  function launch(which) { showDialog(); if (which === "create") createForm(); else if (which === "join") joinForm(); else menu(); }
  async function launchCode(code) {
    const live = $("live-rooms-dialog"); if (live?.open) live.close();
    showDialog(); screen("tournament", "Torneio");
    content.append(el("p", "t-help", "Carregando torneio…"));
    await run(() => openTournament(code));
  }
  window.openTournamentByCode = launchCode;
  $("t-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => { if (!dialog.open) stop(); });
  $("btn-go-tournament-create").addEventListener("click", () => launch("create"));
  $("btn-go-tournament-join").addEventListener("click", () => launch("join"));
  async function updateLive() {
    const live = $("live-rooms-dialog"), block = $("live-tournaments-block");
    if (document.hidden || !live?.open || !block || liveBusy) return;
    liveBusy = true; const list = $("live-tournaments-list");
    try {
      const data = await api("list");
      if (!live.open) return;
      list.replaceChildren();
      if (!data.tournaments.length) list.append(el("p", "t-help", "Nenhum torneio aberto."));
      data.tournaments.forEach(v => {
        const c = card(v.title);
        const system = v.elimination === "swiss" ? "Suíço · " + v.swissRounds + " rodadas" : v.elimination === "double" ? "Dupla eliminação" : "Eliminação normal";
        c.append(el("p", "t-help", v.code + " · " + dateLabel(v.date) + " · " +
          (v.mode === "single" ? "1v1" : "Melhor de 3") + " · " + system + " · " + (v.heroMode === "fixed" ? "Heróis fixos" : "Novo sorteio por rodada") +
          " · " + (v.status === "setup" ? "Preparação" : v.awaitingPairing ? "Aguardando chaveamento" : "Em andamento")));
        if (v.readiness?.length) {
          const ready = el("div", "t-readiness");
          v.readiness.forEach(p => ready.append(el("span", "t-pill" + (["drawn", "playing"].includes(p.state) ? " t-active" : ""),
            nameOf(v, p.id) + " · " + readinessLabel(p.state))));
          c.append(ready);
        }
        if (v.elimination === "swiss") {
          const standings = el("details"); standings.append(el("summary", "t-help", "Classificação suíça"));
          v.standings.forEach(s => standings.append(el("p", "t-help", "#" + s.rank + " · " + nameOf(v, s.id) + " · " + s.points + " pt"))); c.append(standings);
        }
        v.rounds.forEach(r => r.matches.filter(m => ["ready", "draft", "choosing", "playing"].includes(m.state)).forEach(m => {
          const row = el("div", "t-live-match");
          row.append(el("p", "t-help", "Rodada " + r.number + " · " + nameOf(v, m.slots[0]) + " × " + nameOf(v, m.slots[1])));
          const status = el("p", "t-help", stateLabel(m.state));
          if (v.mode === "bestof3") status.append(" · Placar " + (m.score[m.slots[0]] || 0) + " × " + (m.score[m.slots[1]] || 0));
          if (m.state === "playing") {
            const time = el("span", "t-clock", duration(Date.now() - m.startedAt)); time.dataset.tStart = String(m.startedAt);
            status.append(" · ", time);
            row.append(el("p", "t-help", (m.heroes[m.slots[0]] || "?") + " × " + (m.heroes[m.slots[1]] || "?")));
          }
          row.append(status);
          if (m.fights.length) {
            const history = el("details"); history.append(el("summary", "t-help", "Combates anteriores (" + m.fights.length + ")"));
            m.fights.forEach(f => history.append(el("p", "t-help", "Combate " + f.number + " · " +
              (f.heroes[m.slots[0]] || "?") + " × " + (f.heroes[m.slots[1]] || "?") + " · venceu " +
              nameOf(v, f.winner) + " · " + duration(f.durationMs))));
            row.append(history);
          }
          c.append(row);
        }));
        c.append(actions(btn("Abrir torneio", () => launchCode(v.code), "t-secondary"))); list.append(c);
      });
      block.hidden = false;
    } catch (_) {
      if (live.open) { list.replaceChildren(el("p", "t-help", "Torneios indisponíveis. Confira a conexão com o servidor.")); block.hidden = false; }
    } finally { liveBusy = false; }
  }
  const live = $("live-rooms-dialog");
  if (live) {
    new MutationObserver(() => {
      clearInterval(livePoll);
      if (live.open) { updateLive(); livePoll = setInterval(updateLive, 30000); }
    }).observe(live, { attributes: true, attributeFilter: ["open"] });
    setInterval(() => {
      if (live.open) live.querySelectorAll("[data-t-start]").forEach(n => { n.textContent = duration(Date.now() - Number(n.dataset.tStart)); });
    }, 1000);
  }
  const incoming = new URLSearchParams(window.location.search).get("tournament");
  if (incoming) launchCode(incoming);
})();
