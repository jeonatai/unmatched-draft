const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const script = fs.readFileSync(path.join(__dirname, "changelog.js"), "utf8");

function page(seen = null, homeVisible = true) {
    let document;
    class Element {
        constructor(tag) { this.tag = tag; this.children = []; this.events = {}; this.attributes = {}; this.style = {}; }
        appendChild(child) { child.parent = this; this.children.push(child); return child; }
        remove() { if (this.parent) this.parent.children = this.parent.children.filter(c => c !== this); }
        setAttribute(k, v) { this.attributes[k] = v; }
        addEventListener(k, fn) { (this.events[k] ||= []).push(fn); }
        fire(k, event = {}) { for (const fn of this.events[k] || []) fn({ target: this, ...event }); }
        focus() { document.activeElement = this; }
        descendants() { return this.children.flatMap(c => [c, ...c.descendants()]); }
        querySelectorAll() { return this.descendants().filter(c => c.tag === "summary" || c.tag === "button"); }
    }
    const head = new Element("head"), body = new Element("body"), events = {};
    document = {
        head, body, activeElement: body,
        createElement: tag => new Element(tag),
        getElementById: id => [head, body, ...head.descendants(), ...body.descendants()].find(c => c.id === id),
        addEventListener: (k, fn) => { (events[k] ||= []).push(fn); }
    };
    const home = new Element("main"); home.id = "screen-home"; home.style.display = homeVisible ? "block" : "none";
    body.appendChild(home);
    const windowEvents = {};
    const storage = { value: seen, getItem() { return this.value; }, setItem(k, v) { this.value = v; } };
    const window = { addEventListener(k, fn) { windowEvents[k] = fn; } };
    vm.runInNewContext(script, { document, window, localStorage: storage });
    windowEvents.DOMContentLoaded();
    return { document, home, storage, events };
}
function descendants(el, tag) { return el.descendants().filter(c => c.tag === tag); }

test("abertura automática mostra somente a versão atual", () => {
    const p = page("V0.9.9.2#1");
    const overlay = p.document.getElementById("changelog-overlay");
    assert.ok(overlay);
    const badges = overlay.descendants().filter(c => c.className === "cl-badge");
    assert.deepEqual(badges.map(c => c.textContent), ["V0.9.9.7"]);
    descendants(overlay, "button")[0].fire("click");
    assert.equal(p.storage.value, "V0.9.9.7#1");
    assert.equal(p.document.getElementById("changelog-overlay"), undefined);
});

test("botão Novidades abre todas as versões e permite voltar ao botão", () => {
    const p = page("V0.9.9.7#1");
    assert.equal(p.document.getElementById("changelog-overlay"), undefined);
    const link = descendants(p.home, "button")[0];
    link.focus(); link.fire("click");
    const overlay = p.document.getElementById("changelog-overlay");
    const versions = descendants(overlay, "details");
    assert.deepEqual(versions.map(v => descendants(v, "summary")[0].textContent),
        ["V0.9.9.7", "V0.9.9.6", "V0.9.9.5", "V0.9.9.4", "V0.9.9.3", "V0.9.9.2", "V0.9.9.1", "V0.9.9", "V0.9.8", "V0.9.7", "V0.9.6"]);
    assert.equal(versions[0].open, true);
    assert.ok(versions.slice(1).every(v => !v.open));
    descendants(overlay, "button")[0].fire("click");
    assert.equal(p.document.activeElement, link);
});

test("Escape fora da janela não marca a versão como vista", () => {
    const p = page(null, false);
    for (const fn of p.events.keydown) fn({ key: "Escape" });
    assert.equal(p.storage.value, null);
});
