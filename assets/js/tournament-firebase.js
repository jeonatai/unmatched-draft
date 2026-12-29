/* Acesso ao Firebase Auth e Realtime Database. Nenhuma senha é gravada no banco. */
(function (root) {
    "use strict";
    const Core = root.TournamentCore;
    const TIMESTAMP = () => firebase.database.ServerValue.TIMESTAMP;
    let apps, checked, arenaMaps = [];
    function configureMaps(maps) { arenaMaps = (maps || []).filter(m => m?.nome && m?.img); }
    function setup() {
        if (apps) return apps;
        if (typeof firebase === "undefined" || !firebase.auth || typeof firebaseConfig === "undefined") {
            throw Error("O Firebase Authentication não foi carregado.");
        }
        const get = name => {
            try { return firebase.app(name); } catch (_) { return firebase.initializeApp(firebaseConfig, name); }
        };
        const admin = get("tournament-admin-v2"), player = get("tournament-player-v2"), probe = get("tournament-probe-v2");
        apps = { admin, player, probe };
        return apps;
    }
    const db = role => setup()[role].database();
    const auth = role => setup()[role].auth();
    const path = code => "tournamentsV2/" + code;
    const ref = (role, code, sub = "") => db(role).ref(path(code) + (sub ? "/" + sub : ""));
    const read = async (role, code, sub = "") => (await ref(role, code, sub).get()).val();
    const update = (role, changes) => db(role).ref().update(changes);
    const permission = e => /permission.?denied/i.test(String(e?.code || "") + " " + String(e?.message || ""));
    const cleanCode = raw => {
        const code = String(raw || "").trim().toLowerCase();
        Core.assert(/^[a-z2-9]{8}$/.test(code), "Informe um código de torneio de 8 caracteres.");
        return code;
    };
    async function checkRules() {
        if (!checked) checked = (async () => {
            const probe = db("probe").ref("tournamentsV2/__security_probe__/schedule");
            let readDenied = false, writeDenied = false;
            try { await probe.get(); } catch (e) { if (permission(e)) readDenied = true; else throw e; }
            try { await probe.set(true); await probe.remove(); }
            catch (e) { if (permission(e)) writeDenied = true; else throw e; }
            Core.assert(readDenied && writeDenied, "As regras de segurança dos torneios ainda não estão protegidas. Configure as regras do Firebase antes de continuar.");
            try { await db("probe").ref("tournamentsV2/__security_probe__/semifinalDraft/public").get(); }
            catch (e) {
                if (permission(e)) throw Error("Atualize as regras do Firebase em tournament-setup.html para usar as escolhas das semifinais.");
                throw e;
            }
        })().catch(e => { checked = null; throw e; });
        return checked;
    }
    async function authReady(role) {
        const a = auth(role);
        if (a._tournamentReady) return a._tournamentReady;
        a._tournamentReady = new Promise((resolve, reject) => {
            const off = a.onAuthStateChanged(user => { off(); resolve(user); }, reject);
        });
        return a._tournamentReady;
    }
    async function sessionPersistence(a, persistent = false) {
        try { await a.setPersistence(persistent ? firebase.auth.Auth.Persistence.LOCAL : firebase.auth.Auth.Persistence.SESSION); }
        catch (e) {
            if (e.code !== "auth/unsupported-persistence-type") throw e;
            try { await a.setPersistence(firebase.auth.Auth.Persistence.SESSION); }
            catch (_) { await a.setPersistence(firebase.auth.Auth.Persistence.NONE); }
        }
    }
    async function adminLogin(email, password) {
        await checkRules();
        const a = auth("admin");
        await sessionPersistence(a);
        const user = (await a.signInWithEmailAndPassword(String(email).trim(), password)).user;
        const allowed = (await db("admin").ref("tournamentAdminsV2/" + user.uid).get()).val();
        if (allowed !== true) { await a.signOut(); throw Error("Esta conta não está autorizada a administrar torneios."); }
        return user;
    }
    async function adminUser() {
        await authReady("admin");
        const user = auth("admin").currentUser;
        if (!user) return null;
        try { return (await db("admin").ref("tournamentAdminsV2/" + user.uid).get()).val() === true ? user : null; }
        catch (_) { return null; }
    }
    async function listCatalogReleases() {
        const catalog = root.CatalogReleases;
        Core.assert(catalog, "Catálogo de caixas não carregado.");
        try { return catalog.records((await db("admin").ref(catalog.path).get()).val()); }
        catch (e) {
            // Se todas as caixas já são oficiais, o painel não depende de novas regras.
            if (permission(e) && catalog.locked({}).length === 0) return catalog.records({});
            if (permission(e)) throw Error("Atualize as regras do Firebase em tournament-setup.html para liberar caixas.");
            throw e;
        }
    }
    async function releaseCatalogBox(id, map1, map2) {
        const catalog = root.CatalogReleases;
        Core.assert(catalog?.box(id) && [map1, map2].every(size => catalog.sizes.includes(size)), "Caixa ou tamanho de mapa inválido.");
        Core.assert(await adminUser(), "Entre com a conta autorizada de administrador.");
        await checkRules();
        const target = db("admin").ref(catalog.path + "/" + id);
        try {
            await target.set({ releasedAt: TIMESTAMP(), map1, map2 });
        } catch (e) {
            if (permission(e)) {
                const current = await listCatalogReleases();
                if (current[id]) return current; // Outro administrador já liberou.
                throw Error("Não foi possível liberar. Confira a autorização e publique as regras atualizadas do Firebase em tournament-setup.html.");
            }
            throw e;
        }
        return listCatalogReleases();
    }
    async function playerLogin(raw, pid, password) {
        await checkRules();
        const code = cleanCode(raw), meta = await read("player", code, "meta"), p = meta?.players?.[pid];
        Core.assert(meta?.status !== "deleted" && p && password.length >= 8, "Escolha um jogador e use uma senha de pelo menos 8 caracteres.");
        const email = pid + "." + p.generation + "." + code + "@tournament.unmatched.example";
        const a = auth("player");
        await sessionPersistence(a, true);
        const existing = await read("player", code, "members/" + pid);
        let credential;
        if (existing) credential = await a.signInWithEmailAndPassword(email, password);
        else {
            try { credential = await a.createUserWithEmailAndPassword(email, password); }
            catch (e) {
                if (e.code !== "auth/email-already-in-use") throw e;
                credential = await a.signInWithEmailAndPassword(email, password);
            }
        }
        const uid = credential.user.uid;
        if (existing === uid) return { code, pid, uid };
        if (existing) { await a.signOut(); throw Error("Este nome já está associado a outra conta."); }
        try {
            await update("player", {
                [path(code) + "/members/" + pid]: uid,
                [path(code) + "/uids/" + uid]: pid
            });
        } catch (e) {
            const bound = await read("player", code, "members/" + pid);
            if (bound !== uid) { await a.signOut(); throw e; }
        }
        return { code, pid, uid };
    }
    const deviceKey = (code, pid, generation) => "unmatched_tournament_device_" + code + "_" + pid + "_" + generation;
    function deviceRead(key) { try { return localStorage.getItem(key); } catch (_) { return null; } }
    function deviceWrite(key, value) { try { localStorage.setItem(key, value); return true; } catch (_) { return false; } }
    function deviceSecret() {
        const bytes = new Uint8Array(32); globalThis.crypto.getRandomValues(bytes);
        return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
    }
    async function deviceLogin(raw, pid) {
        const code = cleanCode(raw), meta = await read("player", code, "meta"), p = meta?.players?.[pid];
        Core.assert(p && meta.status !== "deleted", "Jogador ou torneio não encontrado.");
        const key = deviceKey(code, pid, p.generation), existing = await read("player", code, "members/" + pid);
        let secret = deviceRead(key);
        const current = await playerIdentity(code);
        if (current?.pid === pid) { deviceWrite("unmatched_tournament_active_" + code, pid); return current; }
        if (!secret && existing) throw Error("Este nome está vinculado a outro aparelho. Peça ao administrador para liberar o acesso ou use a senha antiga uma vez.");
        if (!secret) {
            secret = deviceSecret();
            Core.assert(deviceWrite(key, secret), "Ative o armazenamento do navegador para entrar sem senha.");
        }
        const identity = await playerLogin(code, pid, secret);
        deviceWrite("unmatched_tournament_active_" + code, pid);
        return identity;
    }
    async function resumePlayer(raw) {
        const code = cleanCode(raw), pid = deviceRead("unmatched_tournament_active_" + code);
        if (!pid) return null;
        const current = await playerIdentity(code);
        if (current?.pid === pid) return current;
        try { return await deviceLogin(code, pid); } catch (_) { return null; }
    }
    function forgetActive(raw) { try { localStorage.removeItem("unmatched_tournament_active_" + cleanCode(raw)); } catch (_) {} }
    function rememberPlayer(raw, pid) { deviceWrite("unmatched_tournament_active_" + cleanCode(raw), pid); }
    async function playerIdentity(raw) {
        const code = cleanCode(raw);
        await authReady("player");
        const user = auth("player").currentUser;
        if (!user) return null;
        try {
            const pid = await read("player", code, "uids/" + user.uid);
            return pid && await read("player", code, "members/" + pid) === user.uid ? { code, pid, uid: user.uid } : null;
        } catch (_) { return null; }
    }
    async function create(input, heroes) {
        await checkRules();
        const user = await adminUser(); Core.assert(user, "Entre como administrador.");
        let code, meta, reserved = false;
        for (let attempt = 0; attempt < 8 && !reserved; attempt++) {
            code = Core.code(); meta = Core.create(input, user.uid, heroes);
            meta.revision = 1;
            const tx = await ref("admin", code, "meta").transaction(old => old ? undefined : meta);
            reserved = tx.committed;
        }
        Core.assert(reserved, "Não foi possível reservar um código. Tente novamente.");
        const pools = Core.deal(meta, Object.keys(meta.players));
        try {
            await update("admin", {
                [path(code) + "/pools/1"]: pools,
                [path(code) + "/drawLog/r1v1"]: drawRecord(1, "1", pools, Object.keys(meta.players)),
                ["tournamentIndexV2/" + code]: summary(code, meta)
            });
        } catch (e) {
            await ref("admin", code, "meta").update({ status: "cancelled", revision: 2 }).catch(() => {});
            throw Error("A sala " + code.toUpperCase() + " foi reservada, mas não pôde ser preparada. Confira as regras do Firebase.");
        }
        return code;
    }
    async function createManual(input) {
        await checkRules();
        const user = await adminUser(); Core.assert(user, "Entre como administrador.");
        Core.assert(root.TournamentSummaryData, "Resumo de torneio indisponível.");
        const archived = Core.manualArchive(input, user.uid);
        // Reserva idempotente: se a publicação falhar, o mesmo código permite uma nova tentativa.
        const code = cleanCode(input.code || Core.code()), existing = await read("admin", code, "meta");
        let b;
        if (existing) {
            Core.assert(existing.ownerUid === user.uid && existing.manualArchive && existing.title === archived.title &&
                existing.date === archived.date, "Código já utilizado. Abra um novo registro.");
            b = await bundle(code);
            if (existing.status === "finished") return code;
        } else {
            const meta = { ...archived, status: "cancelled", revision: 1 };
            const tx = await ref("admin", code, "meta").transaction(old => old ? undefined : meta);
            Core.assert(tx.committed, "Código já utilizado. Abra um novo registro.");
            b = { code, meta };
        }
        const { meta, changes } = bumpMeta(b, { ...archived, status: "finished" });
        Object.assign(changes, summaryChange(meta, b));
        try { await update("admin", changes); }
        catch (e) { throw Error("Não foi possível publicar o registro " + code.toUpperCase() + ". Tente salvar novamente sem fechar o formulário. " + (e.message || "")); }
        return code;
    }
    function summary(code, meta) {
        return { code, title: meta.title, date: meta.date, mode: meta.mode, poolSize: meta.poolSize,
            ban: meta.ban, elimination: meta.elimination, status: meta.status, round: meta.round,
            ...(meta.roomCodes ? { roomCodes: meta.roomCodes } : {}) };
    }
    async function reserveCodes(b, count, requested = [], previous = []) {
        const index = (await db("admin").ref("tournamentIndexV2").get()).val() || {};
        const used = new Set([...Object.keys(b.meta.roomCodes || {}), ...Object.values(index).flatMap(t => Object.keys(t.roomCodes || {}))]);
        const result = [];
        for (let i = 0; i < count; i++) {
            const old = previous[i]?.entryCode, wanted = String(requested[i] || "").trim().toLowerCase();
            if (old && (!wanted || wanted === old)) { result.push(old); continue; }
            if (wanted) Core.assert(/^[a-z0-9]{6}$/.test(wanted), "O código da sala deve ter 6 letras ou números.");
            let found = "";
            for (let attempt = 0; attempt < 12 && !found; attempt++) {
                const code = wanted || Core.code(Core.randomInt, 6);
                const occupied = used.has(code) || (await db("admin").ref("rooms/" + code.toUpperCase()).get()).exists();
                if (!occupied) found = code;
                else if (wanted) throw Error("O código " + wanted.toUpperCase() + " já está em uso.");
            }
            Core.assert(found, "Não foi possível gerar um código de sala. Tente novamente.");
            used.add(found); result.push(found);
        }
        return result;
    }
    async function planArena(b, pairs, requested = [], previous = []) {
        const usedMaps = Object.values(b.matches || {}).map(m => m.spec?.map?.nome).filter(Boolean);
        const plans = Core.arenaPlan(pairs, arenaMaps, usedMaps);
        const codes = await reserveCodes(b, pairs.length, requested, previous);
        return plans.map((plan, i) => plan && ({ ...plan, ...(previous[i]?.first ? { first: previous[i].first } : {}),
            ...(previous[i]?.map ? { map: previous[i].map } : {}), entryCode: codes[i] }));
    }
    function roomCodes(matches) {
        return Object.fromEntries(Object.values(matches || {}).filter(m => m.spec?.entryCode).map(m => [m.spec.entryCode, true]));
    }
    async function findRoomCode(raw) {
        const code = String(raw || "").trim().toLowerCase();
        if (!/^[a-z0-9]{6}$/.test(code)) return null;
        const index = (await db("player").ref("tournamentIndexV2").get()).val() || {};
        return Object.values(index).find(t => ["setup", "running"].includes(t.status) && t.roomCodes?.[code])?.code || null;
    }
    async function bundle(raw) {
        const code = cleanCode(raw), b = await read("admin", code);
        Core.assert(b?.meta && b.meta.status !== "deleted", "Torneio não encontrado.");
        Core.assert(b.meta.ownerUid === auth("admin").currentUser?.uid, "Acesso de administrador necessário.");
        return { code, ...b };
    }
    function snapshotMatches(b) { return b.matches || {}; }
    function drawRecord(round, key, pool, ids) {
        return { round, pool: key, recordedAt: Date.now(), players: Object.fromEntries(ids.filter(id => pool?.[id])
            .map(id => [id, pool[id]])) };
    }
    function postId(code, room, n) { return "tv2_" + code + "_" + room + "_" + n; }
    function makePost(code, meta, room, record, n) {
        const spec = record.spec, r = record.results?.[n], heroes = record.sealed?.[n];
        if (!r || !heroes || ![spec.a, spec.b].every(p => heroes[p])) return null;
        const durationMs = Number.isFinite(r.durationMs) ? r.durationMs : Math.max(0, r.endedAt - (record.started?.[n] || r.endedAt));
        const names = meta.players;
        return { mode: "single", timestamp: r.endedAt, durationMs,
            tournament: { code: code.toUpperCase(), key: code, room, title: meta.title, round: spec.round, fight: String(n),
                ...(Core.feedStage(meta, spec) ? { stage: Core.feedStage(meta, spec) } : {}) },
            participants: [spec.a, spec.b].map((p, i) => ({ name: names[p].name, hero: heroes[p], colorClass: "player-" + (i + 1), won: r.winner === p })),
            combats: [{ round: 1, p1Hero: heroes[spec.a], p2Hero: heroes[spec.b], winnerName: names[r.winner].name,
                durationMs, ...(spec.map ? { mapName: spec.map.nome } : {}) }] };
    }
    function heroKey(name) { return btoa(unescape(encodeURIComponent(root.CatalogReleases?.legacyHeroName(name) ?? name))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, ""); }
    async function heroContribution(role, eventId, name, contribution) {
        const key = heroKey(name);
        await db(role).ref("heroStats/" + key).transaction(current => {
            const node = current || { name, wins: 0, losses: 0 };
            node.tournamentV2 = node.tournamentV2 || {};
            const old = node.tournamentV2[eventId] || {}, next = contribution || {};
            if (JSON.stringify(old) === JSON.stringify(next)) return;
            for (const f of ["wins", "losses"]) node[f] = Math.max(0, (Number(node[f]) || 0) + (next[f] || 0) - (old[f] || 0));
            for (const [entry, sign] of [[old, -1], [next, 1]]) {
                if (!entry.opponent) continue;
                node.vs = node.vs || {};
                const k = heroKey(entry.opponent), vs = node.vs[k] || { name: entry.opponent, wins: 0, losses: 0 };
                for (const f of ["wins", "losses"]) vs[f] = Math.max(0, (Number(vs[f]) || 0) + sign * (entry[f] || 0));
                node.vs[k] = vs;
            }
            node.name = name; node.tournamentV2[eventId] = next; return node;
        });
    }
    async function publish(role, code, meta, room, record, n, remove = false) {
        const id = postId(code, room, n), post = remove ? null : makePost(code, meta, room, record, n);
        const old = (await db(role).ref("posts/" + id).get()).val();
        const names = new Set([...(old?.participants || []).map(p => p.hero), ...(post?.participants || []).map(p => p.hero)].filter(Boolean));
        for (const name of names) {
            const p = post?.participants.find(x => x.hero === name), other = post?.participants.find(x => x.hero !== name);
            await heroContribution(role, id, name, p ? { wins: p.won ? 1 : 0, losses: p.won ? 0 : 1, opponent: other?.hero || "" } : {});
        }
        if (remove) {
            if (old) await db(role).ref("posts/" + id).remove();
        } else if (post) {
            await db(role).ref("posts/" + id).transaction(current => {
                if (current) post.comments = current.comments || null;
                return post;
            });
        }
    }
    function publicHistory(spec, st) {
        return Object.fromEntries(st.fights.map(f => [f.number, { winner: f.winner, heroA: f.heroes[spec.a],
            heroB: f.heroes[spec.b], durationMs: f.durationMs }]));
    }
    async function publishLive(role, code, spec, record) {
        const st = Core.matchState(spec, record), n = st.fightNo;
        const startedAt = st.phase === "playing" ? st.startedAt : null, picks = startedAt ? record.sealed?.[n] || {} : {};
        const payload = { state: st.phase, fightNo: n, scoreA: st.score[spec.a], scoreB: st.score[spec.b],
            startedAt, heroA: picks[spec.a] || null, heroB: picks[spec.b] || null };
        for (const [number, fight] of Object.entries(publicHistory(spec, st))) payload["history/" + number] = fight;
        await db(role).ref("tournamentLiveV2/" + code + "/" + spec.liveId).update(payload);
    }
    async function playerMatch(raw, pid, retry = 0) {
        const code = cleanCode(raw), meta = await read("player", code, "meta");
        Core.assert(meta && meta.status !== "deleted", "Torneio não encontrado.");
        const assignment = await read("player", code, "assignments/" + pid);
        if (!assignment?.room) return { code, meta, assignment, record: null };
        const room = assignment.room, prefix = "matches/" + room + "/";
        const [spec, begun, draft, started, results] = await Promise.all(
            ["spec", "begun", "draft", "started", "results"].map(s => read("player", code, prefix + s)));
        const sealed = {};
        await Promise.all(Array.from({ length: spec.mode === "bestof3" ? Math.min(3, Object.keys(results || {}).length + 1) : 1 }, async (_, i) => {
            const n = i + 1, own = await read("player", code, prefix + "sealed/" + n + "/" + pid);
            if (!own) return;
            sealed[n] = { [pid]: own };
            const other = spec.a === pid ? spec.b : spec.a;
            try {
                const theirs = await read("player", code, prefix + "sealed/" + n + "/" + other);
                if (theirs) sealed[n][other] = theirs;
            } catch (e) { if (!permission(e)) throw e; }
        }));
        const record = { spec, begun, draft: draft || {}, started: started || {}, results: results || {}, sealed };
        const st = Core.matchState(spec, record);
        if (st.phase === "starting" && meta.status === "running") {
            Core.assert(retry < 2, "Não foi possível iniciar o combate. Confira as regras do Firebase.");
            try { await ref("player", code, prefix + "started/" + st.fightNo).set(TIMESTAMP()); }
            catch (e) { if (!permission(e)) throw e; }
            return playerMatch(code, pid, retry + 1);
        }
        const ownPool = await read("player", code, "pools/" + spec.poolRound + "/" + pid).catch(e => {
            if (permission(e)) return []; throw e;
        }) || [];
        const other = spec.a === pid ? spec.b : spec.a;
        let otherPool = [];
        if (st.phase === "ban") otherPool = await read("player", code, "pools/" + spec.poolRound + "/" + other) || [];
        return { code, meta, assignment, room, record, state: st, action: Core.choices(spec, record, pid, ownPool, otherPool) };
    }
    async function playerAction(raw, pid, action, value) {
        const v = await playerMatch(raw, pid), { code, room, record } = v;
        Core.assert(room && record && v.meta.status === "running", "Nenhum confronto disponível.");
        if (value && typeof value === "object") {
            Core.assert(value.room === room && value.fightNo === v.state.fightNo && (!value.phase || value.phase === v.state.phase),
                "O confronto mudou. Atualize a tela e confirme novamente.");
            value = value.value;
        }
        const base = "matches/" + room + "/";
        if (action === "begin") {
            Core.assert(!Core.managedStarts(v.meta), "Aguarde o administrador iniciar o confronto.");
            await ref("player", code, base + "begun").set(TIMESTAMP());
        } else if (action === "choose") {
            Core.assert(v.action && v.action.heroes.includes(value), "Escolha indisponível.");
            const kind = v.action.kind;
            const sub = kind === "save" ? "draft/saves/" + pid : kind === "ban" ? "draft/bans/" + pid :
                kind === "final" ? "draft/finals/" + pid : "sealed/" + v.action.fightNo + "/" + pid;
            await ref("player", code, base + sub).set(value);
        } else if (action === "report") {
            const st = v.state;
            Core.assert(st.phase === "playing" && [record.spec.a, record.spec.b].includes(value), "Resultado indisponível.");
            await ref("player", code, base + "results/" + st.fightNo).set({ winner: value, endedAt: TIMESTAMP() });
        } else throw Error("Ação inválida.");
        const next = await playerMatch(code, pid);
        let warning = "";
        try {
            await publishLive("player", code, next.record.spec, next.record);
            for (const f of next.state.fights) await publish("player", code, next.meta, room, next.record, f.number);
        } catch (_) { warning = "O resultado foi salvo. A publicação no feed será tentada novamente ao abrir o confronto."; }
        return { ...next, warning };
    }
    function bumpMeta(b, patch = {}) {
        const meta = { ...b.meta, ...patch, revision: (b.meta.revision || 0) + 1 };
        return { meta, changes: { [path(b.code) + "/meta"]: meta, ["tournamentIndexV2/" + b.code]: summary(b.code, meta) } };
    }
    function liveSnapshot(meta, schedule, matches) {
        const live = {};
        for (const [round, pairs] of Object.entries(schedule || {})) for (const [key, p] of Object.entries(pairs)) {
            const id = p.liveId || "r" + round + key;
            if (!p.b) { live[id] = { a: p.a, round: Number(round), state: "bye", fightNo: 0, scoreA: 0, scoreB: 0 }; continue; }
            const m = matches[p.room]; if (!m?.spec) continue;
            const st = Core.matchState(m.spec, m), picks = st.phase === "playing" ? (m.sealed?.[st.fightNo] || {}) : {};
            live[id] = { a: p.a, b: p.b, round: Number(round), state: st.phase, fightNo: st.fightNo,
                ...(p.placement ? { placement: p.placement } : {}),
                ...(st.administrative ? { ...(st.winner ? { winner: st.winner } : {}), ...(st.skipped ? { skipped: true } : {}) } : {}),
                ...(m.spec.map ? { map: m.spec.map, first: m.spec.first } : {}),
                scoreA: st.score[p.a], scoreB: st.score[p.b], history: publicHistory(m.spec, st),
                startedAt: st.phase === "playing" ? st.startedAt : null, heroA: picks[p.a] || null, heroB: picks[p.b] || null };
        }
        return live;
    }
    function scheduleRound(b, meta, round, pairs, analysis, arena) {
        const code = b.code, base = path(code), schedule = {}, changes = {}, records = { ...(b.matches || {}) }, links = {}, assignments = {};
        const poolRound = Core.roundPool(meta, round), format = Core.formatFor(meta, Number(meta.semifinalRound) === round);
        pairs.forEach(([a, opponent], i) => {
            const bId = opponent || null, key = "m" + i;
            if (!bId) { schedule[key] = { a }; return; }
            const room = Core.code(Core.randomInt, 10), liveId = "r" + round + "m" + i;
            const placement = analysis?.nextStage === "final" ? Core.pairPlacement(analysis.podium, a, bId) : "";
            const spec = { a, b: bId, round, poolRound, mode: format.mode, ban: format.ban, liveId,
                ...arena[i], ...(placement ? { placement } : {}) };
            schedule[key] = { a, b: bId, room, liveId, ...(placement ? { placement } : {}) };
            changes[base + "/matches/" + room] = records[room] = { spec };
            links[liveId] = room;
            assignments[a] = { room, round, poolRound }; assignments[bId] = { room, round, poolRound };
        });
        changes[base + "/schedule"] = { ...(b.schedule || {}), [round]: schedule };
        changes[base + "/assignments"] = assignments;
        changes[base + "/liveLinks"] = links;
        changes["tournamentLiveV2/" + code] = liveSnapshot(meta, { ...(b.schedule || {}), [round]: schedule }, records);
        const prepared = Core.preparePool(meta, round, pairs.flat().filter(Boolean), b.pools, b.drawn);
        if (prepared.key !== "1" && prepared.pool) {
            changes[base + "/pools/" + prepared.key] = prepared.pool;
            if (Object.keys(prepared.flags).length) changes[base + "/drawn/" + prepared.key] = prepared.flags;
        }
        if (prepared.pool) changes[base + "/drawLog/r" + round + "v" + meta.revision] =
            drawRecord(round, prepared.key, prepared.pool, pairs.flat().filter(Boolean));
        return changes;
    }
    async function pair(raw, pairs, markedSemifinal = false, requestedCodes = []) {
        const b = await bundle(raw), analysis = Core.analyze(b.meta, b.schedule, snapshotMatches(b));
        Core.assert(b.meta.status === "setup" || (b.meta.status === "running" && analysis.complete && !analysis.finished),
            "Termine a rodada atual antes de definir a próxima.");
        Core.assert(b.meta.round === 0 || b.meta.status !== "setup", "Corrija os confrontos existentes para alterá-los.");
        Core.validatePairs(b.meta, b.meta.status === "setup" ? null : analysis, pairs);
        const round = b.meta.status === "setup" ? 1 : b.meta.round + 1;
        const semi = Core.isSemifinal(b.meta, b.meta.status === "setup" ? null : analysis, pairs, markedSemifinal);
        const podium = semi && pairs.length === 2 && pairs.every(p => p[1]);
        const { meta, changes } = bumpMeta(b, { round, ...(semi ? { semifinalRound: round, podiumRound: podium ? round + 1 : null,
            semifinalDraftVersion: podium ? 1 : null } : {}),
            ...(analysis.podium && analysis.nextStage === "final" ? { semifinalRound: analysis.podium.round, podiumRound: round } : {}),
            ...(Core.hasPlayoffs(b.meta) ? { swissPlayoffs: true } : {}) });
        const arena = await planArena(b, pairs, requestedCodes);
        meta.roomCodes = { ...(meta.roomCodes || {}), ...Object.fromEntries(arena.filter(Boolean).map(p => [p.entryCode, true])) };
        changes["tournamentIndexV2/" + b.code] = summary(b.code, meta);
        Object.assign(changes, scheduleRound(b, meta, round, pairs, analysis, arena));
        if (podium) changes[path(b.code) + "/semifinalDraft"] = Core.createSemifinalDraft(meta, b.schedule || {}, b.matches || {}, b.pools || {}, pairs.flat(), round);
        await update("admin", changes);
    }
    async function autoPair(raw) {
        const b = await bundle(raw), a = b.meta.round ? Core.analyze(b.meta, b.schedule, b.matches) : null;
        const pairs = Core.suggestPairs(b.meta, a);
        Core.assert(pairs, "Não foi possível evitar reencontros. Defina os confrontos manualmente.");
        await pair(b.code, pairs);
    }
    async function prepareArena(raw) {
        const b = await bundle(raw), matches = { ...b.matches }, changes = {};
        const needsArena = m => m.spec?.round === b.meta.round && Core.matchState(m.spec, m).phase !== "finished" &&
            (!m.spec.entryCode || !m.spec.map || !m.spec.first);
        if (!Object.values(matches).some(needsArena)) return;
        const rounds = [b.meta.round];
        for (const round of rounds) {
        const items = Object.entries(matches).filter(([, m]) => m.spec?.round === round && Core.matchState(m.spec, m).phase !== "finished");
            const pairs = items.map(([, m]) => [m.spec.a, m.spec.b]);
            const arena = await planArena({ ...b, matches }, pairs, [], items.map(([, m]) => m.spec));
            items.forEach(([id, m], i) => {
                matches[id] = { ...m, spec: { ...m.spec, ...arena[i] } };
                const spec = matches[id].spec, prefix = path(b.code) + "/matches/" + id + "/spec/";
                for (const key of ["entryCode", "first", "map"]) if (!m.spec[key]) changes[prefix + key] = spec[key];
                if (spec.liveId && spec.map) {
                    changes["tournamentLiveV2/" + b.code + "/" + spec.liveId + "/map"] = spec.map;
                    changes["tournamentLiveV2/" + b.code + "/" + spec.liveId + "/first"] = spec.first;
                }
            });
            b.meta.roomCodes = roomCodes(matches);
        }
        const c = bumpMeta(b, { roomCodes: roomCodes(matches) });
        Object.assign(changes, c.changes);
        await update("admin", changes);
    }
    async function setRoomCode(raw, room, requested) {
        Core.assert(/^[a-z0-9]{6}$/i.test(String(requested || "").trim()), "O código da sala deve ter 6 letras ou números.");
        const b = await bundle(raw), m = b.matches?.[room];
        Core.assert(m?.spec, "Confronto não encontrado.");
        const [entryCode] = await reserveCodes(b, 1, [requested], [m.spec]);
        const matches = { ...b.matches, [room]: { ...m, spec: { ...m.spec, entryCode } } };
        const c = bumpMeta(b, { roomCodes: roomCodes(matches) });
        c.changes[path(b.code) + "/matches/" + room + "/spec/entryCode"] = entryCode;
        await update("admin", c.changes);
    }
    async function semifinalView(raw, pid) {
        const code = cleanCode(raw);
        try {
            const pub = await read("player", code, "semifinalDraft/public");
            const options = pid ? await read("player", code, "semifinalDraft/options/" + pid) : null;
            return pub ? { public: pub, options: options || null } : null;
        } catch (e) {
            if (permission(e)) throw Error("Atualize as regras do Firebase para liberar a escolha das semifinais.");
            throw e;
        }
    }
    async function chooseSemifinal(raw, pid, key) {
        const code = cleanCode(raw);
        await ref("player", code, "semifinalDraft/public/picks/" + pid).set(key);
    }
    async function completeSemifinalDraft(raw, fillPending = false) {
        let b = await bundle(raw), d = b.semifinalDraft;
        Core.assert(["setup", "running"].includes(b.meta.status) && d?.public?.status === "picking", "Sorteio das semifinais indisponível.");
        if (fillPending && Core.draftTurn(d)) {
            // Transação preserva uma escolha enviada pelo jogador durante a recuperação.
            await ref("admin", b.code, "semifinalDraft/public").transaction(pub => {
                if (pub === null) return null; // força a leitura do estado remoto em um cache vazio
                if (!pub || pub.status !== "picking") return;
                const draft = { ...d, public: pub };
                let id;
                while ((id = Core.draftTurn(draft))) {
                    const options = Object.keys(Core.draftOptions(draft, id));
                    Core.pickSemifinal(draft, id, options.length ? options[Core.randomInt(options.length)] : "-");
                }
                return draft.public;
            });
            b = await bundle(raw); d = b.semifinalDraft;
        }
        if (d?.public?.status === "ready") return;
        Core.assert(["setup", "running"].includes(b.meta.status) && d?.public?.status === "picking" && !Core.draftTurn(d), "Aguarde as escolhas dos quatro jogadores.");
        const key = "sd" + d.round;
        Core.assert(!Object.values(b.matches || {}).some(m => m.spec?.poolRound === key && (m.begun || m.results)),
            "Já existem combates com este sorteio. Não será realizado um novo sorteio.");
        const pool = Core.finishSemifinalDraft(b.meta, d);
        const flags = Object.fromEntries(d.public.order.map(id => [id, true]));
        const { meta, changes } = bumpMeta(b);
        const base = path(b.code);
        changes[base + "/pools/" + key] = pool; changes[base + "/drawn/" + key] = flags;
        changes[base + "/semifinalDraft/public/status"] = "ready";
        changes[base + "/drawLog/r" + d.round + "v" + meta.revision] = drawRecord(d.round, key, pool, d.public.order);
        await update("admin", changes);
    }
    async function recoverRound(raw) {
        const b = await bundle(raw), base = path(b.code);
        Core.assert(["setup", "running"].includes(b.meta.status), "Reabra o torneio antes de reparar a rodada.");
        const { changes } = bumpMeta(b), problems = [];
        for (const [key, p] of Object.entries(b.schedule?.[b.meta.round] || {})) {
            if (!p.b) continue;
            const m = b.matches?.[p.room], spec = m?.spec;
            if (!spec?.poolRound || spec.a !== p.a || spec.b !== p.b || Number(spec.round) !== Number(b.meta.round)) {
                problems.push("Confronto " + key + " sem registro válido."); continue;
            }
            const liveId = p.liveId || spec.liveId || "r" + b.meta.round + key;
            changes[base + "/liveLinks/" + liveId] = p.room;
            for (const id of [p.a, p.b]) {
                changes[base + "/assignments/" + id] = { room: p.room, round: spec.round, poolRound: spec.poolRound };
                if (!b.pools?.[spec.poolRound]?.[id]) problems.push("Heróis indisponíveis para " + b.meta.players[id].name + ".");
                else if (String(spec.poolRound).startsWith("sd") && b.semifinalDraft?.public?.status === "ready")
                    changes[base + "/drawn/" + spec.poolRound + "/" + id] = true;
            }
        }
        changes["tournamentLiveV2/" + b.code] = liveSnapshot(b.meta, b.schedule, b.matches || {});
        await update("admin", changes);
        return problems;
    }
    async function downloadHistory(raw) {
        const b = await bundle(raw);
        return { code: b.code, title: b.meta.title, draws: b.drawLog || {},
            current: Core.heroHistory(b.meta, b.schedule, b.matches, b.pools), semifinal: b.semifinalDraft || null,
            placements: b.meta.placements || null, placementCoins: b.meta.placementCoins || [] };
    }
    async function start(raw) {
        const b = await bundle(raw);
        Core.assert(b.meta.status === "setup" && b.meta.round === 1 && b.schedule?.[1], "Defina a primeira rodada.");
        Core.assert(Object.keys(b.meta.players).every(p => {
            const assignment = b.assignments?.[p];
            return b.members?.[p] && b.drawn?.[assignment?.poolRound || "1"]?.[p];
        }), "Todos precisam entrar e sortear.");
        await update("admin", bumpMeta(b, { status: "running", startedAt: Date.now() }).changes);
    }
    async function startRound(raw, room = null) {
        const b = await bundle(raw);
        Core.assert(b.meta.status === "running", "Rodada indisponível.");
        const available = Core.startable(b.meta, b.schedule?.[b.meta.round], b.matches || {}), changes = {};
        const selected = Core.execution(b.meta) === "parallel" ? available : (room ? available.filter(p => p.room === room) : available.slice(0, 1));
        Core.assert(selected.length, "Não há confronto disponível para iniciar.");
        for (const p of selected) {
            const m = b.matches[p.room], r = m.spec.poolRound;
            Core.assert(b.drawn?.[r]?.[p.a] && b.drawn?.[r]?.[p.b], "Aguarde os jogadores sortearem.");
            changes[path(b.code) + "/matches/" + p.room + "/begun"] = TIMESTAMP();
            const st = Core.matchState(m.spec, { ...m, begun: true });
            const key = Object.keys(b.schedule?.[b.meta.round] || {}).find(k => b.schedule[b.meta.round][k].room === p.room);
            const liveId = p.liveId || "r" + b.meta.round + key;
            changes["tournamentLiveV2/" + b.code + "/" + liveId] = { a: p.a, b: p.b, round: b.meta.round,
                ...(p.placement ? { placement: p.placement } : {}), ...(m.spec.map ? { map: m.spec.map, first: m.spec.first } : {}),
                state: st.phase, fightNo: st.fightNo, scoreA: st.score[p.a], scoreB: st.score[p.b] };
        }
        Core.assert(Object.keys(changes).length, "Os confrontos já foram iniciados.");
        await update("admin", changes);
    }
    async function setSwissRounds(raw, value) {
        const b = await bundle(raw), n = Number(value);
        Core.assert(b.meta.elimination === "swiss" && ["setup", "running"].includes(b.meta.status) &&
            !b.meta.semifinalRound && Number.isInteger(n) && n >= Math.max(1, b.meta.round) && n <= Core.maxSwissRounds,
            "Informe uma quantidade de rodadas válida antes das semifinais.");
        await update("admin", bumpMeta(b, { swissRounds: n }).changes);
    }
    async function resolveMatches(raw, resolutions) {
        const b = await bundle(raw), round = Number(b.meta.round), changes = {}, matches = { ...b.matches };
        Core.assert(b.meta.status === "running" && Array.isArray(resolutions) && resolutions.length, "Nenhum confronto pendente.");
        const pairs = b.schedule?.[round] || {}, targets = [];
        for (const item of resolutions) {
            const pair = Object.entries(pairs).find(([, p]) => p.room === item.room);
            Core.assert(pair && !targets.some(t => t.room === item.room), "Confronto inválido.");
            const [key, p] = pair, record = matches[item.room], st = Core.matchState(record.spec, record);
            Core.assert(st.phase !== "finished" || st.administrative, "O confronto já terminou.");
            const skip = item.winner == null;
            Core.assert(skip ? b.meta.elimination === "swiss" && round <= Number(b.meta.swissRounds) :
                [p.a, p.b].includes(item.winner), "Escolha um vencedor para este confronto.");
            const decision = { fightNo: st.fightNo, endedAt: Date.now(), ...(skip ? { skipped: true } : { winner: item.winner }) };
            matches[item.room] = { ...record, spec: { ...record.spec, administrative: decision } };
            changes[path(b.code) + "/matches/" + item.room + "/spec/administrative"] = decision;
            targets.push({ key, p, room: item.room });
        }
        for (const { key, p } of targets) {
            const id = p.liveId || "r" + round + key;
            changes["tournamentLiveV2/" + b.code + "/" + id] = liveSnapshot(b.meta, { [round]: { [key]: p } }, matches)[id];
        }
        await update("admin", changes);
    }
    async function setExecution(raw, value) {
        const b = await bundle(raw);
        Core.assert(["parallel", "sequential"].includes(value), "Ritmo inválido.");
        const pairs = Object.values(b.schedule?.[b.meta.round] || {}).filter(p => p.room);
        Core.assert(!pairs.some(p => b.matches[p.room]?.begun && Core.matchState(b.matches[p.room].spec, b.matches[p.room]).phase !== "finished"),
            "Conclua os confrontos iniciados antes de mudar o ritmo.");
        await update("admin", bumpMeta(b, { roundExecution: value }).changes);
    }
    function findSemifinal(b) {
        if (b.meta.semifinalRound) return Number(b.meta.semifinalRound);
        const earlier = {};
        for (const [r, pairs] of Object.entries(b.schedule || {}).sort(([a], [c]) => Number(a) - Number(c))) {
            const a = Object.keys(earlier).length ? Core.analyze(b.meta, earlier, b.matches || {}) : null;
            if (Core.isSemifinal(b.meta, a, Object.values(pairs))) return Number(r);
            earlier[r] = pairs;
        }
        return null;
    }
    async function setSemifinalFormat(raw, value) {
        const b = await bundle(raw), round = findSemifinal(b);
        Core.assert(["setup", "running"].includes(b.meta.status) && Core.semifinalFormats.includes(value), "Formato inválido.");
        const pairs = Object.values(b.schedule?.[round] || {}).filter(p => p.room);
        Core.assert(!pairs.some(p => b.matches?.[p.room]?.begun), "A semifinal já começou. O formato não pode ser alterado.");
        Core.assert(Core.tournamentCapacity(b.meta.eligible.length, Object.keys(b.meta.players).length, b.meta.poolSize, 0, value, b.meta.playoffHeroMode || "inherit").valid,
            "Não há personagens suficientes para esse formato.");
        const { meta, changes } = bumpMeta(b, { semifinalFormat: value, ...(round ? { semifinalRound: round } : {}) });
        if (round && pairs.length) {
            const prepared = Core.preparePool(meta, round, pairs.flatMap(p => [p.a, p.b]), b.pools, b.drawn);
            const pools = { ...(b.pools || {}) }, drawn = { ...(b.drawn || {}) };
            if (prepared.pool) { pools[prepared.key] = prepared.pool; drawn[prepared.key] = prepared.flags; }
            if (prepared.pool) changes[path(b.code) + "/drawLog/r" + round + "v" + meta.revision] =
                drawRecord(round, prepared.key, prepared.pool, pairs.flatMap(p => [p.a, p.b]));
            const matches = { ...(b.matches || {}) }, assignments = { ...(b.assignments || {}) };
            const format = Core.formatFor(meta, true);
            for (const p of pairs) {
                const m = matches[p.room];
                matches[p.room] = { ...m, spec: { ...m.spec, mode: format.mode, ban: format.ban, poolRound: prepared.key } };
                for (const id of [p.a, p.b]) assignments[id] = { room: p.room, round, poolRound: prepared.key };
            }
            for (const [key, obj] of Object.entries({ pools, drawn, matches, assignments })) changes[path(b.code) + "/" + key] = obj;
            changes["tournamentLiveV2/" + b.code] = liveSnapshot(meta, b.schedule, matches);
        }
        await update("admin", changes);
    }
    async function setPlayoffHeroMode(raw, value) {
        const b = await bundle(raw), round = findSemifinal(b);
        Core.assert(["setup", "running"].includes(b.meta.status) && Core.playoffHeroModes.includes(value), "Sorteio inválido.");
        Core.assert(!b.meta.podiumRound || !b.schedule?.[b.meta.podiumRound], "A final e o 3º lugar já foram definidos.");
        Core.assert(!round || !b.schedule?.[round + 1], "A final já foi definida.");
        Core.assert(Core.tournamentCapacity(b.meta.eligible.length, Object.keys(b.meta.players).length, b.meta.poolSize, 0,
            b.meta.semifinalFormat || "inherit", value).valid, "Não há personagens suficientes para esse sorteio.");
        const patch = { playoffHeroMode: value }, next = { ...b.meta, ...patch };
        const oldSize = Core.formatFor(b.meta, true).poolSize, newSize = Core.formatFor(next, true).poolSize;
        if (round && oldSize !== newSize) {
            const pairs = Object.values(b.schedule?.[round] || {}).filter(p => p.room);
            Core.assert(!pairs.some(p => b.matches?.[p.room]?.begun), "A semifinal já começou com outra quantidade de personagens.");
            const { meta, changes } = bumpMeta(b, { ...patch, semifinalRound: round });
            const prepared = Core.preparePool(meta, round, pairs.flatMap(p => [p.a, p.b]), b.pools, b.drawn);
            const pools = { ...(b.pools || {}), [prepared.key]: prepared.pool };
            const drawn = { ...(b.drawn || {}), [prepared.key]: prepared.flags };
            if (prepared.pool) changes[path(b.code) + "/drawLog/r" + round + "v" + meta.revision] =
                drawRecord(round, prepared.key, prepared.pool, pairs.flatMap(p => [p.a, p.b]));
            const matches = { ...(b.matches || {}) }, assignments = { ...(b.assignments || {}) };
            for (const p of pairs) {
                const m = matches[p.room];
                matches[p.room] = { ...m, spec: { ...m.spec, poolRound: prepared.key } };
                for (const id of [p.a, p.b]) assignments[id] = { room: p.room, round, poolRound: prepared.key };
            }
            for (const [key, obj] of Object.entries({ pools, drawn, matches, assignments })) changes[path(b.code) + "/" + key] = obj;
            changes["tournamentLiveV2/" + b.code] = liveSnapshot(meta, b.schedule, matches);
            await update("admin", changes);
        } else await update("admin", bumpMeta(b, patch).changes);
    }
    function summaryChange(meta, b) {
        if (meta.summaryVersion !== 1 || !root.TournamentSummaryData) return {};
        const post = root.TournamentSummaryData.build(b.code, meta, b.schedule, b.matches, Core);
        return { ["posts/" + root.TournamentSummaryData.postId(b.code)]: post };
    }
    async function finish(raw) {
        const b = await bundle(raw), a = Core.analyze(b.meta, b.schedule, snapshotMatches(b));
        Core.assert(b.meta.status === "running" && a.finished, "O torneio ainda tem confrontos pendentes.");
        const result = a.placements ? { placements: a.placements } : Core.finalPlacements(b.meta, b.schedule, b.matches);
        const { meta, changes } = bumpMeta(b, { status: "finished", finishedAt: b.meta.finishedAt || Date.now(),
            champions: [result.placements.first], placements: result.placements,
            ...(result.coins ? { placementCoins: result.coins } : {}) });
        Object.assign(changes, summaryChange(meta, b));
        await update("admin", changes);
    }
    async function finishManual(raw, placements, resolutions = []) {
        let b = await bundle(raw);
        Core.assert(["setup", "running", "cancelled"].includes(b.meta.status) || (b.meta.status === "finished" && b.meta.manualFinish),
            "Este torneio já foi concluído normalmente.");
        Core.assert(root.TournamentSummaryData, "Resumo de torneio indisponível.");
        const result = Core.manualPlacements(b.meta, placements);
        Core.assert(Array.isArray(resolutions) && new Set(resolutions.map(x => x.room)).size === resolutions.length &&
            resolutions.every(x => { const m = b.matches?.[x.room]; return m?.spec && [m.spec.a, m.spec.b].includes(x.winner) &&
                Core.matchState(m.spec, m).phase !== "finished"; }), "Atualize os confrontos pendentes e tente novamente.");
        // Primeiro bloqueia novos resultados de jogadores; depois lê o histórico definitivo.
        // Se a publicação falhar, o torneio fica cancelado e pode ser reaberto, sem perder dados.
        if (b.meta.status === "running") {
            await update("admin", bumpMeta(b, { status: "cancelled" }).changes);
            b = await bundle(raw);
        }
        const { meta, changes } = bumpMeta(b, { status: "finished", summaryVersion: 1,
            finishedAt: b.meta.finishedAt || Date.now(), champions: [result.first], placements: result,
            manualFinish: true, placementCoins: null });
        const matches = { ...(b.matches || {}) }, rooms = new Set();
        for (const item of resolutions) {
            const record = matches[item.room], spec = record?.spec;
            Core.assert(spec && !rooms.has(item.room) && [spec.a, spec.b].includes(item.winner),
                "Escolha um vencedor válido para cada confronto.");
            const st = Core.matchState(spec, record);
            Core.assert(st.phase !== "finished", "Um confronto já foi concluído. Atualize os dados antes de encerrar.");
            rooms.add(item.room);
            const decision = { fightNo: st.fightNo, endedAt: Date.now(), winner: item.winner };
            matches[item.room] = { ...record, spec: { ...spec, administrative: decision } };
            changes[path(b.code) + "/matches/" + item.room + "/spec/administrative"] = decision;
        }
        if (rooms.size) changes["tournamentLiveV2/" + b.code] = liveSnapshot(meta, b.schedule, matches);
        Object.assign(changes, summaryChange(meta, { ...b, matches }));
        await update("admin", changes);
    }
    async function status(raw, next) {
        const b = await bundle(raw);
        Core.assert((next === "cancelled" && ["setup", "running"].includes(b.meta.status)) ||
            (next === "reopen" && b.meta.status === "cancelled"), "Alteração de estado inválida.");
        await update("admin", bumpMeta(b, { status: next === "reopen" ? (b.meta.startedAt ? "running" : "setup") : "cancelled" }).changes);
    }
    async function destroy(raw, email, password) {
        const code = cleanCode(raw);
        await checkRules();
        Core.assert(String(email || "").trim() && password, "Informe o e-mail e a senha do administrador.");
        const a = auth("probe");
        await a.setPersistence(firebase.auth.Auth.Persistence.NONE);
        try {
            const user = (await a.signInWithEmailAndPassword(String(email).trim(), password)).user;
            const database = db("probe");
            const allowed = (await database.ref("tournamentAdminsV2/" + user.uid).get()).val();
            Core.assert(allowed === true, "Esta conta não está autorizada a administrar torneios.");
            const meta = (await database.ref(path(code) + "/meta").get()).val();
            Core.assert(meta && ["setup", "running"].includes(meta.status), "O torneio não está mais aberto.");
            Core.assert(meta.ownerUid === user.uid, "Use a conta administradora que criou este torneio.");
            // Mantém os dados mínimos de autoria exigidos pelas regras dos resultados já publicados.
            const marker = { ownerUid: meta.ownerUid, revision: meta.revision + 1, players: meta.players, status: "deleted" };
            await database.ref().update({ [path(code)]: { meta: marker }, ["tournamentIndexV2/" + code]: null,
                ["tournamentLiveV2/" + code]: null });
        } finally { await a.signOut().catch(() => {}); }
    }
    async function resetPassword(raw, pid) {
        const b = await bundle(raw), p = b.meta.players[pid];
        Core.assert(p, "Jogador não encontrado.");
        const players = { ...b.meta.players, [pid]: { ...p, generation: String(Number(p.generation) + 1) } };
        const { changes } = bumpMeta(b, { players }), base = path(b.code), uid = b.members?.[pid];
        changes[base + "/members/" + pid] = null;
        if (uid) changes[base + "/uids/" + uid] = null;
        // A troca de aparelho não desfaz sorteios já revelados (inclusive o draft das semifinais).
        await update("admin", changes);
    }
    async function rename(raw, pid, name) {
        const b = await bundle(raw), p = b.meta.players[pid], clean = String(name || "").trim().replace(/\s+/g, " ");
        Core.assert(p && clean && clean.length <= 40 && !/[<>\u0000-\u001f]/.test(clean) &&
            !Object.entries(b.meta.players).some(([id, x]) => id !== pid && Core.norm(x.name) === Core.norm(clean)), "Nome inválido ou repetido.");
        const players = { ...b.meta.players, [pid]: { ...p, name: clean } };
        const { meta, changes } = bumpMeta(b, { players });
        await update("admin", changes);
        await republish(b.code, { ...b, meta });
    }
    async function republish(raw, supplied) {
        const b = supplied || await bundle(raw);
        if (b.meta.status === "finished") {
            const changes = summaryChange(b.meta, b);
            if (Object.keys(changes).length) await update("admin", changes);
        }
        for (const [room, record] of Object.entries(b.matches || {})) {
            const st = Core.matchState(record.spec, record);
            for (const f of st.fights) await publish("admin", b.code, b.meta, room, record, f.number);
        }
    }
    async function removeResults(b, rooms) {
        for (const [room, record] of rooms) {
            for (const f of Core.matchState(record.spec, record).fights)
                await publish("admin", b.code, b.meta, room, record, f.number, true);
        }
    }
    function trimBundle(b, round) {
        const schedule = {}, matches = {}, pools = {}, drawn = {};
        for (const [r, pairs] of Object.entries(b.schedule || {})) if (Number(r) < round) {
            schedule[r] = pairs;
            for (const p of Object.values(pairs)) if (p.room && b.matches?.[p.room]) matches[p.room] = b.matches[p.room];
        }
        for (const [r, pool] of Object.entries(b.pools || {})) if (Core.poolNumber(r) <= round) pools[r] = pool;
        for (const [r, set] of Object.entries(b.drawn || {})) if (Core.poolNumber(r) <= round) drawn[r] = set;
        return { schedule, matches, pools, drawn };
    }
    function roomsFrom(b, round) {
        return Object.entries(b.schedule || {}).filter(([r]) => Number(r) >= round).flatMap(([, pairs]) =>
            Object.values(pairs).filter(p => p.room && b.matches?.[p.room]).map(p => [p.room, b.matches[p.room]]));
    }
    async function correctPairs(raw, round, pairs, markedSemifinal = false, requestedCodes = []) {
        const b = await bundle(raw);
        Core.assert(!(b.meta.status === "finished" && b.meta.manualFinish), "O histórico deste torneio foi encerrado manualmente.");
        Core.assert(Number.isInteger(round) && round >= 1 && round <= b.meta.round, "Rodada inválida.");
        const t = trimBundle(b, round), prior = Core.analyze(b.meta, t.schedule, t.matches);
        Core.assert(round === 1 || prior.complete, "A rodada anterior está incompleta.");
        Core.validatePairs(b.meta, round === 1 ? null : prior, pairs);
        const semi = Core.isSemifinal(b.meta, round === 1 ? null : prior, pairs, markedSemifinal);
        const semiRound = semi ? round : (prior.nextStage === "final" && prior.podium ? prior.podium.round :
            (Number(b.meta.semifinalRound) < round ? b.meta.semifinalRound : null));
        const podiumRound = semi ? (pairs.length === 2 && pairs.every(p => p[1]) ? round + 1 : null)
            : prior.podium && prior.nextStage === "final" ? round : (Number(b.meta.podiumRound) <= round ? b.meta.podiumRound : null);
        const newDraft = semi && !!podiumRound;
        const draftVersion = newDraft ? 1 : (semiRound && semiRound < round ? b.meta.semifinalDraftVersion || null : null);
        const nextMeta = { ...b.meta, semifinalRound: semiRound, podiumRound, semifinalDraftVersion: draftVersion }, poolRound = Core.roundPool(nextMeta, round);
        const format = Core.formatFor(nextMeta, semi);
        const oldPairs = b.schedule[round] || {}, nextPairs = {}, assignments = {}, links = {}, live = {}, removed = [];
        const previous = pairs.map(([a, q], i) => {
            const old = oldPairs["m" + i];
            return old?.a === a && old?.b === q ? b.matches?.[old.room]?.spec : null;
        });
        const arena = await planArena(b, pairs, requestedCodes, previous);
        for (const [key, old] of Object.entries(oldPairs)) {
            if (!old.room) continue;
            const next = pairs[Number(key.slice(1))];
            const spec = b.matches[old.room]?.spec;
            if (newDraft || !next || old.a !== next[0] || old.b !== next[1] || spec?.mode !== format.mode ||
                spec?.ban !== format.ban || spec?.poolRound !== poolRound) removed.push([old.room, b.matches[old.room]]);
        }
        await removeResults(b, [...removed.filter(([, m]) => m), ...roomsFrom(b, round + 1)]);
        const { meta, changes } = bumpMeta(b, { round, semifinalRound: semiRound, podiumRound, semifinalDraftVersion: draftVersion,
            status: b.meta.startedAt ? "running" : "setup", champions: null, placements: null, placementCoins: null, finishedAt: null });
        if (b.meta.summaryVersion === 1) changes["posts/" + root.TournamentSummaryData.postId(b.code)] = null;
        pairs.forEach(([a, other], i) => {
            const key = "m" + i, old = oldPairs[key];
            if (!other) { nextPairs[key] = { a }; return; }
            const room = old?.room || Core.code(Core.randomInt, 10), liveId = "r" + round + "m" + i;
            const placement = prior.nextStage === "final" ? Core.pairPlacement(prior.podium, a, other) : "";
            const oldSpec = b.matches?.[room]?.spec;
            const unchanged = !newDraft && old?.a === a && old?.b === other && oldSpec && oldSpec.mode === format.mode &&
                oldSpec.ban === format.ban && oldSpec.poolRound === poolRound;
            const record = unchanged ? { ...b.matches[room], spec: { ...oldSpec, ...arena[i] } } : { spec: { a, b: other, round, poolRound,
                mode: format.mode, ban: format.ban, liveId, ...arena[i], ...(placement ? { placement } : {}) } };
            if (unchanged && placement) record.spec = { ...record.spec, placement };
            t.matches[room] = record;
            nextPairs[key] = { a, b: other, room, liveId, ...(placement ? { placement } : {}) };
            assignments[a] = { room, round, poolRound }; assignments[other] = { room, round, poolRound }; links[liveId] = room;
            const st = Core.matchState(record.spec, record), picks = st.startedAt ? record.sealed?.[st.fightNo] || {} : {};
            live[liveId] = { a, b: other, round, state: st.phase, fightNo: st.fightNo, history: publicHistory(record.spec, st),
                ...(record.spec.map ? { map: record.spec.map, first: record.spec.first } : {}),
                scoreA: st.score[a], scoreB: st.score[other], startedAt: st.startedAt || null,
                heroA: picks[a] || null, heroB: picks[other] || null };
        });
        const prepared = Core.preparePool(meta, round, pairs.flat().filter(Boolean), t.pools, t.drawn);
        if (newDraft) {
            delete t.pools[prepared.key]; delete t.drawn[prepared.key];
            changes[path(b.code) + "/semifinalDraft"] = Core.createSemifinalDraft(meta, t.schedule, t.matches, t.pools, pairs.flat(), round);
        } else if (prepared.key !== "1" && prepared.pool) { t.pools[prepared.key] = prepared.pool; t.drawn[prepared.key] = prepared.flags; }
        if (prepared.pool) changes[path(b.code) + "/drawLog/r" + round + "v" + meta.revision] =
            drawRecord(round, prepared.key, prepared.pool, pairs.flat().filter(Boolean));
        if (!semiRound || semiRound > round) changes[path(b.code) + "/semifinalDraft"] = null;
        t.schedule[round] = nextPairs;
        meta.roomCodes = roomCodes(t.matches);
        changes["tournamentIndexV2/" + b.code] = summary(b.code, meta);
        for (const k of ["schedule", "matches", "pools", "drawn"]) changes[path(b.code) + "/" + k] = t[k];
        changes[path(b.code) + "/assignments"] = assignments; changes[path(b.code) + "/liveLinks"] = links;
        changes["tournamentLiveV2/" + b.code] = liveSnapshot(meta, t.schedule, t.matches);
        await update("admin", changes);
    }
    async function correctResult(raw, room, number, winner, durationMs) {
        const b = await bundle(raw), record = b.matches?.[room], old = record?.results?.[number];
        Core.assert(record && old && [record.spec.a, record.spec.b].includes(winner) &&
            Number.isSafeInteger(durationMs) && durationMs >= 0 && durationMs <= 604800000, "Resultado inválido.");
        Core.assert(!(b.meta.status === "finished" && b.meta.manualFinish), "O histórico deste torneio foi encerrado manualmente.");
        const round = record.spec.round, changed = old.winner !== winner;
        if (changed) {
            await removeResults(b, roomsFrom(b, round + 1));
            for (let n = number + 1; n <= 3; n++) if (record.results?.[n])
                await publish("admin", b.code, b.meta, room, record, n, true);
        }
        const updated = structuredClone(record);
        updated.results[number] = { ...old, winner, durationMs };
        if (changed && updated.spec.administrative) delete updated.spec.administrative;
        if (changed) for (let n = number + 1; n <= 3; n++) {
            delete updated.results?.[n]; delete updated.started?.[n]; delete updated.sealed?.[n];
        }
        let changes;
        if (changed) {
            const t = trimBundle(b, round + 1);
            t.matches[room] = updated;
            const c = bumpMeta(b, { status: "running", round, champions: null, placements: null, placementCoins: null, finishedAt: null,
                roomCodes: roomCodes(t.matches),
                ...(Number(b.meta.semifinalRound) > round ? { semifinalRound: null, podiumRound: null, semifinalDraftVersion: null } : {}) });
            changes = c.changes;
            if (b.meta.summaryVersion === 1) changes["posts/" + root.TournamentSummaryData.postId(b.code)] = null;
            if (Number(b.meta.semifinalRound) > round) changes[path(b.code) + "/semifinalDraft"] = null;
            for (const k of ["schedule", "matches", "pools", "drawn"]) changes[path(b.code) + "/" + k] = t[k];
            const assignments = {}, links = {}, live = {};
            for (const p of Object.values(t.schedule[round] || {})) if (p.room) {
                assignments[p.a] = { room: p.room, round, poolRound: t.matches[p.room].spec.poolRound };
                assignments[p.b] = { room: p.room, round, poolRound: t.matches[p.room].spec.poolRound };
                links[p.liveId] = p.room;
                const m = t.matches[p.room], st = Core.matchState(m.spec, m);
                live[p.liveId] = { a: p.a, b: p.b, round, state: st.phase, fightNo: st.fightNo, history: publicHistory(m.spec, st),
                    scoreA: st.score[p.a], scoreB: st.score[p.b] };
            }
            changes[path(b.code) + "/assignments"] = assignments; changes[path(b.code) + "/liveLinks"] = links;
            changes["tournamentLiveV2/" + b.code] = liveSnapshot(c.meta, t.schedule, t.matches);
        } else changes = { [path(b.code) + "/matches/" + room + "/results/" + number]: updated.results[number],
            ["tournamentLiveV2/" + b.code]: liveSnapshot(b.meta, b.schedule, { ...b.matches, [room]: updated }) };
        if (!changed && b.meta.status === "finished") Object.assign(changes, summaryChange(b.meta,
            { ...b, matches: { ...b.matches, [room]: updated } }));
        await update("admin", changes);
        await publish("admin", b.code, b.meta, room, updated, number);
        if (round === b.meta.round) await publishLive("admin", b.code, updated.spec, updated);
    }
    async function openPlayer(raw, pid, retryPublication = false) {
        const v = await playerMatch(raw, pid);
        if (v.record && retryPublication && v.meta.status !== "finished" && v.meta.status !== "cancelled") {
            try {
                await publishLive("player", v.code, v.record.spec, v.record);
                for (const f of v.state.fights) await publish("player", v.code, v.meta, v.room, v.record, f.number);
            } catch (_) { v.warning = "A publicação no feed está pendente. Avise o administrador."; }
        }
        return v;
    }
    async function draw(raw, pid, round) {
        const code = cleanCode(raw);
        if (String(round).startsWith("sf")) {
            const meta = await read("player", code, "meta");
            if (meta.heroMode === "fixed" && !await read("player", code, "drawn/1/" + pid)) {
                await update("player", { [path(code) + "/drawn/1/" + pid]: true, [path(code) + "/drawn/" + round + "/" + pid]: true });
                return;
            }
        }
        await ref("player", code, "drawn/" + round + "/" + pid).set(true);
    }
    function watch(raw, options, changed, connection, failed) {
        const code = cleanCode(raw), role = options.admin ? "admin" : "player", unsub = [];
        function listen(r, cb) {
            r.on("value", cb, failed); unsub.push(() => r.off("value", cb));
        }
        if (options.admin) listen(ref(role, code), changed);
        else {
            for (const sub of ["meta", "members", "drawn", "semifinalDraft/public"]) listen(ref(role, code, sub), changed);
            listen(db(role).ref("tournamentLiveV2/" + code), changed);
            if (options.pid) listen(ref(role, code, "assignments/" + options.pid), changed);
            if (options.room && options.pid) {
                const base = "matches/" + options.room + "/";
                for (const sub of ["draft", "started", "results", ...[1, 2, 3].map(n => "sealed/" + n + "/" + options.pid)])
                    listen(ref(role, code, base + sub), changed);
            }
        }
        listen(db(role).ref(".info/connected"), snap => connection(!!snap.val()));
        return () => unsub.forEach(off => off());
    }
    function watchLive(changed, failed) {
        const index = db("player").ref("tournamentIndexV2"), listeners = new Map();
        const onIndex = snap => {
            const entries = Object.values(snap.val() || {}).filter(t => ["setup", "running"].includes(t.status));
            const active = new Set(entries.map(t => t.code));
            for (const [code, off] of listeners) if (!active.has(code)) { off(); listeners.delete(code); }
            for (const code of active) if (!listeners.has(code)) {
                const r = db("player").ref("tournamentLiveV2/" + code), cb = () => changed();
                r.on("value", cb, failed); listeners.set(code, () => r.off("value", cb));
            }
            changed();
        };
        index.on("value", onIndex, failed);
        return () => { index.off("value", onIndex); listeners.forEach(off => off()); };
    }
    root.TournamentFirebase = { configureMaps, cleanCode, checkRules, adminLogin, adminUser, listCatalogReleases, releaseCatalogBox, playerLogin, playerIdentity,
        deviceLogin, resumePlayer, forgetActive, rememberPlayer, findRoomCode, watch, watchLive, create, createManual, read, autoPair, prepareArena, setRoomCode,
        bundle, summary, pair, start, startRound, setExecution, setSwissRounds, resolveMatches, setSemifinalFormat, setPlayoffHeroMode, semifinalView, chooseSemifinal, completeSemifinalDraft, recoverRound, downloadHistory, finish, finishManual, status, destroy, resetPassword, rename, republish, correctPairs, correctResult,
        syncLive: async raw => { const b = await bundle(raw); await update("admin", { ["tournamentLiveV2/" + b.code]: liveSnapshot(b.meta, b.schedule, b.matches || {}) }); },
        openPlayer, playerAction, draw,
        adminLogout: () => auth("admin").signOut(), playerLogout: () => auth("player").signOut(),
        liveMatches: async raw => (await db("player").ref("tournamentLiveV2/" + cleanCode(raw)).get()).val() || {},
        list: async () => { await checkRules(); return (await db("player").ref("tournamentIndexV2").get()).val() || {}; },
        live: async raw => { const code = cleanCode(raw); const [meta, live] = await Promise.all([
            root.TournamentFirebase.meta(code), db("player").ref("tournamentLiveV2/" + code).get()]);
            return { meta, matches: live.val() || {} }; },
        meta: async raw => { const meta = await read("player", cleanCode(raw), "meta"); return meta?.status === "deleted" ? null : meta; },
        members: async raw => await read("player", cleanCode(raw), "members") || {},
        drawn: async raw => await read("player", cleanCode(raw), "drawn") || {}
    };
})(typeof globalThis !== "undefined" ? globalThis : this);
