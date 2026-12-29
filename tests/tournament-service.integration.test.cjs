
"use strict";
// Exercita o serviço do site com Authentication e Realtime Database emulados.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const firebase = require("firebase/compat/app");
require("firebase/compat/auth");
require("firebase/compat/database");
const { initializeTestEnvironment } = require("@firebase/rules-unit-testing");
const merge = require("../firebase/tournament-rules-merge.js");
const fragment = JSON.parse(fs.readFileSync(__dirname + "/../firebase/firebase-tournament-rules.fragment.json", "utf8"));
global.firebase = firebase;
global.firebaseConfig = { apiKey: "demo-key", projectId: "demo-tournament",
    authDomain: "demo-tournament.firebaseapp.com", databaseURL: "https://demo-tournament.firebaseio.com" };
global.TournamentCore = require("../assets/js/tournament-core.js");
global.TournamentSummaryData = require("../assets/js/tournament-summary-data.js");
global.CatalogReleases = require("../assets/js/catalog-releases.js");
const apps = ["tournament-admin-v2", "tournament-player-v2", "tournament-probe-v2"].map(n => {
    const app = firebase.initializeApp(firebaseConfig, n);
    app.auth().useEmulator("http://127.0.0.1:9099", { disableWarnings: true });
    app.database().useEmulator("127.0.0.1", 9000);
    return app;
});
require("../assets/js/tournament-firebase.js");
const F = global.TournamentFirebase;
F.configureMaps(Array.from({ length: 30 }, (_, i) => ({ nome: "Mapa " + i, img: "maps/" + i + ".webp" })));
const deviceStorage = new Map();
global.localStorage = { getItem: k => deviceStorage.get(k) || null, setItem: (k, v) => deviceStorage.set(k, v),
    removeItem: k => deviceStorage.delete(k) };
