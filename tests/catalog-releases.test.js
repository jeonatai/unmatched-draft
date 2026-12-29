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
test("ambas as caixas oficiais ficam disponíveis sem conexão ao Firebase", () => {
    const t = fixture(), old = structuredClone(t);
    assert.deepEqual(C.locked(null), []);
    assert.deepEqual(C.released(null).map(b => b.id), [first, second]);
    assert(C.apply({}, t));
    assert.deepEqual(t.heroes.slice(0, 63), old.heroes);
    assert.deepEqual(t.boxes.slice(0, old.boxes.length), old.boxes);
    assert.deepEqual(t.maps.slice(0, old.maps.length), old.maps);
    assert.deepEqual(t.boxes.slice(-2).map(b => b.id), [first, second]);
    assert.deepEqual(t.heroes.map(h => h.numero), Array.from({length:69}, (_,i)=>i+1));
    assert.deepEqual(t.heroes.slice(63).map(h => h.nome), ["Barba Negra", "Chupacabra", "Pandora & Kakodaemon", "Loki", "Bruce Lee", "Muhammad Ali"]);
    assert.deepEqual(t.maps.slice(1).map(m => m.nome), ["Venice", "Santa's Workshop", "Thrilla In Manilla", "Tsing Shan Monastery"]);
    assert.deepEqual(t.largeMaps, old.largeMaps);
    assert.deepEqual(t.smallMaps, old.smallMaps);
    const drawn = H.drawNumbered(t.heroes, 69, [], null, () => 0);
    assert.equal(new Set(drawn.map(h => h.nome)).size, 69);
    assert(!C.apply(null, t));
});
test("classificações de mapas confirmadas no Firebase são preservadas sem duplicar conteúdo", () => {
    const t = fixture();
    const released = { [first]: record("grande", "pequena") };
    C.apply({}, t);
    assert(C.apply(released, t));
    assert.equal(t.heroes.length, 69);
    assert.equal(t.maps.length, 5);
    assert.deepEqual(t.largeMaps.map(m => m.nome), ["Original", "Venice"]);
    assert.deepEqual(t.smallMaps.map(m => m.nome), ["Santa's Workshop"]);
    assert(!C.apply(released, t));
    assert.deepEqual(C.locked(released), []);
    assert.equal(C.records(released)[first].releasedAt, 1000);
    assert.equal(C.records(released)[second].map1, "geral");
});
test("registros inválidos não alteram as liberações oficiais nem aceitam caixas desconhecidas", () => {
    const t = fixture();
    const bad = { [first]: true, [second]: { releasedAt: 1000, map1: "inválido", map2: "geral" }, desconhecida: record() };
    assert.deepEqual(C.records(bad), C.records(null));
    assert(C.apply(bad, t));
    assert.equal(t.heroes.length, 69);
    assert(!C.apply(null, t));
    const r = C.records(null); r[first].map1 = "grande";
    assert.equal(C.records(null)[first].map1, "geral");
});
test("catálogo futuro está na página principal e de confronto e botão exige senha e sessão administrativa", () => {
    const index = read("index.html"), match = read("tournament-match.html"), ui = read("assets/js/tournaments.js");
    assert(index.includes('id="btn-go-release-boxes"'));
    assert(index.indexOf("catalog-releases.js") < index.indexOf("assets/js/app.js"));
    assert(match.indexOf("catalog-releases.js") < match.indexOf("assets/js/tournament-match.js"));
    assert(ui.includes("ensureAdmin(true)")); assert(ui.includes("requireAdmin(releaseBoxesForm)"));
    const app = read("assets/js/app.js");
    assert(app.includes("heroPool: selected"));
    assert(app.includes("applyCatalogReleases({});"));
    assert(app.indexOf("applyCatalogReleases({});") < app.indexOf("db.ref(CatalogReleases.path).on"));
});
