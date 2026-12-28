// Associa nomes sem alterar o histórico das partidas.
(function (root, factory) {
    const api = factory();
    if (typeof module === "object" && module.exports) module.exports = api;
    else root.PlayerIdentity = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    const clean = value => String(value || "").normalize("NFC").trim().replace(/\s+/g, " ");
    const key = value => Array.from(new TextEncoder().encode(clean(value).toLocaleLowerCase("pt-BR")))
        .map(n => n.toString(16).padStart(2, "0")).join("");
    function resolve(value, aliases = {}) {
        let name = clean(value);
        const seen = new Set();
        while (name) {
            const k = key(name), entry = aliases[k];
            if (!entry || !clean(entry.to) || seen.has(k)) break;
            seen.add(k);
            const next = clean(entry.to);
            name = next;
            if (key(next) === k) break;
        }
        return name;
    }
    function mergeEntries(names, destination) {
        const to = clean(destination);
        if (!to || to.length > 80 || /[\u0000-\u001f]/.test(to)) throw Error("Nome de destino inválido.");
        const entries = {};
        [...names, to].forEach(value => {
            const from = clean(value), k = key(from);
            if (k) entries[k] = { from, to };
        });
        return entries;
    }
    function displayPost(post, aliases) {
        if (!post || post.kind === "tournament-summary") return post;
        const map = (value, fn) => Array.isArray(value) ? value.map(fn) :
            value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fn(v)])) : value;
        return { ...post, participants: map(post.participants, p => p ? { ...p, name: resolve(p.name, aliases) } : p),
            combats: map(post.combats, c => c && c.winnerName ? { ...c, winnerName: resolve(c.winnerName, aliases) } : c) };
    }
    return { clean, key, resolve, mergeEntries, displayPost };
});

