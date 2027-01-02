(function () {
    'use strict';

    function valuesOf(value) {
        return value && typeof value === 'object' ? Object.values(value).filter(Boolean) : [];
    }

    function heroName(hero) {
        return typeof hero === 'string' ? hero : (hero && typeof hero.nome === 'string' ? hero.nome : '');
    }

    function nonNegativeMs(value) {
        return Number.isFinite(value) ? Math.max(0, value) : 0;
    }

    function liveElapsedMs(timer, now) {
        if (!timer) return 0;
        const base = nonNegativeMs(timer.accumulatedMs);
        return base + (!timer.paused && Number.isFinite(timer.runStartTime)
            ? Math.max(0, now - timer.runStartTime) : 0);
    }

    function formatLiveDuration(ms) {
        const seconds = Math.floor(nonNegativeMs(ms) / 1000);
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const remainder = seconds % 60;
        const pad = n => String(n).padStart(2, '0');
        return (hours ? pad(hours) + ':' : '') + pad(minutes) + ':' + pad(remainder);
    }

    function livePlayerPresence(connections, playerCount, version) {
        const online = new Set();
        let unidentified = false;
        valuesOf(connections).forEach(connection => {
            if (connection && typeof connection === 'object' &&
                Number.isInteger(connection.playerIndex) &&
                connection.playerIndex >= 0 && connection.playerIndex < playerCount) {
                online.add(connection.playerIndex);
            } else {
                // Clientes antigos e jogadores que ainda não escolheram o nome.
                unidentified = true;
            }
        });
        return Array.from({ length: playerCount }, (_, index) => online.has(index)
            ? 'online' : (unidentified || version !== 2 ? 'unknown' : 'offline'));
    }

    function formatLiveCreatedAt(timestamp) {
        if (!Number.isFinite(timestamp) || timestamp <= 0) return null;
        const date = new Date(timestamp);
        if (Number.isNaN(date.getTime())) return null;
        return {
            iso: date.toISOString(),
            label: date.toLocaleDateString('pt-BR') + ' às ' +
                date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
        };
    }

    function liveRoomDetails(room, now) {
        if (room.mode === 'quick-saved' && room.quickState) {
            const q = room.quickState, match = q.matches?.[q.matchIndex], players = q.players || [];
            const player = index => ({ index: Number(index), name: players[index]?.name || 'Jogador ' + (Number(index) + 1),
                hero: heroName(players[index]?.hero) });
            let sides = [], roster = [], modeLabel = 'Battle Royale';
            if (match?.type === 'team') {
                modeLabel = 'Equipes';
                sides = [q.teams[match.teamA].members.map(player), q.teams[match.teamB].members.map(player)];
            } else if (match?.players?.length === 2) {
                modeLabel = '1v1'; sides = match.players.map(i => [player(i)]);
            } else roster = (match?.players || []).map(i => player(i).name);
            const currentMs = liveElapsedMs(q.timer, now);
            return { modeLabel, phaseLabel: 'Em combate', timerLabel: q.timer && !q.timer.paused ? 'Em andamento' : 'Pausado',
                revealed: true, sides, roster, logs: [], currentMs, totalMs: currentMs, round: Number(q.matchIndex) + 1 };
        }
        const logs = valuesOf(room.combatLogs)
            .slice()
            .sort((a, b) => (Number(a.round) || 0) - (Number(b.round) || 0))
            .map((log, index) => ({
                round: Number(log.round) || index + 1,
                p1Hero: heroName(log.p1Hero),
                p2Hero: heroName(log.p2Hero),
                winner: typeof log.winnerName === 'string' ? log.winnerName : '',
                map: typeof log.mapName === 'string' ? log.mapName : '',
                durationMs: nonNegativeMs(log.durationMs)
            }));
        const currentMs = liveElapsedMs(room.combatTimer, now);
        const completedMs = logs.reduce((sum, log) => sum + log.durationMs, 0);
        const names = Array.isArray(room.playerNames) ? room.playerNames : valuesOf(room.playerNames);
        const nameAt = index => typeof names[index] === 'string' && names[index].trim()
            ? names[index].trim() : 'Jogador ' + (index + 1);
        const team = room.mode === 'team';
        const assignments = room.slotAssignments;
        const hasTeams = team && assignments && [1, 2, 3, 4].every(slot =>
            assignments[slot] !== null && assignments[slot] !== undefined &&
            Number.isInteger(Number(assignments[slot])) && Number(assignments[slot]) >= 0
        );
        const singleFight = room.mode === 'single' && room.phase === 'single-combat';
        const seriesFight = room.mode === 'bestof3' && room.phase === 'combat';
        const teamFight = team && room.phase === 'team-combat';
        const heroBySlot = {};
        if (singleFight) {
            heroBySlot[1] = heroName(room.p1Pick);
            heroBySlot[2] = heroName(room.p2Pick);
        } else if (seriesFight) {
            heroBySlot[1] = heroName(room.p1CombatChoice);
            heroBySlot[2] = heroName(room.p2CombatChoice);
        } else if (teamFight) {
            [1, 2, 3, 4].forEach(slot => { heroBySlot[slot] = heroName(room.teamPicks && room.teamPicks[slot]); });
        }
        // Não revela escolhas de heróis enquanto a seleção ainda é secreta.
        const revealed = (singleFight || seriesFight || teamFight) &&
            (team ? [1, 2, 3, 4] : [1, 2]).every(slot => !!heroBySlot[slot]);
        const player = slot => {
            const index = team && hasTeams ? Number(assignments[slot]) : slot - 1;
            return { index, name: nameAt(index), hero: revealed ? heroBySlot[slot] : '' };
        };
        const sides = team
            ? (hasTeams ? [[player(1), player(3)], [player(2), player(4)]] : [])
            : [[player(1)], [player(2)]];
        const phase = room.phase || '';
        let phaseLabel = 'Em andamento';
        if (phase === 'lobby') phaseLabel = 'Aguardando jogadores';
        else if (phase === 'roll') phaseLabel = 'Sorteio de heróis';
        else if (phase === 'single-combat' || phase === 'team-combat' || (phase === 'combat' && revealed)) phaseLabel = 'Em combate';
        else if (phase === 'single-pick' || phase === 'combat' || phase.startsWith('cafe-pick')) phaseLabel = 'Escolha de heróis';
        else if (phase === 'name-claim' || phase === 'team-assignment') phaseLabel = 'Formação das equipes';
        else if (phase.startsWith('phase') || phase.startsWith('team-')) phaseLabel = 'Draft';
        const timer = room.combatTimer;
        const timerLabel = timer && !timer.paused && Number.isFinite(timer.runStartTime)
            ? 'Em andamento' : currentMs > 0 ? 'Pausado' : 'Aguardando início';
        return {
            modeLabel: team ? 'Equipes' : room.mode === 'bestof3' ? 'Melhor de 3' : '1v1',
            phaseLabel, timerLabel, revealed, sides, logs, currentMs,
            totalMs: completedMs + currentMs,
            round: Math.min(3, logs.length + 1),
            roster: team && !hasTeams ? names.map((_, index) => nameAt(index)) : []
        };
    }

    function isOpenRoom(room) {
        return !!room && typeof room.phase === 'string' && room.phase !== 'post-game';
    }
    function countOpenRooms(rooms, tournaments) {
        return valuesOf(rooms).filter(isOpenRoom).length +
            valuesOf(tournaments).filter(t => t && ['setup', 'running'].includes(t.status)).length;
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = { liveElapsedMs, formatLiveDuration, livePlayerPresence, formatLiveCreatedAt, liveRoomDetails, isOpenRoom, countOpenRooms };
    }
    if (typeof document === 'undefined') return;

    // Cada conexão usa uma chave própria, removida pelo servidor ao desconectar.
    // Salas de versões anteriores continuam visíveis com conexão não confirmada.
    let presenceSession = null;
    function releaseConnection(ref) {
        if (!ref) return;
        ref.remove().then(() => ref.onDisconnect().cancel()).catch(() => {});
    }

    function stopLiveRoomPresence() {
        const session = presenceSession;
        if (!session) return;
        presenceSession = null;
        session.connectedRef.off('value', session.listener);
        releaseConnection(session.connectionRef);
    }

    function presencePayload(session) {
        const value = { version: 2 };
        if (Number.isInteger(session.playerIndex) && session.playerIndex >= 0) {
            value.playerIndex = session.playerIndex;
        }
        return value;
    }

    function updateLiveRoomPresencePlayer(index) {
        const session = presenceSession;
        if (!session) return;
        const next = Number.isInteger(index) && index >= 0 ? index : null;
        if (session.playerIndex === next) return;
        session.playerIndex = next;
        const connection = session.connectionRef;
        if (connection && session.ready) {
            connection.set(presencePayload(session)).then(() => {
                if (presenceSession !== session || session.connectionRef !== connection) releaseConnection(connection);
            }).catch(() => {});
        }
    }

    function startLiveRoomPresence(code) {
        if (!code || (presenceSession && presenceSession.code === code)) return;
        stopLiveRoomPresence();
        const session = {
            code, connectedRef: db.ref('.info/connected'), connectionRef: null,
            listener: null, playerIndex: null, ready: false
        };
        presenceSession = session;
        session.listener = async snapshot => {
            if (!snapshot.val()) {
                session.connectionRef = null;
                session.ready = false;
                return;
            }
            const connection = db.ref('roomPresence/' + code).push();
            session.connectionRef = connection;
            session.ready = false;
            try {
                await connection.onDisconnect().remove();
                if (presenceSession !== session || session.connectionRef !== connection) {
                    await connection.onDisconnect().cancel();
                    return;
                }
                const initialIndex = session.playerIndex;
                await connection.set(presencePayload(session));
                if (presenceSession !== session || session.connectionRef !== connection) {
                    releaseConnection(connection);
                    return;
                }
                session.ready = true;
                if (initialIndex !== session.playerIndex) await connection.set(presencePayload(session));
            } catch (error) {
                // A sala continua funcionando se as regras não permitirem registrar presença.
            }
        };
        session.connectedRef.on('value', session.listener);
    }

    window.startLiveRoomPresence = startLiveRoomPresence;
    window.stopLiveRoomPresence = stopLiveRoomPresence;
    window.updateLiveRoomPresencePlayer = updateLiveRoomPresencePlayer;

    const dialog = document.getElementById('live-rooms-dialog');
    const opener = document.getElementById('btn-live-rooms');
    if (!dialog || !opener) return;
    const badge = document.getElementById('live-rooms-badge');
    if (badge) {
        let openRooms = null, openTournaments = null, roomsFailed = false, tournamentsFailed = false;
        const updateBadge = () => {
            if (roomsFailed || tournamentsFailed) {
                badge.textContent = '—'; opener.setAttribute('aria-label', 'Ao vivo, contagem indisponível'); return;
            }
            if (openRooms === null || openTournaments === null) return;
            const n = countOpenRooms(openRooms, openTournaments);
            badge.textContent = String(n);
            opener.setAttribute('aria-label', 'Ao vivo, ' + n + (n === 1 ? ' sala aberta' : ' salas abertas'));
        };
        db.ref('rooms').on('value', s => { openRooms = s.val() || {}; roomsFailed = false; updateBadge(); },
            () => { roomsFailed = true; updateBadge(); });
        db.ref('tournamentIndexV2').on('value', s => { openTournaments = s.val() || {}; tournamentsFailed = false; updateBadge(); },
            () => { tournamentsFailed = true; updateBadge(); });
    }
    const list = document.getElementById('live-rooms-list');
    const count = document.getElementById('live-rooms-count');
    const connectionLabel = document.getElementById('live-rooms-connection');
    const form = document.getElementById('live-room-delete-form');
    const password = document.getElementById('live-room-admin-password');
    const targetLabel = document.getElementById('live-delete-target');
    const errorLabel = document.getElementById('live-room-delete-error');
    const confirmButton = document.getElementById('btn-live-delete-confirm');
    const notice = document.getElementById('live-rooms-notice');

    let rooms = null;
    let presence = {};
    let connected = null;
    let roomError = false;
    let subscriptions = [];
    let tick = null;
    let clocks = [];
    let deleteTarget = null;
    let deleting = false;

    function element(tag, className, content) {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (content !== undefined && content !== null) el.textContent = content;
        return el;
    }

    function trashIcon() {
        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '1.7');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        const path = document.createElementNS(ns, 'path');
        path.setAttribute('d', 'M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 3v7m4-7v7');
        svg.appendChild(path);
        return svg;
    }

    function setNotice(message) {
        notice.textContent = message || '';
        notice.hidden = !message;
    }

    function resetDeleteForm() {
        deleteTarget = null;
        password.value = '';
        errorLabel.textContent = '';
        errorLabel.hidden = true;
        form.hidden = true;
    }

    function requestDelete(code, room, details) {
        deleteTarget = { code, createdAt: room.createdAt ?? null };
        const names = details.sides.flat().map(player => player.name).join(' × ') ||
            details.roster.join(', ') || 'sala selecionada';
        targetLabel.textContent = 'Destruir sala de ' + names;
        password.value = '';
        errorLabel.hidden = true;
        form.hidden = false;
        setNotice('');
        password.focus();
        form.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    function addClock(parent, label, code, kind, ms) {
        const item = element('div', 'live-clock');
        item.append(element('span', 'live-clock-label', label));
        const value = element('strong', 'live-clock-value', formatLiveDuration(ms));
        item.append(value);
        parent.append(item);
        clocks.push({ value, code, kind });
    }

    function renderPlayer(player, statuses) {
        const row = element('div', 'live-player');
        const hero = player.hero && typeof heroObjectByName === 'function' ? heroObjectByName(player.hero) : null;
        if (hero?.img) {
            const img = element('img', 'live-player-art'); img.alt = ''; img.decoding = 'async';
            setThumb(img, hero.img, 160); row.append(img);
        } else row.append(element('span', 'live-player-art is-empty', player.hero ? player.name.charAt(0) : '?'));
        const heading = element('div', 'live-player-heading');
        const status = statuses[player.index] || 'unknown';
        const labels = { online: 'Online', offline: 'Offline', unknown: 'Sem confirmação' };
        heading.append(element('strong', 'live-player-name', player.name));
        heading.append(element('span', 'live-player-status is-' + status, labels[status]));
        const text = element('div', 'live-player-text');
        text.append(heading);
        row.append(text);
        if (player.hero) text.append(element('span', 'live-player-hero', player.hero));
        return row;
    }

    function renderSide(side, index, details, statuses) {
        const group = element('div', 'live-side live-side-' + (index + 1));
        if (details.modeLabel === 'Equipes') {
            group.append(element('span', 'live-side-label', index === 0 ? 'Equipe A' : 'Equipe B'));
        }
        side.forEach(player => group.append(renderPlayer(player, statuses)));
        return group;
    }

    function renderRoom(code, room) {
        const details = liveRoomDetails(room, Date.now());
        const statuses = livePlayerPresence(presence[code], room.mode === 'quick-saved' ? (room.playerNames || []).length : room.mode === 'team' ? 4 : 2, room.presenceVersion);
        const card = element('article', 'live-room-card');
        const top = element('div', 'live-room-card-top');
        const tags = element('div', 'live-room-tags');
        tags.append(element('span', 'live-mode', details.modeLabel));
        tags.append(element('span', 'live-phase', details.phaseLabel));
        if (room.savedCode) tags.append(element('span', 'live-created-at', 'Código ' + room.savedCode));
        const created = formatLiveCreatedAt(room.createdAt);
        if (created) {
            const time = element('time', 'live-created-at', 'Criada em ' + created.label);
            time.dateTime = created.iso;
            time.title = 'Horário local';
            tags.append(time);
        }
        top.append(tags);
        const trash = element('button', 'live-icon-button live-trash');
        trash.type = 'button';
        trash.title = 'Destruir sala com senha de administrador';
        trash.setAttribute('aria-label', 'Destruir esta sala com senha de administrador');
        trash.append(trashIcon());
        trash.addEventListener('click', () => requestDelete(code, room, details));
        top.append(trash);
        card.append(top);

        if (details.sides.length) {
            const matchup = element('div', 'live-matchup');
            matchup.append(renderSide(details.sides[0], 0, details, statuses));
            matchup.append(element('span', 'live-versus', 'VS'));
            matchup.append(renderSide(details.sides[1], 1, details, statuses));
            card.append(matchup);
        } else {
            const roster = element('div', 'live-roster');
            details.roster.forEach((name, index) => roster.append(renderPlayer({ name, index }, statuses)));
            card.append(roster);
        }
        if (!details.revealed && details.sides.length) {
            card.append(element('p', 'live-visibility-note', 'Os heróis aparecem quando o combate começa.'));
        }

        const times = element('div', 'live-times');
        if (room.mode === 'bestof3') {
            addClock(times, 'Total dos combates', code, 'total', details.totalMs);
            addClock(times, 'Combate ' + details.round, code, 'current', details.currentMs);
        } else {
            addClock(times, 'Tempo de combate', code, 'current', details.currentMs);
        }
        times.append(element('span', 'live-timer-status', details.timerLabel));
        card.append(times);

        if (room.mode === 'bestof3' && details.logs.length) {
            const history = element('section', 'live-round-history');
            history.append(element('h4', '', 'Combates anteriores'));
            details.logs.forEach(log => {
                const row = element('div', 'live-round');
                const heading = element('div', 'live-round-heading');
                heading.append(element('strong', '', 'Combate ' + log.round));
                heading.append(element('span', '', formatLiveDuration(log.durationMs)));
                row.append(heading);
                if (log.p1Hero || log.p2Hero) row.append(element('p', '', (log.p1Hero || 'Herói') + ' × ' + (log.p2Hero || 'Herói')));
                const result = [log.winner ? 'Venceu: ' + log.winner : '', log.map].filter(Boolean).join(' · ');
                if (result) row.append(element('small', '', result));
                history.append(row);
            });
            card.append(history);
        }
        return card;
    }

    function connectionCount(code) {
        return valuesOf(presence[code]).length;
    }

    function renderList() {
        if (!dialog.open && !dialog.hasAttribute('open')) return;
        connectionLabel.textContent = connected === false ? 'Sem conexão' :
            connected === true ? 'Atualização em tempo real' : 'Conectando';
        clocks = [];
        list.replaceChildren();
        if (roomError) {
            count.textContent = 'Salas indisponíveis';
            list.append(element('p', 'live-empty', 'Não foi possível consultar as salas. Verifique a conexão e tente abrir a janela novamente.'));
            return;
        }
        if (rooms === null) {
            count.textContent = 'Carregando salas';
            list.append(element('p', 'live-empty', 'Consultando salas abertas…'));
            return;
        }
        const entries = Object.entries(rooms).filter(([, room]) => isOpenRoom(room));
        entries.sort(([codeA, a], [codeB, b]) =>
            Number(connectionCount(codeB) > 0) - Number(connectionCount(codeA) > 0) ||
            (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0)
        );
        count.textContent = entries.length + (entries.length === 1 ? ' sala aberta' : ' salas abertas');
        if (!entries.length) {
            const empty = element('div', 'live-empty');
            empty.append(element('strong', '', 'Nenhuma sala aberta agora'));
            empty.append(element('p', '', 'As salas aparecem aqui assim que são criadas.'));
            list.append(empty);
        } else {
            const fragment = document.createDocumentFragment();
            entries.forEach(([code, room]) => fragment.append(renderRoom(code, room)));
            list.append(fragment);
        }
        if (deleteTarget && !deleting) {
            const target = rooms[deleteTarget.code];
            if (!isOpenRoom(target) || (target.createdAt ?? null) !== deleteTarget.createdAt) {
                resetDeleteForm();
                setNotice('A sala selecionada já foi encerrada ou removida.');
            }
        }
    }

    function updateClocks() {
        if (!rooms) return;
        const now = Date.now();
        clocks.forEach(clock => {
            const room = rooms[clock.code];
            if (!room) return;
            const details = liveRoomDetails(room, now);
            clock.value.textContent = formatLiveDuration(clock.kind === 'total' ? details.totalMs : details.currentMs);
        });
    }

    function subscribe(ref, listener, onError) {
        ref.on('value', listener, onError);
        subscriptions.push(() => ref.off('value', listener));
    }

    function openLiveRooms() {
        if (dialog.open || dialog.hasAttribute('open')) return;
        rooms = null;
        presence = {};
        connected = null;
        roomError = false;
        resetDeleteForm();
        setNotice('');
        document.body.classList.add('live-rooms-open');
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else dialog.setAttribute('open', '');
        renderList();
        subscribe(db.ref('rooms'), snapshot => {
            rooms = snapshot.val() || {};
            roomError = false;
            renderList();
        }, () => { roomError = true; renderList(); });
        subscribe(db.ref('roomPresence'), snapshot => {
            presence = snapshot.val() || {};
            renderList();
        }, () => { presence = {}; });
        subscribe(db.ref('.info/connected'), snapshot => {
            connected = !!snapshot.val();
            renderList();
        });
        tick = setInterval(updateClocks, 1000);
    }

    function finishClose() {
        subscriptions.forEach(unsubscribe => unsubscribe());
        subscriptions = [];
        clearInterval(tick);
        tick = null;
        clocks = [];
        resetDeleteForm();
        document.body.classList.remove('live-rooms-open');
        opener.focus();
    }

    function closeLiveRooms() {
        if (typeof dialog.close === 'function') dialog.close();
        else {
            dialog.removeAttribute('open');
            finishClose();
        }
    }

    opener.addEventListener('click', openLiveRooms);
    document.getElementById('btn-live-rooms-close').addEventListener('click', closeLiveRooms);
    dialog.addEventListener('close', finishClose);
    dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom) closeLiveRooms();
    });
    document.getElementById('btn-live-delete-cancel').addEventListener('click', resetDeleteForm);
    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (!deleteTarget || deleting) return;
        if (connected !== true) {
            errorLabel.textContent = 'Conecte-se ao servidor antes de destruir a sala.';
            errorLabel.hidden = false;
            return;
        }
        if (typeof ADMIN_PASSWORD === 'undefined' || password.value !== ADMIN_PASSWORD) {
            errorLabel.textContent = 'Senha incorreta. A sala não foi alterada.';
            errorLabel.hidden = false;
            password.select();
            return;
        }
        const target = deleteTarget;
        const savedCode = rooms?.[target.code]?.savedCode;
        deleting = true;
        confirmButton.disabled = true;
        errorLabel.hidden = true;
        try {
            const result = await db.ref('rooms/' + target.code).transaction(current => {
                if (!isOpenRoom(current) || (current.createdAt ?? null) !== target.createdAt) return;
                return null;
            }, undefined, false);
            if (result.committed) await SavedRooms.releaseAlias(db, savedCode, target.code).catch(() => {});
            resetDeleteForm();
            setNotice(result.committed ? 'Sala destruída.' : 'A sala já foi encerrada ou mudou.');
        } catch (error) {
            errorLabel.textContent = 'Não foi possível destruir a sala. Verifique a conexão e tente novamente.';
            errorLabel.hidden = false;
        } finally {
            password.value = '';
            deleting = false;
            confirmButton.disabled = false;
        }
    });
})();
