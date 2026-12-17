"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../engine"), S = require("../security");
const heroes = require("../heroes.json");
const base = (n, mode = "single") => ({
  title: "Torneio", date: 1800000000000, mode, names: Array.from({ length: n }, (_, i) => "Jogador " + (i + 1)), excluded: []
});
function prepare(n, mode) {
  const t = E.createTournament(base(n, mode), "ABCD2345", 1000);
  t.players.forEach(p => { p.credential = { salt: "test", hash: "test" }; p.credentialVersion = 1; });
  const ids = t.players.map(p => p.id);
  const pairs = Array.from({ length: Math.ceil(ids.length / 2) }, (_, i) => [ids[i * 2], ids[i * 2 + 1] || null]);
  E.pair(t, pairs);
  return { t, ids };
}
function pairNext(t, ids) {
  const active = ids.filter(id => (t.losses[id] || 0) < (t.elimination === "double" ? 2 : 1));
  const groups = active.length === 2 || t.elimination !== "double" ? [active] : [0, 1].map(l => active.filter(id => t.losses[id] === l));
  E.pair(t, groups.flatMap(g => { const out = []; for (let i = 0; i < g.length; i += 2) out.push([g[i], g[i + 1] || null]); return out; }));
}
test("valida nomes, exclusões e capacidade", () => {
  assert.throws(() => E.createTournament({ ...base(2), names: ["João", "Joao"] }, "ABCD2345"));
  assert.throws(() => E.createTournament({ ...base(2), names: ["Ana", "<script>"] }, "ABCD2345"));
  assert.throws(() => E.createTournament({ ...base(2), excluded: heroes.slice(0, -1) }, "ABCD2345"));
  assert.throws(() => E.createTournament(base(16, "bestof3"), "ABCD2345"));
  assert.throws(() => E.createTournament({ ...base(2), excluded: ["inexistente"] }, "ABCD2345"));
});
test("senhas usam sal e segredo do servidor", async () => {
  const pepper = "um-segredo-de-teste-com-mais-de-24-caracteres";
  const a = await S.hashPassword("senha-teste-123", pepper), b = await S.hashPassword("senha-teste-123", pepper);
  assert.notEqual(a.hash, b.hash);
  assert.equal(await S.verifyPassword("senha-teste-123", a, pepper), true);
  assert.equal(await S.verifyPassword("senha-incorreta", a, pepper), false);
  assert.equal(await S.verifyPassword("senha-teste-123", a, pepper + "x"), false);
  await assert.rejects(S.hashPassword("curta", pepper));
});
test("sorteios exclusivos por rodada, privados e sem repetição", () => {
  const { t, ids } = prepare(5, "bestof3");
  ids.forEach(p => E.draw(t, p, 1));
  const all = Object.values(t.pools["1"]).flat();
  assert.equal(all.length, 20); assert.equal(new Set(all).size, 20);
  assert.throws(() => E.draw(t, ids[0], 1));
  const publicView = E.publicView(t, null, false);
  assert.deepEqual(publicView.ownPools, {});
  assert.ok(!JSON.stringify(publicView).includes("credential"));
  const own = E.publicView(t, ids[0], false);
  assert.equal(Object.keys(own.ownPools).length, 1);
  assert.deepEqual(own.ownPools["1"], t.pools["1"][ids[0]]);
  E.start(t);
  assert.equal(t.rounds[0].matches.filter(m => m.state === "bye").length, 1);
  assert.equal(t.rounds.length, 1);
});
function play(t, m, winner, events) {
  const [a, b] = m.slots;
  E.begin(t, m.id, a);
  if (t.mode === "bestof3" && m.state === "draft") {
    while (m.state === "draft") {
      const actor = m.slots.find(p => E.publicView(t, p, false).rounds.flatMap(r => r.matches).find(x => x.id === m.id).action);
      const action = E.publicView(t, actor, false).rounds.flatMap(r => r.matches).find(x => x.id === m.id).action;
      assert.ok(actor && action.heroes.length); E.choose(t, m.id, actor, action.heroes[0], 2000);
    }
  }
  E.choose(t, m.id, a, E.publicView(t, a, false).rounds.flatMap(r => r.matches).find(x => x.id === m.id).action.heroes[0], 3000);
  assert.deepEqual(E.publicView(t, null, false).rounds.flatMap(r => r.matches).find(x => x.id === m.id).heroes, {});
  E.choose(t, m.id, b, E.publicView(t, b, false).rounds.flatMap(r => r.matches).find(x => x.id === m.id).action.heroes[0], 3000);
  const n = m.fights.length + 1;
  const event = E.report(t, m.id, a, winner, n, false, 13000);
  assert.equal(event.post.durationMs, 10000);
  assert.equal(event.post.participants.filter(p => p.won).length, 1);
  assert.equal(event.post.participants.find(p => p.won).name, t.players.find(p => p.id === winner).name);
  assert.throws(() => E.report(t, m.id, a, winner, n, false, 14000));
  events.push(event);
}
for (const n of [2, 3, 5, 6, 7, 8]) for (const mode of ["single", "bestof3"]) {
  test("eliminatória " + n + " jogadores " + mode, () => {
    const { t, ids } = prepare(n, mode), events = [];
    ids.forEach(p => E.draw(t, p, 1)); E.start(t);
    for (let guard = 0; t.status !== "finished" && guard < 100; guard++) {
      if (t.awaitingPairing) pairNext(t, ids);
      ids.forEach(p => { const r = E.nextDrawRound(t, p); if (r) E.draw(t, p, r); });
      const ready = t.rounds.flatMap(r => r.matches).find(m => m.state === "ready");
      assert.ok(ready, "A chave precisa avançar");
      play(t, ready, ready.slots[0], events);
      if (ready.state === "ready") play(t, ready, ready.slots[1], events);
      if (ready.state === "ready") play(t, ready, ready.slots[0], events);
    }
    assert.equal(t.status, "finished"); assert.ok(ids.includes(t.champion)); assert.equal(t.open, false);
    assert.equal(events.length, (n - 1) * (mode === "bestof3" ? 3 : 1));
    assert.equal(new Set(events.map(e => e.eventId)).size, events.length);
    for (const pool of Object.values(t.pools)) {
      const all = Object.values(pool).flat(); assert.equal(new Set(all).size, all.length);
    }
  });
}
test("rejeita confrontos duplicados e ações de terceiros", () => {
  const { t, ids } = prepare(4, "single");
  assert.throws(() => E.pair(t, [[ids[0], ids[1]], [ids[0], ids[3]]]));
  ids.forEach(p => E.draw(t, p, 1)); E.start(t);
  assert.throws(() => E.begin(t, "r1m1", ids[2]));
  E.begin(t, "r1m1", ids[0]);
  assert.throws(() => E.choose(t, "r1m1", ids[2], t.pools["1"][ids[2]][0]));
});
test("cancelar interrompe a sala e impede novas ações", () => {
  const { t, ids } = prepare(2, "single");
  ids.forEach(p => E.draw(t, p, 1)); E.start(t); E.begin(t, "r1m1", ids[0]);
  E.cancel(t);
  assert.equal(t.open, false); assert.equal(t.status, "cancelled");
  assert.equal(t.rounds[0].matches[0].state, "cancelled");
  assert.throws(() => E.draw(t, ids[0], null));
  assert.throws(() => E.choose(t, "r1m1", ids[0], t.pools["1"][ids[0]][0]));
  assert.throws(() => E.report(t, "r1m1", ids[0], ids[0], 1, false));
});
test("administrador pode definir folgas conforme a chave externa", () => {
  const t = E.createTournament(base(5), "ABCD2345"), ids = t.players.map(p => p.id);
  assert.throws(() => E.pair(t, ids.map(p => [p, null])));
  assert.throws(() => E.pair(t, [[ids[0], ids[1]], [ids[2], null]]));
  E.pair(t, [[ids[0], ids[1]], ...ids.slice(2).map(p => [p, null])]);
  assert.equal(t.pairings.length, 4);
});
for (const n of [2, 3, 4, 5, 8]) test("dupla eliminação com " + n + " jogadores", () => {
  const t = E.createTournament({ ...base(n), elimination: "double" }, "ABCD2345");
  t.players.forEach(p => { p.credential = { salt: "x", hash: "x" }; });
  const ids = t.players.map(p => p.id);
  E.pair(t, Array.from({ length: Math.ceil(n / 2) }, (_, i) => [ids[i * 2], ids[i * 2 + 1] || null]));
  ids.forEach(p => E.draw(t, p, 1)); E.start(t);
  let matches = 0, reset = false;
  for (let guard = 0; t.status === "running" && guard < 200; guard++) {
    if (t.awaitingPairing) {
      const active = ids.filter(id => t.losses[id] < 2), groups = active.length === 2 ? [active] : [0, 1].map(l => active.filter(id => t.losses[id] === l));
      const pairs = groups.flatMap(g => { const out = []; for (let i = 0; i < g.length; i += 2) out.push([g[i], g[i + 1] || null]); return out; });
      E.pair(t, pairs);
    }
    ids.forEach(id => { const r = E.nextDrawRound(t, id); if (r) E.draw(t, id, r); });
    const m = t.rounds.at(-1).matches.find(x => x.state === "ready");
    assert.ok(m, "Rodada deve ter confronto");
    const [a, b] = m.slots;
    E.begin(t, m.id, a);
    for (const p of [a, b]) {
      const action = E.publicView(t, p, false).rounds.at(-1).matches.find(x => x.id === m.id).action;
      E.choose(t, m.id, p, action.heroes[0]);
    }
    const final = ids.filter(id => t.losses[id] < 2).length === 2;
    const different = final && t.losses[a] !== t.losses[b];
    const winner = different ? (t.losses[a] === 1 ? a : b) : a;
    if (different) reset = true;
    E.report(t, m.id, a, winner, 1, false); matches++;
  }
  assert.equal(t.status, "finished"); assert.ok(reset); assert.equal(matches, 2 * n - 1);
  assert.equal(ids.filter(id => t.losses[id] < 2).length, 1);
});
test("invicto vence a primeira final e encerra a dupla eliminação", () => {
  const t = E.createTournament({ ...base(2), elimination: "double" }, "ABCD2345");
  const [a, b] = t.players.map(p => p.id);
  t.players.forEach(p => { p.credential = { salt: "x", hash: "x" }; });
  E.pair(t, [[a, b]]); [a, b].forEach(p => E.draw(t, p, 1)); E.start(t);
  E.begin(t, "r1m1", a);
  for (const p of [a, b]) E.choose(t, "r1m1", p, E.publicView(t, p, false).rounds[0].matches[0].action.heroes[0]);
  E.report(t, "r1m1", a, a, 1, false); E.pair(t, [[a, b]]);
  [a, b].forEach(p => E.draw(t, p, 2)); E.begin(t, "r2m1", a);
  for (const p of [a, b]) E.choose(t, "r2m1", p, E.publicView(t, p, false).rounds[1].matches[0].action.heroes[0]);
  E.report(t, "r2m1", a, a, 1, false);
  assert.equal(t.champion, a); assert.equal(t.losses[b], 2); assert.equal(t.status, "finished");
});
function swissPairs(t, ids) {
  const key = (a, b) => [a, b].sort().join("|"), past = new Set(), byes = new Set();
  for (const r of t.rounds) for (const m of r.matches) {
    if (m.slots[1]) past.add(key(...m.slots)); else byes.add(m.slots[0]);
  }
  const pts = p => t.points[p] || 0;
  function search(left, memo = new Map()) {
    if (!left.length) return { cost: 0, pairs: [] };
    const cache = left.join("|"); if (memo.has(cache)) return memo.get(cache);
    let best = null; const [a, ...rest] = left;
    for (const b of rest) {
      if (past.has(key(a, b))) continue;
      const next = search(rest.filter(x => x !== b), memo); if (!next) continue;
      const cost = Math.abs(pts(a) - pts(b)) + next.cost;
      if (!best || cost < best.cost) best = { cost, pairs: [[a, b], ...next.pairs] };
    }
    memo.set(cache, best); return best;
  }
  if (ids.length % 2 === 0) return search(ids).pairs;
  const candidates = ids.filter(id => !byes.has(id)).sort((a, b) => pts(a) - pts(b));
  for (const bye of candidates.length ? candidates : ids) {
    const result = search(ids.filter(id => id !== bye)); if (result) return [...result.pairs, [bye, null]];
  }
  throw Error("Sem pares");
}
for (const heroMode of ["round", "fixed"]) test("suíço com 11 jogadores e 5 rodadas · " + heroMode, () => {
  const t = E.createTournament({ ...base(11), elimination: "swiss", swissRounds: 5, heroMode }, "ABCD2345");
  t.players.forEach(p => { p.credential = { salt: "x", hash: "x" }; });
  const ids = t.players.map(p => p.id), events = [];
  const pairings = () => swissPairs(t, ids);
  E.pair(t, pairings()); ids.forEach(p => E.draw(t, p, 1)); E.start(t);
  assert.equal(E.defaultSwissRounds(11), 5);
  assert.equal(E.publicView(t, null, false).readiness.filter(p => p.state === "bye").length, 1);
  for (let r = 1; r <= 5; r++) {
    if (r > 1) {
      assert.equal(t.awaitingPairing, true);
      E.pair(t, pairings());
      const drawn = ids.filter(id => E.nextDrawRound(t, id));
      assert.equal(drawn.length, heroMode === "fixed" ? 0 : 10);
      drawn.forEach(id => E.draw(t, id, r));
    }
    for (const m of t.rounds.at(-1).matches.filter(m => m.state === "ready")) play(t, m, m.slots[0], events);
  }
  assert.equal(t.status, "finished"); assert.equal(events.length, 25);
  assert.equal(Object.values(t.points).reduce((a, b) => a + b, 0), 30);
  assert.equal(t.champions.length > 0, true);
});
test("suíço rejeita confronto e folga repetidos", () => {
  const t = E.createTournament({ ...base(5), elimination: "swiss", swissRounds: 3 }, "ABCD2345");
  const [a, b, c, d, e] = t.players.map(p => p.id);
  t.players.forEach(p => { p.credential = { salt: "x", hash: "x" }; });
  E.pair(t, [[a, b], [c, d], [e, null]]); [a, b, c, d, e].forEach(p => E.draw(t, p, 1)); E.start(t);
  play(t, t.rounds[0].matches[0], a, []);
  play(t, t.rounds[0].matches[1], c, []);
  assert.throws(() => E.pair(t, [[a, b], [c, e], [d, null]]));
  assert.throws(() => E.pair(t, [[a, c], [b, d], [e, null]]));
  E.pair(t, [[a, c], [b, e], [d, null]]);
});
test("suíço prefere pares de pontuação próxima", () => {
  const t = E.createTournament({ ...base(4), elimination: "swiss", swissRounds: 2 }, "ABCD2345");
  const [a, b, c, d] = t.players.map(p => p.id); t.points = { [a]: 2, [b]: 2, [c]: 0, [d]: 0 };
  assert.throws(() => E.pair(t, [[a, c], [b, d]]), /pontuações mais próximas/);
  E.pair(t, [[a, b], [c, d]]);
});
test("status público de sorteio e empates suíços", () => {
  const t = E.createTournament({ ...base(5), elimination: "swiss", swissRounds: 1, heroMode: "fixed" }, "ABCD2345");
  const [a, b, c, d, e] = t.players.map(p => p.id);
  t.players.forEach(p => { p.credential = { salt: "x", hash: "x" }; });
  E.draw(t, a, 1);
  const view = E.publicView(t, null, false);
  assert.equal(view.readiness.find(p => p.id === a).state, "drawn");
  assert.equal(view.readiness.find(p => p.id === b).state, "needsDraw");
  assert.deepEqual(view.ownPools, {});
  [b, c, d, e].forEach(p => E.draw(t, p, 1)); E.pair(t, [[a, b], [c, d], [e, null]]); E.start(t);
  play(t, t.rounds[0].matches[0], a, []); play(t, t.rounds[0].matches[1], c, []);
  assert.deepEqual(new Set(t.champions), new Set([a, c, e]));
  assert.equal(E.publicView(t, null, false).standings.filter(p => p.rank === 1).length, 3);
});
test("personagens fixos também funcionam na eliminatória Melhor de 3", () => {
  const t = E.createTournament({ ...base(3, "bestof3"), heroMode: "fixed" }, "ABCD2345");
  const [a, b, c] = t.players.map(p => p.id);
  t.players.forEach(p => { p.credential = { salt: "x", hash: "x" }; });
  E.pair(t, [[a, b], [c, null]]); [a, b, c].forEach(p => E.draw(t, p, 1)); E.start(t);
  const events = []; play(t, t.rounds[0].matches[0], a, events); play(t, t.rounds[0].matches[0], a, events);
  E.pair(t, [[a, c]]); assert.equal(E.nextDrawRound(t, a), null);
  assert.equal(t.rounds[1].matches[0].state, "ready");
  play(t, t.rounds[1].matches[0], c, events); play(t, t.rounds[1].matches[0], c, events);
  assert.equal(t.champion, c); assert.equal(Object.keys(t.pools).length, 1);
});

