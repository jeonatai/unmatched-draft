// Sorteio uniforme de heróis e leitura das reservas das salas abertas.
(function (root, factory) {
    const api = factory();
    if (typeof module === "object" && module.exports) module.exports = api;
    else root.HeroDraw = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    function activeHeroes(rooms, except) {
        const names = new Set();
        const add = hero => { const name = typeof hero === "string" ? hero : hero?.nome; if (name) names.add(name); };
        const list = items => { if (Array.isArray(items)) items.forEach(add); };
        for (const [id, room] of Object.entries(rooms || {})) {
            if (!room || id.toUpperCase() === String(except || "").toUpperCase() || room.phase === "post-game") continue;
            for (const k of ["p1Cards", "p2Cards", "p1Used", "p2Used", "teamPool"]) list(room[k]);
            for (const k of ["p1Pick", "p2Pick", "p1Final", "p2Final", "p1CombatChoice", "p2CombatChoice"]) add(room[k]);
            for (const h of Object.values(room.roll?.picks || {})) add(h);
            for (const h of Object.values(room.teamPicks || {})) add(h);
            for (const player of room.quickState?.players || []) add(player?.hero);
            for (const v of Object.values(room.cafePicks || {})) Array.isArray(v) ? list(v) : add(v);
        }
        return [...names];
    }
    function available(ring, taken, blocked) {
        const excluded = new Set([...(taken || []), ...(blocked || [])]);
        return [...new Set(ring || [])].filter(name => name && !excluded.has(name));
    }
    function pick(names, randomInt) {
        if (!names.length) return null;
        return names[randomInt(names.length)];
    }
    return { activeHeroes, available, pick };
});

