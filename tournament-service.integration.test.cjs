
"use strict";
// Exercita o serviço do site com Authentication e Realtime Database emulados.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const firebase = require("firebase/compat/app");
require("firebase/compat/auth");
require("firebase/compat/database");
const { initializeTestEnvironment } = require("@firebase/rules-unit-testing");
const merge = require("./tournament-rules-merge.js");
const fragment = JSON.parse(fs.readFileSync(__dirname + "/firebase-tournament-rules.fragment.json", "utf8"));
global.firebase = firebase;
global.firebaseConfig = { apiKey: "demo-key", projectId: "demo-tournament",
    authDomain: "demo-tournament.firebaseapp.com", databaseURL: "https://demo-tournament.firebaseio.com" };
global.TournamentCore = require("./tournament-core.js");
const apps = ["tournament-admin-v2", "tournament-player-v2", "tournament-probe-v2"].map(n => {
    const app = firebase.initializeApp(firebaseConfig, n);
    app.auth().useEmulator("http://127.0.0.1:9099", { disableWarnings: true });
    app.database().useEmulator("127.0.0.1", 9000);
    return app;
});
require("./tournament-firebase.js");
const F = global.TournamentFirebase;
let env, adminUid;
before(async () => {
    env = await initializeTestEnvironment({ projectId: "demo-tournament",
        database: { rules: JSON.stringify(merge.merge({ rules: { ".read": true, ".write": true } }, fragment, merge.legacy)) } });
    await env.clearDatabase();
    const credential = await apps[0].auth().createUserWithEmailAndPassword("admin@example.org", "Senha-segura-123");
    adminUid = credential.user.uid;
    await env.withSecurityRulesDisabled(ctx => ctx.database().ref("tournamentAdminsV2/" + adminUid).set(true));
    await apps[0].auth().signOut();
});
after(async () => {
    if (env) await env.cleanup();
    await Promise.all(apps.map(app => app.delete()));
});
test("cria, sorteia, joga, publica e corrige um 1v1 com duas contas", async () => {
    console.log("Entrando como administrador");
    await F.adminLogin("admin@example.org", "Senha-segura-123");
    const heroes = Array.from({ length: 12 }, (_, i) => "Herói " + i);
    const code = await F.create({ title: "Copa", date: Date.now(), names: ["Ana", "Bia"], mode: "single",
        poolSize: 4, ban: false, elimination: "single", heroMode: "round", excluded: [] }, heroes);
    console.log("Torneio criado");
    async function login(pid, draw = false) {
        await F.playerLogout();
        await F.playerLogin(code, pid, "Senha-" + pid + "-123");
        if (draw) await F.draw(code, pid, 1);
    }
    await login("p0", true); await login("p1", true);
    await F.pair(code, [["p0", "p1"]]); await F.start(code);
    console.log("Participantes cadastrados e rodada iniciada");
    await login("p0");
    let v = await F.openPlayer(code, "p0", true);
    assert.equal(v.state.phase, "ready");
    v = await F.playerAction(code, "p0", "begin");
    assert.equal(v.action.kind, "choose");
    await F.playerAction(code, "p0", "choose", v.action.heroes[0]);
    await login("p1");
    v = await F.openPlayer(code, "p1");
    await F.playerAction(code, "p1", "choose", v.action.heroes[0]);
    v = await F.openPlayer(code, "p1");
    assert.equal(v.state.phase, "playing");
    v = await F.playerAction(code, "p1", "report", "p0");
    console.log("Resultado informado");
    assert.equal(v.state.winner, "p0"); assert.equal(v.warning, "");
    const b = await F.bundle(code), room = b.schedule[1].m0.room, postId = "tv2_" + code + "_" + room + "_1";
    const post = (await apps[0].database().ref("posts/" + postId).once("value")).val();
    assert.equal(post.participants[0].name, "Ana"); assert.equal(post.participants[0].won, true);
    await F.correctResult(code, room, 1, "p1", 1000);
    const corrected = (await apps[0].database().ref("posts/" + postId).once("value")).val();
    assert.equal(corrected.participants[1].won, true);
    await F.finish(code);
    assert.equal((await F.meta(code)).status, "finished");
});