let env, adminUid;
async function completeInitialSemifinal(code) {
    const b = await F.bundle(code);
    for (const pid of b.semifinalDraft.public.order) {
        await F.playerLogout(); await F.playerLogin(code, pid, "Senha-" + pid + "-123");
        await F.chooseSemifinal(code, pid, "-");
    }
    await F.completeSemifinalDraft(code);
}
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
    await Promise.race([
        Promise.allSettled([...(env ? [env.cleanup()] : []), ...apps.map(app => app.delete())]),
        new Promise(resolve => setTimeout(resolve, 2000))
    ]);
});
test("final e 3º lugar usam os heróis da semifinal quando o administrador escolhe mantê-los", async () => {
    await F.adminLogin("admin@example.org", "Senha-segura-123");
    const heroes = Array.from({ length: 24 }, (_, i) => "Herói " + i);
    const code = await F.create({ title: "Pódio", date: Date.now(), names: ["Ana", "Bia", "Caio", "Dani"],
        mode: "single", poolSize: 2, ban: false, elimination: "single", heroMode: "round",
        semifinalFormat: "single4", playoffHeroMode: "round", roundExecution: "parallel" }, heroes);
    await F.pair(code, [["p0", "p1"], ["p2", "p3"]]);
    async function login(pid, draw) {
        await F.playerLogout(); await F.playerLogin(code, pid, "Senha-" + pid + "-123");
        if (draw) await F.draw(code, pid, draw);
    }
    await completeInitialSemifinal(code);
    await F.start(code); await F.startRound(code);
    await F.setPlayoffHeroMode(code, "semifinal");
    for (const pid of ["p0", "p1", "p2", "p3"]) {
        await login(pid);
        const v = await F.openPlayer(code, pid);
        await F.playerAction(code, pid, "choose", v.action.heroes[0]);
    }
    for (const [pid, winner] of [["p0", "p0"], ["p2", "p2"]]) {
        await login(pid); const result = await F.playerAction(code, pid, "report", winner); assert.equal(result.warning, "");
    }
    await assert.rejects(F.pair(code, [["p0", "p1"], ["p2", "p3"]]));
    await F.pair(code, [["p0", "p2"], ["p1", "p3"]]);
    const b = await F.bundle(code);
    assert.equal(b.meta.podiumRound, 2);
    for (const [key, placement] of [["m0", "final"], ["m1", "third"]]) {
        const p = b.schedule[2][key];
        assert.equal(p.placement, placement); assert.equal(b.matches[p.room].spec.poolRound, "sd1");
    }
    await assert.rejects(F.setPlayoffHeroMode(code, "round"));
    await F.startRound(code);
});
test("formato próprio da semifinal pode ser alterado antes do início", async () => {
    await F.adminLogin("admin@example.org", "Senha-segura-123");
    const heroes = Array.from({ length: 24 }, (_, i) => "Herói " + i);
    const code = await F.create({ title: "Semifinais", date: Date.now(), names: ["Ana", "Bia", "Caio", "Dani"],
        mode: "single", poolSize: 2, ban: false, elimination: "single", heroMode: "fixed", roundExecution: "parallel" }, heroes);
    await F.pair(code, [["p0", "p1"], ["p2", "p3"]]);
    await F.setPlayoffHeroMode(code, "round");
    let b = await F.bundle(code);
    assert.equal(b.matches[b.schedule[1].m0.room].spec.poolRound, "sd1");
    await F.setPlayoffHeroMode(code, "inherit");
    for (const format of ["single4", "single4ban", "bestof3ban"]) {
        await F.setSemifinalFormat(code, format);
        b = await F.bundle(code); const spec = b.matches[b.schedule[1].m0.room].spec;
        assert.equal(spec.poolRound, "sd1");
        assert.equal(spec.mode, format === "bestof3ban" ? "bestof3" : "single");
        assert.equal(spec.ban, format !== "single4");
    }
    await completeInitialSemifinal(code);
    await F.start(code); await F.startRound(code);
    await assert.rejects(F.setSemifinalFormat(code, "single4"));
    await F.playerLogout(); await F.playerLogin(code, "p0", "Senha-p0-123");
    const match = await F.openPlayer(code, "p0");
    assert.equal(match.state.phase, "save"); assert.equal(match.action.heroes.length, 4);
});
test("cria, sorteia, joga, publica e corrige um 1v1 com duas contas", async () => {
    await F.adminLogin("admin@example.org", "Senha-segura-123");
    const heroes = Array.from({ length: 12 }, (_, i) => "Herói " + i);
    const code = await F.create({ title: "Copa", date: Date.now(), names: ["Ana", "Bia"], mode: "single",
        poolSize: 4, ban: false, elimination: "single", heroMode: "round", excluded: [] }, heroes);
    async function login(pid, draw = false) {
        await F.playerLogout();
        await F.playerLogin(code, pid, "Senha-" + pid + "-123");
        if (draw) await F.draw(code, pid, 1);
    }
    await login("p0", true); await login("p1", true);
    await F.pair(code, [["p0", "p1"]]); await F.start(code);
    await login("p0");
    let v = await F.openPlayer(code, "p0", true);
    assert.equal(v.state.phase, "ready");
    await assert.rejects(F.playerAction(code, "p0", "begin"));
    const firstRoom = (await F.bundle(code)).schedule[1].m0.room;
    await assert.rejects(apps[1].database().ref("tournamentsV2/" + code + "/matches/" + firstRoom + "/begun").set(Date.now()));
    await F.startRound(code, firstRoom);
    v = await F.openPlayer(code, "p0");
    assert.equal(v.action.kind, "choose");
    assert.equal((await F.playerAction(code, "p0", "choose", v.action.heroes[0])).warning, "");
    await login("p1");
    v = await F.openPlayer(code, "p1");
    const selected = await F.playerAction(code, "p1", "choose", v.action.heroes[0]);
    if (selected.warning) {
        const ref = apps[1].database().ref("tournamentLiveV2/" + code + "/" + selected.record.spec.liveId);
        const picks = selected.record.sealed[selected.state.fightNo];
        const fields = { state: selected.state.phase, fightNo: selected.state.fightNo, scoreA: selected.state.score.p0,
            scoreB: selected.state.score.p1, startedAt: selected.state.startedAt, heroA: picks.p0, heroB: picks.p1 };
        for (const [key, value] of Object.entries(fields)) {
            try { await ref.child(key).set(value); } catch (e) { console.error("Campo recusado:", key, e.code); }
        }
    }
    assert.equal(selected.warning, "");
    v = await F.openPlayer(code, "p1");
    assert.equal(v.state.phase, "playing");
    v = await F.playerAction(code, "p1", "report", "p0");
    assert.equal(v.state.winner, "p0"); assert.equal(v.warning, "");
    const b = await F.bundle(code), room = b.schedule[1].m0.room, postId = "tv2_" + code + "_" + room + "_1";
    const post = (await apps[0].database().ref("posts/" + postId).once("value")).val();
    assert.equal(post.participants[0].name, "Ana"); assert.equal(post.participants[0].won, true);
    await F.correctResult(code, room, 1, "p1", 1000);
    const corrected = (await apps[0].database().ref("posts/" + postId).once("value")).val();
    assert.equal(corrected.participants[1].won, true);
    await F.finish(code);
    assert.equal((await F.meta(code)).status, "finished");
    const summary = (await apps[0].database().ref("posts/" + TournamentSummaryData.postId(code)).get()).val();
    assert.equal(summary.kind, "tournament-summary");
    assert.equal(summary.tournamentSummary.title, "Copa");
    assert.equal(summary.tournamentSummary.podium[0].name, "Bia");
});

