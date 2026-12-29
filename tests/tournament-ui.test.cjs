"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), vm = require("node:vm");
const C = require("../assets/js/tournament-core.js"), Sim = require("../assets/js/tournament-simulator.js");
function page(firebase = {}, settings = {}) {
    class Element {
        constructor(tag) { this.tag = tag; this.children = []; this.events = {}; this.dataset = {}; this.value = ""; this.textContent = ""; }
        append(...nodes) { for (const n of nodes) this.children.push(n); }
        replaceChildren(...nodes) { this.children = []; this.append(...nodes); }
        addEventListener(type, fn) { (this.events[type] ||= []).push(fn); }
        emit(type) { for (const fn of this.events[type] || []) fn({ target: this, preventDefault() {} }); }
        setAttribute() {} removeAttribute() {} focus() {} querySelectorAll() { return []; }
        showModal() { this.open = true; } close() { this.open = false; this.emit("close"); }
        descendants() { return this.children.flatMap(n => n instanceof Element ? [n, ...n.descendants()] : []); }
    }
    const ids = Object.fromEntries(["tournament-dialog","t-content","t-title","t-notice","t-close","btn-go-tournament","btn-go-add-tournament","btn-go-release-boxes"].map(id => [id, new Element(id)]));
    const document = { getElementById: id => ids[id] || null, createElement: tag => new Element(tag) };
    const window = { TournamentCore: C, CatalogReleases: require("../assets/js/catalog-releases.js"), TournamentSimulation: Sim, TournamentMatchUtils: require("../assets/js/tournament-match-utils.js"), TournamentFirebase: { adminUser: async () => ({ uid: "admin" }), ...firebase }, confirm: () => true };
    const location = { search: "", href: "http://localhost/index.html", assigned: "", assign(url) { this.assigned = url; } };
    const context = { window, document, PERSONAGENS: Array.from({ length: 100 }, (_, i) => ({ nome: "Herói " + i, img: "" })),
        setInterval: () => 1, clearInterval() {}, setTimeout: () => 1, clearTimeout() {}, navigator: { onLine: true },
        location, URL, URLSearchParams, ensureAdmin: settings.ensureAdmin || (() => true) };
    vm.runInNewContext(fs.readFileSync(__dirname + "/../assets/js/tournaments.js", "utf8"), context);
    const all = () => ids["t-content"].descendants();
    const find = (tag, text) => all().find(n => n.tag === tag && n.textContent === text);
    const click = text => { const b = find("button", text); assert(b, "Botão ausente: " + text); b.emit("click"); };
    return { ids, all, find, click, window, location, title: () => ids["t-title"].textContent };
}
const settle = () => new Promise(resolve => setImmediate(resolve));
test("criação e painel oferecem formato independente para as semifinais", async () => {
    const heroes = Array.from({ length: 20 }, (_, i) => "H" + i);
    const meta = C.create({ title: "Copa", date: 1000, names: ["Ana", "Bia", "Caio", "Dani"], mode: "single",
        poolSize: 2, elimination: "single", heroMode: "round" }, "admin", heroes);
    const bundle = { code: "abcdefgh", meta, schedule: {}, matches: {}, members: {}, drawn: {} };
    let saved, playoffSaved;
    const p = page({ cleanCode: x => x, checkRules: async () => true, meta: async () => meta,
        members: async () => ({}), drawn: async () => ({}), playerIdentity: async () => null,
        bundle: async () => bundle, setSemifinalFormat: async (code, value) => { saved = [code, value]; },
        setPlayoffHeroMode: async (code, value) => { playoffSaved = [code, value]; } });
    p.ids["btn-go-tournament"].emit("click"); p.click("Criar torneio"); await settle();
    let field = p.all().find(n => n.tag === "label" && n.children[0]?.textContent === "Formato das semifinais");
    assert(field); assert.deepEqual(field.children[1].children.map(n => n.value), ["inherit", "bestof3ban", "single4ban", "single4"]);
    assert(p.all().find(n => n.tag === "label" && n.children[0]?.textContent === "Sorteio da final e do 3º lugar"));
    p.window.openTournamentByCode("abcdefgh"); await settle(); p.click("Painel do administrador"); await settle();
    field = p.all().find(n => n.tag === "label" && n.children[0]?.textContent === "Formato das semifinais");
    field.children[1].value = "single4ban"; p.click("Salvar formato das semifinais"); await settle();
    assert.deepEqual(saved, ["abcdefgh", "single4ban"]);
    field = p.all().find(n => n.tag === "label" && n.children[0]?.textContent === "Sorteio da final e do 3º lugar");
    field.children[1].value = "semifinal"; p.click("Salvar sorteio da final e do 3º lugar"); await settle();
    assert.deepEqual(playoffSaved, ["abcdefgh", "semifinal"]);
});
test("interface do simulador permite escolher pares, revelar e iniciar juntos", async () => {
    const p = page(); p.ids["btn-go-tournament"].emit("click");
    p.click("Testar com NPCs"); await settle();
    const system = p.all().find(n => n.tag === "label" && n.children[0]?.textContent === "Sistema do torneio");
    assert(system); system.children[1].value = "swiss"; system.children[1].emit("change");
    p.all().find(n => n.tag === "form").emit("submit"); await settle();
    assert.equal(p.title(), "Simulação local"); p.click("Definir confrontos");
    assert.match(p.title(), /Rodada 1/);
    p.all().find(n => n.tag === "form").emit("submit"); await settle();
    p.click("Revelar todos"); p.click("Iniciar todos os confrontos"); await settle();
    p.click("Escolher personagens automaticamente"); await settle();
    assert(p.all().filter(n => n.tag === "button" && /venceu$/.test(n.textContent)).length >= 8);
    p.click("Concluir rodada com NPCs"); await settle();
    assert(p.find("button", "Definir confrontos"));
});
test("simulador usa nomes personalizados e os preserva ao mudar a quantidade", async () => {
    const p = page(); p.ids["btn-go-tournament"].emit("click"); p.click("Testar com NPCs"); await settle();
    const field = label => p.all().find(n => n.tag === "label" && n.children[0]?.textContent === label)?.children[1];
    const count = field("Quantidade de NPCs"); count.value = "2"; count.emit("change");
    let first = field("NPC 1"), second = field("NPC 2");
    first.value = "Ana"; first.emit("input"); second.value = "Bia"; second.emit("input");
    count.value = "3"; count.emit("change"); assert.equal(field("NPC 1").value, "Ana");
    count.value = "2"; count.emit("change"); assert.equal(field("NPC 2").value, "Bia");
    p.all().find(n => n.tag === "form").emit("submit"); await settle();
    assert.equal(p.title(), "Simulação local"); p.click("Definir confrontos");
    const labels = p.all().filter(n => n.tag === "option").map(n => n.textContent);
    assert(labels.includes("Ana")); assert(labels.includes("Bia"));
});

