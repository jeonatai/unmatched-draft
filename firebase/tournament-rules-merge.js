
/* Mescla as regras sem enviar dados a nenhum servidor. */
(function (root, factory) {
    const api = factory();
    if (typeof module === "object" && module.exports) module.exports = api;
    else root.TournamentRulesMerge = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    "use strict";
    const legacy = ["rooms", "roomPresence", "posts", "heroStats", "heroStatsBackup", "migrations",
        "nameClaims", "cafePicks", "teamPicks", "playerRankingHidden"];
    function parse(text) {
        let out = "", quoted = false, escaped = false;
        for (let i = 0; i < text.length; i++) {
            const c = text[i], n = text[i + 1];
            if (quoted) {
                out += c;
                if (escaped) escaped = false;
                else if (c === "\\") escaped = true;
                else if (c === '"') quoted = false;
            } else if (c === '"') { quoted = true; out += c; }
            else if (c === "/" && n === "/") { while (i < text.length && text[i] !== "\n") i++; out += "\n"; }
            else if (c === "/" && n === "*") {
                i += 2; while (i < text.length && !(text[i] === "*" && text[i + 1] === "/")) i++;
                if (i >= text.length) throw Error("Comentário incompleto nas regras.");
                i++;
            } else out += c;
        }
        return JSON.parse(out);
    }
    function merge(existing, fragment, legacyKeys = []) {
        if (!existing || typeof existing.rules !== "object" || !existing.rules || !fragment?.rules?.posts)
            throw Error("Arquivo de regras inválido.");
        const out = JSON.parse(JSON.stringify(existing)), r = out.rules;
        const denied = v => v === undefined || v === false || v === "false" || v === null;
        const expr = v => v === true ? "true" : String(v);
        const either = (a, b) => denied(a) ? b : denied(b) ? a : "(" + expr(a) + ") || (" + expr(b) + ")";
        if (Object.keys(r).some(k => k.startsWith("$"))) throw Error("Há uma regra curinga na raiz. Revise-a antes de mesclar.");
        if (!denied(r[".validate"])) throw Error("Há validação na raiz. Revise-a antes de mesclar.");
        const rootRead = r[".read"], rootWrite = r[".write"];
        if ((!denied(rootRead) || !denied(rootWrite)) && !legacyKeys.length)
            throw Error("Há acesso na raiz. Informe as pastas antigas após revisar o banco.");
        const tournamentReserved = ["tournamentsV2", "tournamentAdminsV2", "tournamentIndexV2", "tournamentLiveV2"];
        const catalogPath = "catalogReleasesV1", reserved = [...tournamentReserved, catalogPath];
        // Uma instalação anterior pode ser atualizada sem alterar regras das outras áreas.
        if (reserved.some(k => r[k])) {
            const canonical = v => Array.isArray(v) ? v.map(canonical) : v && typeof v === "object" ?
                Object.fromEntries(Object.keys(v).sort().map(k => [k, canonical(v[k])])) : v;
            const same = (a, b) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
            const oldTournament = r.tournamentsV2?.$code, newTournament = fragment.rules.tournamentsV2?.$code;
            const withoutDraft = v => { const copy = JSON.parse(JSON.stringify(v || {})); delete copy.semifinalDraft; delete copy.pinReady; return copy; };
            if (!denied(rootRead) || !denied(rootWrite) || !oldTournament || !newTournament ||
                !same(withoutDraft(oldTournament), withoutDraft(newTournament)) ||
                !same({ ...r.tournamentsV2, $code: null }, { ...fragment.rules.tournamentsV2, $code: null }) ||
                tournamentReserved.slice(1).some(k => !same(r[k], fragment.rules[k])) ||
                (r[catalogPath] && !same(r[catalogPath], fragment.rules[catalogPath])) ||
                (oldTournament.semifinalDraft && !same(oldTournament.semifinalDraft, newTournament.semifinalDraft)) ||
                (oldTournament.pinReady && !same(oldTournament.pinReady, newTournament.pinReady)))
                throw Error("As regras de torneio existentes foram personalizadas. Revise-as manualmente.");
            r.tournamentsV2 = fragment.rules.tournamentsV2;
            if (fragment.rules[catalogPath]) r[catalogPath] = fragment.rules[catalogPath];
            return out;
        }
        if (legacyKeys.some(k => !/^[A-Za-z0-9_-]+$/.test(k) || reserved.includes(k)))
            throw Error("Há uma pasta antiga inválida ou reservada.");
        delete r[".read"]; delete r[".write"];
        for (const k of legacyKeys) {
            r[k] = r[k] || {};
            if (!denied(rootRead)) r[k][".read"] = either(r[k][".read"], rootRead);
            if (k !== "posts" && !denied(rootWrite)) r[k][".write"] = either(r[k][".write"], rootWrite);
        }
        for (const k of reserved) if (r[k]) throw Error("A pasta " + k + " já tem regras. Mescle-a manualmente.");
        const p = r.posts || (r.posts = {}), postRule = fragment.rules.posts.$postId[".write"];
        if (Object.keys(p).some(k => k.startsWith("$") && k !== "$postId") ||
            Object.keys(p).some(k => !k.startsWith(".") && !k.startsWith("$") && k.startsWith("tv2_")))
            throw Error("Há regras específicas de posts de torneio. Revise-as manualmente.");
        const legacyWrite = either(p[".write"], legacyKeys.includes("posts") ? rootWrite : false);
        delete p[".write"];
        const child = p.$postId || (p.$postId = {}), old = either(child[".write"], legacyWrite);
        child[".write"] = either(denied(old) ? false : "(!$postId.matches(/^tv2_/) && (" + expr(old) + "))", postRule);
        const comments = child.comments || (child.comments = {});
        const wildcards = Object.keys(comments).filter(k => k.startsWith("$"));
        if (wildcards.length > 1) throw Error("Há regras conflitantes para comentários.");
        const comment = comments[wildcards[0] || "$commentId"] || (comments[wildcards[0] || "$commentId"] = {});
        comment[".write"] = either(comment[".write"], fragment.rules.posts.$postId.comments.$commentId[".write"]);
        for (const k of reserved) r[k] = fragment.rules[k];
        return out;
    }
    return { legacy, parse, merge };
});
