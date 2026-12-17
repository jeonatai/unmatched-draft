// @ts-nocheck
// Gerado por build.cjs. Cole no editor da função torneio.
const TournamentBundle = (() => {

function randomInt(n) {
  if (!Number.isSafeInteger(n) || n < 1 || n > 4294967296) throw Error("Limite inválido");
  const ceiling = Math.floor(4294967296 / n) * n, a = new Uint32Array(1);
  do { crypto.getRandomValues(a); } while (a[0] >= ceiling);
  return a[0] % n;
}
function randomBytes(n) {
  const a = crypto.getRandomValues(new Uint8Array(n));
  return { toString(format) {
    if (format !== "hex") throw Error("Formato inválido");
    return Array.from(a, b => b.toString(16).padStart(2, "0")).join("");
  } };
}

const E = (() => {
"use strict";

const HEROES = [
  "Alice | O Jaguadarte",
  "Chapeuzinho Vermelho & O Caçador",
  "Sherlock Holmes | Dr. Watson",
  "Drácula | As Três Irmãs",
  "Medusa | Harpias",
  "Robin Hood | Os Fora-da-lei",
  "Aquiles | Pátroclo",
  "Beowulf & Wiglaf",
  "Maria Sangrenta",
  "O Gênio",
  "Pé Grande | O Lebrílope",
  "Houdini | Bess",
  "Simbad | O Carregador",
  "Demolidor",
  "Yennenga | Arqueiras",
  "Dr. Jekyll | Sr. Hyde",
  "Homem Invisível",
  "Annie Christmas | Charlie",
  "Mercenário",
  "Raptores",
  "Rei Arthur | Merlin",
  "Robert Muldoon | Trabalhadores Ingen",
  "Shakespeare | Atores",
  "She hulk",
  "Sun Wukong",
  "Tomoe Gozen",
  "Eletrika | O Tentáculo",
  "Titânia | Oberon",
  "As Irmãs Estranhas",
  "Darth Vader",
  "Deadpool",
  "Dra. Ellie Sattler | Dr. Ian Malcolm",
  "Fantomas",
  "Motoqueiro Fantasma",
  "Cavaleiro Banana",
  "Hamlet",
  "Nicolas Tesla",
  "Oda Nobunaga | Guarda de Honra",
  "T-Rex",
  "Homem-Mariposa | Sapo de Loveland",
  "Invasor Marciano",
  "Jill Trent | Daizy",
  "Cavaleiro da Lua",
  "Homem Aranha",
  "Luke Cage | Misty Knight",
  "Dr. Estranho | Wong",
  "Yennefer | Triss",
  "Eredin | Cavaleiros Vermelhos",
  "Philippa | Dijkstra",
  "Geralt of Rivia | Dandelion",
  "Ciri | Ihuarraquax",
  "Liche Ancião | Lobos",
  "Pantera Negra | Shuri",
  "Soldado Invernal",
  "Viuva Negra | Maria Hill",
  "Angel | Faith",
  "Spike | Drusilla",
  "Buffy | Giles",
  "Willow | Tara",
  "Lampião | Corisco",
  "Manto e Adaga",
  "Garota esquilos | Esquilos",
  "Ms. Marvel"
];
class TournamentError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}
function fail(code, message) { throw new TournamentError(code, message); }
const id = () => randomBytes(10).toString("hex");
const normalize = s => String(s || "").trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").replace(/\s+/g, " ");
const countFor = mode => mode === "bestof3" ? 4 : 2;
function firstRoundSize(n) { let size = 2; while (size < n) size *= 2; return size / 2; }
function swissMaxRounds(n) { return n % 2 ? n : n - 1; }
function defaultSwissRounds(n) { return Math.min(swissMaxRounds(n), Math.ceil(Math.log2(n)) + 1); }
function playerPool(t, round, playerId) {
  return t.pools[String(t.heroMode === "fixed" ? 1 : round)]?.[playerId] || null;
}
function shuffle(values, random = randomInt) {
  const a = values.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = random(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function createTournament(input, code, now = Date.now()) {
  const title = String(input.title || "").trim();
  const names = Array.isArray(input.names) ? input.names.map(n => String(n).trim().replace(/\s+/g, " ")) : [];
  const mode = input.mode;
  const elimination = input.elimination || "single";
  if (!["single", "double", "swiss"].includes(elimination)) fail("invalid-argument", "Sistema inválido.");
  const heroMode = input.heroMode || "round";
  if (!["round", "fixed"].includes(heroMode)) fail("invalid-argument", "Regra de personagens inválida.");
  if (!title || title.length > 80) fail("invalid-argument", "Informe um nome de até 80 caracteres.");
  if (!["single", "bestof3"].includes(mode)) fail("invalid-argument", "Formato inválido.");
  if (!Number.isSafeInteger(input.date) || input.date <= 0) fail("invalid-argument", "Informe a data do torneio.");
  if (names.length < 2 || names.length > 32 || names.some(n => !n || n.length > 40 || /[<>\u0000-\u001f]/.test(n)) ||
      new Set(names.map(normalize)).size !== names.length) fail("invalid-argument", "Informe de 2 a 32 nomes diferentes.");
  const swissRounds = elimination === "swiss" ? (input.swissRounds ?? defaultSwissRounds(names.length)) : null;
  if (elimination === "swiss" && (!Number.isInteger(swissRounds) || swissRounds < 1 || swissRounds > swissMaxRounds(names.length))) {
    fail("invalid-argument", "Quantidade de rodadas suíças inválida.");
  }
  const excluded = new Set(Array.isArray(input.excluded) ? input.excluded : []);
  if ([...excluded].some(h => !HEROES.includes(h))) fail("invalid-argument", "Personagem inválido.");
  const eligible = HEROES.filter(h => !excluded.has(h));
  if (eligible.length < names.length * countFor(mode)) {
    fail("failed-precondition", "Personagens insuficientes para sortear sem repetição na primeira rodada.");
  }
  return {
    code, title, date: input.date, mode, elimination, heroMode, swissRounds, manualPairing: true, eligible, createdAt: now, revision: 1,
    status: "setup", open: true, champion: null,
    players: names.map(name => ({ id: id(), name, credential: null, credentialVersion: 0 })),
    pairings: [], pools: {}, rounds: [], losses: {}, points: {}, champions: [], awaitingPairing: false
  };
}
function player(t, playerId) {
  const p = t.players.find(x => x.id === playerId);
  if (!p) fail("not-found", "Jogador não encontrado.");
  return p;
}
function findMatch(t, matchId) {
  for (const round of t.rounds) {
    const match = round.matches.find(m => m.id === matchId);
    if (match) return { match, round: round.number };
  }
  fail("not-found", "Combate não encontrado.");
}
const matchupKey = (a, b) => [a, b].sort().join("|");
function swissHistory(t) {
  const matches = new Set(), byes = new Set();
  for (const r of t.rounds) for (const m of r.matches) {
    if (m.slots[1]) matches.add(matchupKey(...m.slots));
    else byes.add(m.slots[0]);
  }
  return { matches, byes };
}
function validateSwissPair(t, pairs) {
  if (!Array.isArray(pairs) || pairs.some(p => !Array.isArray(p) || p.length !== 2 || !p[0])) fail("invalid-argument", "Confrontos inválidos.");
  const ids = pairs.flat().filter(Boolean), players = t.players.map(p => p.id);
  if (ids.length !== players.length || new Set(ids).size !== ids.length || ids.some(id => !players.includes(id))) {
    fail("invalid-argument", "Inclua cada jogador uma única vez na rodada.");
  }
  const byes = pairs.filter(p => !p[1]);
  if (byes.length !== players.length % 2) fail("invalid-argument", "Use uma folga com número ímpar de jogadores e nenhuma com número par.");
  const history = swissHistory(t);
  if (pairs.some(([a, b]) => b && history.matches.has(matchupKey(a, b)))) fail("failed-precondition", "Esses jogadores já se enfrentaram. Escolha outro confronto.");
  if (byes.length && history.byes.has(byes[0][0]) && players.some(id => !history.byes.has(id))) {
    fail("failed-precondition", "Escolha para a folga alguém que ainda não recebeu folga.");
  }
  const points = id => t.points?.[id] || 0, gap = (a, b) => Math.abs(points(a) - points(b));
  const legal = (a, b) => !history.matches.has(matchupKey(a, b));
  const games = pairs.filter(p => p[1]);
  for (let i = 0; i < games.length; i++) for (let j = i + 1; j < games.length; j++) {
    const [a, b] = games[i], [c, d] = games[j], current = gap(a, b) + gap(c, d);
    if ((legal(a, c) && legal(b, d) && gap(a, c) + gap(b, d) < current) ||
        (legal(a, d) && legal(b, c) && gap(a, d) + gap(b, c) < current)) {
      fail("failed-precondition", "Há confrontos sem repetição com pontuações mais próximas. Revise os pares.");
    }
  }
  if (byes.length) {
    const bye = byes[0][0];
    for (const [a, b] of games) for (const [candidate, opponent] of [[a, b], [b, a]]) {
      if (points(candidate) < points(bye) && (!history.byes.has(candidate) || players.every(id => history.byes.has(id))) && legal(bye, opponent)) {
        fail("failed-precondition", "Quando possível, dê a folga a um jogador com menos pontos.");
      }
    }
  }
}
function swissStandings(t) {
  const sorted = t.players.map(p => ({ id: p.id, points: t.points?.[p.id] || 0 }))
    .sort((a, b) => b.points - a.points || player(t, a.id).name.localeCompare(player(t, b.id).name, "pt-BR"));
  return sorted.map((p, i) => ({ ...p, rank: i && sorted[i - 1].points === p.points ? sorted.findIndex(x => x.points === p.points) + 1 : i + 1 }));
}
function pair(t, pairings) {
  if (t.elimination === "swiss") {
    if (t.status !== "setup" && !(t.status === "running" && t.awaitingPairing)) fail("failed-precondition", "A rodada não pode ser alterada.");
    validateSwissPair(t, pairings);
    if (t.status === "setup") t.pairings = pairings.map(p => ({ a: p[0], b: p[1] || null }));
    else {
      const number = t.rounds.length + 1;
      t.rounds.push({ number, matches: pairings.map((p, i) => newMatch(number, i, [p[0], p[1] || null], null)) });
      t.awaitingPairing = false; advanceSwiss(t);
    }
    return;
  }
  if ((t.manualPairing || t.elimination === "double") && t.status === "running" && t.awaitingPairing) {
    const limit = t.elimination === "double" ? 2 : 1;
    const active = t.players.filter(p => (t.losses[p.id] || 0) < limit).map(p => p.id);
    const final = active.length === 2;
    if (!Array.isArray(pairings) || pairings.some(p => !Array.isArray(p) || p.length !== 2 || !p[0]) ||
      !pairings.some(p => !!p[1])) fail("invalid-argument", "Defina ao menos um confronto.");
    const ids = pairings.flat().filter(Boolean);
    if (ids.length !== active.length || new Set(ids).size !== ids.length || ids.some(id => !active.includes(id))) fail("invalid-argument", "Inclua cada jogador ativo uma vez.");
    if (final && (pairings.length !== 1 || !pairings[0][1])) fail("invalid-argument", "A final precisa de dois jogadores.");
    if (!final) {
      for (const [a, b] of pairings) if (b && (t.losses[a] || 0) !== (t.losses[b] || 0)) fail("invalid-argument", "Enfrente jogadores com o mesmo número de derrotas.");
    }
    const number = t.rounds.length + 1;
    t.rounds.push({ number, matches: pairings.map((p, i) => newMatch(number, i, [p[0], p[1] || null], null)) });
    t.awaitingPairing = false; advanceManual(t); return;
  }
  if (t.status !== "setup") fail("failed-precondition", "O torneio já começou.");
  const size = firstRoundSize(t.players.length);
  if (!Array.isArray(pairings) || (t.manualPairing ? !pairings.some(p => Array.isArray(p) && p[1]) : pairings.length !== size)) fail("invalid-argument", "Chaves inválidas.");
  const ids = [];
  for (const p of pairings) {
    if (!Array.isArray(p) || p.length !== 2 || !p[0]) fail("invalid-argument", "Chaves inválidas.");
    ids.push(p[0]); if (p[1] != null) ids.push(p[1]);
  }
  if (ids.length !== t.players.length || new Set(ids).size !== ids.length ||
      ids.some(x => !t.players.some(p => p.id === x))) fail("invalid-argument", "Cada jogador deve aparecer uma única vez.");
  t.pairings = pairings.map(p => ({ a: p[0], b: p[1] || null }));
}
function newMatch(round, index, slots, sources) {
  return { id: "r" + round + "m" + (index + 1), slots, sources, state: "waiting", winner: null,
    draft: null, choices: {}, used: {}, fights: [], startedAt: null };
}
function advance(t) {
  if (t.elimination === "swiss") return advanceSwiss(t);
  if (t.manualPairing || t.elimination === "double") return advanceManual(t);
  const seen = new Map();
  for (const round of t.rounds) {
    for (const m of round.matches) {
      if (m.sources) m.slots = m.sources.map(source => source ? (seen.get(source)?.winner || null) : null);
      const feederReady = !m.sources || m.sources.every(s => !s || !!seen.get(s)?.winner);
      if (m.state === "waiting" || m.state === "ready") {
        const present = m.slots.filter(Boolean);
        if (feederReady && present.length === 1) { m.state = "bye"; m.winner = present[0]; }
        else if (feederReady && present.length === 2 &&
          present.every(p => !!playerPool(t, round.number, p))) m.state = "ready";
        else m.state = "waiting";
      }
      seen.set(m.id, m);
    }
  }
  const last = t.rounds.at(-1)?.matches[0];
  if (last?.winner) { t.status = "finished"; t.open = false; t.champion = last.winner; }
}
function advanceSwiss(t) {
  const round = t.rounds.at(-1); if (!round) return;
  for (const m of round.matches) {
    if (m.state === "waiting" || m.state === "ready") {
      if (!m.slots[1]) { m.state = "bye"; m.winner = m.slots[0]; }
      else m.state = m.slots.every(p => !!playerPool(t, round.number, p)) ? "ready" : "waiting";
    }
    if (["finished", "bye"].includes(m.state) && !m.scored) {
      t.points[m.winner] = (t.points[m.winner] || 0) + 1; m.scored = true;
    }
  }
  if (!round.matches.every(m => ["finished", "bye"].includes(m.state))) return;
  if (round.number >= t.swissRounds) {
    const standings = swissStandings(t), top = standings[0].points;
    t.champions = standings.filter(p => p.points === top).map(p => p.id);
    t.champion = t.champions.length === 1 ? t.champions[0] : null;
    t.status = "finished"; t.open = false; t.awaitingPairing = false;
  } else t.awaitingPairing = true;
}
function advanceManual(t) {
  const round = t.rounds.at(-1); if (!round) return;
  for (const m of round.matches) {
    if (m.state !== "waiting" && m.state !== "ready") continue;
    if (!m.slots[1]) { m.state = "bye"; m.winner = m.slots[0]; }
    else m.state = m.slots.every(p => !!playerPool(t, round.number, p)) ? "ready" : "waiting";
  }
  if (!round.matches.every(m => ["finished", "bye"].includes(m.state))) return;
  const limit = t.elimination === "double" ? 2 : 1;
  const active = t.players.filter(p => (t.losses[p.id] || 0) < limit);
  if (active.length === 1) { t.status = "finished"; t.open = false; t.champion = active[0].id; t.awaitingPairing = false; }
  else t.awaitingPairing = true;
}
function start(t) {
  if (t.status !== "setup") fail("failed-precondition", "O torneio já começou.");
  if (!t.pairings.length) fail("failed-precondition", "Defina as chaves da primeira rodada.");
  if (t.players.some(p => !p.credential || !t.pools["1"]?.[p.id])) fail("failed-precondition", "Todos precisam registrar a senha e sortear a primeira rodada.");
  t.rounds = [{ number: 1, matches: t.pairings.map((p, i) => newMatch(1, i, [p.a, p.b], null)) }];
  if (t.elimination === "swiss") {
    t.points = Object.fromEntries(t.players.map(p => [p.id, 0]));
    t.status = "running"; advanceSwiss(t); return;
  }
  if (t.manualPairing || t.elimination === "double") {
    t.losses = Object.fromEntries(t.players.map(p => [p.id, 0]));
    t.status = "running"; advanceManual(t); return;
  }
  let previous = t.rounds[0].matches, number = 2;
  while (previous.length > 1) {
    const matches = [];
    for (let i = 0; i < previous.length; i += 2) {
      matches.push(newMatch(number, matches.length, [null, null], [previous[i].id, previous[i + 1]?.id || null]));
    }
    t.rounds.push({ number, matches }); previous = matches; number++;
  }
  t.status = "running"; advance(t);
}
function nextDrawRound(t, playerId) {
  player(t, playerId);
  if (t.status === "setup") return t.pools["1"]?.[playerId] ? null : 1;
  if (t.status !== "running") return null;
  for (const r of t.rounds) {
    if (r.matches.some(m => !["finished", "bye"].includes(m.state) && m.slots.includes(playerId))) {
      return playerPool(t, r.number, playerId) ? null : r.number;
    }
  }
  return null;
}
function draw(t, playerId, number, random = randomInt) {
  if (!Number.isInteger(number) || number < 1 || nextDrawRound(t, playerId) !== number) {
    fail("failed-precondition", "Não há sorteio disponível para esta rodada.");
  }
  const key = String(number), pools = t.pools[key] || {};
  const used = new Set(Object.values(pools).flat());
  const available = t.eligible.filter(h => !used.has(h));
  const count = countFor(t.mode);
  if (available.length < count) fail("failed-precondition", "Não há personagens suficientes nesta rodada.");
  pools[playerId] = shuffle(available, random).slice(0, count);
  t.pools[key] = pools; advance(t);
}
function requireSide(m, playerId) {
  const side = m.slots.indexOf(playerId);
  if (!playerId || side < 0) fail("permission-denied", "Você não participa deste combate.");
  return side;
}
const STEPS = [
  { kind: "save", side: 0 }, { kind: "save", side: 1 },
  { kind: "ban", side: 0 }, { kind: "ban", side: 1 },
  { kind: "final", side: 0 }, { kind: "final", side: 1 }
];
function options(t, m, round, playerId) {
  const side = m.slots.indexOf(playerId);
  if (side < 0) return null;
  const other = m.slots[1 - side];
  const own = playerPool(t, round, playerId) || [], opponent = playerPool(t, round, other) || [];
  if (m.state === "draft") {
    const step = STEPS[m.draft.step];
    if (!step || step.side !== side) return null;
    if (step.kind === "save") return { kind: "save", heroes: own };
    if (step.kind === "ban") return { kind: "ban", heroes: opponent.filter(h => h !== m.draft.saves[other]) };
    return { kind: "final", heroes: own.filter(h => h !== m.draft.saves[playerId] && h !== m.draft.bans[other]) };
  }
  if (m.state === "choosing" && !m.choices[playerId]) {
    const pool = t.mode === "single" ? own : (m.draft.decks[playerId] || []);
    return { kind: "choose", heroes: pool.filter(h => !(m.used[playerId] || []).includes(h)) };
  }
  return null;
}
function begin(t, matchId, playerId) {
  if (t.status !== "running") fail("failed-precondition", "O torneio não está em andamento.");
  const { match: m } = findMatch(t, matchId); requireSide(m, playerId);
  if (m.state !== "ready") fail("failed-precondition", "O combate ainda não está pronto.");
  if (t.mode === "bestof3" && !m.draft) {
    m.draft = { step: 0, saves: {}, bans: {}, decks: {} }; m.state = "draft";
  } else m.state = "choosing";
}
function choose(t, matchId, playerId, hero, now = Date.now()) {
  if (t.status !== "running") fail("failed-precondition", "O torneio não está em andamento.");
  const { match: m, round } = findMatch(t, matchId); requireSide(m, playerId);
  const action = options(t, m, round, playerId);
  if (!action || !action.heroes.includes(hero)) fail("failed-precondition", "Escolha indisponível.");
  if (m.state === "draft") {
    if (action.kind === "save") m.draft.saves[playerId] = hero;
    else if (action.kind === "ban") m.draft.bans[playerId] = hero;
    else m.draft.decks[playerId] = [m.draft.saves[playerId], hero];
    m.draft.step++;
    if (m.draft.step === STEPS.length) m.state = "choosing";
  } else {
    m.choices[playerId] = hero;
    if (m.slots.every(p => !!m.choices[p])) { m.state = "playing"; m.startedAt = now; }
  }
}
function resultPost(t, m, round, fight) {
  const [a, b] = m.slots, names = Object.fromEntries(t.players.map(p => [p.id, p.name]));
  return {
    mode: "single", timestamp: fight.endedAt, durationMs: fight.durationMs,
    tournament: { code: t.code, title: t.title, matchId: m.id, round, fight: fight.number },
    participants: [
      { name: names[a], hero: fight.heroes[a], colorClass: "player-1", won: fight.winner === a },
      { name: names[b], hero: fight.heroes[b], colorClass: "player-2", won: fight.winner === b }
    ],
    combats: [{ round: 1, p1Hero: fight.heroes[a], p2Hero: fight.heroes[b], winnerName: names[fight.winner], durationMs: fight.durationMs }]
  };
}
function resultEvent(t, m, round, fight, oldPost = null, post = resultPost(t, m, round, fight)) {
  const eventId = t.code + "_" + m.id + "_" + fight.number;
  t.resultVersions = t.resultVersions || {};
  const version = (t.resultVersions[eventId] || (oldPost ? 1 : 0)) + 1;
  t.resultVersions[eventId] = version;
  return { eventId, version, oldPost, post, jobId: version === 1 ? eventId : eventId + "_v" + version };
}
function report(t, matchId, actorId, winnerId, fightNo, isAdmin, now = Date.now()) {
  if (t.status !== "running") fail("failed-precondition", "O torneio não está em andamento.");
  const { match: m, round } = findMatch(t, matchId);
  if (!isAdmin) requireSide(m, actorId);
  if (m.state !== "playing" || fightNo !== m.fights.length + 1 || !m.slots.includes(winnerId)) {
    fail("failed-precondition", "Este resultado já foi registrado ou não está disponível.");
  }
  const [a, b] = m.slots, durationMs = Math.max(0, now - m.startedAt);
  const fight = { number: fightNo, winner: winnerId, heroes: { [a]: m.choices[a], [b]: m.choices[b] }, durationMs, endedAt: now };
  m.fights.push(fight);
  const loserId = winnerId === a ? b : a;
  const event = resultEvent(t, m, round, fight);
  if (t.mode === "bestof3") m.used[winnerId] = [...(m.used[winnerId] || []), m.choices[winnerId]];
  const wins = m.fights.filter(f => f.winner === winnerId).length;
  if (t.mode === "single" || wins >= 2) {
    m.state = "finished"; m.winner = winnerId;
    if (t.manualPairing || t.elimination === "double") t.losses[loserId] = (t.losses[loserId] || 0) + 1;
  }
  else m.state = "ready";
  m.choices = {}; m.startedAt = null;
  advance(t);
  return { ...event, loserId };
}
function requireCorrection(t) {
  if (!["running", "finished"].includes(t.status)) fail("failed-precondition", "O torneio precisa estar em andamento ou finalizado.");
}
function resultSnapshot(t, fromRound) {
  const out = {};
  for (const r of t.rounds.filter(r => r.number >= fromRound)) for (const m of r.matches) {
    for (const f of m.fights) {
      const eventId = t.code + "_" + m.id + "_" + f.number;
      out[eventId] = { post: resultPost(t, m, r.number, f), matchId: m.id, round: r.number, fight: f };
    }
  }
  return out;
}
function changesSince(t, before, fromRound) {
  const after = resultSnapshot(t, fromRound), changes = [];
  for (const id of new Set([...Object.keys(before), ...Object.keys(after)])) {
    const old = before[id]?.post || null, next = after[id]?.post || null;
    if (JSON.stringify(old) === JSON.stringify(next)) continue;
    const info = after[id] || before[id];
    changes.push(resultEvent(t, { id: info.matchId }, info.round, info.fight, old, next));
  }
  return changes;
}
function rememberCorrection(t, kind, round, now) {
  t.correctionHistory = [...(t.correctionHistory || []), { kind, round, at: now }].slice(-30);
}
function recalculate(t) {
  t.status = "running"; t.open = true; t.champion = null; t.champions = []; t.awaitingPairing = false;
  t.losses = Object.fromEntries(t.players.map(p => [p.id, 0]));
  t.points = Object.fromEntries(t.players.map(p => [p.id, 0]));
  for (const r of t.rounds) for (const m of r.matches) {
    m.scored = false;
    if (["finished", "bye"].includes(m.state) && m.winner) {
      if (t.elimination === "swiss") { t.points[m.winner]++; m.scored = true; }
      else if (m.state === "finished") {
        const loser = m.slots.find(p => p !== m.winner); if (loser) t.losses[loser]++;
      }
    }
  }
  advance(t);
}
function trimAfter(t, round) {
  t.rounds = t.rounds.filter(r => r.number <= round);
  for (const key of Object.keys(t.pools)) if (Number(key) > round) delete t.pools[key];
  // Chaves antigas automáticas passam a ser definidas pelo administrador nas próximas rodadas.
  t.manualPairing = true;
  for (const r of t.rounds) for (const m of r.matches) m.sources = null;
}
function rewindResults(t, round) {
  if (t.manualPairing || t.elimination === "double" || t.elimination === "swiss") { trimAfter(t, round); return; }
  // Chaves automáticas antigas mantêm as ligações mesmo com rodadas ainda incompletas.
  for (const r of t.rounds) if (r.number > round) {
    r.matches = r.matches.map((m, i) => newMatch(r.number, i, [null, null], m.sources));
  }
  for (const key of Object.keys(t.pools)) if (Number(key) > round) delete t.pools[key];
}
function correctResult(t, matchId, fightNo, winnerId, durationMs, now = Date.now()) {
  requireCorrection(t);
  const { match: m, round } = findMatch(t, matchId), f = m.fights.find(x => x.number === fightNo);
  if (!f || !m.slots.includes(winnerId) || !Number.isSafeInteger(durationMs) || durationMs < 0 || durationMs > 604800000)
    fail("invalid-argument", "Informe um vencedor e um tempo válido (até 7 dias).");
  const before = resultSnapshot(t, round), changedWinner = f.winner !== winnerId;
  if (!changedWinner && f.durationMs === durationMs) fail("failed-precondition", "Nenhuma alteração informada.");
  f.winner = winnerId; f.durationMs = durationMs;
  if (changedWinner) {
    rewindResults(t, round);
    m.used = {}; m.winner = null; m.choices = {}; m.startedAt = null;
    const wins = {}; let end = -1, valid = 0;
    for (let i = 0; i < m.fights.length; i++) {
      const fight = m.fights[i], p = fight.winner;
      if (t.mode === "bestof3" && m.slots.some(id => (m.used[id] || []).includes(fight.heroes[id]))) break;
      valid++; wins[p] = (wins[p] || 0) + 1;
      if (t.mode === "bestof3") m.used[p] = [...(m.used[p] || []), fight.heroes[p]];
      if (t.mode === "single" || wins[p] >= 2) { m.winner = p; end = i; break; }
    }
    m.fights = m.fights.slice(0, valid);
    if (end >= 0) { m.fights = m.fights.slice(0, end + 1); m.state = "finished"; }
    else m.state = "ready";
    recalculate(t);
  }
  rememberCorrection(t, "result", round, now);
  return changesSince(t, before, round);
}
function correctPairs(t, round, pairs, now = Date.now()) {
  requireCorrection(t);
  const current = t.rounds.find(r => r.number === round);
  if (!Number.isInteger(round) || !current || current.matches.some(m => !m.slots[0]) ||
      t.rounds.some(r => r.number < round && r.matches.some(m => !["finished", "bye"].includes(m.state))))
    fail("failed-precondition", "Esta rodada não pode ser reorganizada.");
  const before = resultSnapshot(t, round);
  // Reutiliza as regras de chaveamento com o histórico anterior à rodada.
  const prior = structuredClone(t);
  prior.rounds = prior.rounds.filter(r => r.number < round);
  prior.manualPairing = true; prior.status = "running"; prior.awaitingPairing = true;
  prior.losses = Object.fromEntries(prior.players.map(p => [p.id, 0]));
  prior.points = Object.fromEntries(prior.players.map(p => [p.id, 0]));
  for (const r of prior.rounds) for (const m of r.matches) if (["finished", "bye"].includes(m.state) && m.winner) {
    if (prior.elimination === "swiss") prior.points[m.winner]++;
    else if (m.state === "finished") { const loser = m.slots.find(p => p !== m.winner); if (loser) prior.losses[loser]++; }
  }
  if (round === 1) { prior.status = "setup"; prior.awaitingPairing = false; }
  pair(prior, pairs);
  const unchanged = (m, p) => !!m && m.slots[0] === p[0] && (m.slots[1] || null) === (p[1] || null);
  if (current.matches.length === pairs.length && pairs.every((p, i) => unchanged(current.matches[i], p)))
    fail("failed-precondition", "Os confrontos continuam iguais.");
  trimAfter(t, round);
  t.rounds[t.rounds.length - 1] = { number: round, matches: pairs.map((p, i) =>
    unchanged(current.matches[i], p) ? current.matches[i] : newMatch(round, i, [p[0], p[1] || null], null)) };
  if (round === 1) t.pairings = pairs.map(p => ({ a: p[0], b: p[1] || null }));
  recalculate(t); rememberCorrection(t, "pairings", round, now);
  return changesSince(t, before, round);
}
function resetMatch(t, matchId, now = Date.now()) {
  requireCorrection(t);
  const { match: m, round } = findMatch(t, matchId);
  if (!m.slots.every(Boolean) || ["waiting", "bye", "cancelled"].includes(m.state))
    fail("failed-precondition", "Este confronto não pode ser reiniciado.");
  const before = resultSnapshot(t, round), slots = m.slots.slice(), sources = m.sources;
  rewindResults(t, round);
  const r = t.rounds.find(r => r.number === round), index = r.matches.findIndex(x => x.id === matchId);
  r.matches[index] = newMatch(round, index, slots, t.manualPairing ? null : (sources || null));
  recalculate(t); rememberCorrection(t, "resetMatch", round, now);
  return changesSince(t, before, round);
}
function reopen(t, now = Date.now()) {
  if (t.status !== "cancelled") fail("failed-precondition", "O torneio não está cancelado.");
  if (!t.rounds.length) { t.status = "setup"; t.open = true; }
  else {
    for (const r of t.rounds) for (const m of r.matches) if (m.state === "cancelled") {
      m.state = "waiting"; m.choices = {}; m.startedAt = null;
      if (m.draft && m.draft.step < STEPS.length) m.draft = null;
    }
    recalculate(t);
  }
  rememberCorrection(t, "reopen", 0, now);
}
function cancel(t) {
  if (!["setup", "running"].includes(t.status)) fail("failed-precondition", "O torneio já foi encerrado.");
  t.status = "cancelled"; t.open = false;
  t.rounds.forEach(r => r.matches.forEach(m => {
    if (!["finished", "bye"].includes(m.state)) {
      m.state = "cancelled"; m.startedAt = null; m.choices = {};
    }
  }));
}
function publicView(t, playerId, admin) {
  const names = Object.fromEntries(t.players.map(p => [p.id, p.name]));
  const rounds = t.rounds.map(r => ({ number: r.number, matches: r.matches.map(m => {
    const score = Object.fromEntries(m.slots.filter(Boolean).map(p => [p, m.fights.filter(f => f.winner === p).length]));
    const view = { id: m.id, slots: m.slots, state: m.state, winner: m.winner, score,
      startedAt: m.startedAt, fightNo: m.fights.length + 1,
      heroes: m.state === "playing" ? m.choices : {},
      fights: m.fights.map(f => ({ number: f.number, winner: f.winner, heroes: f.heroes, durationMs: f.durationMs })) };
    if (playerId && m.slots.includes(playerId)) view.action = options(t, m, r.number, playerId);
    return view;
  }) }));
  const next = playerId ? nextDrawRound(t, playerId) : null;
  const latest = t.rounds.at(-1);
  const readiness = t.players.map(p => {
    if (t.status === "setup") return { id: p.id, state: playerPool(t, 1, p.id) ? "drawn" : p.credential ? "needsDraw" : "needsLogin" };
    if (t.status !== "running") return { id: p.id, state: "ended" };
    if (t.awaitingPairing) {
      const limit = t.elimination === "double" ? 2 : 1;
      return { id: p.id, state: t.elimination !== "swiss" && (t.losses[p.id] || 0) >= limit ? "eliminated" : "pairing" };
    }
    const m = latest?.matches.find(m => m.slots.includes(p.id));
    if (!m) return { id: p.id, state: "eliminated" };
    if (m.state === "bye" || m.state === "finished" || m.state === "playing" || m.state === "draft" || m.state === "choosing") return { id: p.id, state: m.state };
    return { id: p.id, state: playerPool(t, latest.number, p.id) ? "drawn" : "needsDraw" };
  });
  return {
    code: t.code, title: t.title, date: t.date, mode: t.mode, elimination: t.elimination || "single", heroMode: t.heroMode || "round", swissRounds: t.swissRounds || null,
    standings: t.elimination === "swiss" ? swissStandings(t) : [], champions: t.champions || [], readiness, manualPairing: !!t.manualPairing, status: t.status, open: t.open,
    awaitingPairing: !!t.awaitingPairing, losses: t.losses || {},
    revision: t.revision, champion: t.champion, names,
    players: t.players.map(p => ({ id: p.id, name: p.name, registered: !!p.credential, drawn: !!t.pools["1"]?.[p.id] })),
    pairings: t.pairings.map(p => [p.a, p.b]), rounds, playerId: playerId || null, admin: !!admin,
    nextDrawRound: next, ownPools: playerId ? Object.fromEntries(Object.entries(t.pools)
      .filter(([, p]) => !!p[playerId]).map(([r, p]) => [r, p[playerId]])) : {}
  };
}
return { TournamentError, fail, id, normalize, countFor, firstRoundSize, swissMaxRounds, defaultSwissRounds, shuffle, createTournament, player, pair, start, cancel,
  draw, begin, choose, report, correctResult, correctPairs, resetMatch, reopen, publicView, nextDrawRound, findMatch };

})();
function makeStore(env, fetcher) {
  const base = env("SUPABASE_URL");
  let secret = env("SUPABASE_SERVICE_ROLE_KEY");
  if (!secret && env("SUPABASE_SECRET_KEYS")) {
    try { secret = JSON.parse(env("SUPABASE_SECRET_KEYS")).default; } catch (_) {}
  }
  async function request(path, options = {}) {
    if (!base || !secret) throw Error("Banco do servidor não configurado.");
    const res = await fetcher(base.replace(/\/$/, "") + "/rest/v1/" + path, {
      ...options, headers: { apikey: secret, ...(!secret.startsWith("sb_secret_") ? { Authorization: "Bearer " + secret } : {}),
        "Content-Type": "application/json", ...(options.headers || {}) },
      signal: AbortSignal.timeout(12000)
    });
    if (!res.ok) throw Error("Falha no banco do servidor.");
    const body = await res.text(); return body ? JSON.parse(body) : null;
  }
  const query = (table, params) => table + "?" + new URLSearchParams(params);
  const post = (path, body) => request(path, { method: "POST", body: JSON.stringify(body), headers: { Prefer: "return=minimal" } });
  const rpc = (name, body) => request("rpc/" + name, { method: "POST", body: JSON.stringify(body) });
  return {
    async load(code) {
      const rows = await request(query("ud_tournaments", { code: "eq." + code, select: "state", limit: "1" }));
      return rows[0]?.state || null;
    },
    async list() {
      const rows = await request(query("ud_tournaments", { is_open: "eq.true", select: "state", limit: "100" }));
      return rows.map(r => r.state);
    },
    save(code, expected, state, jobs, session) {
      return rpc("ud_save", { p_code: code, p_expected: expected, p_state: state, p_jobs: jobs, p_session: session || null });
    },
    async session(hash) {
      const rows = await request(query("ud_sessions", { token_hash: "eq." + hash, select: "data", limit: "1" }));
      return rows[0]?.data || null;
    },
    addSession(s) { return post("ud_sessions", { token_hash: s.hash, data: s.data, expires_at: s.data.expiresAt }); },
    deleteSession(hash) { return request(query("ud_sessions", { token_hash: "eq." + hash }), { method: "DELETE" }); },
    limit(key, now, windowMs, max) { return rpc("ud_limit", { p_key: key, p_now: now, p_window: windowMs, p_max: max }); },
    async pending(code, count = 10) {
      const rows = await request(query("ud_jobs", { code: "eq." + code, done: "eq.false", select: "id,payload", order: "created_at.asc", limit: String(count) }));
      return rows;
    },
    done(id) {
      return request(query("ud_jobs", { id: "eq." + id }), { method: "PATCH", body: JSON.stringify({ done: true }) });
    }
  };
}

// Publicação idempotente no Realtime Database do site.
function makePublisher(env, fetcher) {
  const key = s => {
    const bytes = new TextEncoder().encode(s);
    return btoa(Array.from(bytes, b => String.fromCharCode(b)).join(""))
      .replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
  };
  function contributions(post) {
    const out = {}, [a, b] = post?.participants || [];
    if (!a || !b) return out;
    for (const [p, other] of [[a, b], [b, a]]) if (p.hero && other.hero) {
      out[p.hero] = { wins: p.won ? 1 : 0, losses: p.won ? 0 : 1, opponent: p.hero === other.hero ? "" : other.hero };
    }
    return out;
  }
  let authPromise, tokenExpires = 0;
  async function token() {
    if (!authPromise || Date.now() >= tokenExpires) {
      tokenExpires = Infinity;
      authPromise = (async () => {
      const api = env("FIREBASE_WEB_API_KEY"), email = env("FIREBASE_PUBLISH_EMAIL"), password = env("FIREBASE_PUBLISH_PASSWORD");
      if (!api || !email || !password) throw Error("Publicação Firebase não configurada.");
      const res = await fetcher("https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" + encodeURIComponent(api), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, returnSecureToken: true }), signal: AbortSignal.timeout(5000)
      });
      const data = await res.json();
      if (!res.ok || !data.idToken) throw Error("Conta de publicação Firebase indisponível.");
      tokenExpires = Date.now() + Math.max(1, Number(data.expiresIn) || 3600) * 1000 - 60000;
      return data.idToken;
      })().catch(err => { authPromise = null; throw err; });
    }
    return authPromise;
  }
  async function transaction(path, transform) {
    const base = env("FIREBASE_DATABASE_URL");
    if (!base || !/^https:\/\/[a-z0-9.-]+(?:firebaseio\.com|firebasedatabase\.app)\/?$/i.test(base)) {
      throw Error("Endereço do banco Firebase inválido.");
    }
    const url = new URL(base.replace(/\/$/, "") + "/" + path + ".json");
    url.searchParams.set("auth", await token());
    for (let n = 0; n < 8; n++) {
      const read = await fetcher(url, { headers: { "X-Firebase-ETag": "true" }, signal: AbortSignal.timeout(5000) });
      const etag = read.headers.get("etag");
      if (!read.ok || !etag) throw Error("Sem acesso de leitura ao Firebase.");
      const current = await read.json(), next = transform(current);
      if (next === undefined) return;
      const write = await fetcher(url, { method: "PUT",
        headers: { "Content-Type": "application/json", "if-match": etag }, body: JSON.stringify(next), signal: AbortSignal.timeout(5000) });
      if (write.ok) return;
      if (write.status !== 412) throw Error("Sem acesso de escrita ao Firebase.");
    }
    throw Error("Conflito ao publicar no Firebase.");
  }
  async function publish(change) {
    const { eventId, version, oldPost, post } = change;
    const before = contributions(oldPost), after = contributions(post);
    for (const name of new Set([...Object.keys(before), ...Object.keys(after)])) {
      await transaction("heroStats/" + key(name), current => {
        const node = current || { name, wins: 0, losses: 0 };
        node.tournamentVersions = node.tournamentVersions || {};
        node.tournamentApplied = node.tournamentApplied || {};
        const previous = node.tournamentVersions[eventId];
        if (previous && previous.version >= version) return undefined;
        const old = previous || (node.tournamentApplied[eventId] ? before[name] : null), next = after[name];
        node.name = name;
        for (const f of ["wins", "losses"]) node[f] = Math.max(0, (Number(node[f]) || 0) + (next?.[f] || 0) - (old?.[f] || 0));
        for (const [entry, sign] of [[old, -1], [next, 1]]) {
          if (!entry?.opponent) continue;
          node.vs = node.vs || {};
          const k = key(entry.opponent), vs = node.vs[k] || { name: entry.opponent, wins: 0, losses: 0 };
          for (const f of ["wins", "losses"]) vs[f] = Math.max(0, (Number(vs[f]) || 0) + sign * (entry[f] || 0));
          node.vs[k] = vs;
        }
        node.tournamentVersions[eventId] = { version, wins: next?.wins || 0, losses: next?.losses || 0, opponent: next?.opponent || "" };
        node.tournamentApplied[eventId] = true;
        return node;
      });
    }
    await transaction("posts/tournament_" + eventId, current => {
      if (current && (current.tournamentVersion || 1) >= version) return undefined;
      if (!post) return { hidden: true, tournamentVersion: version };
      const result = { ...post, tournamentVersion: version };
      if (current?.comments) result.comments = current.comments;
      return result;
    });
  }
  return { publish };
}