test("suíço inicia todos pelo administrador e mantém os resultados públicos", async () => {
    await F.adminLogin("admin@example.org", "Senha-segura-123");
    const heroes = Array.from({ length: 24 }, (_, i) => "Herói " + i);
    const code = await F.create({ title: "Suíço", date: Date.now(), names: ["Ana","Bia","Caio","Dani","Eva"],
        mode: "single", poolSize: 2, ban: false, elimination: "swiss", swissRounds: 3, heroMode: "round", excluded: [] }, heroes);
    for (const pid of ["p0","p1","p2","p3","p4"]) {
        await F.playerLogout();
        await F.playerLogin(code, pid, "Senha-" + pid + "-123");
        await F.draw(code, pid, 1);
    }
    await F.pair(code, [["p0","p2"],["p1","p3"],["p4",null]]); await F.start(code);
    await F.playerLogout(); await F.playerLogin(code, "p0", "Senha-p0-123");
    await assert.rejects(F.playerAction(code, "p0", "begin"));
    await F.startRound(code);
    const b = await F.bundle(code);
    for (const p of Object.values(b.schedule[1])) {
        if (!p.room) continue;
        assert(b.matches[p.room].begun);
        assert.notEqual((await F.liveMatches(code))[p.liveId].state, "ready");
    }
    await F.syncLive(code);
    const live = await F.liveMatches(code);
    assert.equal(Object.keys(live).length, 3);
    assert.equal(live.r1m2.state, "bye");
});

test("destruição exige a conta criadora e preserva os posts existentes", async () => {
    await F.adminLogin("admin@example.org", "Senha-segura-123");
    const code = await F.create({ title: "Copa a excluir", date: Date.now(), names: ["Ana", "Bia"], mode: "single",
        poolSize: 2, elimination: "single", heroMode: "round" }, ["A", "B", "C", "D"]);
    const user = (await apps[2].auth().createUserWithEmailAndPassword("outro@example.org", "Senha-outro-123")).user;
    await apps[2].auth().signOut();
    await assert.rejects(F.destroy(code, "admin@example.org", "senha-incorreta"));
    await env.withSecurityRulesDisabled(async ctx => {
        const root = ctx.database().ref();
        await root.update({ ["tournamentAdminsV2/" + user.uid]: true,
            ["posts/tv2_" + code + "_room_1"]: { tournament: { key: code }, text: "resultado" } });
    });
    await assert.rejects(F.destroy(code, "outro@example.org", "Senha-outro-123"));
    assert((await F.meta(code)));
    await F.destroy(code, "admin@example.org", "Senha-segura-123");
    assert.equal(await F.meta(code), null);
    const marker = (await apps[0].database().ref("tournamentsV2/" + code).get()).val();
    assert.equal(marker.meta.status, "deleted"); assert.equal(marker.matches, undefined);
    assert.equal((await apps[0].database().ref("tournamentIndexV2/" + code).get()).val(), null);
    assert((await apps[0].database().ref("posts/tv2_" + code + "_room_1").get()).exists());
});