test("definição de confronto avisa ao escolher um reencontro e atualiza a indicação", async () => {
    const meta = C.create({ title: "Copa", date: 1000, names: ["Ana", "Bia", "Caio", "Dani"],
        mode: "single", poolSize: 2, elimination: "double", heroMode: "round" }, "admin", Array.from({ length: 16 }, (_, i) => "H" + i));
    meta.status = "running"; meta.round = 1;
    const schedule = { 1: { m0: { a: "p0", b: "p1", room: "one" }, m1: { a: "p2", b: "p3", room: "two" } } };
    const matches = { one: { results: { 1: { winner: "p0" } } }, two: { results: { 1: { winner: "p2" } } } };
    const bundle = { code: "abcdefgh", meta, schedule, matches, members: {}, drawn: {} };
    const p = page({ cleanCode: x => x, checkRules: async () => true, meta: async () => meta,
        members: async () => ({}), drawn: async () => ({}), playerIdentity: async () => null, bundle: async () => bundle });
    p.window.openTournamentByCode("abcdefgh"); await settle();
    p.click("Painel do administrador"); await settle(); p.click("Escolher confrontos");
    const row = p.all().find(n => n.className === "t-pair"), selects = row.children.filter(n => n.tag === "select");
    const note = p.all().find(n => n.className === "t-pair-history");
    selects[0].value = "p1"; selects[1].value = "p0"; selects[1].emit("change");
    assert.equal(note.hidden, false); assert.match(note.textContent, /Rodada 1.*Ana venceu \(1 × 0\)/);
    selects[1].value = "p2"; selects[1].emit("change");
    assert.equal(note.hidden, true); assert.equal(note.textContent, "");
});

