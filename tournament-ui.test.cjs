"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), vm = require("node:vm");
const C = require("./tournament-core.js"), Sim = require("./tournament-simulator.js");
function page() {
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
    const ids = Object.fromEntries(["tournament-dialog","t-content","t-title","t-notice","t-close","btn-go-tournament"].map(id => [id, new Element(id)]));
    const document = { getElementById: id => ids[id] || null, createElement: tag => new Element(tag) };
    const window = { TournamentCore: C, TournamentSimulation: Sim, TournamentFirebase: { adminUser: async () => ({ uid: "admin" }) }, confirm: () => true };
    const context = { window, document, PERSONAGENS: Array.from({ length: 100 }, (_, i) => ({ nome: "Herói " + i, img: "" })),
        setInterval: () => 1, clearInterval() {}, location: { search: "", href: "http://localhost/" }, URL, URLSearchParams };
    vm.runInNewContext(fs.readFileSync(__dirname + "/tournaments.js", "utf8"), context);
    const all = () => ids["t-content"].descendants();
    const find = (tag, text) => all().find(n => n.tag === tag && n.textContent === text);
    const click = text => { const b = find("button", text); assert(b, "Botão ausente: " + text); b.emit("click"); };
    return { ids, all, find, click, title: () => ids["t-title"].textContent };
}
const settle = () => new Promise(resolve => setImmediate(resolve));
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
