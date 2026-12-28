"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const U = require("../assets/js/tournament-match-utils.js");

test("links de confronto preservam o caminho do GitHub Pages e normalizam códigos", () => {
    const url = new URL(U.matchUrl("ABCD2345", "CaRLoS", "https://example.github.io/unmatched-draft/index.html?old=1#home"));
    assert.equal(url.pathname, "/unmatched-draft/tournament-match.html");
    assert.equal(url.searchParams.get("t"), "abcd2345");
    assert.equal(url.searchParams.get("room"), "CARLOS");
    assert.equal(url.hash, "");
    assert.throws(() => U.matchUrl("invalid", "ABC123", url.href));
    assert.throws(() => U.roomCode("../bad"));
});

test("o confronto só abre para o código atribuído ao jogador", () => {
    const v = { room: "internal123", record: { spec: { entryCode: "carlos" } } };
    assert.equal(U.matchesRoom(v, "CARLOS"), true);
    assert.equal(U.matchesRoom(v, "internal123"), true);
    assert.equal(U.matchesRoom(v, "ABC123"), false);
    assert.equal(U.matchesRoom({ record: null }, "CARLOS"), false);
});

test("seleção com banimento mantém o herói salvo e os finalistas", () => {
    const v = { record: { spec: { ban: true, mode: "single" }, draft: { saves: { p1: "A" } } },
        action: { kind: "choose", heroes: ["A", "B", "C"] } };
    assert.deepEqual(U.choices(v, "p1"), { shortlisting: true, heroes: ["B", "C"], kind: "choose" });
    assert.deepEqual(U.choices(v, "p1", "C"), { shortlisting: false, heroes: ["A", "C"], kind: "choose" });
    v.record.spec.mode = "bestof3";
    assert.deepEqual(U.choices(v, "p1").heroes, ["A", "B", "C"]);
    assert.equal(U.choices({ action: null }, "p1"), null);
});

test("cronômetro aceita partidas com mais de uma hora", () => {
    assert.equal(U.duration(-1), "00:00");
    assert.equal(U.duration(65000), "01:05");
    assert.equal(U.duration(3661000), "01:01:01");
});

test("página de combate carrega o catálogo e não usa uma janela modal", () => {
    const html = fs.readFileSync(__dirname + "/../tournament-match.html", "utf8");
    assert(!html.includes("<dialog"));
    assert(html.indexOf("hero-catalog.js") < html.indexOf("tournament-match.js"));
    assert(html.includes("tournament-match-utils.js"));
    const index = fs.readFileSync(__dirname + "/../index.html", "utf8");
    assert(index.indexOf("hero-catalog.js") < index.indexOf('src="assets/js/app.js'));
    assert(index.indexOf("tournament-match-utils.js") < index.indexOf('src="assets/js/tournaments.js'));
});

const vm = require("node:vm");
const script = fs.readFileSync(__dirname + "/../assets/js/tournament-match.js", "utf8");
const settle = () => new Promise(resolve => setImmediate(resolve));

