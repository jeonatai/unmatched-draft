/* Códigos de retomada e partidas rápidas compartilhadas. */
(function (root, factory) {
    const api = factory(typeof module === "object" && module.exports ? require("./hero-draw.js") : root.HeroDraw);
    if (typeof module === "object" && module.exports) module.exports = api;
    else root.SavedRooms = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (HeroDraw) {
    "use strict";
    const fail = message => { throw Error(message); };
    const normalize = value => String(value || "").trim().toUpperCase();
    const valid = value => /^[A-Z0-9]{6}$/.test(normalize(value));
    const clone = value => JSON.parse(JSON.stringify(value));
    function paused(timer, now = Date.now()) {
        if (!timer || timer.paused || !timer.runStartTime) return timer;
        return { accumulatedMs: (timer.accumulatedMs || 0) + Math.max(0, now - timer.runStartTime), paused: true, runStartTime: null };
    }
    function isAlias(room) { return !!room && typeof room.roomAlias === "string"; }
    async function resolve(db, entered) {
        const code = normalize(entered);
        if (!valid(code)) fail("Informe o código de 6 letras ou números.");
        const value = (await db.ref("rooms/" + code).get()).val();
        if (!value) fail("Essa sala não existe. Verifique o código.");
        if (isAlias(value)) {
            const canonical = normalize(value.roomAlias);
            if (!valid(canonical)) fail("Código de retomada inválido.");
            const room = (await db.ref("rooms/" + canonical).get()).val();
            if (!room || isAlias(room) || room.savedCode !== code) fail("O código ainda não está disponível ou a sala foi encerrada.");
            return { canonical, code, room };
        }
        if (value.savedCode && value.savedCode !== code) fail("O código desta sala foi alterado. Use o código personalizado.");
        return { canonical: code, code, room: value };
    }
    async function releaseAlias(db, code, canonical, token) {
        if (!code || code === canonical) return;
        await db.ref("rooms/" + code).transaction(current => {
            if (!isAlias(current) || current.roomAlias !== canonical || (token && current.roomAliasToken !== token)) return;
            return null;
        });
    }
    async function save(db, canonical, requested, previous, token, now = Date.now()) {
        canonical = normalize(canonical); const code = normalize(requested);
        if (!valid(canonical) || !valid(code) || !token) fail("Use 6 letras ou números para o código.");
        const old = previous || canonical, needsAlias = code !== canonical && code !== old;
        if (needsAlias) {
            const ref = db.ref("rooms/" + code);
            const existing = (await ref.get()).val();
            if (isAlias(existing) && existing.roomAlias !== canonical) {
                const target = (await db.ref("rooms/" + existing.roomAlias).get()).val();
                if (!target) await releaseAlias(db, code, existing.roomAlias, existing.roomAliasToken);
            }
            const claim = await ref.transaction(current => current == null ? { roomAlias: canonical, roomAliasToken: token } : undefined);
            if (!claim.committed) fail("Esse código já está em uso. Escolha outro.");
        }
        try {
            const ref = db.ref("rooms/" + canonical);
            await ref.get();
            const result = await ref.transaction(current => {
                if (!current || isAlias(current) || (current.savedCode || canonical) !== old) return;
                const next = { ...current, savedCode: code, savedAt: now };
                if (current.combatTimer) next.combatTimer = paused(current.combatTimer, now);
                if (current.quickState?.timer) next.quickState = { ...current.quickState, timer: paused(current.quickState.timer, now) };
                return next;
            });
            if (!result.committed) fail("A sala mudou ou foi encerrada. Tente novamente.");
        } catch (error) {
            if (needsAlias) await releaseAlias(db, code, canonical, token).catch(() => {});
            throw error;
        }
        if (old !== canonical && old !== code) await releaseAlias(db, old, canonical).catch(() => {});
        return code;
    }
    async function createQuick(db, code, state, session, now = Date.now()) {
        code = normalize(code);
        if (!valid(code)) fail("Use 6 letras ou números para o código.");
        const quickState = clone(state); quickState.timer = paused(quickState.timer, now);
        const room = { mode: "quick-saved", phase: "quick-combat", savedCode: code, savedAt: now, createdAt: now,
            quickSessionId: session, playerNames: quickState.players.map(p => p.name), quickState };
        const result = await HeroDraw.changeRoom(db, code, (current, blocked) => {
            if (current != null) return;
            HeroDraw.assertFreeHeroes(quickState.players.map(p => p.hero?.nome), blocked);
            return room;
        });
        if (!result.committed) fail("Esse código já está em uso. Escolha outro.");
        return code;
    }
    function quickOutcome(room, expected, choice, now = Date.now()) {
        if (!room || room.mode !== "quick-saved" || room.phase !== "quick-combat" || room.quickState?.matchIndex !== expected) return;
        const next = clone(room), s = next.quickState, match = s.matches[expected];
        if (!match) return;
        const t = s.timer || {}, elapsed = (t.accumulatedMs || 0) + (!t.paused && t.runStartTime ? Math.max(0, now - t.runStartTime) : 0);
        let participants, winnerName, p1Hero, p2Hero;
        if (match.type === "ffa") {
            if (!match.players.includes(choice)) return;
            const winner = s.players[choice]; winner.wins = (winner.wins || 0) + 1; winnerName = winner.name;
            participants = match.players.map((id, i) => ({ name: s.players[id].name, hero: s.players[id].hero.nome,
                colorClass: "player-" + (i % 10 + 1), won: id === choice }));
            if (match.players.length === 2) { p1Hero = participants[0].hero; p2Hero = participants[1].hero; }
        } else if (match.type === "team") {
            if (![1, 2].includes(choice)) return;
            const a = s.teams[match.teamA], b = s.teams[match.teamB], winner = choice === 1 ? a : b;
            winner.wins = (winner.wins || 0) + 1; winnerName = winner.members.map(id => s.players[id].name).join(" + ");
            p1Hero = a.members.map(id => s.players[id].hero.nome).join(", "); p2Hero = b.members.map(id => s.players[id].hero.nome).join(", ");
            participants = [...a.members.map(id => ({ name: s.players[id].name, hero: s.players[id].hero.nome, colorClass: "player-1", won: choice === 1 })),
                ...b.members.map(id => ({ name: s.players[id].name, hero: s.players[id].hero.nome, colorClass: "player-2", won: choice === 2 }))];
        } else return;
        const combat = { round: expected + 1, winnerName, durationMs: elapsed, mapName: match.map?.nome || null };
        if (p1Hero) combat.p1Hero = p1Hero;
        if (p2Hero) combat.p2Hero = p2Hero;
        next.quickEvents ||= {};
        next.quickEvents[expected] = { participants, mode: "quick", combats: [combat], durationMs: elapsed, timestamp: now };
        s.matchIndex++; s.startingPlayer = null;
        if (s.matchIndex >= s.matches.length) { next.phase = "post-game"; s.timer = paused(s.timer, now); }
        return next;
    }
    async function publishQuick(db, room, heroKey) {
        if (!room?.quickSessionId) return;
        for (const [index, post] of Object.entries(room.quickEvents || {})) {
            if (!post) continue;
            const event = "savedquick_" + room.quickSessionId + "_" + index;
            const participants = post.participants || [], duel = participants.length === 2;
            for (const p of participants) {
                const name = p.hero, key = heroKey(name), opponent = duel ? participants.find(x => x !== p)?.hero : null;
                await db.ref("heroStats/" + key).transaction(current => {
                    const node = current || { name, wins: 0, losses: 0 };
                    node.savedRoomsV1 ||= {};
                    if (node.savedRoomsV1[event]) return;
                    const wins = p.won ? 1 : 0, losses = p.won ? 0 : 1;
                    node.name = name; node.wins = (Number(node.wins) || 0) + wins; node.losses = (Number(node.losses) || 0) + losses;
                    if (opponent && opponent !== name) {
                        node.vs ||= {}; const k = heroKey(opponent), vs = node.vs[k] || { name: opponent, wins: 0, losses: 0 };
                        vs.name = opponent; vs.wins = (Number(vs.wins) || 0) + wins; vs.losses = (Number(vs.losses) || 0) + losses; node.vs[k] = vs;
                    }
                    node.savedRoomsV1[event] = true; return node;
                });
            }
            await db.ref("posts/" + event).transaction(current => current ? undefined : post);
        }
    }
    return { normalize, valid, paused, isAlias, resolve, save, releaseAlias, createQuick, quickOutcome, publishQuick };
});
