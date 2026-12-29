const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const PlayerStatsGames = require("../assets/js/player-stats.js");

// Executa as funções reais do perfil, que também são usadas no navegador.
const app = fs.readFileSync(path.join(__dirname, "../assets/js/app.js"), "utf8");
const start = app.indexOf("function normalizePlayerProfileName(");
const end = app.indexOf("function createPlayerProfilePanel(", start);
assert.ok(start >= 0 && end > start, "Funções do perfil não encontradas");
const getProfile = new Function("PlayerStatsGames", "allPostsData", "playerIdentityCompare",
    app.slice(start, end) + "\nreturn getPlayerProfileData;");

function series(rounds, score, firstWon = true) {
    return {
        mode: "bestof3",
        participants: [
            { name: "Ana", hero: "Último A", won: firstWon, note: score },
            { name: "Bia", hero: "Último B", won: !firstWon, note: score }
        ],
        combats: rounds.map(([p1Hero, p2Hero, winnerName], i) =>
            ({ round: i + 1, p1Hero, p2Hero, winnerName }))
    };
}
function profile(posts, name = "Ana") {
    return getProfile(PlayerStatsGames, posts, v => String(v || "").trim().toLowerCase())(name);
}
function hero(data, name) {
    return data.characters.find(row => row.name === name);
}

test("Melhor de 3 em 2 a 0 conta os dois usos e as duas vitórias", () => {
    const data = profile([series([["Thor", "Hulk", "Ana"], ["Fênix", "Hulk", "Ana"]], "2 x 0")]);
    assert.deepEqual(hero(data, "Thor"), { name: "Thor", plays: 1, wins: 1 });
    assert.deepEqual(hero(data, "Fênix"), { name: "Fênix", plays: 1, wins: 1 });
    const rival = profile([series([["Thor", "Hulk", "Ana"], ["Fênix", "Hulk", "Ana"]], "2 x 0")], "Bia");
    assert.deepEqual(hero(rival, "Hulk"), { name: "Hulk", plays: 2, wins: 0 });
    assert.equal(rival.bestCharacter, null);
});

test("herói usado após derrota conta novamente e só recebe a vitória que conquistou", () => {
    const data = profile([series([
        ["Thor", "Hulk", "Bia"],
        ["Thor", "Loki", "Ana"],
        ["Fênix", "Homem-Aranha", "Ana"]
    ], "2 x 1")]);
    assert.deepEqual(hero(data, "Thor"), { name: "Thor", plays: 2, wins: 1 });
    assert.deepEqual(hero(data, "Fênix"), { name: "Fênix", plays: 1, wins: 1 });
    assert.equal(data.mostUsed.name, "Thor");
});

test("destaques somam combates de várias partidas e excluem equipes", () => {
    const posts = [
        series([["Thor", "Hulk", "Bia"], ["Thor", "Loki", "Bia"]], "0 x 2", false),
        { mode: "single", participants: [{ name: "Ana", hero: "Fênix", won: true },
            { name: "Bia", hero: "Hulk", won: false }], combats: [] },
        { mode: "quick", participants: [{ name: "Ana", hero: "Fênix", won: true },
            { name: "Bia", hero: "Hulk", won: false }], combats: [] },
        { mode: "team", participants: [{ name: "Ana", hero: "Loki", won: true },
            { name: "Bia", hero: "Hulk", won: false }, { name: "C", hero: "Thor", won: true },
            { name: "D", hero: "Fênix", won: false }] }
    ];
    const data = profile(posts);
    assert.deepEqual(hero(data, "Thor"), { name: "Thor", plays: 2, wins: 0 });
    assert.deepEqual(hero(data, "Fênix"), { name: "Fênix", plays: 2, wins: 2 });
    assert.equal(data.bestCharacter.name, "Fênix");
    assert.equal(hero(data, "Loki"), undefined);
});

test("placar incompleto não atribui vitória a herói sem resultado conhecido", () => {
    const data = profile([series([
        ["Thor", "Hulk", null], ["Fênix", "Loki", null], ["O Gênio", "Medusa", null]
    ], "2 x 1")]);
    assert.equal(data.characters.reduce((sum, row) => sum + row.plays, 0), 3);
    assert.equal(data.bestCharacter, null);
});

test("perfil reúne as partidas antigas e novas dos heróis renomeados", () => {
    const data = profile([
        {mode:"single",participants:[{name:"Ana",hero:"Barba Negra",won:true},{name:"Bia",hero:"Loki",won:false}]},
        {mode:"single",participants:[{name:"Ana",hero:"Barba Negra | Cães do Mar",won:false},{name:"Bia",hero:"Loki",won:true}]}
    ]);
    assert.deepEqual(hero(data, "Barba Negra | Cães do Mar"), {name:"Barba Negra | Cães do Mar",plays:2,wins:1});
});
