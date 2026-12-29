"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), vm = require("node:vm");
const C = require("../assets/js/catalog-releases.js");
const H = require("../assets/js/hero-draw.js");
const read = name => fs.readFileSync(__dirname + "/../" + name, "utf8");
const fixture = () => ({
    heroes: structuredClone(vm.runInNewContext(read("assets/js/hero-catalog.js") + ";PERSONAGENS")),
    boxes: structuredClone(vm.runInNewContext(read("assets/js/boxes.js") + ";BOXES")),
    maps: [{ nome: "Original", img: "map.webp", tamanho: "grande" }],
    largeMaps: [{ nome: "Original", img: "map.webp", tamanho: "grande" }], smallMaps: []
});
const first = "battle-of-legends-volume-3", second = "lee-vs-ali";
const record = (map1 = "geral", map2 = "geral") => ({ releasedAt: 1000, map1, map2 });
test("caixas e heróis novos permanecem bloqueados por padrão, com numeração anterior intacta", () => {
    const t = fixture(), old = structuredClone(t);
    assert.equal(C.locked(null).length, 2);
    C.apply({}, t);
    assert.deepEqual(t, old);
    assert.equal(t.heroes.length, 63);
    const drawn = H.drawNumbered(t.heroes, 63, [], null, () => 0);
    assert.equal(drawn.length, 63); assert(drawn.every(h => h.numero <= 63));
    assert(!t.maps.some(m => m.nome === "Venice"));
});
test("liberação isolada ativa somente o conjunto escolhido e nunca duplica conteúdo", () => {
    const t = fixture(), old = structuredClone(t);
    const released = { [first]: record("grande", "pequena") };
    assert(C.apply(released, t));
    assert.equal(t.heroes.length, 67);
    assert.deepEqual(t.heroes.slice(0, 63), old.heroes);
    assert.equal(t.boxes.at(-1).id, first);
    assert.deepEqual(t.heroes.slice(63).map(h => h.numero), [64,65,66,67]);
    assert.deepEqual(t.largeMaps.map(m => m.nome), ["Original", "Venice"]);
    assert.deepEqual(t.smallMaps.map(m => m.nome), ["Santa's Workshop"]);
    assert(!C.apply(released, t));
    assert.equal(C.locked(released)[0].id, second);
    assert(!t.heroes.some(h => h.nome === "Bruce Lee"));
    C.apply({ ...released, [second]: record() }, t);
    assert.equal(t.heroes.length, 69); assert.equal(t.maps.length, 5);
    assert.deepEqual(t.heroes.map(h => h.numero), Array.from({length:69}, (_,i)=>i+1));
    assert(!t.largeMaps.some(m => m.nome === "Thrilla In Manilla"));
    assert(!t.smallMaps.some(m => m.nome === "Tsing Shan Monastery"));
    assert.deepEqual(C.locked({ ...released, [second]: record() }), []);
});
test("liberar Lee vs Ali primeiro respeita números 68 e 69 e não ativa Battle of Legends", () => {
    const t = fixture(); C.apply({ [second]: record() }, t);
    assert.deepEqual(t.heroes.slice(63).map(h=>h.numero), [68, 69]);
    assert.equal(t.boxes.at(-1).id, second);
    assert(!t.heroes.some(h => h.nome === "Loki"));
    assert.equal(t.maps.length, 3);
    C.apply({ [first]: record(), [second]: record() }, t);
    const all = H.drawNumbered(t.heroes, 69, [], null, () => 0);
    assert.equal(new Set(all.map(h => h.nome)).size, 69);
});
test("dados falsos ou incompletos de liberação não ativam caixas", () => {
    const t = fixture(); const bad = { [first]: true, [second]: { releasedAt: 1000, map1: "inválido", map2: "geral" }, desconhecida: record() };
    assert.deepEqual(C.records(bad), {}); assert(!C.apply(bad, t)); assert.equal(t.heroes.length, 63);
});
test("catálogo futuro está na página principal e de confronto e botão exige senha e sessão administrativa", () => {
    const index = read("index.html"), match = read("tournament-match.html"), ui = read("assets/js/tournaments.js");
    assert(index.includes('id="btn-go-release-boxes"'));
    assert(index.indexOf("catalog-releases.js") < index.indexOf("assets/js/app.js"));
    assert(match.indexOf("catalog-releases.js") < match.indexOf("assets/js/tournament-match.js"));
    assert(ui.includes("ensureAdmin(true)")); assert(ui.includes("requireAdmin(releaseBoxesForm)"));
    assert(read("assets/js/app.js").includes("heroPool: selected"));
});