for (const mode of ["single", "bestof3"]) test("sala de torneio, acesso do aparelho e banimentos · " + mode, async () => {
    await F.adminLogin("admin@example.org", "Senha-segura-123");
    const code = await F.create({ title: "Arena", date: Date.now(), names: ["Ana", "Bia"], mode,
        poolSize: 4, ban: true, elimination: "single", heroMode: "round", roundExecution: "parallel" },
        Array.from({ length: 12 }, (_, i) => "Arena " + i));
    await F.autoPair(code);
    let b = await F.bundle(code), room = b.schedule[1].m0.room, spec = b.matches[room].spec;
    assert(spec.map.img && ["p0", "p1"].includes(spec.first));
    assert.equal(await F.findRoomCode(spec.entryCode), code);
    const customCode = mode === "single" ? "ABC123" : "ABC124";
    await F.setRoomCode(code, room, customCode);
    assert.equal(await F.findRoomCode(spec.entryCode), null);
    assert.equal(await F.findRoomCode(customCode), code);
    await assert.rejects(F.setRoomCode(code, room, "ABC12"), /6 letras ou números/);
    await assert.rejects(F.setRoomCode(code, room, ""), /6 letras ou números/);
    await env.withSecurityRulesDisabled(ctx => ctx.database().ref("rooms/TAKEN1").set({ phase: "playing" }));
    try { await assert.rejects(F.setRoomCode(code, room, "TAKEN1"), /já está em uso/); }
    finally { await env.withSecurityRulesDisabled(ctx => ctx.database().ref("rooms/TAKEN1").remove()); }
    assert.equal(await F.findRoomCode(customCode), code);
    for (const pid of ["p0", "p1"]) { await F.deviceLogin(code, pid); await F.draw(code, pid, "1"); }
    await F.start(code); await F.startRound(code);
    async function act(pid, phase) {
        await F.deviceLogin(code, pid);
        const v = await F.openPlayer(code, pid); assert.equal(v.action.kind, phase);
        const result = await F.playerAction(code, pid, "choose", v.action.heroes[0]);
        assert.equal(result.warning, "");
    }
    await act("p0", "save"); await act("p1", "save");
    await act("p0", "ban"); await act("p1", "ban");
    if (mode === "bestof3") { await act("p0", "final"); await act("p1", "final"); }
    await F.playerLogout();
    assert.equal((await F.resumePlayer(code)).pid, "p1");
    const v = await F.openPlayer(code, "p1");
    assert.equal(v.state.phase, "choose");
    assert(!v.action.heroes.includes(v.record.draft.bans.p0));
});

test("admin ajusta rodadas, decide e pula pendências sem criar partidas no feed", async () => {
    await F.adminLogin("admin@example.org", "Senha-segura-123");
    const code = await F.create({ title: "Suíço administrativo", date: Date.now(), names: ["Ana", "Bia", "Caio", "Dani"],
        mode: "single", poolSize: 2, ban: false, elimination: "swiss", swissRounds: 2,
        heroMode: "round", roundExecution: "parallel" }, Array.from({ length: 24 }, (_, i) => "Herói " + i));
    await F.autoPair(code); await F.setSwissRounds(code, 1);
    for (const pid of ["p0","p1","p2","p3"]) { await F.deviceLogin(code, pid); await F.draw(code, pid, "1"); }
    await F.start(code);
    const b = await F.bundle(code), [a, c] = Object.values(b.schedule[1]);
    await F.resolveMatches(code, [{ room: a.room, winner: a.a }, { room: c.room, winner: null }]);
    const after = await F.bundle(code), analysis = TournamentCore.analyze(after.meta, after.schedule, after.matches);
    assert(analysis.complete); assert.equal(analysis.nextStage, "semifinal");
    assert.equal(analysis.points[a.a], 1); assert.equal(analysis.points[c.a], 0);
    const live = await F.liveMatches(code);
    assert.equal(live[a.liveId].winner, a.a); assert.equal(live[c.liveId].skipped, true);
    assert.equal((await apps[0].database().ref("posts/tv2_" + code + "_" + a.room + "_1").get()).val(), null);
    await F.autoPair(code);
    assert.equal((await F.bundle(code)).meta.semifinalRound, 2);
});

