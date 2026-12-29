/* Catálogo de lançamentos. Caixas oficialmente disponíveis são ativadas no código;
 * caixas futuras precisam de liberação confirmada pelo servidor. */
(function (root, factory) {
    const api = factory();
    if (typeof module === "object" && module.exports) module.exports = api;
    else root.CatalogReleases = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    "use strict";
    const path = "catalogReleasesV1";
    const imageRoot = "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/";
    const hero = (numero, nome, image) => ({ numero, nome, img: imageRoot + "heroes/card-covers/" + image });
    const map = (nome, image) => ({ nome, img: imageRoot + "maps/" + image });
    const pending = [
        {
            id: "battle-of-legends-volume-3", nome: "Battle of Legends volume 3",
            img: imageRoot + "sets/urG1CL6iNGPNhK9fuJoFT.webp",
            heroes: [
                hero(64, "Barba Negra", "ZeiHZOD0yDLap-wB9yF_x.webp"),
                hero(65, "Chupacabra", "5U0kpiJx-RzRDYQ-FulgJ.webp"),
                hero(66, "Pandora & Kakodaemon", "y-rllviOUoiq6y6RZrAEC.webp"),
                hero(67, "Loki", "2pgzlSmJ7oYmSHBTVRXzU.webp")
            ],
            maps: [map("Venice", "YWv6FCOqVDjsbIuhVBo2p.avif"), map("Santa's Workshop", "MULl6nP0_CVr8NMvNxT9y.avif")]
        },
        {
            id: "lee-vs-ali", nome: "Lee vs Ali",
            img: imageRoot + "sets/YTI11geiHp12OhC6rA39x.webp",
            heroes: [
                hero(68, "Bruce Lee", "U1PG5qadTGQCyk-DQTe3y.jpg"),
                hero(69, "Muhammad Ali", "wTmKelYD9i8eFB3LvQsNt.webp")
            ],
            maps: [map("Thrilla In Manilla", "dRht-TrF76ozMiY14siUp.webp"), map("Tsing Shan Monastery", "S4blaTTeQVf_9hIniZ0yA.webp")]
        }
    ];
    for (const box of pending) {
        box.herois = box.heroes.map(h => h.nome);
        Object.freeze(box.herois); box.heroes.forEach(Object.freeze); box.maps.forEach(Object.freeze);
        Object.freeze(box.heroes); Object.freeze(box.maps); Object.freeze(box);
    }
    Object.freeze(pending);
    const sizes = ["geral", "grande", "pequena"];
    // Liberação oficial solicitada em 29/12/2026. Não depende do Firebase.
    // Preservamos a classificação dos mapas se já tiver sido confirmada no banco.
    const officialReleases = Object.freeze({
        "battle-of-legends-volume-3": Object.freeze({ releasedAt: 1798562675868, map1: "geral", map2: "geral" }),
        "lee-vs-ali": Object.freeze({ releasedAt: 1798562675868, map1: "geral", map2: "geral" })
    });
    function records(raw) {
        const result = Object.fromEntries(Object.entries(officialReleases).map(([id, r]) => [id, { ...r }]));
        for (const box of pending) {
            const r = raw?.[box.id];
            if (Number.isSafeInteger(r?.releasedAt) && r.releasedAt > 0 && sizes.includes(r.map1) && sizes.includes(r.map2))
                result[box.id] = { releasedAt: r.releasedAt, map1: r.map1, map2: r.map2 };
        }
        return result;
    }
    function box(id) { return pending.find(b => b.id === id) || null; }
    function findHero(name) { return pending.flatMap(b => b.heroes).find(h => h.nome === name) || null; }
    function locked(raw) { const r = records(raw); return pending.filter(b => !r[b.id]); }
    function released(raw) { const r = records(raw); return pending.filter(b => r[b.id]); }
    // Mutação in-place mantém as referências usadas por todos os módulos do site.
    // Os dados das caixas originais, seus números e posições não são modificados.
    function apply(raw, targets) {
        const r = records(raw), active = released(r), pendingHeroNames = new Set(pending.flatMap(b => b.herois));
        const pendingBoxIds = new Set(pending.map(b => b.id)), pendingMapNames = new Set(pending.flatMap(b => b.maps.map(m => m.nome)));
        const newHeroes = active.flatMap(b => b.heroes), newBoxes = active.map(b => ({ id: b.id, nome: b.nome, img: b.img, herois: b.herois.slice() }));
        const newMaps = active.flatMap(b => b.maps.map((m, i) => ({ ...m, tamanho: r[b.id]["map" + (i + 1)] })));
        let changed = false;
        function replace(list, isPending, additions) {
            if (!Array.isArray(list)) return;
            const next = [...list.filter(x => !isPending(x)), ...additions];
            if (JSON.stringify(list) !== JSON.stringify(next)) { list.splice(0, list.length, ...next); changed = true; }
        }
        replace(targets.heroes, h => pendingHeroNames.has(h.nome), newHeroes);
        replace(targets.boxes, b => pendingBoxIds.has(b.id), newBoxes);
        replace(targets.maps, m => pendingMapNames.has(m.nome), newMaps);
        replace(targets.largeMaps, m => pendingMapNames.has(m.nome), newMaps.filter(m => m.tamanho === "grande"));
        replace(targets.smallMaps, m => pendingMapNames.has(m.nome), newMaps.filter(m => m.tamanho === "pequena"));
        return changed;
    }
    return { path, pending, sizes: Object.freeze(sizes), records, box, findHero, locked, released, apply };
});
