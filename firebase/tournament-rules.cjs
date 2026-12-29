// Gera o trecho a incorporar nas regras existentes do Realtime Database.
// Execute: node tournament-rules.cjs > firebase-tournament-rules.fragment.json
"use strict";
function build() {
    const child = (p, key) => p + ".child(" + key + ")";
    const lit = s => "'" + s + "'";
    const at = (p, ...keys) => keys.reduce((a, k) => child(a, lit(k)), p);
    const val = p => p + ".val()", exists = p => p + ".exists()";
    const and = (...a) => "(" + a.join(" && ") + ")", or = (...a) => "(" + a.join(" || ") + ")";
    const eq = (a, b) => a + " === " + b, not = a => "!(" + a + ")";
    const auth = "auth != null", base = child(at("root", "tournamentsV2"), "$code");
    const meta = at(base, "meta"), owner = and(auth, eq(val(at(meta, "ownerUid")), "auth.uid"));
    const admin = and(auth, eq(val(child(at("root", "tournamentAdminsV2"), "auth.uid")), "true"));
    const member = pid => and(auth, eq(val(child(at(base, "members"), pid)), "auth.uid"));
    const match = child(at(base, "matches"), "$room"), ms = at(match, "spec");
    const a = val(at(ms, "a")), b = val(at(ms, "b"));
    const side = or(member(a), member(b));
    const running = eq(val(at(meta, "status")), lit("running"));
    const poolRound = val(at(ms, "poolRound"));
    const pool = pid => child(child(at(base, "pools"), poolRound), pid);
    const poolHas = (pid, value) => or(...[0, 1, 2, 3].map(i => eq(val(at(pool(pid), String(i))), value)));
    const drawn = pid => eq(val(child(child(at(base, "drawn"), poolRound), pid)), "true");
    const bothDrawn = and(drawn(a), drawn(b));
    const begun = exists(at(match, "begun"));
    const draft = at(match, "draft");
    const ownSide = and(side, or(eq(a, "$pid"), eq(b, "$pid")), member("$pid"));
    const otherBranch = fn => or(and(eq(a, "$pid"), fn(b)), and(eq(b, "$pid"), fn(a)));
    const bothAt = path => and(exists(child(path, a)), exists(child(path, b)));
    const saves = at(draft, "saves"), bans = at(draft, "bans"), finals = at(draft, "finals");
    const ban = eq(val(at(ms, "ban")), "true"), best = eq(val(at(ms, "mode")), lit("bestof3"));
    const result = n => child(at(match, "results"), n);
    const sealed = (n, pid) => child(child(at(match, "sealed"), n), pid);
    const started = n => child(at(match, "started"), n);
    const fightAllowed = or(
        eq("$fight", lit("1")),
        and(best, eq("$fight", lit("2")), exists(result(lit("1")))),
        and(best, eq("$fight", lit("3")), exists(result(lit("1"))), exists(result(lit("2"))),
            val(at(result(lit("1")), "winner")) + " !== " + val(at(result(lit("2")), "winner")))
    );
    const bothSealed = n => and(exists(sealed(n, a)), exists(sealed(n, b)));
    const draftReady = or(not(ban), and(bothAt(saves), bothAt(bans), or(not(best), bothAt(finals))));
    const notWonBefore = and(...["1", "2"].map(n => or(
        val(at(result(lit(n)), "winner")) + " !== $pid",
        val(sealed(lit(n), "$pid")) + " !== newData.val()"
    )));
    const ownChoice = and(poolHas("$pid", "newData.val()"), or(not(ban),
        otherBranch(other => and(val(child(bans, other)) + " !== newData.val()",
            or(not(best), eq(val(child(saves, "$pid")), "newData.val()"), eq(val(child(finals, "$pid")), "newData.val()"))))));
    const claimEmail = pid => eq("auth.token.email",
        "(" + pid + " + '.' + " + val(child(child(at(meta, "players"), pid), lit("generation"))) +
        " + '.' + $code + '@tournament.unmatched.example')");
    const claim = pid => and(auth, exists(child(at(meta, "players"), pid)), claimEmail(pid));
    const viewer = val(child(at(base, "uids"), "auth.uid"));
    const assignment = child(at(base, "assignments"), viewer);
    const assignedMatch = child(at(base, "matches"), val(at(assignment, "room")));
    const assignedSpec = at(assignedMatch, "spec");
    const assignedSaves = at(assignedMatch, "draft", "saves");
    const opponentPoolRead = and(auth, exists(child(at(base, "uids"), "auth.uid")), exists(assignment),
        eq(val(at(assignedSpec, "poolRound")), "$round"),
        eq(val(at(assignedSpec, "ban")), "true"),
        or(eq(val(at(assignedSpec, "a")), viewer), eq(val(at(assignedSpec, "b")), viewer)),
        or(eq(val(at(assignedSpec, "a")), "$pid"), eq(val(at(assignedSpec, "b")), "$pid")),
        viewer + " !== $pid", exists(child(assignedSaves, viewer)), exists(child(assignedSaves, "$pid")));
    const ownPoolRead = and(member("$pid"), eq(val(child(child(at(base, "drawn"), "$round"), "$pid")), "true"));
    const immutable = cond => and(cond, not("data.exists()"), "newData.exists()");
    const timeWrite = cond => immutable(and(cond, "newData.isNumber()", "newData.val() <= now", "newData.val() >= now - 60000"));
    const liveRoom = child(at(base, "matches"), val(child(at(base, "liveLinks"), "$liveId")));
    const liveSpec = at(liveRoom, "spec");
    const liveSide = and(auth, exists(child(at(base, "liveLinks"), "$liveId")),
        or(member(val(at(liveSpec, "a"))), member(val(at(liveSpec, "b")))));
    const liveFight = "(" + val(at("newData.parent()", "fightNo")) + " + '')";
    const liveHero = sideKey => and(liveSide, "newData.isString()",
        exists(child(at(liveRoom, "started"), liveFight)),
        eq("newData.val()", val(child(child(at(liveRoom, "sealed"), liveFight), val(at(liveSpec, sideKey))))));
    const scoreValid = sideKey => {
        const pid = val(at(liveSpec, sideKey));
        const wins = [1, 2, 3].map(n => eq(val(at(child(at(liveRoom, "results"), lit(String(n))), "winner")), pid));
        const count = n => or(...Array.from({ length: 8 }, (_, i) => i)
            .filter(i => [0, 1, 2].filter(j => i & (1 << j)).length === n)
            .map(i => and(...wins.map((w, j) => i & (1 << j) ? w : not(w)))));
        return or(...[0, 1, 2].map(n => and(eq("newData.val()", String(n)), count(n))));
    };
    const fields = {
        state: "newData.isString() && newData.val().matches(/^(ready|save|ban|final|choose|starting|playing|finished)$/)",
        fightNo: "newData.isNumber() && newData.val() >= 1 && newData.val() <= 3",
        scoreA: scoreValid("a"), scoreB: scoreValid("b"),
        startedAt: and("newData.isNumber()", eq("newData.val()", val(child(at(liveRoom, "started"), liveFight)))),
        heroA: liveHero("a"), heroB: liveHero("b")
    };
    const liveFields = Object.fromEntries(Object.entries(fields).map(([k, check]) =>
        [k, { ".write": liveSide, ".validate": or(owner, check) }]));
    const liveResult = child(at(liveRoom, "results"), "$fight");
    const livePicks = child(at(liveRoom, "sealed"), "$fight");
    const liveDuration = or(eq(val(at("newData", "durationMs")), val(at(liveResult, "durationMs"))),
        and(not(exists(at(liveResult, "durationMs"))), eq(val(at("newData", "durationMs")),
            "(" + val(at(liveResult, "endedAt")) + " - " + val(child(at(liveRoom, "started"), "$fight")) + ")")));
    liveFields.history = { "$fight": { ".write": and(liveSide, "newData.exists()", "$fight.matches(/^[123]$/)"),
        ".validate": or(owner, and("newData.hasChildren(['winner','heroA','heroB','durationMs'])", exists(liveResult),
            eq(val(at("newData", "winner")), val(at(liveResult, "winner"))),
            eq(val(at("newData", "heroA")), val(child(livePicks, val(at(liveSpec, "a"))))),
            eq(val(at("newData", "heroB")), val(child(livePicks, val(at(liveSpec, "b"))))), liveDuration)),
        "$other": { ".validate": "($other === 'winner' || $other === 'heroA' || $other === 'heroB' || $other === 'durationMs')" } } };
    const resultWinner = val(at("newData", "winner"));
    const resultWrite = immutable(and(side, running, fightAllowed, exists(started("$fight")), bothSealed("$fight"),
        or(eq(resultWinner, a), eq(resultWinner, b))));
    const validResult = and("newData.hasChildren(['winner','endedAt'])", or(eq(resultWinner, a), eq(resultWinner, b)),
        "newData.child('endedAt').isNumber()");
    const tournament = at("newData", "tournament"), postCode = val(at(tournament, "key"));
    const postRoom = val(at(tournament, "room")), postFight = val(at(tournament, "fight"));
    const postBase = child(at("root", "tournamentsV2"), postCode);
    const postMatch = child(at(postBase, "matches"), postRoom), ps = at(postMatch, "spec");
    const pa = val(at(ps, "a")), pb = val(at(ps, "b"));
    const pr = child(at(postMatch, "results"), postFight), pw = val(at(pr, "winner"));
    const ph = pid => val(child(child(at(postMatch, "sealed"), postFight), pid));
    const pn = pid => val(at(child(at(postBase, "meta", "players"), pid), "name"));
    const postMember = pid => and(auth, eq(val(child(at(postBase, "members"), pid)), "auth.uid"));
    const postOwner = and(auth, eq(val(at(postBase, "meta", "ownerUid")), "auth.uid"));
    const postCheck = and(auth, "newData.child('tournament/key').isString()", "newData.child('tournament/room').isString()",
        "newData.child('tournament/fight').isString()", exists(pr), exists(ps),
        or(postMember(pa), postMember(pb), postOwner),
        eq("$postId", "('tv2_' + " + postCode + " + '_' + " + postRoom + " + '_' + " + postFight + ")"),
        eq(val(at("newData", "mode")), lit("single")),
        eq(val(at("newData", "timestamp")), val(at(pr, "endedAt"))),
        "newData.child('participants/0').exists()", "newData.child('participants/1').exists()",
        not("newData.child('participants/2').exists()"), not("newData.child('combats/1').exists()"),
        eq(val(at("newData", "tournament", "title")), val(at(postBase, "meta", "title"))),
        or(and(exists(at(pr, "durationMs")), eq(val(at("newData", "durationMs")), val(at(pr, "durationMs")))),
            and(not(exists(at(pr, "durationMs"))), eq(val(at("newData", "durationMs")),
                "(" + val(at(pr, "endedAt")) + " - " + val(child(at(postMatch, "started"), postFight)) + ")"))),
        eq(val(at("newData", "combats", "0", "winnerName")), pn(pw)),
        eq(val(at("newData", "combats", "0", "p1Hero")), ph(pa)),
        eq(val(at("newData", "combats", "0", "p2Hero")), ph(pb)),
        eq(val(at("newData", "tournament", "round")), val(at(ps, "round"))),
        eq(val(at("newData", "participants", "0", "name")), pn(pa)),
        eq(val(at("newData", "participants", "1", "name")), pn(pb)),
        eq(val(at("newData", "participants", "0", "hero")), ph(pa)),
        eq(val(at("newData", "participants", "1", "hero")), ph(pb)),
        eq(val(at("newData", "participants", "0", "won")), "(" + pw + " === " + pa + ")"),
        eq(val(at("newData", "participants", "1", "won")), "(" + pw + " === " + pb + ")"));
    const oldBase = child(at("root", "tournamentsV2"), val(at("data", "tournament", "key")));
    const deletePost = and(auth, "data.exists()", not("newData.exists()"),
        eq(val(at(oldBase, "meta", "ownerUid")), "auth.uid"));
    const semifinal = at(base, "semifinalDraft"), pub = at(semifinal, "public"), picks = at(pub, "picks");
    const orderId = i => val(at(pub, "order", String(i)));
    const priorPick = i => child(picks, orderId(i));
    const options = child(at(semifinal, "options"), "$pid"), optionHeroes = at(options, "heroes");
    const turn = i => and(eq(orderId(i), "$pid"), ...Array.from({ length: i }, (_, j) => exists(priorPick(j))));
    const priorChosenOption = i => exists(child(optionHeroes, val(priorPick(i))));
    const noOptions = i => {
        const prior = Array.from({ length: i }, (_, j) => priorChosenOption(j));
        return or(...Array.from({ length: 1 << i }, (_, mask) => {
            const count = prior.filter((_, j) => mask & (1 << j)).length;
            return and(eq(val(at(options, "count")), String(count)), ...prior.map((v, j) => mask & (1 << j) ? v : not(v)));
        }));
    };
    const chooseSemifinal = immutable(and(member("$pid"), "newData.isString()",
        or(eq(val(at(meta, "status")), lit("setup")), running), eq(val(at(pub, "status")), lit("picking")),
        or(...[0, 1, 2, 3].map(i => and(turn(i), or(
            and(exists(child(optionHeroes, "newData.val()")), ...[0, 1, 2, 3].map(j => "newData.val() !== " + val(priorPick(j)))),
            and(eq("newData.val()", lit("-")), noOptions(i))
        ))))));
    return { rules: {
        catalogReleasesV1: { ".read": true, "$box": {
            // Apenas a conta autorizada pelo Firebase pode liberar uma caixa globalmente.
            ".write": immutable(and(admin, "$box.matches(/^[a-z0-9-]{2,64}$/)")),
            ".validate": "newData.hasChildren(['releasedAt','map1','map2'])",
            releasedAt: { ".validate": "newData.isNumber() && newData.val() > 0 && newData.val() <= now && newData.val() >= now - 60000" },
            map1: { ".validate": "newData.isString() && newData.val().matches(/^(geral|grande|pequena)$/)" },
            map2: { ".validate": "newData.isString() && newData.val().matches(/^(geral|grande|pequena)$/)" },
            "$other": { ".validate": false }
        } },
        tournamentAdminsV2: { "$uid": { ".read": and(auth, eq("$uid", "auth.uid")), ".write": false } },
        tournamentsV2: { "$code": {
            ".read": owner, ".write": owner,
            meta: { ".read": true, ".write": and(admin, not("data.exists()"),
                "$code.matches(/^[a-z2-9]{8}$/)", eq(val(at("newData", "ownerUid")), "auth.uid")),
                ".validate": and("newData.hasChildren(['ownerUid','revision','players','status'])",
                    or(and(not("data.exists()"), eq(val(at("newData", "revision")), "1")),
                        and("data.exists()", eq(val(at("newData", "ownerUid")), val(at("data", "ownerUid"))),
                            eq(val(at("newData", "revision")), "(" + val(at("data", "revision")) + " + 1)")))) },
            members: { ".read": true, "$pid": { ".write": immutable(and(claim("$pid"), eq("newData.val()", "auth.uid"))) } },
            // Só o titular autenticado pode marcar o cadastro. O UID não é uma senha.
            pinReady: { ".read": true, "$pid": {
                ".write": immutable(and(member("$pid"), claim("$pid"), not(admin), eq("newData.val()", "auth.uid"))),
                ".validate": and(member("$pid"), claim("$pid"), not(admin), eq("newData.val()", "auth.uid"))
            } },
            uids: { "$uid": { ".read": and(auth, eq("$uid", "auth.uid")),
                ".write": immutable(and(auth, eq("$uid", "auth.uid"), "newData.isString()", claim("newData.val()"))) } },
            drawn: { ".read": true, "$round": { "$pid": {
                ".write": immutable(and(member("$pid"), eq("newData.val()", "true"),
                    exists(child(child(at(base, "pools"), "$round"), "$pid"))))
            } } },
            semifinalDraft: { public: { ".read": true, picks: { "$pid": { ".write": chooseSemifinal } } },
                options: { "$pid": { ".read": member("$pid") } } },
            pools: { "$round": { "$pid": { ".read": or(ownPoolRead, opponentPoolRead) } } },
            assignments: { "$pid": { ".read": member("$pid") } },
            matches: { "$room": {
                spec: { ".read": side },
                begun: { ".read": side, ".write": timeWrite(and(side, running, bothDrawn, val(at(meta, "elimination")) + " !== " + lit("swiss"), not(exists(at(meta, "roundExecution"))))) },
                draft: { ".read": side,
                    saves: { "$pid": { ".write": immutable(and(ownSide, running, begun, ban, "newData.isString()", poolHas("$pid", "newData.val()"))) } },
                    bans: { "$pid": { ".write": immutable(and(ownSide, running, begun, ban, bothAt(saves), "newData.isString()",
                        otherBranch(other => and(poolHas(other, "newData.val()"), val(child(saves, other)) + " !== newData.val()")))) } },
                    finals: { "$pid": { ".write": immutable(and(ownSide, running, begun, ban, best, bothAt(bans), "newData.isString()",
                        poolHas("$pid", "newData.val()"), val(child(saves, "$pid")) + " !== newData.val()",
                        otherBranch(other => val(child(bans, other)) + " !== newData.val()"))) } }
                },
                sealed: { "$fight": { "$pid": {
                    ".read": or(member("$pid"), and(side, bothSealed("$fight"))),
                    ".write": immutable(and(ownSide, running, begun, fightAllowed, draftReady,
                        "newData.isString()", ownChoice, notWonBefore))
                } } },
                started: { ".read": side, "$fight": {
                    ".write": timeWrite(and(side, running, fightAllowed, bothSealed("$fight")))
                } },
                results: { ".read": side, "$fight": {
                    ".write": and(resultWrite, "newData.child('endedAt').val() <= now", "newData.child('endedAt').val() >= now - 60000",
                        "newData.child('endedAt').val() >= " + val(started("$fight"))),
                    ".validate": validResult,
                    winner: { ".validate": or(eq("newData.val()", a), eq("newData.val()", b)) },
                    endedAt: { ".validate": "newData.isNumber()" },
                    durationMs: { ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 604800000" },
                    "$other": { ".validate": false }
                } }
            } }
        } },
        tournamentIndexV2: { ".read": true, "$code": { ".write": owner } },
        tournamentLiveV2: { ".read": true, "$code": { ".write": owner, "$liveId": liveFields } },
        posts: { "$postId": { ".write": or(postCheck, deletePost), comments: { "$commentId": {
            ".write": and("$postId.matches(/^tv2_/)", "data.parent().parent().child('tournament/key').isString()",
                not("data.exists()"), "newData.hasChildren(['name','text','timestamp'])", "newData.child('name').isString()",
                "newData.child('text').isString()", "newData.child('timestamp').isNumber()")
        } } } }
    } };
}
if (require.main === module) process.stdout.write(JSON.stringify(build(), null, 2) + "\n");
module.exports = build;
