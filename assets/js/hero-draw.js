// Sorteio uniforme de heróis e leitura das reservas das salas abertas.
(function (root, factory) {
    const api = factory(root);
    if (typeof module === "object" && module.exports) module.exports = api;
    else root.HeroDraw = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
    const canonical = name => (typeof module === "object" && module.exports ? require("./catalog-releases.js") : root.CatalogReleases)?.canonicalHeroName(name) ?? name;
    const nameOf = hero => canonical(typeof hero === "string" ? hero : hero?.nome) || null;
    const listOf = items => (Array.isArray(items) ? items : Object.values(items || {})).map(nameOf).filter(Boolean);
    // Só os heróis que a sala ainda pode usar ficam presos a ela. Banidos voltam
    // ao sorteio das outras salas na hora; os que sobraram do draft voltam assim
    // que o jogador fecha a escolha final.
    function roomReservations(room) {
        const names = new Set();
        if (!room || typeof room.phase !== "string" || room.phase === "post-game") return names;
        const add = hero => { const name = nameOf(hero); if (name) names.add(name); };
        const list = items => listOf(items).forEach(add);
        const banned = new Set([...listOf([room.p1Banned, room.p2Banned]), ...listOf(room.teamBans)]);
        for (const p of ["p1", "p2"]) {
            const final = listOf(room[p + "Final"]);
            if (final.length) list(final);
            else if (room[p + "Pick"]) add(room[p + "Pick"]);
            else listOf(room[p + "Cards"]).filter(name => !banned.has(name)).forEach(add);
            list(room[p + "Used"]);
            add(room[p + "CombatChoice"]);
        }
        if (room.phase !== "team-combat") listOf(room.teamPool).filter(name => !banned.has(name)).forEach(add);
        list(room.teamPicks);
        list(room.roll?.picks);
        list(room.roll?.reserved);
        for (const player of room.quickState?.players || []) add(player?.hero);
        // Depois da distribuição, as escolhas do café com leite já estão em pXCards/pXPick.
        if (room.phase === "roll" || room.phase.startsWith("cafe-pick"))
            for (const picks of Object.values(room.cafePicks || {})) Array.isArray(picks) ? list(picks) : add(picks);
        return names;
    }
    function activeHeroes(rooms, except) {
        const names = new Set();
        for (const [id, room] of Object.entries(rooms || {})) {
            if (id.toUpperCase() === String(except || "").toUpperCase()) continue;
            roomReservations(room).forEach(name => names.add(name));
        }
        return [...names];
    }
    function available(ring, taken, blocked) {
        const excluded = new Set([...(taken || []), ...(blocked || [])].map(canonical));
        return [...new Set((ring || []).map(canonical))].filter(name => name && !excluded.has(name));
    }
    function pick(names, randomInt) {
        if (!names.length) return null;
        return names[randomInt(names.length)];
    }
    function shuffle(items, randomInt) {
        const a = items.slice();
        for (let i = a.length - 1; i > 0; i--) { const j = randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
        return a;
    }
    // Peso de cada herói conforme quantas vezes saiu em relação à média dos
    // elegíveis: na média vale 4; quem saiu menos vale até 8; quem saiu mais, até 1.
    // Todos sempre têm chance, então o resultado não é previsível, e heróis
    // recém-lançados (contador zerado) deixam de sair em todos os sorteios.
    function rotationWeights(numbers, rotation) {
        const counts = numbers.map(n => Number(rotation["h" + n]) || 0);
        const mean = counts.reduce((a, b) => a + b, 0) / (counts.length || 1);
        return counts.map(c => Math.max(1, Math.min(8, Math.round(4 - 2 * (c - mean)))));
    }
    function pickWeighted(weights, randomInt) {
        let r = randomInt(weights.reduce((a, b) => a + b, 0));
        for (let i = 0; i < weights.length; i++) { r -= weights[i]; if (r < 0) return i; }
        return weights.length - 1;
    }
    // Sorteia números entre os elegíveis, sem reposição; o catálogo resolve o nome.
    function drawNumbered(catalog, count, blocked, allowed, randomInt, rotation = null) {
        const excluded = new Set((blocked || []).map(canonical)), eligible = Array.isArray(allowed) ? new Set(allowed.map(canonical)) : null;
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
            throw Object.assign(Error("Não há personagens livres suficientes: são necessários " + count + " e há " + numbers.length +
                (numbers.length === 1 ? " disponível" : " disponíveis") + " nas caixas escolhidas. Aguarde outra sala banir ou terminar, ou escolha mais caixas."), { code: "HEROES_UNAVAILABLE" });
        const result = [];
        for (let i = 0; i < count; i++) {
            const index = rotation ? pickWeighted(rotationWeights(numbers, rotation), randomInt) : randomInt(numbers.length);
            const number = numbers[index];
            result.push(byNumber.get(number));
            if (rotation) rotation["h" + number] = (Number(rotation["h" + number]) || 0) + 1;
            numbers[index] = numbers[numbers.length - 1]; numbers.pop();
        }
        // A ordem decide quem recebe cada herói: embaralha para não favorecer um lado.
        return shuffle(result, randomInt);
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
    const ROTATION_KEY = "_heroDrawRotation";
    const rotationOf = rooms => ({ ...(rooms[ROTATION_KEY]?.counts || {}) });
    function withRotation(rooms, rotation) {
        return Object.keys(rotation).length ? { ...rooms, [ROTATION_KEY]: { counts: rotation } } : rooms;
    }
    async function changeRoom(db, id, change) {
        return transactRooms(db, rooms => {
            const rotation = rotationOf(rooms);
            const next = change(rooms[id], activeHeroes(rooms, id), rooms, rotation);
            if (next === undefined) return undefined;
            return withRotation({ ...rooms, [id]: next }, rotation);
        });
    }
    // Sorteio rápido local: usa a mesma rotação global, mas não ocupa uma sala
    // até que a partida seja salva. A reserva é conferida novamente ao salvar.
    async function drawLocal(db, change) {
        let result;
        const tx = await transactRooms(db, rooms => {
            const rotation = rotationOf(rooms);
            result = change(activeHeroes(rooms), rotation);
            return result ? withRotation(rooms, rotation) : undefined;
        });
        if (!tx.committed) throw Error("O sorteio não foi concluído. Tente novamente.");
        return result;
    }
    function assertFreeHeroes(names, blocked) {
        names = names.map(canonical); blocked = blocked.map(canonical);
        if (new Set(names).size !== names.length || names.some(n => !n || blocked.includes(n)))
            throw Error("Um ou mais personagens já estão em uso em outra sala. Escolha ou sorteie outros personagens.");
    }
    return { roomReservations, activeHeroes, available, shuffle, rotationWeights, pick, drawNumbered, transactRooms, changeRoom, drawLocal, assertFreeHeroes };
});

