"use strict";
const test = require("node:test"), A = require("node:assert/strict");
const S = require("../assets/js/series-results.js");
const hero = nome => ({ nome }), lookup = name => hero(name);
const initial = () => ({ mode:"bestof3", phase:"combat", playerNames:["Ana","Bia"], p1Final:[hero("A"),hero("C")], p2Final:[hero("B"),hero("D")], p1CombatChoice:hero("A"), p2CombatChoice:hero("B"), p1Score:0,p2Score:0, combatTimer:{accumulatedMs:500}, currentMap:{nome:"Mapa"} });
const reg = (r, winner, i=0, a="A", b="B") => S.register(r, i, [a,b], winner, "round"+i, 1000, 500, {accumulatedMs:0}, lookup, "post");
test("dois cliques concorrentes não registram duas vitórias; histórico define placar", () => {
    const r=initial(), next=reg(r,1);
    A.equal(next.p1Score,1); A.equal(next.p2Score,0);
    A.equal(next.combatLogs[0].winner,1); A.equal(next.combatLogs[0].durationMs,500);
    A.equal(next.p1Used[0].nome,"A"); A.equal(next.p2Used.length,0);
    A.equal(reg(next,2),undefined);
});
test("corrigir primeiro combate troca placar e disponibilidade, conserva tempo mapa e duelo atual", () => {
    const r=reg(initial(),1);
    r.p1CombatChoice=hero("C"); r.p2CombatChoice=hero("B"); r.combatTimer={accumulatedMs:300}; r.currentMap={nome:"Outro"};
    const next=S.correct(r,S.fingerprint(r),0,2,"unused",1100,lookup,"post");
    A.deepEqual([next.p1Score,next.p2Score],[0,1]);
    A.equal(next.combatLogs[0].winnerName,"Bia"); A.equal(next.combatLogs[0].mapName,"Mapa");
    A.equal(next.combatLogs[0].durationMs,500);
    A.equal(next.p1Used.length,0); A.equal(next.p2Used[0].nome,"B");
    A.equal(next.p1CombatChoice.nome,"C"); A.equal(next.p2CombatChoice.nome,"B");
    A.equal(next.combatTimer.accumulatedMs,300); A.equal(next.currentMap.nome,"Outro");
    A.equal(S.correct(next,S.fingerprint(r),0,1,"unused",1100,lookup,"post"),undefined);
});
test("sala antiga: corrige vencedor e aplica deltas idempotentes gerais e no confronto direto", () => {
    const old={...initial(),p1Score:1,p2Score:0,combatLogs:[{round:1,p1Hero:"A",p2Hero:"B",winnerName:"Ana",durationMs:500}],p1Used:[hero("A")]};
    const corrected=S.correct(old,S.fingerprint(old),0,2,"legacy",1000,lookup,"post");
    const log=corrected.combatLogs[0];
    A.equal(log.statsBaseWinner,1); A.equal(log.winner,2);
    const a=S.applyHeroRevision({wins:7,losses:4,vs:{B:{wins:2,losses:1}}},log,1,n=>n);
    const b=S.applyHeroRevision({wins:2,losses:8,vs:{A:{wins:1,losses:2}}},log,2,n=>n);
    A.deepEqual([a.wins,a.losses,a.vs.B.wins,a.vs.B.losses],[6,5,1,2]);
    A.deepEqual([b.wins,b.losses,b.vs.A.wins,b.vs.A.losses],[3,7,2,1]);
    A.equal(S.applyHeroRevision(a,log,1,n=>n),undefined);
});
test("a revisão mais nova ganha mesmo quando chega antes do lançamento inicial", () => {
    const r=reg(initial(),1), corrected=S.correct(r,S.fingerprint(r),0,2,"unused",1000,lookup,"post");
    const log=corrected.combatLogs[0], stats=S.applyHeroRevision(null,log,1,n=>n);
    A.deepEqual([stats.wins,stats.losses],[0,1]);
    A.equal(S.applyHeroRevision(stats,r.combatLogs[0],1,n=>n),undefined);
    const again=S.correct(corrected,S.fingerprint(corrected),0,1,"unused",1000,lookup,"post");
    const after=S.applyHeroRevision(stats,again.combatLogs[0],1,n=>n);
    A.deepEqual([after.wins,after.losses],[1,0]);
});
test("corrigir 1 a 1 para 2 a 0 termina série com logs e chave do feed", () => {
    const r=reg(initial(),1), second=reg({...r,p1CombatChoice:hero("C"),p2CombatChoice:hero("B")},2,1,"C","B");
    const next=S.correct(second,S.fingerprint(second),1,1,"unused",1000,lookup,"post");
    A.equal(next.phase,"post-game"); A.equal(next.winner,1); A.equal(next.p1Score,2); A.equal(next.p2Score,0);
    A.equal(next.postKey,"post"); A.equal(next.matchDurationMs,1000); A.equal(next.finalWinnerHero.nome,"C");
});
test("vencedor explícito resolve nomes iguais e correção com mesmo vencedor repara placar", () => {
    const r=reg({...initial(),playerNames:["Ana","Ana"]},2);
    r.p1Score=1; r.p2Score=0;
    const next=S.correct(r,S.fingerprint(r),0,2,"unused",1000,lookup,"post");
    A.deepEqual([next.p1Score,next.p2Score],[0,1]);
});

test("do 2º combate em diante, só quem venceu o anterior escolhe quem começa", () => {
    const room = { mode: "bestof3", phase: "combat", playerNames: ["Ana", "Bia"], combatLogs: [] };
    A.equal(S.starterChooser(room), 0);
    room.combatLogs = [{ round: 1, winner: 2, p1Hero: "A", p2Hero: "B" }];
    A.equal(S.starterChooser(room), 2);
    A.equal(S.chooseStarter(room, 1, 1, 1), undefined);
    A.equal(S.chooseStarter(room, 2, 2, 1), undefined);
    const next = S.chooseStarter(room, 1, 2, 1);
    A.equal(next.startingPlayer, 1);
    A.equal(S.chooseStarter(next, 1, 2, 2), undefined);
});
