
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const build = require("../firebase/tournament-rules.cjs");
const merge = require("../firebase/tournament-rules-merge.js");
const fs = require("node:fs");
const rules = build().rules;
const visit = (o, fn) => { for (const [k, v] of Object.entries(o)) {
    if ([".read", ".write", ".validate"].includes(k) && typeof v === "string") fn(v);
    else if (v && typeof v === "object") visit(v, fn);
} };
test("trecho gerado corresponde ao arquivo e todas as expressões têm sintaxe válida", () => {
    assert.deepEqual(JSON.parse(fs.readFileSync(__dirname + "/../firebase/firebase-tournament-rules.fragment.json", "utf8")), build());
    visit(rules, expr => assert.doesNotThrow(() => new Function("return (" + expr + ");")));
});
test("mescla regras antigas sem conceder acesso amplo aos torneios", () => {
    const original = merge.parse('{ /* regras */ "rules": { ".read": true, ".write": true, "posts": {".indexOn": ["timestamp"]} } }');
    assert.throws(() => merge.merge(original, build()));
    const out = merge.merge(original, build(), merge.legacy);
    assert.equal(out.rules[".write"], undefined);
    assert.equal(out.rules.posts[".write"], undefined);
    assert(out.rules.posts.$postId[".write"].includes("!$postId.matches"));
    assert(out.rules.posts.$postId.comments.$commentId[".write"]);
    assert.deepEqual(out.rules.posts[".indexOn"], ["timestamp"]);
    assert.deepEqual(merge.merge(out, build(), merge.legacy), out);
    const previous = structuredClone(out); delete previous.rules.tournamentsV2.$code.semifinalDraft; delete previous.rules.tournamentsV2.$code.pinReady;
    previous.rules.custom = { ".read": "auth != null" };
    assert.deepEqual(merge.merge(previous, build()).rules.custom, previous.rules.custom);
    assert.deepEqual(merge.merge(previous, build()).rules.tournamentsV2, out.rules.tournamentsV2);
    previous.rules.tournamentsV2.$code.meta[".write"] = true;
    assert.throws(() => merge.merge(previous, build()));
    assert.equal(merge.parse('{"rules":{"x":{".read":"https://example.org"}}}').rules.x[".read"], "https://example.org");
});
class Snapshot {
    constructor(tree, path = []) { this.tree = tree; this.path = path; }
    child(p) { return new Snapshot(this.tree, [...this.path, ...String(p).split("/").filter(Boolean)]); }
    parent() { return new Snapshot(this.tree, this.path.slice(0, -1)); }
    raw() { return this.path.reduce((v, k) => v == null ? null : v[k], this.tree) ?? null; }
    val() { const v = this.raw(); return v && typeof v === "object" ? null : v; }
    exists() { const v = this.raw(); return v !== null && (typeof v !== "object" || Object.keys(v).length > 0); }
    isNumber() { return typeof this.val() === "number"; }
    isString() { return typeof this.val() === "string"; }
    isBoolean() { return typeof this.val() === "boolean"; }
    hasChildren(keys) { return keys.every(k => this.child(k).exists()); }
}
if (!String.prototype.matches) Object.defineProperty(String.prototype, "matches", { configurable: true, value(re) { return re.test(String(this)); } });
function fixture() {
    return { tournamentAdminsV2: { admin: true }, tournamentsV2: { abcdef23: {
        meta: { ownerUid: "admin", status: "running", title: "Copa", round: 1,
            players: { p0: { name: "Ana", generation: "1" }, p1: { name: "Bia", generation: "1" } } },
        members: { p0: "u0", p1: "u1" }, uids: { u0: "p0", u1: "p1" },
        pools: { 1: { p0: ["A","B","C","D"], p1: ["E","F","G","H"] } },
        drawn: { 1: { p0: true, p1: true } }, assignments: { p0: { room: "room1", round: 1 }, p1: { room: "room1", round: 1 } },
        liveLinks: { r1m0: "room1" }, matches: { room1: { spec: { a: "p0", b: "p1", round: 1, poolRound: "1", mode: "single", ban: true, liveId: "r1m0" },
            begun: 10, draft: { saves: { p0: "A", p1: "E" }, bans: { p0: "F", p1: "B" } },
            sealed: { 1: { p0: "A", p1: "E" } }, started: { 1: 100 }, results: { 1: { winner: "p0", endedAt: 200 } } } }
    } } };
}
function evaluate(expr, tree, path, value, auth, vars = {}) {
    const updated = structuredClone(tree); let parent = updated;
    const parts = path.split("/"); for (const k of parts.slice(0, -1)) parent = parent[k] ||= {};
    parent[parts.at(-1)] = value;
    const root = new Snapshot(tree), data = root.child(path), newData = new Snapshot(updated).child(path);
    const context = { root, data, newData, auth, now: 200, ...vars };
    return Function(...Object.keys(context), "return (" + expr + ");")(...Object.values(context));
}
const v = { $code: "abcdef23", $round: "1", $pid: "p0", $room: "room1", $fight: "1" };
test("personagens privados e banimentos seguem as permissões", () => {
    const tree = fixture(), player = { uid: "u0", token: { email: "p0.1.abcdef23@tournament.unmatched.example" } };
    const expr = rules.tournamentsV2.$code.pools.$round.$pid[".read"];
    const path = "tournamentsV2/abcdef23/pools/1/p0";
    assert(evaluate(expr, tree, path, null, player, v));
    assert(evaluate(expr, tree, "tournamentsV2/abcdef23/pools/1/p1", null, player, { ...v, $pid: "p1" }));
    delete tree.tournamentsV2.abcdef23.matches.room1.draft.saves.p1;
    assert(!evaluate(expr, tree, "tournamentsV2/abcdef23/pools/1/p1", null, player, { ...v, $pid: "p1" }));
});
test("um post corresponde ao combate e rejeita vencedor ou duração alterados", () => {
    const tree = fixture(), player = { uid: "u0", token: { email: "p0.1.abcdef23@tournament.unmatched.example" } };
    const post = { mode: "single", timestamp: 200, durationMs: 100,
        tournament: { code: "ABCDEF23", key: "abcdef23", room: "room1", title: "Copa", round: 1, fight: "1" },
        participants: [{ name: "Ana", hero: "A", won: true }, { name: "Bia", hero: "E", won: false }],
        combats: [{ winnerName: "Ana", p1Hero: "A", p2Hero: "E" }] };
    const expr = rules.posts.$postId[".write"], path = "posts/tv2_abcdef23_room1_1";
    assert(evaluate(expr, tree, path, post, player, { $postId: "tv2_abcdef23_room1_1" }));
    post.durationMs = 999;
    assert(!evaluate(expr, tree, path, post, player, { $postId: "tv2_abcdef23_room1_1" }));
    post.durationMs = 100; post.participants[0].won = false;
    assert(!evaluate(expr, tree, path, post, player, { $postId: "tv2_abcdef23_room1_1" }));
});

