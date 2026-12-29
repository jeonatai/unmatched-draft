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
    assert.deepEqual(t.heroes.slice(63).map(h => h.nome), ["Barba Negra | Cães do Mar", "Chupacabra", "Pandora | Cacodemônios", "Loki", "Bruce Lee", "Muhammad Ali"]);
    assert.deepEqual(t.maps.slice(1).map(m => m.nome), ["Veneza", "Oficina do Papai Noel", "Emoção em Manilla", "Mosteiro de Tsing Shan"]);
    assert.deepEqual(t.largeMaps.map(m => m.nome), ["Original", "Veneza", "Oficina do Papai Noel"]);
    assert.deepEqual(t.smallMaps.map(m => m.nome), ["Emoção em Manilla", "Mosteiro de Tsing Shan"]);
    const drawn = H.drawNumbered(t.heroes, 69, [], null, () => 0);
    assert.equal(new Set(drawn.map(h => h.nome)).size, 69);
    assert(!C.apply(null, t));
});
test("tamanhos oficiais substituem classificações antigas sem duplicar conteúdo", () => {
    const t = fixture();
    const released = { [first]: record("grande", "pequena") };
    C.apply({}, t);
    assert(!C.apply(released, t));
    assert.equal(t.heroes.length, 69);
    assert.equal(t.maps.length, 5);
    assert.deepEqual(t.largeMaps.map(m => m.nome), ["Original", "Veneza", "Oficina do Papai Noel"]);
    assert.deepEqual(t.smallMaps.map(m => m.nome), ["Emoção em Manilla", "Mosteiro de Tsing Shan"]);
    assert(!C.apply(released, t));
    assert.deepEqual(C.locked(released), []);
    assert.equal(C.records(released)[first].releasedAt, 1000);
    assert.equal(C.records(released)[second].map1, "pequena");
});
test("registros inválidos não alteram as liberações oficiais nem aceitam caixas desconhecidas", () => {
    const t = fixture();
    const bad = { [first]: true, [second]: { releasedAt: 1000, map1: "inválido", map2: "geral" }, desconhecida: record() };
    assert.deepEqual(C.records(bad), C.records(null));
    assert(C.apply(bad, t));
    assert.equal(t.heroes.length, 69);
    assert(!C.apply(null, t));
    const r = C.records(null); r[first].map1 = "pequena";
    assert.equal(C.records(null)[first].map1, "grande");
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

test("renomeação mantém números e chaves de estatísticas e reservas antigas", () => {
    const t = fixture(); C.apply(null, t);
    const old = "Barba Negra", renamed = "Barba Negra | Cães do Mar";
    assert.equal(C.findHero(old).numero, 64);
    assert.equal(C.legacyHeroName(renamed), old);
    assert.equal(C.findHero("Pandora & Kakodaemon").nome, "Pandora | Cacodemônios");
    const rooms = { ABC: { phase: "single-combat", p1Pick: { nome: old } } };
    assert.deepEqual(H.activeHeroes(rooms), [renamed]);
    assert.throws(() => H.drawNumbered(t.heroes, 1, [old], [renamed], () => 0));
    assert.equal(H.drawNumbered(t.heroes, 1, [], [old], () => 0)[0].nome, renamed);
    assert.throws(() => H.assertFreeHeroes([renamed], [old]));
    const app = read("assets/js/app.js"), start = app.indexOf("function heroKey(");
    const key = new Function("CatalogReleases", app.slice(start, app.indexOf("\n}", start) + 2) + ";return heroKey;")(C);
    assert.equal(key(old), key(renamed));
});

function mapFixture() {
    const app = read("assets/js/app.js");
    const source = app.slice(0, app.indexOf("const PLAYER_COLORS"));
    const sandbox = { CatalogReleases: C, localStorage: { getItem: () => null, setItem() {} }, secureRandomFloat: () => 0 };
    const t = fixture();
    const maps = vm.runInNewContext(source + ";({ maps: MAPAS_TODOS, largeMaps: MAPAS_GRANDES, smallMaps: MAPAS_PEQUENOS, draw: drawRandomMap })", sandbox);
    C.apply(null, { ...t, ...maps });
    return { ...maps, boxes: t.boxes };
}
test("cada mapa corresponde a uma caixa e cada caixa cadastrada possui mapa", () => {
    const m = mapFixture();
    for (const b of m.boxes) assert(C.mapPool(m.maps, [b.id]).length, b.id);
    for (const map of m.maps) assert.equal(m.boxes.filter(b => C.mapPool([map], [b.id]).length).length, 1, map.nome);
});
test("sorteio e revanche nunca saem da seleção, mesmo com apenas um mapa ou zero compatíveis", () => {
    const m = mapFixture();
    const names = ids => Array.from(C.mapPool(m.maps, ids), x => x.nome);
    assert.deepEqual(names([first]), ["Veneza", "Oficina do Papai Noel"]);
    assert.deepEqual(names([second]), ["Emoção em Manilla", "Mosteiro de Tsing Shan"]);
    assert.deepEqual(names(["robin-hood-vs-bigfoot"]), ["Sherwood Forest", "Yukon"]);
    assert.equal(m.draw(false, [], [], [second]).nome, "Emoção em Manilla");
    assert.equal(m.draw(false, ["Thrilla In Manilla"], [], [second]).nome, "Mosteiro de Tsing Shan");
    assert.equal(m.draw(false, [], ["Venice"], [first]).nome, "Oficina do Papai Noel");
    assert.equal(m.draw(true, [], [], [second]), null);
    assert.equal(m.draw(false, ["Heorot"], [], ["little-red-and-riding-hood-vs-beowulf"]), null);
    assert.equal(m.draw(false, [], [], ["outros"]), null);
    assert.equal(m.draw(false, [], [], ["redemption-row"]).nome, "The Raft");
    assert.equal(C.mapPool(m.maps, [first, second]).length, 4);
    assert.equal(C.mapPool(m.maps, [first, second], true).length, 2);
});
test("seleções antigas e retomadas não perdem o filtro de mapas", () => {
    const m = mapFixture();
    assert.deepEqual(C.selectionIds([first], ["Bruce Lee"], m.boxes), [first]);
    assert.deepEqual(C.selectionIds(null, ["Barba Negra", "Pandora & Kakodaemon"], m.boxes), [first]);
    assert.deepEqual(C.selectionIds(null, ["Bruce Lee"], m.boxes), [second]);
    const app = read("assets/js/app.js");
    assert(app.includes("mapBoxIds: pendingConfig.mapBoxIds"));
    assert(app.includes("mapBoxIds: boxConfig.mapBoxIds"));
    assert(app.includes("selectionIds(quickState.mapBoxIds, quickState.savedPool"));
    assert(app.includes("selectionIds(gameState.mapBoxIds || gameState.boxIds, gameState.heroPool"));
    assert(app.includes("quick && !roomRef"));
});