function createTournamentApi(E, store, publisher, env, clock = Date.now) {
  const enc = new TextEncoder(), ttl = 7 * 86400000;
  const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
  const random = n => crypto.getRandomValues(new Uint8Array(n));
  const token = () => btoa(String.fromCharCode(...random(32))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
  const sha = async s => hex(new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(String(s)))));
  function equal(a, b) {
    if (a.length !== b.length) return false;
    let diff = 0; for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
  }
  function pepper() {
    const p = env("TOURNAMENT_PASSWORD_PEPPER");
    if (!p || p.length < 32) throw Error("Segredo do servidor não configurado.");
    return p;
  }
  async function passwordHash(password, salt) {
    if (typeof password !== "string" || password.length < 8 || password.length > 128) {
      E.fail("invalid-argument", "Use uma senha de 8 a 128 caracteres.");
    }
    const key = await crypto.subtle.importKey("raw", enc.encode(pepper()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const pre = await crypto.subtle.sign("HMAC", key, enc.encode(password));
    const material = await crypto.subtle.importKey("raw", pre, "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 600000 }, material, 256);
    return hex(new Uint8Array(bits));
  }
  async function checkAdmin(value) {
    const expected = env("TOURNAMENT_ADMIN_PASSWORD");
    if (!expected || expected.length < 12 || expected.length > 128) throw Error("Senha administrativa do servidor não configurada.");
    if (typeof value !== "string" || value.length > 128 || !equal(await sha(value), await sha(expected))) {
      E.fail("permission-denied", "Senha de administrador incorreta.");
    }
  }
  function codeOf(value) {
    const code = String(value || "").trim().toUpperCase();
    if (!/^[A-Z2-9]{8}$/.test(code)) E.fail("invalid-argument", "Código inválido.");
    return code;
  }
  function newCode() {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const limit = 256 - (256 % alphabet.length);
    let result = "";
    while (result.length < 8) for (const b of random(16)) {
      if (b < limit && result.length < 8) result += alphabet[b % alphabet.length];
    }
    return result;
  }
  async function session(role, code, playerId, version) {
    const raw = token();
    return { raw, record: { hash: await sha(raw), data: { role, code, playerId, version, expiresAt: clock() + ttl } } };
  }
  async function getSession(raw, code, role, t) {
    if (typeof raw !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(raw)) return null;
    const s = await store.session(await sha(raw));
    if (!s || s.code !== code || s.role !== role || s.expiresAt <= clock()) return null;
    if (role === "admin" && s.version !== t.adminVersion) return null;
    if (role === "player") {
      const p = t.players.find(x => x.id === s.playerId);
      if (!p?.credential || p.credentialVersion !== s.version) return null;
    }
    return s;
  }
  async function identities(d, t) {
    const [p, a] = await Promise.all([
      getSession(d.playerToken, t.code, "player", t), getSession(d.adminToken, t.code, "admin", t)
    ]);
    return { playerId: p?.playerId || null, admin: !!a };
  }
  const needAdmin = a => { if (!a.admin) E.fail("permission-denied", "Entre como administrador."); };
  const needPlayer = a => { if (!a.playerId) E.fail("permission-denied", "Entre com seu nome e senha."); };
  async function load(code) {
    const t = await store.load(code);
    if (!t) E.fail("not-found", "Torneio não encontrado.");
    return t;
  }
  async function limited(purpose, target, ip) {
    const now = clock(), windowMs = 15 * 60000;
    const keys = [["ip|" + purpose + "|" + ip, 60]];
    if (target) keys.push(["target|" + purpose + "|" + target, 20]);
    for (const [key, max] of keys) if (!await store.limit(await sha(key), now, windowMs, max)) {
      E.fail("resource-exhausted", "Muitas tentativas. Tente novamente em 15 minutos.");
    }
  }
  async function flush(code) {
    let published = 0;
    const start = Date.now(), jobs = await store.pending(code, 11);
    for (const job of jobs.slice(0, 10)) {
      if (Date.now() - start > 30000) break;
      try { await publisher.publish(job.payload); await store.done(job.id); published++; }
      catch (_) { return { published, pending: true }; }
    }
    return { published, pending: published < jobs.length };
  }
  async function tryFlush(code) {
    try { return await flush(code); } catch (_) { return { published: 0, pending: true }; }
  }
  async function change(code, fn) {
    for (let attempt = 0; attempt < 12; attempt++) {
      const t = await load(code), revision = t.revision;
      const result = await fn(t);
      t.revision = revision + 1;
      const jobs = (result.jobs || []).map(e => ({ id: e.jobId, eventId: e.eventId, version: e.version, oldPost: e.oldPost, post: e.post }));
      if (await store.save(code, revision, t, jobs, result.session?.record)) return { ...result, jobs };
    }
    E.fail("aborted", "O torneio mudou enquanto você salvava. Atualize e tente novamente.");
  }
  async function act(d, ip = "unknown") {
    if (!d || typeof d !== "object" || Array.isArray(d)) E.fail("invalid-argument", "Pedido inválido.");
    const action = d.action;
    if (action === "list") {
      const rows = await store.list();
      return { tournaments: rows.map(t => E.publicView(t, null, false)).sort((a, b) => a.date - b.date) };
    }
    if (action === "create") {
      await limited("admin", "", ip); await checkAdmin(d.password); pepper();
      for (let n = 0; n < 8; n++) {
        const code = newCode(), t = E.createTournament(d, code, clock());
        const s = await session("admin", code, null, 1), ownerKey = token();
        t.ownerKeyHash = await sha(ownerKey); t.adminVersion = 1;
        if (await store.save(code, null, t, [], s.record)) return { code, adminToken: s.raw, ownerKey };
      }
      E.fail("internal", "Não foi possível gerar um código.");
    }
    const code = codeOf(d.code);
    if (action === "get") {
      const t = await load(code), a = await identities(d, t);
      return { tournament: E.publicView(t, a.playerId, a.admin) };
    }
    if (action === "adminLogin") {
      await limited("admin", code, ip); await checkAdmin(d.password);
      const t = await load(code);
      if (typeof d.ownerKey !== "string" || !t.ownerKeyHash || !equal(await sha(d.ownerKey), t.ownerKeyHash)) {
        E.fail("permission-denied", "Chave do criador incorreta.");
      }
      const s = await session("admin", code, null, t.adminVersion);
      await store.addSession(s.record); return { adminToken: s.raw };
    }
    if (action === "register" || action === "login") {
      const playerId = String(d.playerId || "");
      if (!/^[a-f0-9]{20}$/.test(playerId)) E.fail("invalid-argument", "Jogador inválido.");
      await limited("player", code + "|" + playerId, ip);
      if (action === "register") {
        const salt = hex(random(16)), hash = await passwordHash(d.password, salt);
        const result = await change(code, async t => {
          const p = E.player(t, playerId);
          if (p.credential) E.fail("already-exists", "Este nome já tem senha. Entre com a senha cadastrada.");
          if (!["setup", "running"].includes(t.status)) E.fail("failed-precondition", "O torneio terminou.");
          p.credential = { salt, hash }; p.credentialVersion++;
          return { session: await session("player", code, playerId, p.credentialVersion) };
        });
        return { playerToken: result.session.raw };
      }
      const t = await load(code), p = E.player(t, playerId);
      if (typeof d.password !== "string" || d.password.length < 8 || d.password.length > 128 || !p.credential ||
          !equal(await passwordHash(d.password, p.credential.salt), p.credential.hash)) {
        E.fail("permission-denied", "Nome ou senha incorretos.");
      }
      const s = await session("player", code, playerId, p.credentialVersion);
      await store.addSession(s.record); return { playerToken: s.raw };
    }
    if (action === "logout") {
      const role = d.role === "admin" ? "admin" : "player", raw = role === "admin" ? d.adminToken : d.playerToken;
      if (typeof raw === "string" && /^[A-Za-z0-9_-]{43}$/.test(raw)) {
        const h = await sha(raw), s = await store.session(h);
        if (s?.code === code && s.role === role) await store.deleteSession(h);
      }
      return { ok: true };
    }
    if (action === "republish") {
      const t = await load(code); needAdmin(await identities(d, t)); return await flush(code);
    }
    const supported = ["rotateOwnerKey", "pair", "start", "cancel", "reset", "draw", "begin", "choose", "report",
      "correctResult", "correctPairs", "resetMatch", "reopen"];
    if (!supported.includes(action)) E.fail("invalid-argument", "Ação inválida.");
    const result = await change(code, async t => {
      const auth = await identities(d, t);
      let jobs = [], extra = {};
      if (action === "rotateOwnerKey") {
        needAdmin(auth); const ownerKey = token();
        t.ownerKeyHash = await sha(ownerKey); t.adminVersion++;
        const s = await session("admin", code, null, t.adminVersion);
        extra = { ownerKey, adminToken: s.raw, session: s };
      }
      if (action === "pair") { needAdmin(auth); E.pair(t, d.pairings); }
      if (action === "start") { needAdmin(auth); E.start(t); }
      if (action === "cancel") { needAdmin(auth); E.cancel(t); }
      if (action === "reset") {
        needAdmin(auth); const p = E.player(t, d.playerId); p.credential = null; p.credentialVersion++;
      }
      if (action === "draw") { needPlayer(auth); E.draw(t, auth.playerId, d.round); }
      if (action === "begin") { needPlayer(auth); E.begin(t, d.matchId, auth.playerId); }
      if (action === "choose") { needPlayer(auth); E.choose(t, d.matchId, auth.playerId, d.hero, clock()); }
      if (action === "report") {
        const asAdmin = d.asAdmin === true;
        if (asAdmin) needAdmin(auth); else needPlayer(auth);
        const m = E.findMatch(t, d.matchId).match;
        if (!Number.isSafeInteger(d.startedAt) || m.startedAt !== d.startedAt) {
          E.fail("failed-precondition", "O combate mudou. Atualize antes de registrar.");
        }
        jobs = [E.report(t, d.matchId, auth.playerId, d.winnerId, d.fightNo, asAdmin, clock())];
      }
      if (action === "reopen") {
        needAdmin(auth);
        if (d.revision !== t.revision) E.fail("failed-precondition", "O torneio mudou. Atualize a tela.");
        E.reopen(t, clock());
      }
      if (["correctResult", "correctPairs", "resetMatch"].includes(action)) {
        needAdmin(auth);
        if (d.revision !== t.revision) E.fail("failed-precondition", "O torneio mudou. Atualize a tela.");
        jobs = action === "correctResult" ? E.correctResult(t, d.matchId, d.fightNo, d.winnerId, d.durationMs, clock())
          : action === "correctPairs" ? E.correctPairs(t, d.round, d.pairs, clock()) : E.resetMatch(t, d.matchId, clock());
      }
      return { ...extra, jobs };
    });
    const publication = result.jobs.length ? await tryFlush(code) : null;
    return { ok: true, ...(result.ownerKey ? { ownerKey: result.ownerKey, adminToken: result.adminToken } : {}),
      publicationPending: !!publication?.pending };
  }
  const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS", "Cache-Control": "no-store" };
  const response = (data, status = 200) => new Response(JSON.stringify(data), {
    status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
  });
  async function handle(req) {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.method === "GET") {
      try {
        await store.load("HEALTH00");
        const configured = ["TOURNAMENT_ADMIN_PASSWORD", "TOURNAMENT_PASSWORD_PEPPER",
          "FIREBASE_WEB_API_KEY", "FIREBASE_DATABASE_URL", "FIREBASE_PUBLISH_EMAIL", "FIREBASE_PUBLISH_PASSWORD"]
          .every(k => !!env(k));
        return response({ service: "unmatched-tournament", database: true, secretsConfigured: configured, ok: configured });
      } catch (_) { return response({ service: "unmatched-tournament", database: false, ok: false }, 503); }
    }
    if (req.method !== "POST") return response({ error: { message: "Método inválido." } }, 405);
    try {
      if (Number(req.headers.get("content-length") || 0) > 65536) return response({ error: { message: "Pedido muito grande." } }, 413);
      const text = await req.text();
      if (text.length > 65536) return response({ error: { message: "Pedido muito grande." } }, 413);
      let d; try { d = JSON.parse(text); } catch (_) { return response({ error: { message: "Pedido inválido." } }, 400); }
      const ip = (req.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim().slice(0, 100);
      return response({ result: await act(d?.data || d, ip) });
    } catch (err) {
      if (err instanceof E.TournamentError) {
        const status = ({ "permission-denied": 403, "not-found": 404, "resource-exhausted": 429,
          "already-exists": 409, "aborted": 409, "failed-precondition": 409 })[err.code] || 400;
        return response({ error: { code: err.code, message: err.message } }, status);
      }
      return response({ error: { code: "internal", message: "Servidor indisponível ou configuração incompleta. Tente novamente." } }, 500);
    }
  }
  return { handle, act };
}

return { E, makeStore, makePublisher, createTournamentApi };
})();
if (typeof Deno !== "undefined") {
  const env = name => Deno.env.get(name);
  const api = TournamentBundle.createTournamentApi(TournamentBundle.E, TournamentBundle.makeStore(env, fetch), TournamentBundle.makePublisher(env, fetch), env);
  Deno.serve(api.handle);
}