test("recupera sorteio, acessos e encerramento manual sem apagar os resultados", async () => {
    await F.adminLogin("admin@example.org", "Senha-segura-123");
    const heroes = Array.from({ length: 24 }, (_, i) => "Herói " + i);
    const code = await F.create({ title: "Recuperação", date: Date.now(), names: ["Ana", "Bia", "Caio", "Dani"],
        mode: "single", poolSize: 2, elimination: "single", heroMode: "round" }, heroes);
    await F.pair(code, [["p0","p1"],["p2","p3"]]);
    for (const pid of ["p0","p1","p2","p3"]) {
        await F.playerLogout(); await F.playerLogin(code, pid, "Senha-" + pid + "-123");
    }
    const draft = (await F.bundle(code)).semifinalDraft;
    const first = draft.public.order[0];
    await F.playerLogout(); await F.playerLogin(code, first, "Senha-" + first + "-123");
    await F.chooseSemifinal(code, first, "-");
    await F.completeSemifinalDraft(code, true);
    let b = await F.bundle(code);
    assert.equal(b.semifinalDraft.public.picks[first], "-");
    assert.equal(b.semifinalDraft.public.status, "ready");
    assert.equal(new Set(Object.values(b.pools.sd1).flat()).size, 16);
    await F.start(code); await F.startRound(code);
    const x = b.schedule[1].m0.room, y = b.schedule[1].m1.room;
    await F.resolveMatches(code, [{ room: x, winner: "p0" }]);
    // Simula perda do vínculo de sala, sem apagar a partida.
    await apps[0].database().ref("tournamentsV2/" + code + "/assignments/p2").remove();
    await F.recoverRound(code);
    b = await F.bundle(code);
    assert.equal(b.assignments.p2.room, y);
    const before = b.matches[x], schedule = b.schedule, pool = b.pools;
    await F.finishManual(code, { first: "p0", second: "p2", third: "p1" }, [{ room: y, winner: "p2" }]);
    b = await F.bundle(code);
    assert.equal(b.meta.status, "finished"); assert(b.meta.manualFinish);
    assert.deepEqual(b.matches[x], before); assert.deepEqual(b.schedule, schedule); assert.deepEqual(b.pools, pool);
    assert.equal(b.matches[y].spec.administrative.winner, "p2"); assert(!b.matches[y].results);
    const post = (await apps[0].database().ref("posts/" + TournamentSummaryData.postId(code)).get()).val();
    assert.equal(post.tournamentSummary.podium[0].name, "Ana");
    assert.equal(post.tournamentSummary.rounds[0].matches[1].winner, "Caio");
});
test("registra torneio anterior uma única vez, com histórico e pódio", async () => {
    await F.adminLogin("admin@example.org", "Senha-segura-123");
    const input = { code: TournamentCore.code(), title: "Torneio anterior", date: Date.now() - 1000,
        names: ["Ana", "Bia", "Caio"], elimination: "swiss", placements: { first: "p2", second: "p0", third: "p1" },
        history: [{ round: 1, a: "p2", b: "p0", winner: "p2" }] };
    const code = await F.createManual(input);
    assert.equal(await F.createManual(input), code);
    const b = await F.bundle(code);
    assert.equal(b.meta.status, "finished"); assert(b.meta.manualArchive); assert(!b.matches); assert(!b.pools);
    const post = (await apps[0].database().ref("posts/" + TournamentSummaryData.postId(code)).get()).val();
    assert.equal(post.tournamentSummary.podium[0].name, "Caio");
    assert.equal(post.tournamentSummary.rounds[0].matches[0].winner, "Caio");
    assert.equal((await F.list())[code].status, "finished");
});

test("o serviço preserva liberações oficiais, valida o tamanho e impede usuários comuns", async () => {
    await F.adminLogout();
    await assert.rejects(F.releaseCatalogBox("lee-vs-ali", "geral", "grande"));
    await F.adminLogin("admin@example.org", "Senha-segura-123");
    await assert.rejects(F.releaseCatalogBox("lee-vs-ali", "inválido", "geral"));
    await assert.rejects(F.releaseCatalogBox("outra-caixa", "geral", "grande"));
    const first = await F.releaseCatalogBox("lee-vs-ali", "geral", "grande");
    assert.equal(first["lee-vs-ali"].map2, "pequena");
    assert.equal(first["battle-of-legends-volume-3"].map1, "grande");
    const same = await F.releaseCatalogBox("lee-vs-ali", "pequena", "pequena");
    assert.deepEqual(same, first); // Não altera a disponibilidade ou o tamanho gravado.
    const publicDb = env.unauthenticatedContext().database();
    assert.equal((await publicDb.ref("catalogReleasesV1/lee-vs-ali/map2").get()).val(), "grande");
    assert.equal((await publicDb.ref("catalogReleasesV1/battle-of-legends-volume-3").get()).val(), null);
});