function matchPage(initial, admin = false) {
    class Node {
        constructor(tag) { this.tag = tag; this.children = []; this.events = {}; this.textContent = ""; this.className = ""; }
        append(...nodes) { for (const node of nodes) this.children.push(...(node.tag === "fragment" ? node.children : [node])); }
        replaceChildren(...nodes) { this.children = []; this.append(...nodes); }
        addEventListener(event, cb) { (this.events[event] ||= []).push(cb); }
        attributes = {};
        setAttribute(name, value) { this.attributes[name] = value; } removeAttribute(name) { delete this.attributes[name]; } focus() {}
        classList = { toggle: (name, active) => {
            const classes = new Set(this.className.split(" ").filter(Boolean));
            if (active) classes.add(name); else classes.delete(name);
            this.className = [...classes].join(" ");
        } };
        fire(event) { if (this.disabled) return; for (const cb of this.events[event] || []) cb({ preventDefault() {} }); }
        all() { return [this, ...this.children.flatMap(n => n.all())]; }
    }
    class Option extends Node { constructor(text, value) { super("option"); this.textContent = text; this.value = value; } }
    const ids = Object.fromEntries(["tm-content", "tm-notice", "tm-connection", "tm-title", "tm-subtitle", "tm-back"].map(id => [id, new Node(id)]));
    const document = { getElementById: id => ids[id], createElement: tag => new Node(tag), createDocumentFragment: () => new Node("fragment") };
    const actions = [], events = {}, confirmations = [];
    let current = initial;
    const F = {
        checkRules: async () => {}, meta: async () => initial.meta, members: async () => ({}), resumePlayer: async () => ({ pid: "p1" }),
        rememberPlayer() {}, openPlayer: async () => current,
        adminUser:async()=>admin?{uid:"admin"}:null, adminPlayerView:async()=>({...current,adminView:true}),
        watch: () => () => {}, playerAction: async (code, pid, kind, value) => { actions.push([code, pid, kind, value]); return current; }
    };
    const window = { TournamentFirebase: F, TournamentCore: { managedStarts: () => false }, TournamentMatchUtils: U,
        confirm: message => { confirmations.push(message); return true; }, addEventListener: (event, cb) => { events[event] = cb; } };
    const db = { ref: () => ({ once: async () => ({ val: () => 0 }) }) };
    vm.runInNewContext(script, { window, document, db, PERSONAGENS: [{ nome: "Alice", img: "alice.webp" }, { nome: "Bia", img: "bia.webp" }],
        location: { search: "?t=abcd2345&room=ABC123" + (admin ? "&viewer=p1" : ""), href: "https://example.github.io/site/tournament-match.html?t=abcd2345&room=ABC123" },
        navigator: { onLine: true }, URL, URLSearchParams, Option, setInterval() {}, setTimeout() {}, clearTimeout() {}, btoa, unescape, encodeURIComponent });
    return { ids, actions, events, confirmations, all: () => ids["tm-content"].all(), set: v => { current = v; } };
}
const meta = { title: "Copa", players: { p1: { name: "Ana" }, p2: { name: "Bia" } } };
function view(phase, action = null) {
    return { meta, room: "internal123", record: { spec: { a: "p1", b: "p2", mode: "single", ban: false,
        entryCode: "abc123", first: "p1", map: { nome: "Soho", img: "maps/grande/soho.webp" } },
        sealed: { 1: { p1: "Alice", p2: "Bia" } } }, state: { phase, score: { p1: 0, p2: 0 }, fights: [],
        fightNo: 1, startedAt: Date.now() }, action };
}
test("página mostra mapa, heróis e registra o vencedor no confronto correto", async () => {
    const p = matchPage(view("playing")); await settle(); await settle();
    const nodes = p.all(), text = nodes.map(n => n.textContent);
    assert(text.includes("🔥 CONFRONTO! 🔥")); assert(text.includes("🗺️ Soho"));
    assert(text.includes("Alice")); assert(text.includes("Joga primeiro"));
    const winner = nodes.find(n => n.tag === "button" && n.textContent === "Venceu Ana");
    assert(winner); winner.fire("click"); await settle(); await settle();
    assert.equal(p.actions[0][0], "abcd2345"); assert.equal(p.actions[0][1], "p1");
    assert.equal(p.actions[0][2], "report"); assert.equal(p.actions[0][3], "p1");
});
test("seleção destaca um card e só envia ao confirmar abaixo dos personagens", async () => {
    const p = matchPage(view("choose", { kind: "choose", heroes: ["Alice", "Bia"] }));
    await settle(); await settle();
    const cards = p.all().filter(n => n.tag === "button" && n.className === "card");
    const confirm = p.all().find(n => n.className === "tm-choice-confirm");
    assert.equal(cards.length, 2); assert.equal(confirm.disabled, true);
    assert.equal(cards[0].attributes["aria-pressed"], "false");
    cards[0].fire("click");
    assert.match(cards[0].className, /selected/); assert.equal(cards[0].attributes["aria-pressed"], "true");
    assert.equal(confirm.disabled, false); assert.equal(p.actions.length, 0);
    cards[1].fire("click");
    assert.doesNotMatch(cards[0].className, /selected/); assert.match(cards[1].className, /selected/);
    confirm.fire("click"); await settle(); await settle();
    assert.equal(p.actions[0][2], "choose"); assert.equal(p.actions[0][3], "Bia");
    assert.equal(p.confirmations.length, 0);
});
test("escolha do segundo finalista e escolha final exigem confirmação", async () => {
    const v = view("choose", { kind: "choose", heroes: ["Alice", "Bia"] });
    v.record.spec.ban = true; v.record.draft = { saves: { p1: "Alice" } };
    const p = matchPage(v); await settle(); await settle();
    const card = p.all().find(n => n.tag === "button" && n.className === "card");
    card.fire("click");
    p.all().find(n => n.className === "tm-choice-confirm").fire("click");
    assert.equal(p.actions.length, 0);
    const finalCards = p.all().filter(n => n.tag === "button" && n.className === "card");
    assert.equal(finalCards.length, 2);
    const confirm = p.all().find(n => n.className === "tm-choice-confirm");
    assert.equal(confirm.disabled, true);
    finalCards[0].fire("click"); confirm.fire("click"); await settle(); await settle();
    assert.equal(p.actions[0][3], "Alice"); assert.equal(p.confirmations.length, 0);
});
test("página não exibe um confronto atribuído a outro código", async () => {
    const wrong = view("playing"); wrong.record.spec.entryCode = "outro1";
    const p = matchPage(wrong); await settle(); await settle();
    assert(!p.all().some(n => n.textContent === "🔥 CONFRONTO! 🔥"));
    assert(p.all().some(n => n.tag === "select"));
});


test("visualização administrativa do confronto não registra vitória nem confirma escolhas", async () => {
    const v = view("playing"); v.meta = {...v.meta,ownerUid:"admin"};
    const p = matchPage(v,true); await settle(); await settle();
    assert(p.all().some(n=>n.textContent.includes("Administrador (somente leitura)")));
    assert(!p.all().some(n=>n.tag==="button" && n.textContent.startsWith("Venceu")));
    assert.equal(p.actions.length,0);
});
