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
            if (!room || id.toUpperCase() === String(except || "").toUpperCase() || typeof room.phase !== "string" || room.phase === "post-game") continue;
            for (const k of ["p1Cards", "p2Cards", "p1Used", "p2Used", "teamPool"]) list(room[k]);
            for (const k of ["p1Pick", "p2Pick", "p1Final", "p2Final", "p1CombatChoice", "p2CombatChoice"]) add(room[k]);
            for (const h of Object.values(room.roll?.picks || {})) add(h);
            for (const h of Object.values(room.roll?.reserved || {})) add(h);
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
    // Sorteia números entre os elegíveis, sem reposição; o catálogo resolve o nome.
    function drawNumbered(catalog, count, blocked, allowed, randomInt) {
        const excluded = new Set(blocked || []), eligible = Array.isArray(allowed) ? new Set(allowed) : null;
        const byNumber = new Map(), names = new Set();
        catalog.forEach(hero => {
            if (!Number.isInteger(hero.numero) || hero.numero < 1 || byNumber.has(hero.numero) || names.has(hero.nome))
                throw Error("Catálogo de personagens com numeração inválida.");
            byNumber.set(hero.numero, hero); names.add(hero.nome);
        });
        const numbers = [...byNumber.keys()].filter(n => {
            const name = byNumber.get(n).nome;
            return !excluded.has(name) && (!eligible || eligible.has(name));
        });
        if (count == null) count = numbers.length;
        if (!Number.isInteger(count) || count < 0 || numbers.length < count)
            throw Error("Não há personagens livres suficientes. Aguarde outra sala terminar ou escolha mais caixas.");
        const result = [];
        for (let i = 0; i < count; i++) {
            const index = randomInt(numbers.length), number = numbers[index];
            result.push(byNumber.get(number));
            numbers[index] = numbers[numbers.length - 1]; numbers.pop();
        }
        return result;
    }
    // A transação no nó compartilhado serializa as reservas entre salas distintas.
    // Mantém a leitura ativa para que Firebase não aborte com cache local vazio.
    async function transactRooms(db, change) {
        const ref = db.ref("rooms");
        let listener, failure;
        try {
            if (typeof ref.on === "function") {
                await new Promise((resolve, reject) => {
                    listener = () => resolve();
                    ref.on("value", listener, reject);
                });
            }
            const result = await ref.transaction(value => {
                failure = null;
                try { return change(value || {}); }
                catch (e) { failure = e; return undefined; }
            }, undefined, false);
            if (!result.committed && failure) throw failure;
            return result;
        } finally {
            if (listener) ref.off("value", listener);
        }
    }
    async function changeRoom(db, id, change) {
        return transactRooms(db, rooms => {
            const current = rooms[id];
            const next = change(current, activeHeroes(rooms, id), rooms);
            if (next === undefined) return undefined;
            return { ...rooms, [id]: next };
        });
    }
    function assertFreeHeroes(names, blocked) {
        if (new Set(names).size !== names.length || names.some(n => !n || blocked.includes(n)))
            throw Error("Um ou mais personagens já estão em uso em outra sala. Escolha ou sorteie outros personagens.");
    }
    return { activeHeroes, available, pick, drawNumbered, transactRooms, changeRoom, assertFreeHeroes };
});