test("no suíço somente o administrador inicia a rodada", () => {
    const tree = fixture(), player = { uid: "u0", token: { email: "p0.1.abcdef23@tournament.unmatched.example" } };
    tree.tournamentsV2.abcdef23.meta.elimination = "swiss";
    delete tree.tournamentsV2.abcdef23.matches.room1.begun;
    const expr = rules.tournamentsV2.$code.matches.$room.begun[".write"];
    assert(!evaluate(expr, tree, "tournamentsV2/abcdef23/matches/room1/begun", 200, player, v));
    tree.tournamentsV2.abcdef23.meta.elimination = "single";
    assert(evaluate(expr, tree, "tournamentsV2/abcdef23/matches/room1/begun", 200, player, v));
    for (const rhythm of ["parallel", "sequential"]) {
        tree.tournamentsV2.abcdef23.meta.roundExecution = rhythm;
        assert(!evaluate(expr, tree, "tournamentsV2/abcdef23/matches/room1/begun", 200, player, v));
    }
});



test("marcação de PIN só pode ser feita pelo participante vinculado e não pelo ADM", () => {
    const tree = fixture(), path = "tournamentsV2/abcdef23/pinReady/p0";
    const check = rules.tournamentsV2.$code.pinReady.$pid[".validate"];
    const write = rules.tournamentsV2.$code.pinReady.$pid[".write"];
    const player = { uid: "u0", token: { email: "p0.1.abcdef23@tournament.unmatched.example" } };
    assert(evaluate(check, tree, path, "u0", player, v));
    assert(evaluate(write, tree, path, "u0", player, v));
    assert(!evaluate(check, tree, path, "admin", {uid:"admin",token:{email:"admin@example.org"}},v));
    assert(!evaluate(check, tree, path, "u0", {uid:"u1",token:{email:"p1.1.abcdef23@tournament.unmatched.example"}},v));
    assert(!evaluate(check, tree, path, "senha123", player, v));
});

test("atualiza regras antigas com o caminho de caixas sem alterar as outras áreas", () => {
    const original = merge.merge({ rules: { ".read": true, ".write": true } }, build(), merge.legacy);
    const prior = structuredClone(original); delete prior.rules.catalogReleasesV1;
    prior.rules.custom = { ".read": "auth != null" };
    const merged = merge.merge(prior, build());
    assert.equal(merged.rules.catalogReleasesV1[".read"], true);
    assert.deepEqual(merged.rules.custom, prior.rules.custom);
    assert.deepEqual(merged.rules.tournamentsV2, prior.rules.tournamentsV2);
    assert.deepEqual(merged.rules.posts, prior.rules.posts);
    assert(!merge.legacy.includes("catalogReleasesV1"));
    prior.rules.catalogReleasesV1 = { ".write": true };
    assert.throws(() => merge.merge(prior, build()));
});
test("liberação exige administrador e não permite sobrescrever ou remover", () => {
    const rule = rules.catalogReleasesV1.$box, tree = fixture(), path = "catalogReleasesV1/lee-vs-ali";
    const record = { releasedAt: 200, map1: "geral", map2: "grande" }, vars = { $box: "lee-vs-ali" };
    assert(evaluate(rule[".write"], tree, path, record, { uid: "admin" }, vars));
    assert(!evaluate(rule[".write"], tree, path, record, { uid: "u0" }, vars));
    assert(!evaluate(rule[".write"], tree, path, record, null, vars));
    tree.catalogReleasesV1 = { "lee-vs-ali": record };
    assert(!evaluate(rule[".write"], tree, path, record, { uid: "admin" }, vars));
    assert(!evaluate(rule[".write"], tree, path, null, { uid: "admin" }, vars));
});