test("abrir confronto sai do diálogo e navega para a página da sala", async () => {
    const meta = { title: "Copa", date: 1000, status: "running", round: 1, elimination: "single",
        mode: "single", players: { p1: { name: "Ana" }, p2: { name: "Bia" } } };
    const p = page({ cleanCode: x => x, checkRules: async () => {}, meta: async () => meta,
        members: async () => ({}), drawn: async () => ({}), playerIdentity: async () => ({ pid: "p1" }),
        read: async () => ({ room: "internal123", round: 1 }), openPlayer: async () =>
            ({ room: "internal123", record: { spec: { entryCode: "abc123" } } }) });
    p.window.openTournamentByCode("abcd2345"); await settle();
    p.click("Abrir meu confronto"); await settle();
    const url = new URL(p.location.assigned);
    assert.equal(url.pathname, "/tournament-match.html");
    assert.equal(url.searchParams.get("t"), "abcd2345"); assert.equal(url.searchParams.get("room"), "ABC123");
});
test("código de sala do torneio abre diretamente a página própria", () => {
    const p = page();
    p.window.openTournamentRoom("abcd2345", "abc123");
    assert.equal(new URL(p.location.assigned).searchParams.get("room"), "ABC123");
});

test("Ferramentas abre o formulário de registro manual autenticado", async () => {
    const p = page();
    p.ids["btn-go-add-tournament"].emit("click"); await settle();
    assert.equal(p.title(), "Adicionar torneio manualmente");
    assert(p.all().some(n => n.tag === "textarea"));
    assert(p.find("button", "Continuar"));
});
test("painel continua acessível mesmo quando a conclusão automática do draft falha", async () => {
    const meta = C.create({ title: "Copa", date: 1000, names: ["Ana", "Bia", "Caio", "Dani"], mode: "single",
        poolSize: 2, elimination: "single", heroMode: "round" }, "admin", Array.from({ length: 20 }, (_, i) => "H" + i));
    const draft = C.createSemifinalDraft(meta, {}, {}, {}, Object.keys(meta.players), 1, () => 0);
    for (const id of draft.public.order) C.pickSemifinal(draft, id, "-");
    const bundle = { code: "abcdefgh", meta, schedule: {}, matches: {}, members: {}, drawn: {}, semifinalDraft: draft };
    const p = page({ cleanCode: x => x, checkRules: async () => true, meta: async () => meta,
        members: async () => ({}), drawn: async () => ({}), playerIdentity: async () => null,
        bundle: async () => bundle, completeSemifinalDraft: async () => { throw Error("Falha de conexão"); } });
    p.window.openTournamentByCode("abcdefgh"); await settle(); p.click("Painel do administrador"); await settle();
    assert.equal(p.title(), "Painel do administrador");
    assert(p.find("button", "Concluir sorteio das semifinais"));
    assert(p.find("button", "Reparar rodada atual")); p.click("Finalizar manualmente");
    assert.equal(p.title(), "Finalizar manualmente");
    assert(p.find("button", "Confirmar encerramento"));
});

test("Ferramentas exige senha e permite liberar somente uma caixa de cada vez", async () => {
    const denied = page({}, { ensureAdmin: () => false });
    denied.ids["btn-go-release-boxes"].emit("click"); await settle();
    assert(!denied.ids["tournament-dialog"].open);
    let records = {}, args, forced;
    const p = page({
        listCatalogReleases: async () => records,
        releaseCatalogBox: async (id, map1, map2) => {
            args = [id, map1, map2]; records = { ...records, [id]: { releasedAt: 1000, map1, map2 } }; return records;
        }
    }, { ensureAdmin: force => { forced = force; return true; } });
    p.ids["btn-go-release-boxes"].emit("click"); await settle();
    assert.equal(forced, true); assert.equal(p.title(), "Liberar caixas");
    assert.equal(p.all().filter(n => n.textContent === "Indisponível").length, 2);
    const veniceField = p.all().find(n => n.tag === "label" && n.children[0]?.textContent === "Veneza");
    veniceField.children[1].value = "grande";
    p.click("Liberar Battle of Legends volume 3"); await settle(); await settle();
    assert.deepEqual(args, ["battle-of-legends-volume-3", "grande", "geral"]);
    assert.equal(p.all().filter(n => n.textContent === "Disponível").length, 1);
    assert(p.find("button", "Liberar Lee vs Ali"));
    assert(!p.find("button", "Liberar Battle of Legends volume 3"));
});

test("Ferramentas mostra ambas as caixas oficiais como disponíveis", async () => {
    const records = require("../assets/js/catalog-releases.js").records(null);
    const p = page({ listCatalogReleases: async () => records }, { ensureAdmin: () => true });
    p.ids["btn-go-release-boxes"].emit("click"); await settle();
    assert.equal(p.all().filter(n => n.textContent === "Disponível").length, 2);
    assert(!p.find("button", "Liberar Battle of Legends volume 3"));
    assert(!p.find("button", "Liberar Lee vs Ali"));
});
