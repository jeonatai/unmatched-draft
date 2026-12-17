"use strict";
const test = require("node:test"), assert = require("node:assert/strict"), E = require("../engine");
function setup(n = 4, mode = "single", elimination = "single", extra = {}) {
  const t = E.createTournament({ title: "Copa", date: 1800000000000, mode, elimination,
    names: Array.from({ length: n }, (_, i) => "Jogador " + i), ...extra }, "ABCD2345");
  const ids = t.players.map(p => p.id);
  t.players.forEach(p => { p.credential = { hash: "test" }; });
  E.pair(t, Array.from({ length: Math.ceil(n / 2) }, (_, i) => [ids[i * 2], ids[i * 2 + 1] || null]));
  ids.forEach(id => E.draw(t, id, 1)); E.start(t); return { t, ids };
}
function play(t, m, winner) {
  E.begin(t, m.id, m.slots[0]);
  while (m.state === "draft") {
    const actor = m.slots.find(id => E.publicView(t, id, false).rounds.flatMap(r => r.matches).find(x => x.id === m.id).action);
    const action = E.publicView(t, actor, false).rounds.flatMap(r => r.matches).find(x => x.id === m.id).action;
    E.choose(t, m.id, actor, action.heroes[0], 1000);
  }
  for (const id of m.slots) {
    const action = E.publicView(t, id, false).rounds.flatMap(r => r.matches).find(x => x.id === m.id).action;
    E.choose(t, m.id, id, action.heroes[0], 2000);
  }
  return E.report(t, m.id, m.slots[0], winner, m.fights.length + 1, false, 12000);
}
test("corrige vencedor antigo, retira resultados posteriores e permite jogar novamente", () => {
  const { t, ids: [a,b,c,d] } = setup();
  play(t, t.rounds[0].matches[0], a); play(t, t.rounds[0].matches[1], c);
  E.pair(t, [[a,c]]); [a,c].forEach(id => E.draw(t, id, 2));
  play(t, t.rounds[1].matches[0], a); assert.equal(t.champion, a);
  const changes = E.correctResult(t, "r1m1", 1, b, 10000);
  assert.equal(t.status, "running"); assert.equal(t.rounds.length, 1);
  assert.equal(t.awaitingPairing, true); assert.equal(t.losses[a], 1); assert.equal(t.losses[b], 0);
  assert.equal(changes.length, 2);
  assert.equal(changes.find(x => x.eventId.endsWith("r1m1_1")).post.participants[1].won, true);
  assert.equal(changes.find(x => x.eventId.endsWith("r2m1_1")).post, null);
  assert.equal(t.pools["2"], undefined);
  E.pair(t, [[b,c]]); [b,c].forEach(id => E.draw(t, id, 2));
  const again = play(t, t.rounds[1].matches[0], b);
  assert.equal(again.version, 3); assert.equal(t.champion, b);
});
test("corrige pares já iniciados e preserva confronto inalterado", () => {
  const { t, ids: [a,b,c,d] } = setup(6);
  const [first, second, third] = t.rounds[0].matches;
  play(t, first, a); E.begin(t, second.id, c);
  const changes = E.correctPairs(t, 1, [[a,b],[c,third.slots[1]],[d,third.slots[0]]]);
  assert.equal(t.rounds[0].matches[0].state, "finished");
  assert.equal(t.rounds[0].matches[1].state, "ready");
  assert.equal(changes.length, 0);
  assert.throws(() => E.correctPairs(t, 1, [[a,b],[c,d],[c,null]]));
  assert.throws(() => E.correctPairs(t, 1, [[a,b],[c,third.slots[1]],[d,third.slots[0]]]));
});
test("melhor de três reabre série e retira combate excedente após correção", () => {
  const { t, ids: [a,b] } = setup(2, "bestof3");
  const m = t.rounds[0].matches[0];
  play(t, m, a); play(t, m, b); play(t, m, a); assert.equal(t.status, "finished");
  const changes = E.correctResult(t, m.id, 2, a, 9000);
  assert.equal(m.fights.length, 2); assert.equal(t.champion, a);
  assert.ok(changes.some(c => c.eventId.endsWith("_3") && c.post === null));
  E.correctResult(t, m.id, 1, b, 10000);
  assert.equal(m.state, "ready"); assert.equal(t.status, "running"); assert.equal(t.champion, null);
  play(t, m, b); assert.equal(t.champion, b);
});
test("melhor de três descarta combate posterior que reutilizou o herói do vencedor corrigido", () => {
  const { t, ids: [a,b] } = setup(2, "bestof3"), m = t.rounds[0].matches[0];
  play(t, m, a); play(t, m, b);
  assert.equal(m.fights[0].heroes[b], m.fights[1].heroes[b]);
  const changes = E.correctResult(t, m.id, 1, b, 10000);
  assert.equal(m.fights.length, 1); assert.equal(m.state, "ready");
  assert.ok(changes.some(c => c.eventId.endsWith("_2") && c.post === null));
});
test("tempo isolado preserva rodadas posteriores e suíço recalcula pontos", () => {
  const { t, ids: [a,b,c,d] } = setup(4, "single", "swiss", { swissRounds: 2 });
  play(t, t.rounds[0].matches[0], a); play(t, t.rounds[0].matches[1], c);
  E.pair(t, [[a,c],[b,d]]); const n = t.rounds.length;
  const changes = E.correctResult(t, "r1m1", 1, a, 5000);
  assert.equal(t.rounds.length, n); assert.equal(changes.length, 1);
  E.correctResult(t, "r1m1", 1, b, 5000);
  assert.equal(t.rounds.length, 1); assert.equal(t.points[a], 0); assert.equal(t.points[b], 1);
  assert.equal(t.awaitingPairing, true);
});
test("dupla eliminação reconstrói derrotas ao corrigir", () => {
  const { t, ids: [a,b] } = setup(2, "single", "double");
  play(t, t.rounds[0].matches[0], a); assert.equal(t.losses[b], 1);
  E.correctResult(t, "r1m1", 1, b, 10000);
  assert.equal(t.losses[a], 1); assert.equal(t.losses[b], 0); assert.equal(t.awaitingPairing, true);
});
test("chave automática antiga mantém ligações quando há rodadas simultâneas", () => {
  const t = E.createTournament({ title: "Antiga", date: 1800000000000, mode: "single", names: Array.from({ length: 8 }, (_, i) => "P" + i) }, "ABCD2345");
  t.manualPairing = false;
  const ids = t.players.map(p => p.id); t.players.forEach(p => { p.credential = { hash: "test" }; });
  E.pair(t, [[ids[0],ids[1]],[ids[2],ids[3]],[ids[4],ids[5]],[ids[6],ids[7]]]);
  ids.forEach(id => E.draw(t, id, 1)); E.start(t);
  play(t, t.rounds[0].matches[0], ids[0]); play(t, t.rounds[0].matches[1], ids[2]);
  [ids[0],ids[2]].forEach(id => E.draw(t, id, 2));
  play(t, t.rounds[1].matches[0], ids[0]);
  E.correctResult(t, "r2m1", 1, ids[2], 10000);
  assert.equal(t.manualPairing, false); assert.equal(t.rounds[2].matches[0].state, "waiting");
  assert.equal(t.rounds[1].matches[0].winner, ids[2]);
  assert.equal(t.rounds[0].matches[2].state, "ready");
});
test("reinicia confronto em andamento e reabre cancelamento acidental", () => {
  const { t, ids: [a,b,c,d] } = setup();
  E.begin(t, "r1m1", a); E.cancel(t); assert.equal(t.status, "cancelled");
  E.reopen(t); assert.equal(t.status, "running");
  play(t, t.rounds[0].matches[0], a); play(t, t.rounds[0].matches[1], c);
  const changes = E.resetMatch(t, "r1m1");
  assert.equal(t.rounds[0].matches[0].state, "ready");
  assert.equal(t.rounds[0].matches[1].winner, c);
  assert.equal(t.losses[b], 0); assert.equal(t.losses[d], 1);
  assert.equal(changes.length, 1); assert.equal(changes[0].post, null);
  E.begin(t, "r1m1", a); const live = E.resetMatch(t, "r1m1");
  assert.equal(live.length, 0); assert.equal(t.rounds[0].matches[0].state, "ready");
});
