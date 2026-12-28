/* Navegação e apresentação do confronto, compartilhadas com a página inicial. */
(function (root, factory) {
    const api = factory();
    if (typeof module === "object" && module.exports) module.exports = api;
    if (root) root.TournamentMatchUtils = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    "use strict";
    function tournamentCode(raw) {
        const code = String(raw || "").trim().toLowerCase();
        if (!/^[a-z2-9]{8}$/.test(code)) throw Error("Código de torneio inválido.");
        return code;
    }
    function roomCode(raw) {
        const code = String(raw || "").trim().toLowerCase();
        if (!/^[a-z0-9]{6,16}$/.test(code)) throw Error("Código de confronto inválido.");
        return code;
    }
    function matchUrl(code, room, base) {
        const url = new URL("tournament-match.html", base);
        url.searchParams.set("t", tournamentCode(code));
        url.searchParams.set("room", roomCode(room).toUpperCase());
        return url.toString();
    }
    function matchesRoom(view, room) {
        const wanted = roomCode(room);
        return !!view?.record?.spec && [view.room, view.record.spec.entryCode]
            .some(value => String(value || "").toLowerCase() === wanted);
    }
    function choices(view, pid, shortlist = "") {
        if (!view?.action) return null;
        const { spec, draft } = view.record;
        const saved = draft?.saves?.[pid];
        const singleBan = spec.ban && spec.mode === "single" && view.action.kind === "choose";
        const shortlisting = !!(singleBan && !shortlist);
        const heroes = shortlisting ? view.action.heroes.filter(h => h !== saved) :
            singleBan ? [saved, shortlist].filter(Boolean) : view.action.heroes;
        return { shortlisting, heroes, kind: view.action.kind };
    }
    function duration(ms) {
        const seconds = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
        const pad = n => String(n).padStart(2, "0");
        return (seconds >= 3600 ? pad(Math.floor(seconds / 3600)) + ":" : "") +
            pad(Math.floor(seconds / 60) % 60) + ":" + pad(seconds % 60);
    }
    return { tournamentCode, roomCode, matchUrl, matchesRoom, choices, duration };
});
