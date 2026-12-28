const test = require("node:test");
const assert = require("node:assert/strict");
const { expand } = require("../assets/js/player-stats.js");

function series(winners, score = "2 x 0") {
    return {
        mode: "bestof3", timestamp: 123, durationMs: 999,
        participants: [
            { name: "Fernando", hero: "Final A", won: true, note: score },
            { name: "Alisson", hero: "Final B", won: false, note: score }
        ],
        combats: winners.map((winner, i) => ({
            round: i + 1, p1Hero: "Herói A " + i, p2Hero: "Herói B " + i,
            winnerName: typeof winner === "string" ? winner : null,
            ...(typeof winner === "number" ? { winner } : {}),
            durationMs: (i + 1) * 1000
        }))
    };
}

test("2 a 0 conta duas vitórias e mantém os heróis e tempos de cada combate", () => {
    const post = series(["Fernando", "Fernando"]);
    const original = JSON.stringify(post);
    const games = expand(post);
    assert.equal(games.length, 2);
    assert.deepEqual(games.map(g => g.participants[0].won), [true, true]);
    assert.deepEqual(games.map(g => g.participants[1].won), [false, false]);
    assert.deepEqual(games.map(g => g.participants[0].hero), ["Herói A 0", "Herói A 1"]);
    assert.deepEqual(games.map(g => g.durationMs), [1000, 2000]);
    assert.deepEqual(games.map(g => g.statSeriesRound), [1, 2]);
    assert.equal(JSON.stringify(post), original);
});

test("2 a 1 conta o resultado individual, inclusive vencedor numérico", () => {
    const games = expand(series(["Alisson", 1, "FERNANDO"], "2 x 1"));
    assert.deepEqual(games.map(g => g.participants[0].won), [false, true, true]);
    assert.deepEqual(games.map(g => g.combats[0].winnerName), ["Alisson", "Fernando", "Fernando"]);
});

test("aceita listas do Realtime Database e nomes de heróis com &", () => {
    const post = series(["Alisson"], "0 x 1 (Empate)");
    post.participants = { 0: post.participants[0], 1: post.participants[1] };
    post.combats[0].p2Hero = "Chapeuzinho Vermelho & O Caçador";
    post.combats = { 0: post.combats[0] };
    const games = expand(post);
    assert.equal(games.length, 1);
    assert.equal(games[0].participants[1].won, true);
    assert.equal(games[0].participants[1].hero, "Chapeuzinho Vermelho & O Caçador");
});

test("placar identifica vencedor ausente quando há apenas uma possibilidade", () => {
    const games = expand(series(["Fernando", null], "1 x 1 (Empate)"));
    assert.deepEqual(games.map(g => g.participants[0].won), [true, false]);
    assert.equal(games[1].combats[0].winnerName, "Alisson");
});

test("placar sem ordem recupera totais sem inventar heróis vencedores", () => {
    const games = expand(series([null, null, null], "2 x 1"));
    const counted = games.filter(g => g.statResult === "decided");
    assert.equal(counted.length, 3);
    assert.equal(counted.filter(g => g.participants[0].won).length, 2);
    assert.ok(counted.every(g => g.statInferred && g.participants[0].hero === "?"));
    assert.equal(games.filter(g => g.statUsageOnly).length, 3);
});

test("placar sem combates recupera somente os resultados conhecidos", () => {
    const games = expand(series([], "2 x 1"));
    assert.equal(games.length, 3);
    assert.equal(games.filter(g => g.participants[0].won).length, 2);
    assert.ok(games.every(g => g.statInferred && g.statSeriesRound === null));
});

test("não inventa resultados de combates sem vencedor ou placar confiável", () => {
    const games = expand(series([null, null], "9 x 0"));
    assert.equal(games.length, 2);
    assert.ok(games.every(g => g.statResult === "unknown"));
    assert.equal(expand(series([], "")).length, 0);
});

test("demais formatos não são fragmentados", () => {
    for (const mode of ["single", "manual-1v1", "quick", "team", "manual-team", "battle-royale"]) {
        const post = { mode, participants: [{ name: "A" }, { name: "B" }], combats: [{}, {}] };
        assert.deepEqual(expand(post), [post]);
        assert.equal(expand(post)[0], post);
    }
});
