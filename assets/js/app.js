// Catálogo de personagens carregado por hero-catalog.js.

// ============================================================
// MAPAS (sorteio de mapa dentro do combate)
// ============================================================
const MAPAS_GRANDES = [
    { nome: "Baskerville Manor", img: "maps/grande/baskerville-manor.webp", tamanho: "grande" },
    { nome: "Globe Theatre", img: "maps/grande/globe-theatre.webp", tamanho: "grande" },
    { nome: "Hanging Gardens", img: "maps/grande/hanging-gardens.webp", tamanho: "grande" },
    { nome: "Helicarrier", img: "maps/grande/helicarrier.webp", tamanho: "grande" },
    { nome: "Hell's Kitchen", img: "maps/grande/hell-s-kitchen.webp", tamanho: "grande" },
    { nome: "Kaer Morhen", img: "maps/grande/kaer-morhen.webp", tamanho: "grande" },
    { nome: "Marmoreal", img: "maps/grande/marmoreal.webp", tamanho: "grande" },
    { nome: "McMinnville OR", img: "maps/grande/mcminnville-or.webp", tamanho: "grande" },
    { nome: "Naglfar", img: "maps/grande/naglfar.webp", tamanho: "grande" },
    { nome: "Navy Pier", img: "maps/grande/navy-pier.webp", tamanho: "grande" },
    { nome: "Point Pleasant", img: "maps/grande/point-pleasant.webp", tamanho: "grande" },
    { nome: "Sarpedon", img: "maps/grande/sarpedon.webp", tamanho: "grande" },
    { nome: "Soho", img: "maps/grande/soho.webp", tamanho: "grande" },
    { nome: "sunnydale", img: "maps/grande/sunnydale-high.webp", tamanho: "grande" },
    { nome: "The Bronze", img: "maps/grande/the-bronze.webp", tamanho: "grande" },
    { nome: "Streets of Novigrad", img: "maps/grande/streets-of-novigrad.webp", tamanho: "grande" },
    { nome: "Sanctum Sanctorum", tamanho: "grande" },
    { nome: "The Raft", tamanho: "grande" },
    { nome: "Fayrlund Forest", tamanho: "grande" }
];

const MAPAS_PEQUENOS = [
    { nome: "Azuchi Castle", img: "maps/pequena/azuchi-castle.webp", tamanho: "pequena" },
    { nome: "Heorot", img: "maps/pequena/heorot.webp", tamanho: "pequena" },
    { nome: "Raptor Paddock", img: "maps/pequena/raptor-paddock.webp", tamanho: "pequena" },
    { nome: "Sherwood Forest", img: "maps/pequena/sherwood-forest.webp", tamanho: "pequena" },
    { nome: "Yukon", img: "maps/pequena/yukon.webp", tamanho: "pequena" },
    { nome: "t.rex pardock", img: "maps/pequena/t.rex-paddock.webp", tamanho: "pequena" },
    { nome: "king Solomon's Mine", img: "maps/pequena/king-solomon-s-mine.webp", tamanho: "pequena" }
];

const MAPAS_TODOS = [...MAPAS_GRANDES, ...MAPAS_PEQUENOS];

// ============================================================
// SORTEIO DE MAPAS
// ============================================================
// Regras, nesta ordem:
//  1) o mapa que está na tela nunca sai de novo no re-sorteio;
//  2) mapas já jogados na MESMA série (melhor de 3) ou sessão do Sorteio
//     Rápido são evitados — só se ainda sobrar algum mapa novo;
//  3) o sorteio é ponderado pela memória deste aparelho: um mapa visto há
//     pouco tem chance bem menor, e essa chance vai voltando aos poucos
//     conforme novos mapas saem (sem a regra "tudo ou nada" de antes);
//  4) todo o aleatório usa o gerador criptograficamente seguro.
const RECENT_MAPS_KEY = 'unmatched_recent_maps';
const RECENT_MAPS_MAX = 10;

function getRecentMapNames() {
    try {
        const raw = localStorage.getItem(RECENT_MAPS_KEY);
        const list = raw ? JSON.parse(raw) : [];
        return Array.isArray(list) ? list : [];
    } catch (e) {
        return [];
    }
}

function addRecentMapNames(names) {
    try {
        const current = getRecentMapNames();
        const merged = [...names, ...current.filter(n => !names.includes(n))].slice(0, RECENT_MAPS_MAX);
        localStorage.setItem(RECENT_MAPS_KEY, JSON.stringify(merged));
    } catch (e) {
        // localStorage indisponível — segue sem memória, sem quebrar o sorteio
    }
}

// excludeNames: nunca (ex: mapa atual no re-sorteio)
// avoidNames:   evita se possível (mapas já jogados nesta série/sessão)
function drawRandomMap(onlyLarge, excludeNames, avoidNames, boxIds) {
    const fullPool = CatalogReleases.mapPool(MAPAS_TODOS, boxIds, onlyLarge);
    const excluded = new Set((excludeNames || []).map(CatalogReleases.canonicalMapName));
    let pool = fullPool.filter(m => !excluded.has(m.nome));
    // Não repete o mapa atual nem sai das caixas, inclusive se só existir um mapa.
    if (!pool.length) return null;

    if (avoidNames && avoidNames.length) {
        const fresh = pool.filter(m => !avoidNames.map(CatalogReleases.canonicalMapName).includes(m.nome));
        if (fresh.length) pool = fresh;
    }

    // Peso: mapa nunca visto = 1; visto agora há pouco ≈ 0,15; volta a subir
    // até ≈ 0,9 quando está para sair da memória.
    const recent = getRecentMapNames().map(CatalogReleases.canonicalMapName);
    const weights = pool.map(m => {
        const i = recent.indexOf(m.nome);
        return i === -1 ? 1 : 0.15 + 0.85 * (i / RECENT_MAPS_MAX);
    });
    const total = weights.reduce((sum, w) => sum + w, 0);
    let r = secureRandomFloat() * total;
    let picked = pool[pool.length - 1];
    for (let k = 0; k < pool.length; k++) {
        r -= weights[k];
        if (r <= 0) { picked = pool[k]; break; }
    }

    addRecentMapNames([picked.nome]);
    return picked;
}

const PLAYER_COLORS = {
    1: { name: 'Jogador 1', color: '#3498db', class: 'player-1' },
    2: { name: 'Jogador 2', color: '#e74c3c', class: 'player-2' },
    3: { name: 'Jogador 3', color: '#2ecc71', class: 'player-3' },
    4: { name: 'Jogador 4', color: '#f39c12', class: 'player-4' }
};

// ============================================================
// ESTADO LOCAL
// ============================================================
let roomId = null;
let myRole = null;
let myNameIndex = null;
let roomRef = null;
let gameState = null;
let selectedCardIndex = null;
let pendingConfig = null;
let combatTimerInterval = null;
let quickState = null;
let quickTimerInterval = null;


// ============================================================
// TIMER COM PAUSE/PLAY
// ============================================================
// Um "timer" é guardado como { accumulatedMs, paused, runStartTime }.
// accumulatedMs: tempo já decorrido antes do trecho atual em execução.
// runStartTime: quando o trecho atual começou a rodar (null se pausado).
function getElapsedMs(timer) {
    if (!timer) return 0;
    const base = timer.accumulatedMs || 0;
    if (timer.paused || !timer.runStartTime) return base;
    return base + (Date.now() - timer.runStartTime);
}

function pauseTimer(timer) {
    if (!timer || timer.paused) return timer;
    return { accumulatedMs: getElapsedMs(timer), paused: true, runStartTime: null };
}

function resumeTimer(timer) {
    if (!timer) return { accumulatedMs: 0, paused: false, runStartTime: Date.now() };
    if (!timer.paused) return timer;
    return { accumulatedMs: timer.accumulatedMs || 0, paused: false, runStartTime: Date.now() };
}

function newTimer() {
    return { accumulatedMs: 0, paused: true, runStartTime: null };
}

function pauseBtnLabel(timer) {
    if (!timer || timer.paused) {
        return (timer && timer.accumulatedMs > 0) ? '▶️ Retomar' : '▶️ Iniciar';
    }
    return '⏸️ Pausar';
}

function secureRandomInt(maxExclusive) {
    if (maxExclusive <= 0) return 0;
    // Amostragem por rejeição: descarta os poucos valores que sobrariam de
    // uma divisão não-exata por maxExclusive, eliminando qualquer viés do
    // módulo (por menor que fosse) e deixando o sorteio genuinamente uniforme.
    const maxUint32 = 4294967296; // 2^32
    const limit = maxUint32 - (maxUint32 % maxExclusive);
    const arr = new Uint32Array(1);
    let x;
    do {
        crypto.getRandomValues(arr);
        x = arr[0];
    } while (x >= limit);
    return x % maxExclusive;
}

function shuffleArray(arr) {
    let shuffled = [...arr];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = secureRandomInt(i + 1);
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// ============================================================
// SORTEIO DE HERÓIS COM MEMÓRIA (evita repetir sempre os mesmos)
// ============================================================
// Guarda, neste navegador (localStorage — não afeta outros dispositivos),
// uma janela contínua dos últimos heróis sorteados aqui (não só do último
// sorteio, mas dos últimos ~30 heróis vistos, mesmo em sorteios diferentes).
// A cada novo sorteio, existe 90% de chance de esses heróis ficarem de
// fora (dando espaço pros que ainda não saíram) e 10% de chance de o
// sorteio ser totalmente livre, podendo repetir algum deles normalmente.
const RECENT_HEROES_KEY = 'unmatched_recent_heroes';
const RECENT_HEROES_REPEAT_CHANCE = 0.10; // 10% de chance de não filtrar nada
const RECENT_HEROES_MAX = 30; // tamanho da "memória" rolante neste navegador

function getRecentHeroNames() {
    try {
        const raw = localStorage.getItem(RECENT_HEROES_KEY);
        const list = raw ? JSON.parse(raw) : [];
        return Array.isArray(list) ? list : [];
    } catch (e) {
        return [];
    }
}

// Acumula (em vez de sobrescrever) os heróis mais recentes, mantendo uma
// janela rolante — assim o sorteio "lembra" de mais do que só a última
// rodada, espalhando melhor a variedade entre vários sorteios seguidos.
function addRecentHeroNames(names) {
    try {
        const current = getRecentHeroNames();
        const merged = [...names, ...current.filter(n => !names.includes(n))].slice(0, RECENT_HEROES_MAX);
        localStorage.setItem(RECENT_HEROES_KEY, JSON.stringify(merged));
    } catch (e) {
        // localStorage indisponível (modo privado etc.) — segue sem memória, sem quebrar o sorteio
    }
}

// Gera um número decimal aleatório em [0, 1) usando o mesmo gerador
// criptograficamente seguro usado no resto do sorteio.
function secureRandomFloat() {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] / 4294967296;
}

// ============================================================
// HERÓIS EM USO EM OUTRAS SALAS ABERTAS
// ============================================================
// Salas abertas mantêm suas reservas enquanto não forem finalizadas ou removidas.
let openRooms = {};
function busyHeroNames() {
    return new Set(HeroDraw.activeHeroes(openRooms, roomRef?.key || null));
}
function watchBusyHeroes() {
    db.ref('rooms').on('value', snap => {
        openRooms = snap.val() || {};
        retryJoinWhenFree();
        const shown = id => document.getElementById(id)?.style.display === 'block';
        if (shown('screen-box-select')) updateBoxSummary(false);
        if (shown('screen-cafe-pick') && gameState?.phase?.startsWith('cafe-pick')) renderCafePick();
    }, () => {});
}

// Exclusões obrigatórias (heróis presos em outras salas) nunca voltam ao sorteio.
// Exclusões de revanche/re-sorteio são evitadas: se faltarem heróis novos, entram
// todos os novos e só as vagas restantes são completadas com os anteriores.
function drawUniqueHeroes(count, excludeNames, mandatoryNames, poolNames, rotation) {
    const mandatory = mandatoryNames || [], avoid = excludeNames || [];
    const draw = (n, blocked) => HeroDraw.drawNumbered(PERSONAGENS, n, blocked, poolNames, secureRandomInt, rotation);
    if (!avoid.length) return draw(count, mandatory);
    const blocked = new Set([...mandatory, ...avoid].map(CatalogReleases.canonicalHeroName));
    const allowed = Array.isArray(poolNames) ? new Set(poolNames.map(CatalogReleases.canonicalHeroName)) : null;
    const fresh = PERSONAGENS.filter(h => !blocked.has(h.nome) && (!allowed || allowed.has(h.nome))).length;
    if (fresh >= count) return draw(count, [...blocked]);
    const required = new Set(mandatory.map(CatalogReleases.canonicalHeroName));
    if (PERSONAGENS.filter(h => !required.has(h.nome) && (!allowed || allowed.has(h.nome))).length < count) return draw(count, mandatory);
    const first = fresh ? draw(fresh, [...blocked]) : [];
    const rest = draw(count - fresh, [...mandatory, ...first.map(h => h.nome)]);
    return HeroDraw.shuffle([...first, ...rest], secureRandomInt);
}

// Monta as atualizações de "distribuição de heróis" de uma sala 1v1
// (combate único ou melhor de 3). Usada na entrada do 2º jogador e na
// revanche — assim as duas situações sempre seguem exatamente o mesmo fluxo
// (inclusive o Café com Leite).
function buildDealUpdates(data, blocked, rotation, exclude = []) {
    const updates = { roll: null, cafePicks: null, cafeResolving: null };
    const cafeFlags = data.cafeComLeite || {};
    const hasCafe = Object.values(cafeFlags).some(Boolean);

    if (data.mode === 'single') {
        Object.assign(updates, { p1Cards: null, p2Cards: null, p1Pick: null, p2Pick: null });
        if (hasCafe) {
            updates.phase = 'cafe-pick-single';
            updates.cafePicks = null;
            updates.cafeResolving = null;
        } else {
            Object.assign(updates, dealRoomHeroes(data, 'single', [1, 1, 2, 2], 'single-pick', blocked, rotation, { exclude }));
        }
    } else if (data.mode === 'bestof3') {
        Object.assign(updates, buildBestOf3State());
        if (hasCafe) {
            updates.phase = 'cafe-pick-b3';
            updates.cafePicks = null;
            updates.cafeResolving = null;
        } else {
            Object.assign(updates, dealRoomHeroes(data, 'b3', [1, 1, 1, 1, 2, 2, 2, 2], 'phase1-j1-save', blocked, rotation, { exclude }));
        }
    }
    return updates;
}

// ============================================================
// SORTEIO DIRETO DE PERSONAGENS
// ============================================================
function heroObjectByName(name) {
    return PERSONAGENS.find(p => p.nome === CatalogReleases.canonicalHeroName(name)) || null;
}
function heroNumberLabel(name) {
    const hero = heroObjectByName(name);
    return hero ? '#' + hero.numero + ' · ' + hero.nome : name || '';
}

function directAllocation(kind, roles, heroes, next) {
    const updates = { phase: next, roll: null };
    if (kind === 'team') updates.teamPool = heroes;
    else roles.forEach((role, i) => {
        const field = 'p' + role + 'Cards';
        (updates[field] ||= []).push(heroes[i]);
    });
    return updates;
}

function dealRoomHeroes(data, kind, roles, next, blocked, rotation, opts = {}) {
    const heroes = drawUniqueHeroes(roles.length, opts.exclude || [], [...blocked, ...(opts.mandatory || [])], data.heroPool, rotation);
    return directAllocation(kind, roles, heroes, next);
}

// Compatibilidade com salas que estavam no sorteio antigo: mantém resultados
// já reservados quando válidos e completa as vagas restantes em uma transação.
function completeLegacyDraw(room, blocked, rotation) {
    if (room?.phase !== 'roll' || !room.roll?.slots?.length) return;
    const roll = room.roll, cafe = Object.values(room.cafePicks || {}).flat().filter(Boolean).map(h => h.nome);
    const allowed = room.heroPool?.map(CatalogReleases.canonicalHeroName) || null, forbidden = new Set([...blocked, ...cafe].map(CatalogReleases.canonicalHeroName));
    const heroes = roll.slots.map(slot => {
        const name = CatalogReleases.canonicalHeroName(roll.picks?.[slot.key] || roll.reserved?.[slot.key]);
        const h = heroObjectByName(name);
        if (!h || forbidden.has(name) || (allowed && !allowed.includes(name))) return null;
        forbidden.add(name);
        return h;
    });
    const remaining = heroes.filter(h => !h).length;
    const extra = drawUniqueHeroes(remaining, [], [...forbidden], allowed, rotation);
    const completed = heroes.map(h => h || extra.shift());
    // As reservas herdadas não haviam participado da nova rotação.
    heroes.filter(Boolean).forEach(h => { rotation['h' + h.numero] = (Number(rotation['h' + h.numero]) || 0) + 1; });
    return { ...room, ...directAllocation(roll.kind, roll.slots.map(s => s.role), completed, roll.next) };
}

let legacyDrawPending = false;
async function resolveLegacyDraw() {
    if (!roomRef || legacyDrawPending) return;
    const id = roomRef.key, status = document.getElementById('direct-draw-status'), retry = document.getElementById('btn-retry-direct-draw');
    legacyDrawPending = true;
    status.textContent = 'Preparando os personagens disponíveis…';
    retry.hidden = true;
    try {
        await HeroDraw.changeRoom(db, id, (room, blocked, _, rotation) => completeLegacyDraw(room, blocked, rotation));
    } catch (error) {
        status.textContent = error.message || 'Não foi possível concluir o sorteio.';
        retry.hidden = false;
    } finally { legacyDrawPending = false; }
}
document.getElementById('btn-retry-direct-draw')?.addEventListener('click', resolveLegacyDraw);


function generateRoomId() {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    return Array.from({ length: 6 }, () => alphabet[secureRandomInt(alphabet.length)]).join('');
}

function getDeviceId() {
    let id = localStorage.getItem('unmatched_device_id');
    if (!id) {
        id = Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
        localStorage.setItem('unmatched_device_id', id);
    }
    return id;
}

// Telas de menu/configuração que ficam "navegáveis" pelo botão Voltar do
// navegador (ou gesto de voltar no celular). Cada tela navegável vira uma
// entrada no histórico, e navStack espelha esse histórico. Assim:
//  - tocar num botão que leva a uma tela NOVA empilha (pushState);
//  - tocar num botão "Voltar" da tela, que leva a uma tela já visitada, anda
//    pra trás no histórico (history.go) em vez de empilhar uma cópia;
//  - o voltar do navegador/celular só mostra a tela anterior.
// Resultado: o voltar sempre percorre as telas na ordem certa até a principal.
const BACK_TRACKED_SCREENS = new Set([
    'screen-home', 'screen-configure', 'screen-enter-code', 'screen-creator-role-pick',
    'screen-quick-setup', 'screen-quick-result', 'screen-tools', 'screen-add-match',
    'screen-box-select', 'screen-hero-stats', 'screen-hero-rank', 'screen-player-rank', 'screen-player-h2h', 'screen-matchup', 'screen-stats-audit', 'screen-import', 'screen-join-error'
]);
let suppressHistoryPush = false;
let navStack = ['screen-home'];

function showScreen(id) {
    const currentScreen = document.querySelector('.screen[style*="display: block"]');
    const isChangingScreen = !currentScreen || currentScreen.id !== id;
    document.querySelectorAll('.screen').forEach(s => s.style.display = 'none');
    const el = document.getElementById(id);
    if (el) el.style.display = 'block';
    document.body.classList.toggle('is-home-screen', id === 'screen-home');
    if (id === 'screen-home' && feedDirty) refreshFeed();
    if (isChangingScreen) {
        // Mobile browsers keep the document scroll position between screens.
        // Reset after layout so the newly displayed screen always starts above.
        requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0, behavior: 'auto' }));
    }

    if (suppressHistoryPush || !BACK_TRACKED_SCREENS.has(id)) return;
    if (navStack[navStack.length - 1] === id) return;

    const idx = navStack.lastIndexOf(id);
    if (idx !== -1) {
        // Tela já visitada: volta até ela no histórico (sem empilhar de novo)
        const steps = navStack.length - 1 - idx;
        navStack.length = idx + 1;
        window.history.go(-steps);
    } else {
        navStack.push(id);
        window.history.pushState({ appScreen: id, navIndex: navStack.length - 1 }, '', window.location.href);
    }
}

// Enquanto uma sala ou sorteio rápido está em andamento, o botão Voltar (do
// navegador OU o botão/gesto de voltar do sistema do celular — os dois
// disparam o mesmo evento "popstate") encerra essa sessão com segurança
// (mesma limpeza do botão "Voltar ao Início"). Fora disso, só mostra a tela
// anterior que está no histórico.
window.addEventListener('popstate', (e) => {
    const editModal = document.getElementById('match-edit-modal');
    if (editModal?.open) editModal.close();
    const target = (e.state && e.state.appScreen) || 'screen-home';
    const knownTarget = !!document.getElementById(target);
    const st = e.state || {};
    if (knownTarget) {
        // mantém a pilha de telas igual à entrada do histórico em que estamos
        if (typeof st.navIndex === 'number') {
            // a entrada sabe a sua posição: funciona mesmo com a mesma tela repetida (herói > herói > herói)
            navStack = st.navIndex < navStack.length ? navStack.slice(0, st.navIndex + 1) : navStack.concat(target);
        } else {
            const idx = navStack.lastIndexOf(target);
            navStack = idx !== -1 ? navStack.slice(0, idx + 1) : navStack.concat(target);
        }
    }
    if (roomRef || quickState) {
        goHome();
        return;
    }
    if (!knownTarget) return;
    suppressHistoryPush = true;
    showScreen(target);
    suppressHistoryPush = false;

    if (target === 'screen-hero-stats' && st.hero) {
        window.scrollTo(0, 0);
        renderHeroStatsResults(st.hero);
        updateHeroBackButton();
    } else if (target === 'screen-hero-matchups' && st.hero) {
        window.scrollTo(0, 0);
        renderHeroMatchups(st.hero);
    } else if (target === 'screen-hero-matches' && st.hero) {
        window.scrollTo(0, 0);
        renderHeroMatches(st.hero);
    } else if (target === 'screen-hero-rank') {
        // se algo mudou (edição/exclusão), o ranking foi invalidado e é refeito ao voltar
        const rebuild = heroRankRows ? Promise.resolve() : ensureHeroRankRows().then(() => renderHeroRank());
        rebuild.then(() => requestAnimationFrame(() => window.scrollTo(0, rankScrollY)));
    }
});

// Volta para a tela principal e limpa a pilha de telas. Se havia telas
// empilhadas no histórico (ex: principal > código > ...), volta até a
// entrada da principal em vez de deixar cópias dela pelo caminho.
function resetNavToHome() {
    const steps = navStack.length - 1;
    navStack = ['screen-home'];
    window.history.replaceState({ appScreen: 'screen-home' }, '', window.location.pathname);
    if (steps > 0) window.history.go(-steps);
    showScreen('screen-home');
}

function updateRoomHeader() {
    const header = document.getElementById('room-code-header');
    document.body.classList.toggle('has-room-header', !!roomId);
    if (roomId) {
        header.style.display = 'flex';
        document.getElementById('room-code-display').innerText = gameState?.savedCode || roomId;
    } else {
        header.style.display = 'none';
    }
}

// Cards clicáveis também respondem ao teclado (Enter ou espaço).
document.addEventListener('keydown', e => {
    if ((e.key !== 'Enter' && e.key !== ' ') || !e.target.matches?.('.card[tabindex="0"]')) return;
    e.preventDefault(); e.target.click();
});
new MutationObserver(records => records.forEach(r => r.addedNodes.forEach(node => {
    if (node.nodeType === 1 && node.matches('.card') && node.onclick) { node.tabIndex = 0; node.setAttribute('role', 'button'); }
}))).observe(document.querySelector('.container'), { childList: true, subtree: true });

function fillCardContent(div, char) {
    char = heroObjectByName(char.nome) || char;
    if (char.img) {
        let img = document.createElement('img');
        img.className = 'card-image';
        setThumb(img, char.img, 480);
        img.alt = char.nome;
        img.loading = 'lazy';
        img.decoding = 'async';
        div.appendChild(img);
    }
    const number = heroObjectByName(char.nome)?.numero;
    if (number != null) {
        const badge = document.createElement('small');
        badge.className = 'hero-draw-number'; badge.textContent = '#' + number;
        badge.title = 'Número fixo no catálogo';
        div.appendChild(badge);
    }
    let textSpan = document.createElement('span');
    textSpan.innerText = char.nome;
    if (!char.img) textSpan.style.margin = "auto";
    div.appendChild(textSpan);
    const info = document.createElement('button');
    info.type = 'button'; info.className = 'card-info'; info.textContent = 'i';
    info.title = 'Ver habilidade e baralho'; info.setAttribute('aria-label', 'Ver habilidade e baralho de ' + char.nome);
    info.onclick = event => { event.stopPropagation(); HeroPage.openSheet(char.nome); };
    div.appendChild(info);
}

function getPlayerDisplayName(role) {
    if (!gameState || !gameState.playerNames) return 'J' + role;
    if (gameState.mode === 'team' && gameState.slotAssignments) {
        const nameIdx = gameState.slotAssignments[role];
        return gameState.playerNames[nameIdx] || ('Jogador ' + role);
    }
    const idx = role - 1;
    return gameState.playerNames[idx] || ('Jogador ' + role);
}

function getRoomPlayerNameIndex(role) {
    if (!gameState || !gameState.playerNames) return -1;
    const index = gameState.mode === 'team' && gameState.slotAssignments
        ? Number(gameState.slotAssignments[role])
        : Number(role) - 1;
    return Number.isInteger(index) && index >= 0 ? index : -1;
}

function setPlayerNameEditable(element, source, index) {
    if (!element) return;
    element.classList.add('player-name-editable');
    element.tabIndex = 0;
    element.title = 'Clique no nome para corrigir';
    element.setAttribute('aria-label', 'Corrigir nome de ' + element.textContent.trim());
    if (element.dataset.playerNameEditable === 'true') return;
    element.dataset.playerNameEditable = 'true';
    const open = event => {
        event.preventDefault();
        event.stopPropagation();
        openPlayerNameEditor(source, index, element.textContent.trim());
    };
    element.addEventListener('click', open);
    element.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        open(event);
    });
}

function closePlayerNameEditor(overlay) {
    if (!overlay) return;
    if (overlay._escapeHandler) document.removeEventListener('keydown', overlay._escapeHandler);
    overlay.remove();
}

function openPlayerNameEditor(source, index, currentName) {
    const existing = document.getElementById('player-name-editor-overlay');
    if (existing) closePlayerNameEditor(existing);

    const overlay = document.createElement('div');
    overlay.id = 'player-name-editor-overlay';
    overlay.className = 'player-name-editor-backdrop';
    overlay.setAttribute('role', 'presentation');
    overlay.addEventListener('click', event => {
        if (event.target === overlay) closePlayerNameEditor(overlay);
    });

    const form = document.createElement('form');
    form.className = 'player-name-editor';
    form.setAttribute('role', 'dialog');
    form.setAttribute('aria-modal', 'true');
    form.setAttribute('aria-labelledby', 'player-name-editor-title');
    form.addEventListener('click', event => event.stopPropagation());

    const eyebrow = document.createElement('span');
    eyebrow.className = 'player-name-editor-eyebrow';
    eyebrow.textContent = '✏️ CORRIGIR JOGADOR';
    const title = document.createElement('h3');
    title.id = 'player-name-editor-title';
    title.textContent = 'Ajustar nome da partida';
    const description = document.createElement('p');
    description.textContent = 'O nome corrigido será usado no combate e no registro da partida.';
    const label = document.createElement('label');
    label.className = 'player-name-editor-label';
    label.htmlFor = 'player-name-editor-input';
    label.textContent = 'Nome do jogador';
    const input = document.createElement('input');
    input.id = 'player-name-editor-input';
    input.className = 'text-input name-input';
    input.type = 'text';
    input.maxLength = 40;
    input.autocomplete = 'off';
    input.value = currentName || '';
    const error = document.createElement('p');
    error.className = 'player-name-editor-error';
    error.setAttribute('aria-live', 'polite');

    const actions = document.createElement('div');
    actions.className = 'player-name-editor-actions';
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'btn-secondary';
    cancel.textContent = 'Cancelar';
    cancel.addEventListener('click', () => closePlayerNameEditor(overlay));
    const save = document.createElement('button');
    save.type = 'submit';
    save.className = 'player-name-editor-save';
    save.textContent = 'Salvar nome';
    actions.append(cancel, save);
    form.append(eyebrow, title, description, label, input, error, actions);
    attachPlayerNameAutocomplete(input);

    form.addEventListener('submit', async event => {
        event.preventDefault();
        const entered = input.value.trim().replace(/\s+/g, ' ');
        if (!entered) {
            error.textContent = 'Digite um nome para continuar.';
            input.focus();
            return;
        }
        const newName = findCanonicalPlayerName(entered, false) || input.dataset.playerSuggestion || entered;
        save.disabled = true;
        cancel.disabled = true;
        save.textContent = 'Salvando...';
        error.textContent = '';

        try {
            if (source === 'quick') {
                const player = quickState?.players?.[Number(index)];
                if (!player) throw new Error('Este jogador não está mais na partida.');
                if (roomRef && gameState?.mode === 'quick-saved') {
                    const expected = quickState.matchIndex;
                    const result = await roomRef.transaction(current => {
                        if (current?.mode !== 'quick-saved' || current.phase !== 'quick-combat' || current.quickState?.matchIndex !== expected) return;
                        const players = current.quickState.players.map((p, i) => i === Number(index) ? { ...p, name: newName } : p);
                        return { ...current, playerNames: players.map(p => p.name), quickState: { ...current.quickState, players } };
                    });
                    if (!result.committed) throw Error('A partida mudou. Tente novamente.');
                } else player.name = newName;
                closePlayerNameEditor(overlay);
                renderQuickCombat();
                return;
            }

            if (!roomRef || !gameState) throw new Error('A sala não está conectada.');
            const nameIndex = getRoomPlayerNameIndex(index);
            if (nameIndex < 0) throw new Error('Não foi possível localizar este jogador na sala.');
            const playerNames = Array.isArray(gameState.playerNames)
                ? gameState.playerNames.slice()
                : Object.values(gameState.playerNames || {});
            const oldName = String(playerNames[nameIndex] || currentName || '').trim();
            playerNames[nameIndex] = newName;
            const updates = { playerNames };
            const oldLogs = Array.isArray(gameState.combatLogs)
                ? gameState.combatLogs
                : Object.values(gameState.combatLogs || {});
            let logsChanged = false;
            const combatLogs = oldLogs.map(log => {
                if (!log || String(log.winnerName || '').trim() !== oldName) return log;
                logsChanged = true;
                return { ...log, winnerName: newName };
            });
            if (logsChanged) updates.combatLogs = combatLogs;
            await roomRef.update(updates);
            gameState.playerNames = playerNames;
            if (logsChanged) gameState.combatLogs = combatLogs;
            closePlayerNameEditor(overlay);
            if (document.getElementById('screen-combat')?.style.display === 'block') buildCombatInterface();
        } catch (saveError) {
            error.textContent = saveError?.message || 'Não foi possível salvar o nome. Tente novamente.';
            save.disabled = false;
            cancel.disabled = false;
            save.textContent = 'Salvar nome';
        }
    });

    overlay.appendChild(form);
    document.body.appendChild(overlay);
    overlay._escapeHandler = event => {
        if (event.key === 'Escape') closePlayerNameEditor(overlay);
    };
    document.addEventListener('keydown', overlay._escapeHandler);
    input.focus();
    input.select();
}

function getMySlotFromNameIndex(nameIndex) {
    if (!gameState.slotAssignments) return null;
    for (const [slot, idx] of Object.entries(gameState.slotAssignments)) {
        if (parseInt(idx) === nameIndex) return parseInt(slot);
    }
    return null;
}

function formatDuration(ms) {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (hours > 0) {
        return String(hours).padStart(2, '0') + ':' + String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
    }
    return String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
}

function updateCombatTimerDisplay() {
    const el = document.getElementById('combat-timer');
    if (el && gameState) {
        el.innerText = '⏱️ ' + formatDuration(getElapsedMs(gameState.combatTimer));
    }
    const pauseBtn = document.getElementById('btn-pause-combat');
    if (pauseBtn && gameState) {
        pauseBtn.innerText = pauseBtnLabel(gameState.combatTimer);
    }
}

function startCombatTimerDisplay() {
    stopCombatTimerDisplay();
    updateCombatTimerDisplay();
    combatTimerInterval = setInterval(updateCombatTimerDisplay, 1000);
}

function stopCombatTimerDisplay() {
    if (combatTimerInterval) {
        clearInterval(combatTimerInterval);
        combatTimerInterval = null;
    }
}

document.getElementById('btn-pause-combat')?.addEventListener('click', () => {
    if (!gameState || !roomRef) return;
    const firstStart = firstRoomTimerStartUpdates();
    if (firstStart) {
        roomRef.update(firstStart);
        return;
    }
    const timer = gameState.combatTimer;
    const updated = (timer && !timer.paused) ? pauseTimer(timer) : resumeTimer(timer);
    roomRef.update({ combatTimer: updated });
});

// ------------------------------------------------------------
// Ajuste manual do cronômetro (caso alguém pause e esqueça de retomar)
// ------------------------------------------------------------
// Aceita "mm:ss", "h:mm:ss" ou só minutos (ex: "12"). Mantém o estado do
// timer: se estava correndo continua correndo a partir do novo valor; se
// estava pausado continua pausado.
function parseTimeInput(text) {
    if (text === null || text === undefined) return null;
    const parts = String(text).trim().split(':').map(p => p.trim());
    if (parts.length < 1 || parts.length > 3 || parts.some(p => !/^\d+$/.test(p))) return null;
    const n = parts.map(Number);
    let seconds;
    if (n.length === 1) seconds = n[0] * 60;
    else if (n.length === 2) seconds = n[0] * 60 + n[1];
    else seconds = n[0] * 3600 + n[1] * 60 + n[2];
    return seconds * 1000;
}

function timerWithValue(timer, ms) {
    const running = !!(timer && !timer.paused && timer.runStartTime);
    return { accumulatedMs: ms, paused: !running, runStartTime: running ? Date.now() : null };
}

function promptNewTimerMs(timer) {
    const answer = window.prompt('Ajustar o tempo (mm:ss):', formatDuration(getElapsedMs(timer)));
    if (answer === null) return null; // cancelou
    const ms = parseTimeInput(answer);
    if (ms === null) {
        alert('Tempo inválido. Use o formato mm:ss (ex: 12:30).');
        return null;
    }
    return ms;
}

document.getElementById('btn-edit-timer')?.addEventListener('click', () => {
    if (!gameState || !roomRef) return;
    const ms = promptNewTimerMs(gameState.combatTimer);
    if (ms === null) return;
    roomRef.update({ combatTimer: timerWithValue(gameState.combatTimer || newTimer(), ms) });
});

document.getElementById('btn-quick-edit-timer')?.addEventListener('click', () => {
    if (!quickState) return;
    const ms = promptNewTimerMs(quickState.timer);
    if (ms === null) return;
    quickState.timer = timerWithValue(quickState.timer || newTimer(), ms);
    syncSharedQuick(['timer']);
    updateQuickTimerDisplay();
});

document.getElementById('btn-finish-bestof3')?.addEventListener('click', () => {
    window.finishBestOf3Early();
});

const savedQuickPublishing = new Set(), savedQuickPublished = new Map();
function publishSavedQuick(room) {
    const id = room?.quickSessionId, count = Object.values(room?.quickEvents || {}).filter(Boolean).length;
    if (!id || !count || savedQuickPublishing.has(id) || (savedQuickPublished.get(id) || 0) >= count) return;
    savedQuickPublishing.add(id);
    SavedRooms.publishQuick(db, room, heroKey).then(() => { savedQuickPublished.set(id, count); })
        .catch(() => { setTimeout(() => { if (gameState?.quickSessionId === id) publishSavedQuick(gameState); }, 5000); })
        .finally(() => {
            savedQuickPublishing.delete(id);
            if (gameState?.quickSessionId === id && Object.values(gameState.quickEvents || {}).filter(Boolean).length > count) publishSavedQuick(gameState);
        });
}
function syncSharedQuick(fields) {
    if (!roomRef || gameState?.mode !== 'quick-saved' || !quickState) return;
    const expected = quickState.matchIndex, patch = {};
    fields.forEach(key => { patch[key] = quickState[key] ?? null; });
    roomRef.transaction(current => {
        if (!current || current.mode !== 'quick-saved' || current.phase !== 'quick-combat' || current.quickState?.matchIndex !== expected) return;
        return { ...current, quickState: { ...current.quickState, ...patch } };
    }).catch(() => alert('Não foi possível sincronizar a partida. Verifique a conexão.'));
}
function submitSharedQuickWinner(choice) {
    if (!roomRef || !quickState) return;
    const expected = quickState.matchIndex, now = Date.now();
    roomRef.transaction(current => SavedRooms.quickOutcome(current, expected, choice, now))
        .then(result => { if (result.committed) publishSavedQuick(result.snapshot.val()); })
        .catch(() => alert('Não foi possível registrar o resultado. Verifique a conexão.'));
}
function openSaveRoomDialog(quick = false) {
    const dialog = document.getElementById('save-room-dialog'), form = document.getElementById('save-room-form');
    const input = document.getElementById('save-room-code'), message = document.getElementById('save-room-message');
    const submit = document.getElementById('save-room-submit'), cancel = document.getElementById('save-room-cancel');
    const exit = document.getElementById('save-room-exit');
    input.value = gameState?.savedCode || ''; input.disabled = false; message.textContent = '';
    submit.hidden = false; submit.disabled = false; cancel.textContent = 'Cancelar'; exit.hidden = true;
    cancel.onclick = () => dialog.close();
    exit.onclick = () => { dialog.close(); goHome(); };
    form.onsubmit = async event => {
        event.preventDefault(); const code = SavedRooms.normalize(input.value);
        if (!SavedRooms.valid(code)) { message.textContent = 'Use 6 letras ou números.'; return; }
        submit.disabled = true; message.textContent = 'Salvando...';
        try {
            if (quick && !roomRef) {
                if (!quickState) throw Error('Partida não encontrada.');
                const session = db.ref('posts').push().key;
                await SavedRooms.createQuick(db, code, { ...quickState, savedPool: quickPool }, session);
                roomId = code; roomRef = db.ref('rooms/' + code);
                window.history.replaceState(window.history.state, '', window.location.pathname + '?room=' + code);
                attachRoomListener();
            } else {
                if (!roomRef || !gameState || !roomId) throw Error('Sala não conectada.');
                const token = db.ref('posts').push().key;
                await SavedRooms.save(db, roomId, code, gameState.savedCode || roomId, token);
            }
            input.disabled = true; submit.hidden = true; exit.hidden = false; cancel.textContent = 'Continuar aqui';
            message.textContent = 'Partida salva. Código: ' + code + '. O cronômetro foi pausado.';
        } catch (error) { message.textContent = error.message || 'Não foi possível salvar a partida.'; }
        finally { submit.disabled = false; }
    };
    if (!dialog.open) dialog.showModal(); input.focus();
}
document.getElementById('btn-save-room')?.addEventListener('click', () => openSaveRoomDialog(false));
document.getElementById('btn-save-quick-room')?.addEventListener('click', () => openSaveRoomDialog(true));

function goHome() {
    stopCombatTimerDisplay();
    stopQuickTimer();
    window.stopLiveRoomPresence?.();
    if (roomRef) roomRef.off();
    hideRerollUI();
    document.getElementById('series-correction-dialog')?.close();
    roomId = null;
    myRole = null;
    myNameIndex = null;
    roomRef = null;
    gameState = null;
    updateRoomHeader();
    quickPool = null;
    resetNavToHome();
    attachFeedListener();
}

// ============================================================
// CONFIGURAÇÃO DE SALA
// ============================================================
function buildNameInputs(count, mode, keepValues) {
    const container = document.getElementById('player-names-inputs');
    // Ao trocar de modo (1v1 <-> equipe) mantém o que já foi digitado
    const previous = keepValues ? Array.from(container.querySelectorAll('.name-input')).map(inp => inp.value) : [];
    const previousCafe = keepValues ? Array.from(container.querySelectorAll('.cafe-checkbox')).map(c => c.checked) : [];
    container.innerHTML = '';
    const showCafe = mode !== 'team';
    for (let i = 0; i < count; i++) {
        const row = document.createElement('div');
        row.className = 'name-input-row';

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'text-input name-input';
        input.removeAttribute('list');
        input.placeholder = 'Jogador ' + (i + 1);
        input.value = previous[i] || '';
        input.dataset.index = i;
        row.appendChild(input);
        attachPlayerNameAutocomplete(input);

        if (showCafe) {
            const label = document.createElement('label');
            label.className = 'cafe-checkbox-label';
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'cafe-checkbox';
            checkbox.dataset.index = i;
            checkbox.checked = !!previousCafe[i];
            label.appendChild(checkbox);
            label.appendChild(document.createTextNode('☕ Café com leite'));
            row.appendChild(label);
        }

        container.appendChild(row);
    }
}

function getCafeComLeiteFlags() {
    const flags = {};
    document.querySelectorAll('.cafe-checkbox').forEach(cb => {
        flags[cb.dataset.index] = cb.checked;
    });
    return flags;
}

function getSelectedMode() {
    const checked = document.querySelector('input[name="game-mode"]:checked');
    return checked ? checked.value : 'single';
}

function getNameInputs() {
    // Só os campos da configuração da sala: antes pegava TODO .name-input da página
    // (inclusive os da tela "Adicionar partida"), e a Melhor de 3 acabava com nomes de sobra.
    const container = document.getElementById('player-names-inputs');
    return Array.from(container.querySelectorAll('.name-input')).map(inp => inp.value.trim() || inp.placeholder);
}

// ============================================================
// CRIAÇÃO E ENTRADA NA SALA
// ============================================================
function showCreatorRolePick() {
    const list = document.getElementById('creator-role-pick-list');
    list.innerHTML = '';

    pendingConfig.playerNames.forEach((name, idx) => {
        const div = document.createElement('div');
        div.className = 'name-claim-item';
        div.innerText = name;
        div.onclick = () => createRoomFromConfig(idx + 1);
        list.appendChild(div);
    });

    showScreen('screen-creator-role-pick');
}

async function createRoomFromConfig(creatorRole) {
    const mode = pendingConfig.mode;
    const playerNames = pendingConfig.playerNames;
    roomId = generateRoomId();

    if (mode === 'team') {
        myRole = null;
        localStorage.setItem('unmatched_role_' + roomId, 'creator');
    } else {
        myRole = creatorRole || 1;
        localStorage.setItem('unmatched_role_' + roomId, String(myRole));
    }

    const initialState = {
        mode,
        phase: 'lobby',
        playerNames,
        cafeComLeite: pendingConfig.cafeComLeite || {},
        heroPool: pendingConfig.heroPool || null,
        boxIds: pendingConfig.boxIds || null,
        mapBoxIds: pendingConfig.mapBoxIds || null,
        creatorRole: mode === 'team' ? null : myRole,
        player2Joined: false,
        nameClaims: {},
        slotAssignments: null,
        winner: null,
        winnerTeam: null,
        combatTimer: null,
        combatLogs: [],
        currentMap: null,
        matchPosted: false,
        presenceVersion: 2,
        createdAt: Date.now()
    };

    if (mode === 'single') {
        Object.assign(initialState, {
            p1Cards: null, p2Cards: null,
            p1Pick: null, p2Pick: null
        });
    } else if (mode === 'bestof3') {
        Object.assign(initialState, buildBestOf3State());
    } else if (mode === 'team') {
        Object.assign(initialState, buildTeamDraftState());
    }

    let created = false;
    for (let attempt = 0; attempt < 8; attempt++) {
        const target = db.ref('rooms/' + roomId);
        const result = await target.transaction(current => current == null ? initialState : undefined);
        if (result.committed) { roomRef = target; created = true; break; }
        localStorage.removeItem('unmatched_role_' + roomId);
        roomId = generateRoomId();
        localStorage.setItem('unmatched_role_' + roomId, mode === 'team' ? 'creator' : String(myRole));
    }
    if (!created) { alert('Não foi possível criar a sala. Tente novamente.'); return; }
    {
        const link = window.location.origin + window.location.pathname + '?room=' + roomId;
        document.getElementById('room-link-input').value = link;
        document.getElementById('waiting-room-code').innerText = roomId;
        document.getElementById('waiting-boxes').innerText = boxSummaryText(pendingConfig.boxIds, pendingConfig.heroPool);
        updateRoomHeader();
        window.history.replaceState({}, '', link);
        showScreen('screen-waiting-room');
        attachRoomListener();
    }
}

function buildBestOf3State() {
    return {
        p1Cards: null, p2Cards: null,
        p1Saved: null, p2Saved: null,
        p1Banned: null, p2Banned: null,
        p1Final: null, p2Final: null,
        p1CombatChoice: null, p2CombatChoice: null,
        p1Used: [], p2Used: [],
        p1Score: 0, p2Score: 0
    };
}

function buildTeamDraftState(excludeNames, poolNames) {
    return {
        teamPool: null,   // sorteado depois da formação das equipes
        teamPicks: { 1: null, 2: null, 3: null, 4: null },
        teamBans: []
    };
}

function joinRoomByCode(code) {
    roomId = code.toUpperCase().trim();
    const link = window.location.origin + window.location.pathname + '?room=' + roomId;
    window.history.replaceState({}, '', link);
    tryJoinRoom();
}

let waitingForHeroes = null, heroRetryBusy = false;
async function retryJoinWhenFree() {
    if (!waitingForHeroes || heroRetryBusy) return;
    if (document.getElementById('screen-join-error').style.display !== 'block' || roomId !== waitingForHeroes) { waitingForHeroes = null; return; }
    const room = openRooms[waitingForHeroes];
    if (room?.phase === 'lobby') {
        const blocked = new Set(HeroDraw.activeHeroes(openRooms, waitingForHeroes));
        const pool = room.heroPool || PERSONAGENS.map(h => h.nome);
        if (pool.filter(name => !blocked.has(CatalogReleases.canonicalHeroName(name))).length < (room.mode === 'bestof3' ? 8 : 4)) return;
    }
    heroRetryBusy = true;
    waitingForHeroes = null;
    try { await tryJoinRoom(); } finally { heroRetryBusy = false; }
}

async function tryJoinRoom() {
    try {
        const target = await SavedRooms.resolve(db, roomId);
        roomId = target.canonical;
    } catch (error) {
        if (window.TournamentFirebase?.findRoomCode && window.openTournamentRoom) {
            try {
                const tournament = await window.TournamentFirebase.findRoomCode(roomId);
                if (tournament) {
                    const code = roomId; roomId = null;
                    showScreen('screen-home');
                    window.openTournamentRoom(tournament, code);
                    return;
                }
            } catch (_) { /* Mantém a mensagem da tentativa original. */ }
        }
        showJoinError(error.message || 'Não foi possível conectar à sala.');
        return;
    }
    updateRoomHeader();
    const savedRole = localStorage.getItem('unmatched_role_' + roomId);
    const savedNameIdx = localStorage.getItem('unmatched_nameidx_' + roomId);

    if (savedRole === 'creator' || savedRole) {
        if (savedRole !== 'creator') myRole = parseInt(savedRole, 10);
        if (savedNameIdx !== null) myNameIndex = parseInt(savedNameIdx, 10);
        attachRoomListener();
        return;
    }

    const ref = db.ref('rooms/' + roomId);
    ref.get().then(async snapshot => {
        if (!snapshot.exists()) {
            showJoinError('Essa sala não existe. Verifique o código.');
            return;
        }
        const data = snapshot.val();

        if (data.mode === 'quick-saved') {
            roomRef = ref;
            attachRoomListener();
            return;
        }
        if (data.mode === 'team') {
            roomRef = ref;
            attachRoomListener();
            return;
        }

        roomRef = ref;

        if (!data.player2Joined) {
            // Vaga livre: entra com o papel que o criador não escolheu.
            const freeRole = (data.creatorRole === 2) ? 1 : 2;
            const result = await HeroDraw.changeRoom(db, roomRef.key, (current, blocked, _, rotation) => {
                if (!current || current.phase !== 'lobby' || current.player2Joined) return;
                return { ...current, player2Joined: true, ...buildDealUpdates(current, blocked, rotation) };
            });
            if (!result.committed) {
                const latest = (await roomRef.get()).val();
                if (latest?.player2Joined) showRejoinChoice(latest);
                else showJoinError('A sala foi alterada. Tente entrar novamente.');
                return;
            }
            myRole = freeRole;
            localStorage.setItem('unmatched_role_' + roomId, String(freeRole));
            attachRoomListener();
            return;
        }

        // A sala já tem os 2 jogadores e este dispositivo não tem registro local
        // dessa sala (ex: perdeu a conexão, trocou de navegador/app, limpou o cache).
        // Em vez de bloquear, deixa a pessoa dizer quem ela é para retomar a posição.
        showRejoinChoice(data);
    }).catch(error => {
        showJoinError(error.message || 'Não foi possível conectar. Verifique sua internet.');
        // Faltaram personagens livres: entra sozinho assim que outra sala liberar.
        if (error.code === 'HEROES_UNAVAILABLE') {
            waitingForHeroes = roomId;
            document.getElementById('join-error-message').innerText += ' Deixe esta tela aberta: você entra sozinho quando houver personagens livres.';
        }
    });
}

function showRejoinChoice(data) {
    showScreen('screen-rejoin-choice');
    document.getElementById('rejoin-p1-name').innerText = (data.playerNames && data.playerNames[0]) || 'Jogador 1';
    document.getElementById('rejoin-p2-name').innerText = (data.playerNames && data.playerNames[1]) || 'Jogador 2';
}

function rejoinAsRole(role) {
    myRole = role;
    localStorage.setItem('unmatched_role_' + roomId, String(role));
    attachRoomListener();
}
window.rejoinAsRole = rejoinAsRole;

function showJoinError(msg) {
    document.getElementById('join-error-message').innerText = msg;
    showScreen('screen-join-error');
}

// No celular (tela de toque) o botão abre o menu de compartilhar do aparelho
// (WhatsApp, Instagram, Telegram...). No computador continua copiando o link.
function canShareRoomLink() {
    return typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches;
}

function flashButtonText(btn, text, original) {
    btn.innerText = text;
    setTimeout(() => { btn.innerText = original; }, 1500);
}

function copyRoomLink() {
    const input = document.getElementById('room-link-input');
    const btn = document.getElementById('btn-copy-link');
    const link = input.value;
    const original = btn.dataset.label || btn.innerText;

    const fallbackCopy = () => {
        input.select();
        const done = () => flashButtonText(btn, 'Copiado! ✅', original);
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(link).then(done).catch(() => { try { document.execCommand('copy'); done(); } catch (e) { /* sem cópia */ } });
        } else {
            try { document.execCommand('copy'); done(); } catch (e) { /* sem cópia */ }
        }
    };

    if (canShareRoomLink()) {
        navigator.share({
            title: 'Unmatched Draft',
            text: 'Bora jogar Unmatched Draft! Entre na minha sala ' + (roomId || '') + ':',
            url: link
        }).catch(err => {
            if (err && err.name === 'AbortError') return; // a pessoa fechou o menu de compartilhar
            fallbackCopy();
        });
    } else {
        fallbackCopy();
    }
}

function copyRoomCode() {
    navigator.clipboard.writeText(gameState?.savedCode || roomId).then(() => {
        const btn = document.getElementById('btn-copy-code');
        const original = btn.innerText;
        btn.innerText = '✓';
        setTimeout(() => { btn.innerText = original; }, 1500);
    });
}

// ============================================================
// LISTENER E RENDERIZAÇÃO PRINCIPAL
// ============================================================
function attachRoomListener() {
    roomRef = db.ref('rooms/' + roomId);
    window.startLiveRoomPresence?.(roomId);
    roomRef.on('value', snapshot => {
        gameState = snapshot.val();
        if (!gameState) {
            goHome();
            return;
        }
        if (gameState.savedCode) {
            const url = new URL(window.location.href);
            if (url.searchParams.get('room') !== gameState.savedCode) {
                url.searchParams.set('room', gameState.savedCode);
                window.history.replaceState(window.history.state, '', url.toString());
            }
        }
        syncMyRole();
        renderGame();
    });
}

function syncMyRole() {
    const deviceId = getDeviceId();
    if (gameState.mode === 'team' && gameState.nameClaims) {
        for (const [idx, claimDevice] of Object.entries(gameState.nameClaims)) {
            if (claimDevice === deviceId) {
                myNameIndex = parseInt(idx, 10);
                localStorage.setItem('unmatched_nameidx_' + roomId, idx);
                if (gameState.slotAssignments) {
                    myRole = getMySlotFromNameIndex(myNameIndex);
                    if (myRole) localStorage.setItem('unmatched_role_' + roomId, String(myRole));
                }
            }
        }
    }
    const playerIndex = gameState.mode === 'team'
        ? myNameIndex
        : (Number.isInteger(myRole) && myRole > 0 ? myRole - 1 : null);
    window.updateLiveRoomPresencePlayer?.(playerIndex);
}

function renderGame() {
    updateRoomHeader();
    renderRerollUI();

    const phase = gameState.phase;
    if (gameState.mode === 'bestof3') syncSeriesStats(gameState);
    if (gameState.mode === 'quick-saved') {
        quickState = gameState.quickState;
        if (!quickState) return;
        quickPool = quickState.savedPool || null;
        boxConfig = { ids: quickState.mapBoxIds || null, heroPool: quickPool, mapBoxIds: CatalogReleases.selectionIds(quickState.mapBoxIds, quickPool, getAllBoxes()) };
        publishSavedQuick(gameState);
        if (phase === 'post-game') {
            stopQuickTimer();
            showQuickResult(getElapsedMs(quickState.timer));
        } else {
            showScreen('screen-quick-combat');
            renderQuickCombat();
            startQuickTimer();
        }
        return;
    }

    // Salas abertas antes da atualização são concluídas automaticamente.
    if (phase === 'roll') {
        showScreen('screen-direct-draw');
        resolveLegacyDraw();
        return;
    }

    if (phase === 'lobby') {
        if (gameState.mode === 'team' && myNameIndex === null) {
            renderNameClaim();
        } else {
            renderWaitingRoom();
        }
        return;
    }

    if (phase === 'name-claim') {
        renderNameClaim();
        return;
    }

    if (phase === 'team-assignment') {
        renderTeamAssignment();
        return;
    }

    if (phase === 'cafe-pick-single' || phase === 'cafe-pick-b3') {
        showScreen('screen-cafe-pick');
        renderCafePick();
        return;
    }

    if (phase === 'single-pick') {
        if (gameState.p1Pick && gameState.p2Pick) {
            roomRef.update({ phase: 'single-combat' });
            return;
        }
        showScreen('screen-single-pick');
        buildSinglePickInterface();
        return;
    }

    if ((phase.startsWith('phase') || phase.startsWith('team-')) && phase !== 'team-combat') {
        showScreen('screen-draft');
        const roleLabel = document.getElementById('my-role-label');
        if (roleLabel) {
            const label = myRole ? getPlayerDisplayName(myRole) : '-';
            roleLabel.innerText = myRole ? (PLAYER_COLORS[myRole].name + ' (' + label + ')') : '-';
        }
        if (phase.startsWith('team-')) buildTeamDraftInterface();
        else buildDraftInterface();
        return;
    }

    if (phase === 'combat' || phase === 'single-combat' || phase === 'team-combat') {
        showScreen('screen-combat');
        buildCombatInterface();
        return;
    }

    if (phase === 'post-game') {
        stopCombatTimerDisplay();
        renderPostGame();
        postMatchAutomatically();
        return;
    }
}

// Encerra a partida de forma compartilhada e solicita o registro no feed
// assim que o estado final chega do Firebase (em qualquer dispositivo).
function finishRoomMatch(updates) {
    if (!roomRef || !gameState || gameState.phase === 'post-game') return;
    // A chave do post e a hora do fim são definidas aqui, junto com o resultado,
    // para que QUALQUER aparelho consiga publicar exatamente o mesmo post.
    const postKey = db.ref('posts').push().key;
    const finishedAt = Date.now();
    // Grava todos os dados finais de uma vez. A transação impede dois
    // aparelhos que escolheram quase juntos de sobrescreverem o resultado.
    roomRef.transaction(current => {
        if (current === null) return null;           // sem cópia local: o servidor manda a versão real e roda de novo
        if (current.phase === 'post-game') return;   // outro aparelho já encerrou
        return { ...current, ...updates, phase: 'post-game', postKey, finishedAt };
    }, (error, committed) => {
        if (error) {
            alert('Não foi possível encerrar a partida agora. Verifique sua internet e toque no vencedor de novo.');
            return;
        }
        // Já publica no feed sem depender do outro aparelho abrir a tela final
        if (committed) postMatchAutomatically();
    });
}

// ============================================================
// SALA DE ESPERA
// ============================================================
function renderWaitingRoom() {
    showScreen('screen-waiting-room');
    const code = gameState.savedCode || roomId;
    const link = window.location.origin + window.location.pathname + '?room=' + code;
    document.getElementById('room-link-input').value = link;
    document.getElementById('waiting-room-code').innerText = code;

    const list = document.getElementById('waiting-players-list');
    list.innerHTML = '';

    if (gameState.mode === 'team') {
        document.getElementById('waiting-title').innerText = 'Sala de equipe';
        document.getElementById('waiting-subtitle').innerText = 'Clique no seu nome e envie o código para os outros.';

        gameState.playerNames.forEach((name, idx) => {
            const claimed = gameState.nameClaims && gameState.nameClaims[idx];
            const isMe = claimed === getDeviceId();
            const div = document.createElement('div');
            div.className = 'name-claim-item' + (claimed ? ' claimed' : '') + (isMe ? ' is-me' : '');
            div.innerHTML = '<span class="player-tag player-' + ((idx % 4) + 1) + '">Nome ' + (idx + 1) + '</span><span>' + name + '</span>';
            if (!claimed) {
                div.onclick = () => claimName(idx);
            } else if (isMe) {
                div.innerHTML += ' <span class="you-badge">(Você)</span>';
            } else {
                div.innerHTML += ' <span class="taken-badge">✓</span>';
            }
            list.appendChild(div);
        });

        const claimedCount = gameState.nameClaims ? Object.keys(gameState.nameClaims).length : 0;
        if (claimedCount < 4) {
            document.getElementById('waiting-status').innerText = '⏳ ' + claimedCount + '/4 jogadores entraram...';
        } else {
            document.getElementById('waiting-status').innerText = '✅ Todos entraram! Sorteando equipes...';
        }
    } else {
        document.getElementById('waiting-title').innerText = 'Sala criada';
        const waitingRole = gameState.creatorRole === 2 ? 1 : 2;
        document.getElementById('waiting-subtitle').innerText = 'Envie o link ou código para o Jogador ' + waitingRole + '.';

        const p1Name = gameState.playerNames[0] || 'Jogador 1';
        const p2Name = gameState.playerNames[1] || 'Jogador 2';
        const p1You = gameState.creatorRole === 1 ? ' <span class="you-badge">(Você)</span>' : '';
        const p2You = gameState.creatorRole === 2 ? ' <span class="you-badge">(Você)</span>' : '';
        list.innerHTML = '<div class="waiting-player"><span class="player-tag player-1">J1</span> ' + p1Name + ' ✓' + p1You + '</div>' +
            '<div class="waiting-player"><span class="player-tag player-2">J2</span> ' + p2Name + (gameState.player2Joined ? ' ✓' : ' ⏳') + p2You + '</div>';

        document.getElementById('waiting-status').innerText = gameState.player2Joined
            ? '✅ Segundo jogador entrou! Iniciando...'
            : '⏳ Aguardando o outro jogador entrar...';
    }
}

async function claimName(nameIndex) {
    const deviceId = getDeviceId();
    const claims = gameState.nameClaims || {};

    for (const [idx, dev] of Object.entries(claims)) {
        if (dev === deviceId) return;
    }

    const alreadyClaimed = !!claims[nameIndex];
    if (alreadyClaimed) {
        // Nome já reivindicado por outro dispositivo. Pode ser o mesmo jogador
        // reconectando de um navegador/app diferente (ex: link aberto pelo WhatsApp)
        // — confirma antes de retomar essa posição.
        const name = gameState.playerNames[nameIndex] || ('Nome ' + (nameIndex + 1));
        const ok = window.confirm('O nome "' + name + '" já foi escolhido em outro dispositivo.\n\nSe for você mesmo reconectando, toque OK para retomar essa posição.');
        if (!ok) return;
    }

    myNameIndex = nameIndex;
    localStorage.setItem('unmatched_nameidx_' + roomId, String(nameIndex));
    localStorage.setItem('unmatched_role_' + roomId, 'creator');

    const updates = {};
    updates['nameClaims/' + nameIndex] = deviceId;

    const newClaimCount = alreadyClaimed ? Object.keys(claims).length : Object.keys(claims).length + 1;
    if (newClaimCount >= 4 && !gameState.slotAssignments) {
        const shuffledIndices = shuffleArray([0, 1, 2, 3]);
        updates.slotAssignments = {
            1: shuffledIndices[0],
            2: shuffledIndices[1],
            3: shuffledIndices[2],
            4: shuffledIndices[3]
        };
        updates.phase = 'team-assignment';
        updates.teamPool = null;
        updates.teamPicks = { 1: null, 2: null, 3: null, 4: null };
        updates.teamBans = [];
    }

    roomRef.update(updates);
}

// ============================================================
// NOME (modo equipe - jogadores que entram depois)
// ============================================================
function renderNameClaim() {
    showScreen('screen-name-claim');
    const list = document.getElementById('name-claim-list');
    list.innerHTML = '';

    gameState.playerNames.forEach((name, idx) => {
        const claimed = gameState.nameClaims && gameState.nameClaims[idx];
        const isMe = claimed === getDeviceId();
        const div = document.createElement('div');
        div.className = 'name-claim-item' + (claimed ? ' claimed' : '') + (isMe ? ' is-me' : '');
        div.innerHTML = '<span class="player-tag player-' + ((idx % 4) + 1) + '">Nome ' + (idx + 1) + '</span><span>' + name + '</span>';
        if (!claimed) {
            div.onclick = () => claimName(idx);
        } else if (isMe) {
            div.innerHTML += ' <span class="you-badge">(Você)</span>';
        } else {
            div.innerHTML += ' <span class="taken-badge">✓ Ocupado — toque p/ retomar</span>';
            div.onclick = () => claimName(idx);
        }
        list.appendChild(div);
    });
}

// ============================================================
// EQUIPES DEFINIDAS
// ============================================================
function renderTeamAssignment() {
    showScreen('screen-team-assignment');
    syncMyRole();

    const display = document.getElementById('team-display');
    display.innerHTML = '';

    const slots = gameState.slotAssignments;
    const teamA = [1, 3].map(s => ({ slot: s, name: gameState.playerNames[slots[s]] }));
    const teamB = [2, 4].map(s => ({ slot: s, name: gameState.playerNames[slots[s]] }));

    const teamADiv = document.createElement('div');
    teamADiv.className = 'team-box team-a-box';
    teamADiv.innerHTML = '<h3>Equipe A</h3>';
    teamA.forEach(p => {
        const el = document.createElement('div');
        el.className = 'team-member ' + PLAYER_COLORS[p.slot].class;
        el.innerHTML = '<span class="player-tag ' + PLAYER_COLORS[p.slot].class + '">J' + p.slot + '</span> ' + p.name;
        if (myRole === p.slot) el.innerHTML += ' <span class="you-badge">(Você)</span>';
        teamADiv.appendChild(el);
    });

    const teamBDiv = document.createElement('div');
    teamBDiv.className = 'team-box team-b-box';
    teamBDiv.innerHTML = '<h3>Equipe B</h3>';
    teamB.forEach(p => {
        const el = document.createElement('div');
        el.className = 'team-member ' + PLAYER_COLORS[p.slot].class;
        el.innerHTML = '<span class="player-tag ' + PLAYER_COLORS[p.slot].class + '">J' + p.slot + '</span> ' + p.name;
        if (myRole === p.slot) el.innerHTML += ' <span class="you-badge">(Você)</span>';
        teamBDiv.appendChild(el);
    });

    display.appendChild(teamADiv);
    display.appendChild(teamBDiv);
}

// "Continuar" na tela das equipes: sorteia diretamente os 12 heróis (3 para cada jogador).
// A transação impede sorteios duplicados mesmo com vários jogadores tocando.
document.getElementById('btn-continue-team')?.addEventListener('click', async () => {
    if (!roomRef || !gameState || gameState.phase !== 'team-assignment') return;
    try {
        await HeroDraw.changeRoom(db, roomRef.key, (current, blocked, _, rotation) => {
            if (current?.phase !== 'team-assignment') return;
            return { ...current, ...dealRoomHeroes(current, 'team', [1,2,3,4,1,2,3,4,1,2,3,4], 'team-ban-j4', blocked, rotation,
                { exclude: current.previousHeroes || [] }), previousHeroes: null };
        });
    } catch (error) { alert(error.message); }
});

// ============================================================
// COMBATE ÚNICO - ESCOLHA SIMULTÂNEA
// ============================================================
function buildSinglePickInterface() {
    const myCards = myRole === 1 ? gameState.p1Cards : gameState.p2Cards;
    const myPick = myRole === 1 ? gameState.p1Pick : gameState.p2Pick;
    const container = document.getElementById('single-pick-cards');
    const confirmBtn = document.getElementById('btn-confirm-single-pick');
    const waitingDiv = document.getElementById('single-pick-waiting');

    if (myPick) {
        container.style.display = 'none';
        confirmBtn.style.display = 'none';
        waitingDiv.style.display = 'block';
        document.getElementById('single-pick-instructions').innerText = 'Escolha confirmada! Aguardando o oponente...';
        return;
    }

    container.style.display = 'grid';
    confirmBtn.style.display = 'block';
    waitingDiv.style.display = 'none';
    container.innerHTML = '';
    selectedCardIndex = null;
    confirmBtn.disabled = true;

    myCards.forEach((char, index) => {
        let div = document.createElement('div');
        div.className = 'card';
        fillCardContent(div, char);
        div.onclick = () => {
            document.querySelectorAll('#single-pick-cards .card').forEach(c => c.classList.remove('selected'));
            div.classList.add('selected');
            selectedCardIndex = index;
            confirmBtn.disabled = false;
        };
        container.appendChild(div);
    });
}

document.getElementById('btn-confirm-single-pick')?.addEventListener('click', () => {
    if (selectedCardIndex === null) return;
    const myCards = myRole === 1 ? gameState.p1Cards : gameState.p2Cards;
    const field = myRole === 1 ? 'p1Pick' : 'p2Pick';
    const pick = myCards[selectedCardIndex];

    roomRef.update({ [field]: pick });
});

// ============================================================
// CAFÉ COM LEITE — escolha manual de herói(s), sem sorteio
// ============================================================
// Jogador(es) marcados como "café com leite" na criação da sala escolhem
// livremente seu(s) próprio(s) herói(s) (1 no Combate Único, 4 na Melhor
// de 3) ANTES do sorteio normal acontecer. Depois que todos os jogadores
// café com leite confirmarem, o(s) jogador(es) normal(is) recebe(m) o
// sorteio de sempre (agora sem os heróis já escolhidos) e o jogo segue
// no fluxo de sempre (single-pick / fase de banimentos).
let cafeTempSelection = [];

function cafeRequiredCount() {
    return gameState.phase === 'cafe-pick-b3' ? 4 : 1;
}

function renderCafePick() {
    const cafeFlags = gameState.cafeComLeite || {};
    const cafeRoles = [1, 2].filter(r => cafeFlags[r - 1]);
    const amCafe = myRole && cafeFlags[myRole - 1];
    const required = cafeRequiredCount();

    const titleEl = document.getElementById('cafe-pick-title');
    const instructionsEl = document.getElementById('cafe-pick-instructions');
    const activeDiv = document.getElementById('cafe-pick-active');
    const waitingDiv = document.getElementById('cafe-pick-waiting');
    const gridEl = document.getElementById('cafe-pick-cards');
    const confirmBtn = document.getElementById('btn-confirm-cafe-pick');
    const counterEl = document.getElementById('cafe-pick-counter');

    if (titleEl) titleEl.innerText = '☕ Café com Leite';

    const cafePicks = gameState.cafePicks || {};

    // Ordem de escolha: sempre o café com leite de menor número de jogador
    // que ainda não completou sua escolha. Um café com leite só escolhe
    // depois que o(s) anterior(es) já tiverem confirmado os seus.
    const currentTurnRole = cafeRoles.find(r => (cafePicks[r] || []).length < required);

    // Todo mundo já escolheu: um cliente qualquer finaliza o sorteio pros
    // jogadores normais (protegido por transaction).
    if (!currentTurnRole) {
        finalizeCafePickIfNeeded();
    }

    if (!amCafe) {
        activeDiv.style.display = 'none';
        waitingDiv.style.display = 'block';
        if (currentTurnRole) {
            document.getElementById('cafe-pick-waiting-text').innerText =
                '⏳ Aguardando ' + getPlayerDisplayName(currentTurnRole) + ' (café com leite) escolher ' +
                (required > 1 ? ('os ' + required + ' heróis') : 'o herói') +
                ' — depois disso o sorteio acontece normalmente pra você.';
        } else {
            document.getElementById('cafe-pick-waiting-text').innerText = '⏳ Preparando o sorteio...';
        }
        return;
    }

    const myPicks = cafePicks[myRole] || [];
    if (myPicks.length === required) {
        activeDiv.style.display = 'none';
        waitingDiv.style.display = 'block';
        document.getElementById('cafe-pick-waiting-text').innerText = '⏳ Escolha confirmada! Aguardando os outros jogadores...';
        return;
    }

    if (currentTurnRole !== myRole) {
        // Sou café com leite, mas ainda não é minha vez (outro café com
        // leite de número menor ainda está escolhendo).
        activeDiv.style.display = 'none';
        waitingDiv.style.display = 'block';
        document.getElementById('cafe-pick-waiting-text').innerText =
            '⏳ Aguarde sua vez! Agora é a vez de ' + getPlayerDisplayName(currentTurnRole) + ' escolher.';
        return;
    }

    activeDiv.style.display = 'block';
    waitingDiv.style.display = 'none';
    if (instructionsEl) {
        instructionsEl.innerText = required > 1
            ? ('Escolha ' + required + ' heróis pra usar na sua Melhor de 3 (sem sorteio).')
            : 'Escolha o herói que você vai usar (sem sorteio).';
    }

    // Heróis já escolhidos por QUALQUER café com leite (inclusive de uma
    // vez anterior) ficam fora da lista, pra nunca repetir.
    const takenNames = new Set();
    cafeRoles.forEach(r => (cafePicks[r] || []).forEach(h => takenNames.add(CatalogReleases.canonicalHeroName(h.nome))));

    gridEl.innerHTML = '';
    confirmBtn.disabled = cafeTempSelection.length !== required;
    if (counterEl) counterEl.innerText = cafeTempSelection.length + ' / ' + required;

    // Personagens presos em outra sala aparecem apagados e não podem ser escolhidos.
    const busy = busyHeroNames();
    const kept = cafeTempSelection.filter(h => !busy.has(h.nome));
    if (kept.length !== cafeTempSelection.length) {
        cafeTempSelection = kept;
        confirmBtn.disabled = true;
        if (counterEl) counterEl.innerText = kept.length + ' / ' + required;
    }
    const cafeAllowed = gameState.heroPool && gameState.heroPool.length ? new Set(gameState.heroPool.map(CatalogReleases.canonicalHeroName)) : null;
    PERSONAGENS.filter(char => !takenNames.has(char.nome) && (!cafeAllowed || cafeAllowed.has(char.nome))).forEach(char => {
        const div = document.createElement('div');
        const isSelected = cafeTempSelection.some(h => h.nome === char.nome);
        div.className = 'card' + (isSelected ? ' selected' : '');
        fillCardContent(div, char);
        if (busy.has(char.nome)) {
            div.classList.add('busy');
            div.setAttribute('aria-disabled', 'true');
            const note = document.createElement('small');
            note.className = 'busy-note'; note.textContent = 'Em outra sala';
            div.appendChild(note);
            gridEl.appendChild(div);
            return;
        }
        div.onclick = () => {
            const idx = cafeTempSelection.findIndex(h => h.nome === char.nome);
            if (idx >= 0) {
                cafeTempSelection.splice(idx, 1);
            } else {
                if (cafeTempSelection.length >= required) return;
                cafeTempSelection.push(char);
            }
            renderCafePick();
        };
        gridEl.appendChild(div);
    });
}

// A escolha manual também reserva o personagem no mesmo nó compartilhado.
document.getElementById('btn-confirm-cafe-pick')?.addEventListener('click', async () => {
    const required = cafeRequiredCount();
    if (cafeTempSelection.length !== required || !myRole || !roomRef) return;
    const role = myRole, chosen = cafeTempSelection.slice(), id = roomRef.key;
    try {
        await HeroDraw.changeRoom(db, id, (current, blocked, _, rotation) => {
            if (!current || !['cafe-pick-single','cafe-pick-b3'].includes(current.phase)) return;
            const isB3 = current.phase === 'cafe-pick-b3', required = isB3 ? 4 : 1;
            const cafeRoles = [1,2].filter(r => current.cafeComLeite?.[r-1]);
            const picks = current.cafePicks || {};
            if (cafeRoles.find(r => (picks[r] || []).length < required) !== role || chosen.length !== required) return;
            const names = chosen.map(h => h.nome);
            const previouslyChosen = Object.values(picks).flat().filter(Boolean).map(h => h.nome);
            HeroDraw.assertFreeHeroes(names, [...blocked, ...previouslyChosen]);
            if (current.heroPool && names.some(n => !current.heroPool.map(CatalogReleases.canonicalHeroName).includes(n))) throw Error('Personagem fora das caixas selecionadas.');
            const next = { ...current, cafePicks: { ...picks, [role]: chosen } };
            return completeCafeDeal(next, blocked, null, rotation) || next;
        });
        cafeTempSelection = [];
    } catch (error) {
        alert(error.message); cafeTempSelection = [];
        if (gameState && ['cafe-pick-single','cafe-pick-b3'].includes(gameState.phase)) renderCafePick();
    }
});

function completeCafeDeal(current, blocked, _, rotation) {
    if (!current || !['cafe-pick-single','cafe-pick-b3'].includes(current.phase)) return;
    const isB3 = current.phase === 'cafe-pick-b3', flags = current.cafeComLeite || {}, picks = current.cafePicks || {};
    const cafeRoles = [1,2].filter(r => flags[r-1]), normalRoles = [1,2].filter(r => !flags[r-1]);
    const required = isB3 ? 4 : 1;
    if (cafeRoles.some(r => (picks[r] || []).length < required)) return;
    const chosen = cafeRoles.flatMap(r => picks[r].map(h => h.nome));
    HeroDraw.assertFreeHeroes(chosen, blocked);
    const nextPhase = isB3 ? 'phase1-j1-save' : 'single-pick', slotRoles = normalRoles.flatMap(r => Array(isB3 ? 4 : 2).fill(r));
    const updates = slotRoles.length
        ? dealRoomHeroes(current, isB3 ? 'b3' : 'single', slotRoles, nextPhase, blocked, rotation, { mandatory: chosen })
        : { phase: nextPhase, roll: null };
    cafeRoles.forEach(r => {
        if (isB3) updates['p' + r + 'Cards'] = picks[r];
        else updates['p' + r + 'Pick'] = picks[r][0];
    });
    return { ...current, ...updates, cafeResolving: null };
}

// Compatibilidade com salas antigas que já confirmaram todas as escolhas.
let cafeFinalizePending = false;
async function finalizeCafePickIfNeeded() {
    if (!roomRef || cafeFinalizePending) return;
    cafeFinalizePending = true;
    try { await HeroDraw.changeRoom(db, roomRef.key, completeCafeDeal); }
    catch (error) { alert(error.message); }
    finally { cafeFinalizePending = false; }
}

// ============================================================
// DRAFT MELHOR DE 3
// ============================================================
function isMyDraftTurn(phase) {
    if (phase.includes('j1')) return myRole === 1;
    if (phase.includes('j2')) return myRole === 2;
    return false;
}

// Etapas do draft no topo da tela e aviso dos heróis devolvidos ao sorteio.
function renderDraftProgress() {
    const steps = document.getElementById('draft-steps'), released = document.getElementById('draft-released');
    const phase = gameState.phase, team = phase.startsWith('team-');
    const order = team ? Object.keys(TEAM_DRAFT_PHASES) : ['phase1', 'phase2', 'phase3'];
    const labels = team ? order.map(key => (TEAM_DRAFT_PHASES[key].action === 'ban' ? 'Ban' : 'Escolha') + ' J' + TEAM_DRAFT_PHASES[key].actor)
        : ['Salvar', 'Banir', 'Escolha final'];
    const now = team ? order.indexOf(phase) : order.indexOf(phase.split('-')[0]);
    steps.classList.toggle('is-team', team);
    steps.replaceChildren(...labels.map((label, i) => {
        const li = document.createElement('li');
        li.className = i < now ? 'done' : i === now ? 'now' : '';
        if (i === now) li.setAttribute('aria-current', 'step');
        li.textContent = label;
        return li;
    }));
    // Na Melhor de 3 os bans só são mostrados depois que os dois jogadores baniram.
    const banned = (team ? gameState.teamBans || [] : now === 2 ? [gameState.p1Banned, gameState.p2Banned] : []).filter(Boolean);
    released.hidden = !banned.length;
    released.textContent = banned.length ? 'Banidos: ' + banned.map(h => h.nome).join(', ') + '. Já podem sair no sorteio de outras salas.' : '';
}

// Quem espera a vez continua vendo os próprios personagens (ou o conjunto da equipe).
function renderWaitingCards() {
    const title = document.getElementById('draft-waiting-title'), grid = document.getElementById('draft-waiting-cards');
    const team = gameState.phase.startsWith('team-');
    const cards = team ? getAvailableTeamPool() : (myRole && gameState['p' + myRole + 'Cards']) || [];
    const saved = !team && gameState['p' + myRole + 'Saved']?.nome;
    const banned = !team && gameState.phase.startsWith('phase3') && gameState['p' + (myRole === 1 ? 2 : 1) + 'Banned']?.nome;
    title.hidden = !cards.length;
    title.textContent = team ? 'Personagens disponíveis' : 'Seus personagens';
    grid.replaceChildren(...cards.map(hero => {
        const div = document.createElement('div');
        div.className = 'card' + (hero.nome === banned ? ' used' : '');
        fillCardContent(div, hero);
        if (hero.nome === saved || hero.nome === banned) {
            const note = document.createElement('small');
            note.className = 'card-note'; note.textContent = hero.nome === saved ? 'Salvo' : 'Banido';
            div.appendChild(note);
        }
        return div;
    }));
}

function buildDraftInterface() {
    renderDraftProgress();
    const draftActive = document.getElementById('draft-active');
    const draftWaiting = document.getElementById('draft-waiting');

    // Enquanto existe um pedido de re-sorteio aguardando resposta, o draft
    // fica parado para os dois jogadores (evita escolher algo que vai ser resetado).
    const rr = gameState.rerollRequest;
    if (gameState.mode === 'bestof3' && rr && rr.status === 'pending') {
        draftActive.style.display = 'none';
        draftWaiting.style.display = 'block';
        document.getElementById('draft-waiting-text').innerText = rr.by === myRole
            ? '⏳ Aguardando ' + getPlayerDisplayName(rr.by === 1 ? 2 : 1) + ' responder ao seu pedido de re-sorteio...'
            : '🎲 ' + getPlayerDisplayName(rr.by) + ' pediu para re-sortear os personagens. Responda na janela que apareceu.';
        renderWaitingCards();
        return;
    }

    if (!isMyDraftTurn(gameState.phase)) {
        draftActive.style.display = 'none';
        draftWaiting.style.display = 'block';
        document.getElementById('draft-waiting-text').innerText = 'Aguardando ' + getPlayerDisplayName(gameState.phase.includes('j1') ? 1 : 2) + '...';
        renderWaitingCards();
        return;
    }
    draftActive.style.display = 'block';
    draftWaiting.style.display = 'none';

    const title = document.getElementById('draft-phase-title');
    const instr = document.getElementById('draft-instructions');
    const container = document.getElementById('cards-container');
    container.innerHTML = "";
    selectedCardIndex = null;

    let cardsToDisplay = [];

    switch (gameState.phase) {
        case 'phase1-j1-save':
            title.innerText = "Fase 1: Salvar Herói";
            instr.innerText = "Escolha 1 herói para SALVAR secretamente.";
            cardsToDisplay = gameState.p1Cards;
            break;
        case 'phase1-j2-save':
            title.innerText = "Fase 1: Salvar Herói";
            instr.innerText = "Escolha 1 herói para SALVAR secretamente.";
            cardsToDisplay = gameState.p2Cards;
            break;
        case 'phase2-j1-ban':
            title.innerText = "Fase 2: Banir do Oponente";
            instr.innerText = "Escolha 1 herói do oponente para BANIR.";
            cardsToDisplay = gameState.p2Cards.filter(c => c.nome !== gameState.p2Saved.nome);
            break;
        case 'phase2-j2-ban':
            title.innerText = "Fase 2: Banir do Oponente";
            instr.innerText = "Escolha 1 herói do oponente para BANIR.";
            cardsToDisplay = gameState.p1Cards.filter(c => c.nome !== gameState.p1Saved.nome);
            break;
        case 'phase3-j1-final':
            title.innerText = "Fase 3: Escolha Final";
            instr.innerText = "Escolha seu segundo herói para fechar seu deck de 2.";
            cardsToDisplay = gameState.p1Cards.filter(c => c.nome !== gameState.p1Saved.nome && c.nome !== gameState.p2Banned.nome);
            break;
        case 'phase3-j2-final':
            title.innerText = "Fase 3: Escolha Final";
            instr.innerText = "Escolha seu segundo herói e vá para o combate!";
            cardsToDisplay = gameState.p2Cards.filter(c => c.nome !== gameState.p2Saved.nome && c.nome !== gameState.p1Banned.nome);
            break;
    }

    renderCardGrid(container, cardsToDisplay);
}

// ============================================================
// RE-SORTEIO DE PERSONAGENS (Melhor de 3) — com permissão do oponente
// ============================================================
// Durante o draft da Melhor de 3 (antes do 1º combate), qualquer jogador
// pode pedir para re-sortear os personagens. O pedido fica salvo na sala
// (rerollRequest) e o OUTRO jogador vê uma janela para permitir ou recusar.
// Só quem aceita executa o novo sorteio, então nunca há sorteio duplo.
// Se permitido: os heróis dos jogadores normais são sorteados de novo (os
// de quem é café com leite continuam iguais) e o draft recomeça do zero.
let rerollDeniedTimer = null;

function isBestOf3DraftPhase(phase) {
    return typeof phase === 'string' && /^phase[123]-/.test(phase);
}

function hideRerollUI() {
    const area = document.getElementById('reroll-area');
    const modal = document.getElementById('reroll-modal');
    if (area) area.style.display = 'none';
    if (modal) modal.style.display = 'none';
}

function renderRerollUI() {
    const area = document.getElementById('reroll-area');
    const modal = document.getElementById('reroll-modal');
    if (!area || !modal) return;

    const inDraft = gameState && gameState.mode === 'bestof3' && myRole && isBestOf3DraftPhase(gameState.phase);
    if (!inDraft) {
        hideRerollUI();
        return;
    }

    const req = gameState.rerollRequest || null;
    const cafeFlags = gameState.cafeComLeite || {};
    const iAmCafe = !!cafeFlags[myRole - 1];
    const oppRole = myRole === 1 ? 2 : 1;
    const oppName = getPlayerDisplayName(oppRole);

    // Janela de permissão para quem RECEBEU o pedido
    if (req && req.status === 'pending' && req.by !== myRole) {
        document.getElementById('reroll-modal-text').innerText =
            getPlayerDisplayName(req.by) + ' quer re-sortear os personagens. ' +
            'Se você permitir, os heróis serão sorteados de novo e o draft recomeça do início.';
        modal.style.display = 'flex';
    } else {
        modal.style.display = 'none';
    }

    // Botão de pedir (café com leite não pede: os heróis dele são escolhidos à mão)
    const btn = document.getElementById('btn-request-reroll');
    const status = document.getElementById('reroll-status');
    area.style.display = iAmCafe ? 'none' : 'block';
    status.style.display = 'none';
    btn.disabled = false;
    btn.innerText = '🎲 Re-sortear personagens';

    if (req && req.status === 'pending') {
        if (req.by === myRole) {
            btn.innerText = '✖ Cancelar pedido';
            status.innerText = '⏳ Aguardando ' + oppName + ' permitir...';
            status.style.display = 'block';
        } else {
            btn.disabled = true;
        }
    } else if (req && req.status === 'denied' && req.by === myRole) {
        status.innerText = '❌ ' + oppName + ' não permitiu o re-sorteio.';
        status.style.display = 'block';
        if (!rerollDeniedTimer) {
            rerollDeniedTimer = setTimeout(() => {
                rerollDeniedTimer = null;
                if (roomRef) roomRef.child('rerollRequest').remove();
            }, 4000);
        }
    }
}

document.getElementById('btn-request-reroll')?.addEventListener('click', () => {
    if (!roomRef || !gameState || !myRole || !isBestOf3DraftPhase(gameState.phase)) return;
    const req = gameState.rerollRequest;

    if (req && req.status === 'pending') {
        if (req.by === myRole) roomRef.child('rerollRequest').remove(); // cancelar o meu pedido
        return;
    }

    if (rerollDeniedTimer) { clearTimeout(rerollDeniedTimer); rerollDeniedTimer = null; }
    roomRef.child('rerollRequest').transaction(current => {
        if (current && current.status === 'pending') return; // já existe pedido em aberto
        return { by: myRole, status: 'pending', at: Date.now() };
    });
});

document.getElementById('btn-reroll-deny')?.addEventListener('click', () => {
    if (!roomRef || !gameState || !gameState.rerollRequest) return;
    roomRef.child('rerollRequest').update({ status: 'denied' });
});

document.getElementById('btn-reroll-accept')?.addEventListener('click', async () => {
    if (!roomRef || !gameState) return;
    const req = gameState.rerollRequest;
    if (!req || req.status !== 'pending' || req.by === myRole) return;

    // O draft já passou da fase de escolha: só limpa o pedido.
    if (!isBestOf3DraftPhase(gameState.phase)) {
        roomRef.child('rerollRequest').remove();
        return;
    }

    try {
        await HeroDraw.changeRoom(db, roomRef.key, (current, blocked, _, rotation) => {
            const req = current?.rerollRequest;
            if (!req || req.status !== 'pending' || req.by === myRole || !isBestOf3DraftPhase(current.phase)) return;
            const flags = current.cafeComLeite || {};
            const rerollRoles = [1,2].filter(r => !flags[r-1]), cafeRoles = [1,2].filter(r => flags[r-1]);
            const namesOf = r => (current['p' + r + 'Cards'] || []).map(c => c.nome);
            const oldNames = rerollRoles.flatMap(namesOf), cafeNames = cafeRoles.flatMap(namesOf);
            if (!rerollRoles.length) return;
            const deal = dealRoomHeroes(current, 'b3', rerollRoles.flatMap(r => [r,r,r,r]), 'phase1-j1-save', blocked, rotation,
                { exclude: oldNames, mandatory: cafeNames });
            return { ...current, ...deal, p1Saved: null, p2Saved: null, p1Banned: null, p2Banned: null,
                p1Final: null, p2Final: null, rerollRequest: null, rerollCount: (current.rerollCount || 0) + 1 };
        });
    } catch (error) { alert(error.message); }
});

// ============================================================
// DRAFT MODO EQUIPE
// ============================================================
const TEAM_DRAFT_PHASES = {
    'team-ban-j4': { actor: 4, action: 'ban', next: 'team-pick-j1', title: 'Banir Herói', instr: 'Banir 1 herói antes da escolha do Jogador 1.' },
    'team-pick-j1': { actor: 1, action: 'pick', next: 'team-ban-j3', title: 'Escolher Herói', instr: 'Escolha 1 herói para sua equipe.' },
    'team-ban-j3': { actor: 3, action: 'ban', next: 'team-pick-j2', title: 'Banir Herói', instr: 'Banir 1 herói antes da escolha do Jogador 2.' },
    'team-pick-j2': { actor: 2, action: 'pick', next: 'team-ban-j2', title: 'Escolher Herói', instr: 'Escolha 1 herói para sua equipe.' },
    'team-ban-j2': { actor: 2, action: 'ban', next: 'team-pick-j3', title: 'Banir Herói', instr: 'Banir 1 herói antes da escolha do Jogador 3.' },
    'team-pick-j3': { actor: 3, action: 'pick', next: 'team-ban-j1', title: 'Escolher Herói', instr: 'Escolha 1 herói para sua equipe.' },
    'team-ban-j1': { actor: 1, action: 'ban', next: 'team-pick-j4', title: 'Banir Herói', instr: 'Banir 1 herói antes da escolha do Jogador 4.' },
    'team-pick-j4': { actor: 4, action: 'pick', next: 'team-combat', title: 'Escolher Herói', instr: 'Escolha 1 herói para sua equipe.' }
};

function getAvailableTeamPool() {
    const banned = gameState.teamBans || [];
    const picked = Object.values(gameState.teamPicks || {}).filter(Boolean);
    const removed = [...banned, ...picked].map(c => c.nome);
    return (gameState.teamPool || []).filter(c => !removed.includes(c.nome));
}

function buildTeamDraftInterface() {
    const phaseInfo = TEAM_DRAFT_PHASES[gameState.phase];
    if (!phaseInfo) return;
    renderDraftProgress();

    const draftActive = document.getElementById('draft-active');
    const draftWaiting = document.getElementById('draft-waiting');

    if (myRole !== phaseInfo.actor) {
        draftActive.style.display = 'none';
        draftWaiting.style.display = 'block';
        document.getElementById('draft-waiting-text').innerText = 'Aguardando ' + getPlayerDisplayName(phaseInfo.actor) + ' (' + PLAYER_COLORS[phaseInfo.actor].name + ')...';
        renderWaitingCards();
        return;
    }

    draftActive.style.display = 'block';
    draftWaiting.style.display = 'none';

    document.getElementById('draft-phase-title').innerText = phaseInfo.title + ' — ' + PLAYER_COLORS[phaseInfo.actor].name;
    document.getElementById('draft-instructions').innerText = phaseInfo.instr;

    const container = document.getElementById('cards-container');
    container.innerHTML = "";
    selectedCardIndex = null;

    renderCardGrid(container, getAvailableTeamPool());
}

function renderCardGrid(container, cardsToDisplay) {
    const confirmBtn = document.getElementById('btn-confirm-choice');
    confirmBtn.disabled = true;

    cardsToDisplay.forEach((char, index) => {
        let div = document.createElement('div');
        div.className = 'card';
        fillCardContent(div, char);
        div.onclick = () => {
            document.querySelectorAll('#cards-container .card').forEach(c => c.classList.remove('selected'));
            div.classList.add('selected');
            selectedCardIndex = index;
            confirmBtn.disabled = false;
        };
        container.appendChild(div);
    });
}

document.getElementById('btn-confirm-choice')?.addEventListener('click', () => {
    if (selectedCardIndex === null) return;

    if (gameState.phase.startsWith('team-')) {
        handleTeamDraftConfirm();
        return;
    }

    const phase = gameState.phase;
    let updates = {};
    const pool = getAvailableTeamPool();

    if (phase === 'phase1-j1-save') {
        updates.p1Saved = gameState.p1Cards[selectedCardIndex];
        updates.phase = 'phase1-j2-save';
    } else if (phase === 'phase1-j2-save') {
        updates.p2Saved = gameState.p2Cards[selectedCardIndex];
        updates.phase = 'phase2-j1-ban';
    } else if (phase === 'phase2-j1-ban') {
        let available = gameState.p2Cards.filter(c => c.nome !== gameState.p2Saved.nome);
        updates.p1Banned = available[selectedCardIndex];
        updates.phase = 'phase2-j2-ban';
    } else if (phase === 'phase2-j2-ban') {
        let available = gameState.p1Cards.filter(c => c.nome !== gameState.p1Saved.nome);
        updates.p2Banned = available[selectedCardIndex];
        updates.phase = 'phase3-j1-final';
    } else if (phase === 'phase3-j1-final') {
        let available = gameState.p1Cards.filter(c => c.nome !== gameState.p1Saved.nome && c.nome !== gameState.p2Banned.nome);
        updates.p1Final = [gameState.p1Saved, available[selectedCardIndex]];
        updates.phase = 'phase3-j2-final';
    } else if (phase === 'phase3-j2-final') {
        let available = gameState.p2Cards.filter(c => c.nome !== gameState.p2Saved.nome && c.nome !== gameState.p1Banned.nome);
        updates.p2Final = [gameState.p2Saved, available[selectedCardIndex]];
        updates.phase = 'combat';
    }

    selectedCardIndex = null;
    roomRef.update(updates);
});

function handleTeamDraftConfirm() {
    const phaseInfo = TEAM_DRAFT_PHASES[gameState.phase];
    const available = getAvailableTeamPool();
    const chosen = available[selectedCardIndex];
    let updates = { phase: phaseInfo.next };

    if (phaseInfo.action === 'ban') {
        updates.teamBans = [...(gameState.teamBans || []), chosen];
    } else {
        updates['teamPicks/' + phaseInfo.actor] = chosen;
    }

    if (phaseInfo.next === 'team-combat') {
        updates.phase = 'team-combat';
    }

    selectedCardIndex = null;
    roomRef.update(updates);
}

// ============================================================
// COMBATE
// ============================================================
function currentCombatTurn() {
    if (!gameState.p1CombatChoice) return 1;
    if (!gameState.p2CombatChoice) return 2;
    return null;
}

function renderMapDrawSection(ids, onlyLarge, onDraw, boxIds) {
    const btn = document.getElementById(ids.btn);
    const resultBox = document.getElementById(ids.result);
    const img = document.getElementById(ids.img);
    const nameEl = document.getElementById(ids.name);
    const rerollBtn = ids.reroll ? document.getElementById(ids.reroll) : null;
    if (!btn) return;

    const map = ids.getMap();
    const used = ids.getUsed ? ids.getUsed() : [];
    const eligible = CatalogReleases.mapPool(MAPAS_TODOS, boxIds, onlyLarge);
    const draw = exclude => {
        const picked = drawRandomMap(onlyLarge, exclude, used, boxIds);
        if (picked) onDraw(picked);
    };
    btn.disabled = !eligible.length;
    btn.textContent = eligible.length ? '🗺️ Quer sortear um mapa?' :
        (onlyLarge ? 'Nenhum mapa para equipes nas caixas escolhidas' : 'Nenhum mapa nas caixas escolhidas');
    if (map) {
        btn.style.display = 'none';
        resultBox.style.display = 'flex';
        if (map.img) { if (img.dataset.map !== map.img) { img.dataset.map = map.img; setThumb(img, map.img, 900); } img.style.display = ''; }
        else { delete img.dataset.map; img.removeAttribute('src'); img.style.display = 'none'; }
        img.alt = CatalogReleases.canonicalMapName(map.nome);
        nameEl.innerText = '🗺️ Mapa sorteado: ' + CatalogReleases.canonicalMapName(map.nome);
        if (rerollBtn) {
            rerollBtn.style.display = 'inline-flex';
            rerollBtn.disabled = !eligible.some(m => m.nome !== CatalogReleases.canonicalMapName(map.nome));
            rerollBtn.title = rerollBtn.disabled ? 'Não há outro mapa compatível nas caixas escolhidas' : 'Sortear outro mapa';
            rerollBtn.onclick = () => draw([map.nome]);
        }
    } else {
        btn.style.display = 'inline-block';
        resultBox.style.display = 'none';
        if (rerollBtn) rerollBtn.style.display = 'none';
        btn.onclick = () => draw(null);
    }
}

// Etiqueta pequena "Jogador inicial" em cima do card do herói (ou do lado da
// equipe) de quem começa. Substitui o texto grande que ficava na tela.
function setStarterTag(target) {
    const tag = document.createElement('div');
    tag.className = 'starter-tag';
    tag.innerText = 'Jogador inicial';
    target.insertBefore(tag, target.firstChild);
}

function clearStarterTags(root) {
    root.querySelectorAll('.starter-tag').forEach(t => t.remove());
}

function renderRoomStartingPlayer() {
    const el = document.getElementById('room-starting-player');
    if (el) el.style.display = 'none';
    const screen = document.getElementById('screen-combat');
    if (!screen) return;
    clearStarterTags(screen);

    const sp = gameState && gameState.startingPlayer;
    if (!sp) return;
    const target = gameState.phase === 'team-combat'
        ? screen.querySelector(sp === 1 ? '.team-side.team-a' : '.team-side.team-b')
        : document.getElementById(sp === 1 ? 'fighter-p1' : 'fighter-p2');
    if (target) setStarterTag(target);
}

// Sorteia quem começa jogando e retorna as atualizações do timer, mas só
// se o timer da sala ainda não tiver sido iniciado de verdade (existe mas
// pausado com 0 tempo acumulado, ou nem existe ainda). Se já foi iniciado
// alguma vez (mesmo que esteja pausado agora), não redesenha o timer nem o
// jogador inicial de novo.
function firstRoomTimerStartUpdates() {
    const timer = gameState.combatTimer;
    const neverStarted = !timer || (timer.paused && (timer.accumulatedMs || 0) === 0);
    if (!neverStarted) return null;
    const updates = { combatTimer: resumeTimer(timer || newTimer()) };
    // Só o 1º combate sorteia quem começa. Depois, quem venceu o anterior escolhe.
    if (!SeriesResults.starterChooser(gameState) && !gameState.startingPlayer) updates.startingPlayer = secureRandomInt(2) + 1;
    return updates;
}

function renderStarterChoice() {
    const box = document.getElementById('starter-choice');
    const chooser = gameState.phase === 'combat' ? SeriesResults.starterChooser(gameState) : 0;
    box.hidden = !chooser;
    if (!chooser) return;
    const text = document.getElementById('starter-choice-text'), buttons = document.getElementById('starter-choice-buttons');
    const starter = gameState.startingPlayer, mine = chooser === myRole;
    buttons.replaceChildren();
    box.classList.toggle('is-asking', mine && !starter);
    if (starter) { text.textContent = getPlayerDisplayName(starter) + (starter === myRole ? ' (você)' : '') + ' começa este combate.'; return; }
    if (!mine) { text.textContent = getPlayerDisplayName(chooser) + ' venceu o combate anterior e está escolhendo quem começa.'; return; }
    text.textContent = 'Você venceu o combate anterior. Quem começa este?';
    const round = SeriesResults.logsOf(gameState).length;
    [myRole, 3 - myRole].forEach(role => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = role === myRole ? '' : 'btn-secondary';
        button.textContent = role === myRole ? 'Eu começo' : getPlayerDisplayName(role) + ' começa';
        button.onclick = async () => {
            buttons.querySelectorAll('button').forEach(b => { b.disabled = true; });
            try { await roomRef.transaction(current => SeriesResults.chooseStarter(current, round, myRole, role), undefined, false); }
            catch (_) { alert('Não foi possível salvar quem começa. Tente de novo.'); }
            if (gameState?.phase === 'combat') renderStarterChoice();
        };
        buttons.appendChild(button);
    });
}

function renderRoomMapDraw(onlyLarge) {
    renderMapDrawSection({
        btn: 'btn-draw-map',
        result: 'map-draw-result',
        img: 'map-draw-image',
        name: 'map-draw-name',
        reroll: 'btn-reroll-map',
        getMap: () => gameState.currentMap,
        getUsed: () => (gameState.combatLogs || []).map(l => l.mapName).filter(Boolean)
    }, onlyLarge, (map) => {
        if (!roomRef) return;
        const updates = { currentMap: map };
        const timerUpdates = firstRoomTimerStartUpdates();
        if (timerUpdates) Object.assign(updates, timerUpdates);
        roomRef.update(updates);
    }, CatalogReleases.selectionIds(gameState.mapBoxIds || gameState.boxIds, gameState.heroPool, getAllBoxes()));
}

// Indicador minúsculo com a posição do herói no Ranking, no canto da imagem
// dos cards do confronto (sala e Sorteio Rápido). Usa o mesmo ranking da tela
// Ranking e só aparece quando as estatísticas terminam de carregar.
async function ensureHeroRankRows() {
    if (heroRankRows) return heroRankRows;
    try {
        const stats = await ensureHeroStatsCache(false);
        heroRankRows = computeHeroRanking(stats);
    } catch (e) { /* sem estatísticas: sem indicador */ }
    return heroRankRows;
}

async function applyRankBadges(rootId) {
    const root = document.getElementById(rootId);
    if (!root) return;
    const rows = await ensureHeroRankRows();
    if (!rows) return;
    const byName = new Map(rows.map(r => [r.hero.nome, r]));
    root.querySelectorAll('.fighter-card').forEach(card => {
        const old = card.querySelector('.rank-badge');
        if (old) old.remove();
        const img = card.querySelector('.card-image');
        const nameSpan = card.querySelector('span');
        const heroName = img ? img.alt : (nameSpan ? nameSpan.innerText : null);
        const r = heroName && byName.get(heroName);
        if (!r) return;
        const badge = document.createElement('span');
        badge.className = 'rank-badge' + (r.games === 0 ? ' nogames' : (r.rank <= 3 ? ' r' + r.rank : ''));
        badge.innerText = '#' + r.rank;
        badge.title = 'Posição no ranking';
        card.appendChild(badge);
    });
}

function buildCombatInterface() {
    buildCombatInterfaceInner();
    renderRoomStartingPlayer();
    applyRankBadges('screen-combat');
}

function buildCombatInterfaceInner() {
    if (!gameState.combatTimer && roomRef) {
        roomRef.update({ combatTimer: newTimer() });
    }
    if (!combatTimerInterval) startCombatTimerDisplay();

    const isTeam = gameState.phase === 'team-combat';
    const isSingle = gameState.phase === 'single-combat';

    document.getElementById('combat-scoreboard').style.display = isTeam || isSingle ? 'none' : 'flex';
    document.getElementById('matchup-1v1').style.display = isTeam ? 'none' : 'flex';
    document.getElementById('matchup-teams').style.display = isTeam ? 'flex' : 'none';
    document.getElementById('judge-1v1').style.display = isTeam ? 'none' : 'flex';
    document.getElementById('judge-teams').style.display = isTeam ? 'flex' : 'none';

    const finishBtn = document.getElementById('btn-finish-bestof3');
    if (finishBtn) finishBtn.style.display = (!isSingle && !isTeam) ? 'inline-block' : 'none';

    if (!isSingle && !isTeam) {
        document.getElementById('score-p1').innerText = gameState.p1Score;
        document.getElementById('score-p2').innerText = gameState.p2Score;
        document.getElementById('score-p1-name').innerText = getPlayerDisplayName(1);
        document.getElementById('score-p2-name').innerText = getPlayerDisplayName(2);
        setPlayerNameEditable(document.getElementById('score-p1-name'), 'room', 1);
        setPlayerNameEditable(document.getElementById('score-p2-name'), 'room', 2);


    }

    renderSeriesResults();
    renderStarterChoice();
    const combatActive = document.getElementById('combat-active');
    const combatWaiting = document.getElementById('combat-waiting');
    const matchupArea = document.getElementById('combat-matchup-area');

    if (isSingle) {
        combatActive.style.display = 'none';
        combatWaiting.style.display = 'none';
        matchupArea.style.display = 'block';
        document.getElementById('combat-matchup-title').innerText = '🔥 CONFRONTO! 🔥';
        document.getElementById('combat-judge-text').innerText = 'Quem venceu este combate?';

        const fP1 = document.getElementById('fighter-p1');
        const fP2 = document.getElementById('fighter-p2');
        fP1.innerHTML = "";
        fP2.innerHTML = "";
        fillCardContent(fP1, gameState.p1Pick);
        fillCardContent(fP2, gameState.p2Pick);
        const p1Tag = document.createElement('small');
        p1Tag.className = 'fighter-player-name';
        p1Tag.innerText = getPlayerDisplayName(1);
        setPlayerNameEditable(p1Tag, 'room', 1);
        fP1.appendChild(p1Tag);
        const p2Tag = document.createElement('small');
        p2Tag.className = 'fighter-player-name';
        p2Tag.innerText = getPlayerDisplayName(2);
        setPlayerNameEditable(p2Tag, 'room', 2);
        fP2.appendChild(p2Tag);
        renderMatchupOdds(fP1, gameState.p1Pick, fP2, gameState.p2Pick);

        document.getElementById('judge-1v1').innerHTML =
            '<button onclick="registerWinner(1)">' + getPlayerDisplayName(1) + ' Venceu</button>' +
            '<button onclick="registerWinner(2)">' + getPlayerDisplayName(2) + ' Venceu</button>';
        renderRoomMapDraw(false);
        return;
    }

    if (isTeam) {
        combatActive.style.display = 'none';
        combatWaiting.style.display = 'none';
        matchupArea.style.display = 'block';
        document.getElementById('combat-matchup-title').innerText = '🔥 CONFRONTO DE EQUIPES! 🔥';
        document.getElementById('combat-judge-text').innerText = 'Qual equipe venceu?';

        const picks = gameState.teamPicks;
        const teamAFighters = document.getElementById('team-a-fighters');
        const teamBFighters = document.getElementById('team-b-fighters');
        teamAFighters.innerHTML = '';
        teamBFighters.innerHTML = '';

        [1, 3].forEach(slot => {
            const div = document.createElement('div');
            div.className = 'fighter-card ' + PLAYER_COLORS[slot].class;
            fillCardContent(div, picks[slot]);
            const label = document.createElement('small');
            label.innerText = getPlayerDisplayName(slot);
            setPlayerNameEditable(label, 'room', slot);
            div.appendChild(label);
            teamAFighters.appendChild(div);
        });

        [2, 4].forEach(slot => {
            const div = document.createElement('div');
            div.className = 'fighter-card ' + PLAYER_COLORS[slot].class;
            fillCardContent(div, picks[slot]);
            const label = document.createElement('small');
            label.innerText = getPlayerDisplayName(slot);
            setPlayerNameEditable(label, 'room', slot);
            div.appendChild(label);
            teamBFighters.appendChild(div);
        });

        const teamANames = [1, 3].map(s => getPlayerDisplayName(s)).join(' + ');
        const teamBNames = [2, 4].map(s => getPlayerDisplayName(s)).join(' + ');
        document.getElementById('team-a-label').innerText = 'Equipe A: ' + teamANames;
        document.getElementById('team-b-label').innerText = 'Equipe B: ' + teamBNames;
        renderRoomMapDraw(true);
        return;
    }

    const turn = currentCombatTurn();

    if (turn !== null) {
        matchupArea.style.display = 'none';

        if (turn !== myRole) {
            combatActive.style.display = 'none';
            combatWaiting.style.display = 'block';
            return;
        }

        combatActive.style.display = 'block';
        combatWaiting.style.display = 'none';

        const container = document.getElementById('combat-choices');
        container.innerHTML = "";
        const pool = myRole === 1 ? gameState.p1Final : gameState.p2Final;
        const used = (myRole === 1 ? gameState.p1Used : gameState.p2Used) || [];
        const confirmCombatBtn = document.getElementById('btn-confirm-combat');
        confirmCombatBtn.disabled = true;

        document.getElementById('combat-title').innerText = getPlayerDisplayName(myRole) + ' — Escolha secretamente';

        let tempChoice = null;
        pool.forEach((char) => {
            let isUsed = used.some(u => u.nome === char.nome);
            let div = document.createElement('div');
            div.className = 'card' + (isUsed ? ' used' : '');
            fillCardContent(div, char);

            if (!isUsed) {
                div.onclick = () => {
                    document.querySelectorAll('#combat-choices .card').forEach(c => c.classList.remove('selected'));
                    div.classList.add('selected');
                    tempChoice = char;
                    confirmCombatBtn.disabled = false;
                };
            }
            container.appendChild(div);
        });

        confirmCombatBtn.onclick = () => {
            if (!tempChoice) return;
            const role = myRole, choice = tempChoice, expectedRound = SeriesResults.logsOf(gameState).length;
            const field = 'p' + role;
            roomRef.transaction(current => {
                if (current?.phase !== 'combat' || SeriesResults.logsOf(current).length !== expectedRound ||
                    current[field + 'CombatChoice'] || (role === 2 && !current.p1CombatChoice) ||
                    (current[field + 'Used'] || []).some(h => h.nome === choice.nome) ||
                    !(current[field + 'Final'] || []).some(h => h.nome === choice.nome)) return;
                return { ...current, [field + 'CombatChoice']: choice };
            }, undefined, false).catch(() => alert('Não foi possível confirmar o personagem.'));
        };
    } else {
        combatActive.style.display = 'none';
        combatWaiting.style.display = 'none';
        matchupArea.style.display = 'block';
        document.getElementById('combat-judge-text').innerText = 'Quem venceu este combate?';

        const fP1 = document.getElementById('fighter-p1');
        const fP2 = document.getElementById('fighter-p2');
        fP1.innerHTML = "";
        fP2.innerHTML = "";
        fillCardContent(fP1, gameState.p1CombatChoice);
        fillCardContent(fP2, gameState.p2CombatChoice);
        const p1Tag2 = document.createElement('small');
        p1Tag2.className = 'fighter-player-name';
        p1Tag2.innerText = getPlayerDisplayName(1);
        setPlayerNameEditable(p1Tag2, 'room', 1);
        fP1.appendChild(p1Tag2);
        const p2Tag2 = document.createElement('small');
        p2Tag2.className = 'fighter-player-name';
        p2Tag2.innerText = getPlayerDisplayName(2);
        setPlayerNameEditable(p2Tag2, 'room', 2);
        fP2.appendChild(p2Tag2);
        renderMatchupOdds(fP1, gameState.p1CombatChoice, fP2, gameState.p2CombatChoice);

        document.getElementById('judge-1v1').innerHTML =
            '<button onclick="registerWinner(1)">' + getPlayerDisplayName(1) + ' Venceu</button>' +
            '<button onclick="registerWinner(2)">' + getPlayerDisplayName(2) + ' Venceu</button>';
        renderRoomMapDraw(false);
    }
}

window.registerWinner = function(winnerNum) {
    const elapsed = getElapsedMs(gameState.combatTimer);
    const mapName = gameState.currentMap ? gameState.currentMap.nome : null;

    if (gameState.mode === 'single') {
        const p1HeroName = gameState.p1Pick ? gameState.p1Pick.nome : null;
        const p2HeroName = gameState.p2Pick ? gameState.p2Pick.nome : null;
        recordHeroBattleResult(
            [winnerNum === 1 ? p1HeroName : p2HeroName],
            [winnerNum === 1 ? p2HeroName : p1HeroName]
        );

        const combatLogs = [{
            round: 1,
            p1Hero: p1HeroName || '?',
            p2Hero: p2HeroName || '?',
            winnerName: getPlayerDisplayName(winnerNum),
            durationMs: elapsed,
            mapName
        }];
        finishRoomMatch({
            winner: winnerNum,
            matchDurationMs: elapsed,
            combatLogs,
            combatTimer: null
        });
        return;
    }

    registerSeriesWinner(winnerNum);
};

const seriesStatsPending = new Set(), seriesStatsDone = new Set();
function syncSeriesStats(room) {
    for (const log of SeriesResults.logsOf(room)) {
        if (!log.statsId || !log.statsRevision) continue;
        const tag = log.statsId + ':' + log.statsRevision;
        if (seriesStatsPending.has(tag) || seriesStatsDone.has(tag)) continue;
        seriesStatsPending.add(tag);
        Promise.all([1,2].map(role => {
            const hero = log['p' + role + 'Hero'];
            if (!hero || hero === '?') return;
            return db.ref('heroStats/' + heroKey(hero)).transaction(current => SeriesResults.applyHeroRevision(current, log, role, heroKey));
        })).then(() => {
            seriesStatsDone.add(tag); heroStatsCache = null; heroRankRows = null;
        }).catch(() => {
            setTimeout(() => { if (gameState?.mode === 'bestof3') syncSeriesStats(gameState); }, 4000);
        }).finally(() => seriesStatsPending.delete(tag));
    }
}

let seriesRegisterBusy = false;
async function registerSeriesWinner(winner) {
    if (seriesRegisterBusy || !roomRef || gameState?.phase !== 'combat' || ![1,2].includes(myRole)) return;
    const room = gameState, ref = roomRef, expected = SeriesResults.logsOf(room).length;
    const heroes = [room.p1CombatChoice?.nome, room.p2CombatChoice?.nome];
    if (!heroes.every(Boolean)) return;
    const event = db.ref('posts').push().key, postKey = db.ref('posts').push().key, now = Date.now();
    seriesRegisterBusy = true;
    try {
        const result = await ref.transaction(current => SeriesResults.register(current, expected, heroes, winner,
            event, now, getElapsedMs(current?.combatTimer), newTimer(), heroObjectByName, postKey), undefined, false);
        if (!result.committed) { alert('O resultado já foi registrado ou o confronto mudou. Confira o placar.'); return; }
        syncSeriesStats(result.snapshot.val());
    } catch (error) { alert(error.message || 'Não foi possível registrar o resultado.'); }
    finally { seriesRegisterBusy = false; }
}

function renderSeriesResults() {
    const panel = document.getElementById('series-results'), list = document.getElementById('series-results-list');
    const logs = SeriesResults.logsOf(gameState);
    panel.hidden = gameState?.mode !== 'bestof3' || !logs.length;
    list.replaceChildren();
    if (panel.hidden) return;
    logs.forEach((log, index) => {
        const row = document.createElement('div'); row.className = 'series-result-row';
        const info = document.createElement('div'), title = document.createElement('strong'), detail = document.createElement('small');
        const winner = SeriesResults.winnerOf(log, gameState);
        title.textContent = 'Combate ' + (index + 1) + ' · ' + (winner ? getPlayerDisplayName(winner) + ' venceu' : 'Vencedor não identificado');
        detail.textContent = (log.p1Hero || '—') + ' × ' + (log.p2Hero || '—');
        info.append(title, detail);
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'btn-secondary'; button.textContent = 'Corrigir';
        button.disabled = ![1,2].includes(myRole); button.onclick = () => openSeriesCorrection(index);
        row.append(info, button); list.append(row);
    });
}

function openSeriesCorrection(index) {
    if (gameState?.mode !== 'bestof3' || gameState.phase !== 'combat' || ![1,2].includes(myRole)) return;
    const log = SeriesResults.logsOf(gameState)[index]; if (!log) return;
    const dialog = document.getElementById('series-correction-dialog'), form = document.getElementById('series-correction-form');
    const input = document.getElementById('series-correction-winner'), message = document.getElementById('series-correction-message');
    const button = document.getElementById('series-correction-confirm'), ref = roomRef, expected = SeriesResults.fingerprint(gameState);
    document.getElementById('series-correction-title').textContent = 'Corrigir combate ' + (index + 1);
    document.getElementById('series-correction-heroes').textContent = (log.p1Hero || '—') + ' × ' + (log.p2Hero || '—');
    input.replaceChildren();
    for (const role of [1,2]) {
        const option = document.createElement('option'); option.value = String(role); option.textContent = getPlayerDisplayName(role); input.append(option);
    }
    const previous = SeriesResults.winnerOf(log, gameState);
    input.value = previous ? String(previous) : '1'; message.textContent = ''; button.disabled = false;
    document.getElementById('series-correction-cancel').onclick = () => dialog.close();
    form.onsubmit = async event => {
        event.preventDefault(); const winner = Number(input.value);
        if (roomRef !== ref || gameState?.phase !== 'combat') { message.textContent = 'A partida mudou. Feche e tente novamente.'; return; }
        const now = Date.now(), id = db.ref('posts').push().key, key = db.ref('posts').push().key;
        try {
            const preview = SeriesResults.correct(gameState, expected, index, winner, id, now, heroObjectByName, key);
            if (!preview) throw Error('O resultado mudou. Feche e tente novamente.');
            if (preview.phase === 'post-game' && !window.confirm('A correção encerra a Melhor de 3 por ' + preview.p1Score + ' x ' + preview.p2Score + '. Confirmar?')) return;
            button.disabled = true;
            const result = await ref.transaction(current => SeriesResults.correct(current, expected, index, winner, id, now, heroObjectByName, key), undefined, false);
            if (!result.committed) throw Error('O resultado mudou em outro dispositivo. Feche e tente novamente.');
            syncSeriesStats(result.snapshot.val()); dialog.close();
        } catch (error) { message.textContent = error.message || 'Não foi possível corrigir o resultado.'; }
        finally { button.disabled = false; }
    };
    if (!dialog.open) dialog.showModal();
}

// A finalização antecipada também usa o histórico atual e não um placar obsoleto.
window.finishBestOf3Early = async function() {
    if (!gameState || gameState.mode !== 'bestof3' || gameState.phase !== 'combat' || !roomRef || ![1,2].includes(myRole)) return;
    const ref = roomRef, expected = SeriesResults.fingerprint(gameState), key = db.ref('posts').push().key, now = Date.now();
    try {
        const preview = SeriesResults.early(gameState, expected, heroObjectByName, key, now);
        if (!preview) return;
        if (!window.confirm('Finalizar a Melhor de 3? Placar: ' + preview.p1Score + ' x ' + preview.p2Score +
            (preview.isDraw ? ' — empate.' : ' — vencedor: ' + getPlayerDisplayName(preview.winner)))) return;
        const result = await ref.transaction(current => SeriesResults.early(current, expected, heroObjectByName, key, now), undefined, false);
        if (!result.committed) alert('O resultado mudou. Confira o placar e tente novamente.');
    } catch (error) { alert(error.message || 'Não foi possível finalizar a partida.'); }
};

window.registerTeamWinner = function(team) {
    const elapsed = getElapsedMs(gameState.combatTimer);
    const picks = gameState.teamPicks || {};
    const mapName = gameState.currentMap ? gameState.currentMap.nome : null;
    const teamAHeroes = [1, 3].map(s => picks[s] ? picks[s].nome : null).filter(Boolean);
    const teamBHeroes = [2, 4].map(s => picks[s] ? picks[s].nome : null).filter(Boolean);
    recordHeroBattleResult(
        team === 'A' ? teamAHeroes : teamBHeroes,
        team === 'A' ? teamBHeroes : teamAHeroes
    );

    const combatLogs = [{
        round: 1,
        p1Hero: teamAHeroes.join(' & ') || '?',
        p2Hero: teamBHeroes.join(' & ') || '?',
        winnerName: 'Equipe ' + team,
        durationMs: elapsed,
        mapName
    }];
    finishRoomMatch({
        winnerTeam: team,
        matchDurationMs: elapsed,
        combatLogs,
        combatTimer: null
    });
};


// ============================================================
// PÓS-JOGO: REVANCHE E FECHAR SALA
// ============================================================
function renderPostGame() {
    showScreen('screen-post-game');
    postMatchAutomatically();

    let msg = '';
    if (gameState.mode === 'bestof3' && gameState.isDraw) {
        msg = '🤝 Empate! (' + (gameState.p1Score || 0) + ' x ' + (gameState.p2Score || 0) + ')';
    } else if (gameState.mode === 'team' && gameState.winnerTeam) {
        const teamName = gameState.winnerTeam === 'A'
            ? [1, 3].map(s => getPlayerDisplayName(s)).join(' + ')
            : [2, 4].map(s => getPlayerDisplayName(s)).join(' + ');
        msg = '🏆 Equipe ' + gameState.winnerTeam + ' venceu! (' + teamName + ')';
    } else if (gameState.winner) {
        msg = '🏆 Campeão: ' + getPlayerDisplayName(gameState.winner);
    } else if (gameState.mode === 'bestof3') {
        const w = gameState.p1Score >= 2 ? 1 : 2;
        msg = '🏆 Campeão: ' + getPlayerDisplayName(w);
    }

    document.getElementById('post-game-message').innerText = msg;

    const durationEl = document.getElementById('post-game-duration');
    if (durationEl) {
        durationEl.innerText = (gameState.matchDurationMs != null)
            ? '⏱️ Duração da batalha: ' + formatDuration(gameState.matchDurationMs)
            : '';
    }

}

function createBgStatsPlayFile() {
    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    const localDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    const ymd = Number(`${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`);
    const uuid = () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = secureRandomInt(16);
        return (c === 'x' ? r : (r & 3) | 8).toString(16).toUpperCase();
    });

    const teamMode = gameState.mode === 'team';
    const slots = teamMode ? [1, 2, 3, 4] : [1, 2];
    const players = slots.map((slot, i) => ({
        id: i + 1,
        isAnonymous: false,
        metaData: '{"isNpc":0}',
        modificationDate: localDate(now),
        name: getPlayerDisplayName(slot),
        uuid: uuid()
    }));
    let winner = gameState.winner || null;
    if (gameState.mode === 'bestof3' && !winner && !gameState.isDraw) winner = (gameState.p1Score || 0) >= 2 ? 1 : 2;
    const scores = slots.map((slot, i) => {
        const team = teamMode ? ((slot === 1 || slot === 3) ? 'A' : 'B') : null;
        const won = teamMode ? team === gameState.winnerTeam : (!gameState.isDraw && slot === winner);
        let hero = '?';
        if (gameState.mode === 'single') hero = (slot === 1 ? gameState.p1Pick : gameState.p2Pick)?.nome || '?';
        else if (gameState.mode === 'bestof3') {
            const finalHero = gameState.isDraw
                ? (slot === 1 ? gameState.finalP1Hero : gameState.finalP2Hero)
                : (slot === winner ? gameState.finalWinnerHero : gameState.finalLoserHero);
            hero = finalHero?.nome || '?';
        } else if (teamMode) hero = gameState.teamPicks?.[slot]?.nome || '?';
        return {
            metaData: '{}', newPlayer: false, playerRefId: i + 1,
            rank: won ? 1 : 2, role: hero, score: '', seatOrder: i,
            startPlayer: slot === gameState.startingPlayer,
            winner: !!won,
            ...(teamMode ? { team: team } : {})
        };
    });

    const board = (gameState.combatLogs || []).map(c => c.mapName).filter(Boolean).at(-1) || '';
    const gameRefId = 1;
    const logs = gameState.combatLogs || [];
    const expansions = buildBgStatsExpansions([
        ...logs.map(c => [c.p1Hero, c.p2Hero]).flat(),
        ...slots.map(slot => gameState.mode === 'team' ? gameState.teamPicks?.[slot]?.nome : slot === 1 ? gameState.p1Pick?.nome : gameState.p2Pick?.nome)
    ]);
    const playLogs = gameState.mode === 'bestof3' && logs.length ? logs : [null];
    const plays = playLogs.map((combat, index) => {
        const p1Won = combat ? SeriesResults.winnerOf(combat, gameState) === 1 : (!gameState.isDraw && winner === 1);
        const p2Won = combat ? SeriesResults.winnerOf(combat, gameState) === 2 : (!gameState.isDraw && winner === 2);
        const hero1 = combat?.p1Hero || scores[0]?.role;
        const hero2 = combat?.p2Hero || scores[1]?.role;
        const combatScores = teamMode || !combat ? scores : [
            { ...scores[0], role: combat.p1Hero || '?', winner: p1Won, rank: p1Won ? 1 : 2 },
            { ...scores[1], role: combat.p2Hero || '?', winner: p2Won, rank: p2Won ? 1 : 2 }
        ];
        return {
            board: combat?.mapName || board,
            durationMin: Math.max(0, Math.round(((combat?.durationMs ?? gameState.matchDurationMs) || 0) / 60000)),
            entryDate: localDate(now), expansionPlays: [...new Set((teamMode ? slots.map(slot => gameState.teamPicks?.[slot]?.nome) : [hero1, hero2]).map(h => expansions.heroToGame[h]).filter(Boolean))].map(gameRefId => ({ gameRefId })), gameRefId,
            ignored: false, manualWinner: true, modificationDate: localDate(now),
            playDate: localDate(now), playDateYmd: ymd,
            playerScores: combatScores, rounds: 1, scoringSetting: 3,
            usesTeams: teamMode, uuid: uuid()
        };
    });
    return {
        about: 'This is a Play file that can be read by Board Game Stats.',
        games: [{
            bggId: 295564, bggName: 'Unmatched Game System', bggYear: 2019,
            cooperative: false, designers: 'Rob Daviau, Justin D. Jacobson',
            highestWins: true, id: gameRefId, isBaseGame: 1, isExpansion: 0,
            maxPlayerCount: 4, maxPlayTime: 40, minAge: 9, minPlayerCount: 2,
            minPlayTime: 20, modificationDate: localDate(now),
            name: 'Unmatched Game System', noPoints: true, rating: 82,
            urlImage: 'https://cf.geekdo-images.com/97szYRbiObtlL-DSnitRaQ__original/img/7wZqBRjBb83CSv8qYtqAUkRrSJM=/0x0/filters:format(png)/pic5088978.png',
            urlThumb: 'https://cf.geekdo-images.com/97szYRbiObtlL-DSnitRaQ__small/img/08zuDwoW6TMANKitjEjN2H1IrYg=/fit-in/200x150/filters:strip_icc()/pic5088978.png',
            usesTeams: false, uuid: '27F3DAD0-ADC0-4217-B998-C2C86D303688'
        }, ...expansions.games],
        locations: [], players,
        plays,
        userInfo: { meRefId: Math.max(1, Math.min(players.length, (myRole || 1))) }
    };
}

function buildBgStatsExpansions(heroNames) {
    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    const modificationDate = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) + ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds());
    // BGG item IDs for the boxes represented in boxes.js; the source names
    // remain the site’s Portuguese/English labels.
    const bggIds = {
        'battle-of-legends-volume-1': 274637,
        'little-red-and-riding-hood-vs-beowulf': 325635,
        'robin-hood-vs-bigfoot': 274638,
        'cobble-fog': 294484,
        'battle-of-legends-volume-2': 335764,
        'slings-and-arrows': 415945,
        'houdini-vs-the-genie': 354544,
        'suns-origin': 383469,
        'brains-and-brawn': 383467,
        'jurassic-park': 284778,
        'jurassic-park-volume-2': 284777,
        'teen-spirit': 326936,
        'the-witcher-realms-fall': 411861,
        'the-witcher-steel-silver': 411860,
        'for-king-and-country': 326937,
        'hell-s-kitchen': 326934,
        'redemption-row': 326933,
        'buffy-the-vampire-slayer': 315060,
        'contos-fantasticos': 381297
    };
    const used = [];
    const heroToGame = {};
    (heroNames || []).filter(Boolean).forEach(hero => {
        const box = (BOXES || []).find(b => (b.herois || []).some(h => h.toLocaleLowerCase() === String(hero).toLocaleLowerCase()));
        if (!box || !bggIds[box.id]) return;
        let expansion = used.find(g => g.boxId === box.id);
        if (!expansion) {
            expansion = { id: used.length + 2, boxId: box.id, bggId: bggIds[box.id], name: 'Unmatched: ' + box.nome };
            used.push(expansion);
        }
        heroToGame[hero] = expansion.id;
    });
    return { heroToGame, games: used.map(g => ({ id: g.id, bggId: g.bggId, bggName: g.name, bggYear: 0, name: g.name, uuid: uuidFromBoxId(g.boxId), modificationDate, isBaseGame: 1, isExpansion: 1, cooperative: false, highestWins: true, maxPlayerCount: 4, minPlayerCount: 2, maxPlayTime: 40, minPlayTime: 20, minAge: 9, noPoints: true, usesTeams: false, designers: '', rating: 0, urlThumb: '', urlImage: '' })) };
}

function uuidFromBoxId(value) {
    // Stable UUID-shaped identifiers let BG Stats recognize the BGG game ID.
    const hex = Array.from(String(value)).reduce((a, c) => ((a * 31 + c.charCodeAt(0)) >>> 0), 1).toString(16).toUpperCase().padStart(8, '0');
    return `${hex}-0000-4000-8000-${hex}${hex.slice(0, 4)}`;
}

function createBgStatsPlayFileFromFeed(post) {
    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    const localDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    const ymd = Number(`${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`);
    const uuid = () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = secureRandomInt(16);
        return (c === 'x' ? r : (r & 3) | 8).toString(16).toUpperCase();
    });
    const participants = post.participants || [];
    const expansions = buildBgStatsExpansions(participants.map(p => p.hero));
    const players = participants.map((p, i) => ({ id: i + 1, isAnonymous: false, metaData: '{"isNpc":0}', modificationDate: localDate(now), name: p.name || `Jogador ${i + 1}`, uuid: uuid() }));
    const teams = post.mode === 'team';
    const playerScores = participants.map((p, i) => ({
        metaData: '{}', newPlayer: false, playerRefId: i + 1,
        rank: p.won ? 1 : 2, role: p.hero || '?', score: '', seatOrder: i,
        startPlayer: false, winner: !!p.won,
        ...(teams ? { team: p.note?.replace('Equipe ', '') || (i % 2 ? 'B' : 'A') } : {})
    }));
    const combats = post.combats || [];
    const playLogs = post.mode === 'bestof3' && combats.length ? combats : [null];
    const plays = playLogs.map(combat => {
        const scores = combat && participants.length >= 2 ? [
            { ...playerScores[0], role: combat.p1Hero || '?', winner: combat.winnerName === participants[0].name, rank: combat.winnerName === participants[0].name ? 1 : 2 },
            { ...playerScores[1], role: combat.p2Hero || '?', winner: combat.winnerName === participants[1].name, rank: combat.winnerName === participants[1].name ? 1 : 2 },
            ...playerScores.slice(2)
        ] : playerScores;
        return {
            board: combat?.mapName || combats.map(c => c.mapName).filter(Boolean).at(-1) || '',
            durationMin: Math.max(0, Math.round(((combat?.durationMs ?? post.durationMs) || 0) / 60000)),
            entryDate: localDate(now), expansionPlays: [...new Set((combat ? [combat.p1Hero, combat.p2Hero] : participants.map(p => p.hero)).map(h => expansions.heroToGame[h]).filter(Boolean))].map(gameRefId => ({ gameRefId })), gameRefId: 1,
            ignored: false, manualWinner: true, modificationDate: localDate(now),
            playDate: localDate(new Date(post.timestamp || now)), playDateYmd: ymd,
            playerScores: scores, rounds: 1, scoringSetting: 3,
            usesTeams: teams, uuid: uuid()
        };
    });
    return {
        about: 'This is a Play file that can be read by Board Game Stats.',
        games: [{
            bggId: 295564, bggName: 'Unmatched Game System', bggYear: 2019,
            cooperative: false, designers: 'Rob Daviau, Justin D. Jacobson', highestWins: true,
            id: 1, isBaseGame: 1, isExpansion: 0, maxPlayerCount: 4, maxPlayTime: 40,
            minAge: 9, minPlayerCount: 2, minPlayTime: 20, modificationDate: localDate(now),
            name: 'Unmatched Game System', noPoints: true, rating: 82,
            urlImage: 'https://cf.geekdo-images.com/97szYRbiObtlL-DSnitRaQ__original/img/7wZqBRjBb83CSv8qYtqAUkRrSJM=/0x0/filters:format(png)/pic5088978.png',
            urlThumb: 'https://cf.geekdo-images.com/97szYRbiObtlL-DSnitRaQ__small/img/08zuDwoW6TMANKitjEjN2H1IrYg=/fit-in/200x150/filters:strip_icc()/pic5088978.png',
            usesTeams: false, uuid: '27F3DAD0-ADC0-4217-B998-C2C86D303688'
        }, ...expansions.games],
        locations: [], players, plays, userInfo: { meRefId: 1 }
    };
}

function detectBgStatsPlatform() {
    const ua = navigator.userAgent || '';
    if (/Android/i.test(ua)) return 'android';
    if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
    return 'ios';
}

function downloadBgStatsFile(data, filename) {
    const platform = detectBgStatsPlatform();
    if (platform === 'android') data = adaptBgStatsForAndroid(data);
    const label = platform === 'android' ? 'Android' : 'iPhone';
    filename = filename.replace(/\.(bgsplay|json)$/i, '-' + label + '.bgsplay');
    const file = new File([JSON.stringify(data, null, 2)], filename, { type: 'application/json' });
    if (navigator.canShare?.({ files: [file] }) && navigator.share) {
        return navigator.share({ files: [file], title: 'Partida do Unmatched', text: 'Importar partida no BG Stats' })
            .catch(e => { if (e.name !== 'AbortError') download(); });
    }
    download();
    function download() {
        const url = URL.createObjectURL(file);
        const link = document.createElement('a');
        link.href = url; link.download = filename; link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
}

function adaptBgStatsForAndroid(data) {
    const result = JSON.parse(JSON.stringify(data));
    const uuidLower = value => typeof value === 'string' ? value.toLowerCase() : value;
    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    const nowText = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) + ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds());
    (result.games || []).forEach(game => { game.uuid = uuidLower(game.uuid); game.modificationDate ||= nowText; });
    (result.players || []).forEach(player => { player.uuid = uuidLower(player.uuid); player.modificationDate ||= nowText; });
    (result.locations || []).forEach(location => { location.uuid = uuidLower(location.uuid); location.modificationDate ||= nowText; });
    (result.plays || []).forEach(play => {
        play.uuid = uuidLower(play.uuid);
        play.modificationDate ||= nowText;
        play.entryDate ||= play.modificationDate;
        play.playDate ||= play.entryDate;
        delete play.playDateYmd;
        play.metaData = JSON.stringify({
            playerRefId: result.userInfo?.meRefId || 1,
            playGameBggVersion: JSON.stringify({ versionId: 0, gameName: 'Unmatched Game System', versionName: '', imageUrl: '', thumbUrl: '', yearPublished: 0 }),
            playUsedGameCopy: 2
        });
        (play.playerScores || []).forEach(score => {
            if (score.score == null) score.score = '';
            score.teamRole = score.teamRole || '';
            score.startPosition = score.startPosition || '';
            if (score.anonymousName === undefined) score.anonymousName = '';
        });
    });
    return result;
}

document.getElementById('btn-export-bgstats')?.addEventListener('click', async () => {
    if (!gameState || gameState.phase !== 'post-game') return;
    await downloadBgStatsFile(createBgStatsPlayFile(), 'Unmatched-partida-' + Date.now() + '.bgsplay');
});

// ============================================================
// FEED DE PARTIDAS
// ============================================================
// Posta a partida no feed assim que ela termina. A chave do post (postKey) é
// definida no momento em que o vencedor é marcado, então qualquer aparelho que
// veja o fim da partida grava o MESMO post (mesma chave, mesmos dados): não
// duplica, e se um aparelho falhar ou estiver dormindo, outro completa.
// O sinalizador matchPosted só é marcado depois que o post foi gravado, e
// impede que um post apagado pelo administrador seja recriado.
let postingKeyInProgress = null;
function postMatchAutomatically() {
    if (!gameState || !roomRef || gameState.phase !== 'post-game' || gameState.matchPosted) return;
    if (!gameState.postKey) { postMatchLegacy(); return; }   // salas antigas, sem chave
    if (postingKeyInProgress === gameState.postKey) return;

    const participants = buildMatchParticipants();
    if (!participants) return;

    const ref = roomRef;
    const key = gameState.postKey;
    postingKeyInProgress = key;
    db.ref('posts/' + key).set({
        participants,
        mode: gameState.mode,
        combats: gameState.combatLogs || [],
        durationMs: gameState.matchDurationMs || null,
        timestamp: gameState.finishedAt || Date.now()
    }).then(() => ref.child('matchPosted').set(true))
      .catch(() => { postingKeyInProgress = null; });   // tenta de novo na próxima atualização
}

// Salas criadas antes da chave de post: mantém o método antigo (uma transaction)
function postMatchLegacy() {
    roomRef.child('matchPosted').transaction(current => {
        if (current) return; // aborta: já foi postado por este ou outro cliente
        return true;
    }, (error, committed) => {
        if (error || !committed) return;

        const participants = buildMatchParticipants();
        if (!participants) return;

        db.ref('posts').push({
            participants,
            mode: gameState.mode,
            combats: gameState.combatLogs || [],
            durationMs: gameState.matchDurationMs || null,
            timestamp: Date.now()
        });
    });
}

function buildMatchParticipants() {
    if (gameState.mode === 'single') {
        const winnerRole = gameState.winner;
        if (!winnerRole) return null;
        return [1, 2].map(role => ({
            name: getPlayerDisplayName(role),
            hero: (role === 1 ? gameState.p1Pick : gameState.p2Pick)?.nome || '?',
            colorClass: PLAYER_COLORS[role].class,
            won: role === winnerRole
        }));
    }

    if (gameState.mode === 'bestof3') {
        const winnerRole = gameState.winner;
        if (!winnerRole && !gameState.isDraw) return null;
        const scoreNote = (gameState.p1Score || 0) + ' x ' + (gameState.p2Score || 0) + (gameState.isDraw ? ' (Empate)' : '');
        return [1, 2].map(role => ({
            name: getPlayerDisplayName(role),
            hero: (gameState.isDraw
                ? (role === 1 ? gameState.finalP1Hero : gameState.finalP2Hero)
                : (role === winnerRole ? gameState.finalWinnerHero : gameState.finalLoserHero))?.nome || '?',
            colorClass: PLAYER_COLORS[role].class,
            won: !gameState.isDraw && role === winnerRole,
            note: scoreNote
        }));
    }

    if (gameState.mode === 'team') {
        const winnerTeam = gameState.winnerTeam;
        if (!winnerTeam) return null;
        const picks = gameState.teamPicks || {};
        return [1, 2, 3, 4].map(slot => {
            const team = (slot === 1 || slot === 3) ? 'A' : 'B';
            return {
                name: getPlayerDisplayName(slot),
                hero: picks[slot] ? picks[slot].nome : '?',
                colorClass: PLAYER_COLORS[slot].class,
                won: team === winnerTeam,
                note: 'Equipe ' + team
            };
        });
    }

    return null;
}

// ============================================================
// ADICIONAR PARTIDA MANUALMENTE (Ferramentas)
// ============================================================
// Registra no feed e nas estatísticas uma partida jogada fora do site
// (ex: presencialmente), sem precisar criar sala nem jogar pelo app.
function openAddMatchScreen() { window.MatchManager.openAdd(); }
function submitAddMatch() { return window.MatchManager.submitAdd(); }

let feedRef = null;
let playerRankHiddenRef = null;
let playerRankingHiddenNames = new Set();
let playerRankingHiddenEntries = {};
let playerNameAliases = {};
function canonicalPlayerName(name) { return PlayerIdentity.resolve(name, playerNameAliases); }
function playerIdentityCompare(name) { return normalizePlayerProfileName(canonicalPlayerName(name)); }
let allPostsData = {};

let knownPlayerNameSuggestions = [];

function normalizePlayerAutocompleteText(value) {
    return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
}

function findCanonicalPlayerName(value, allowPrefix) {
    const normalized = normalizePlayerAutocompleteText(String(value || "").trim().replace(/\s+/g, " "));
    if (!normalized) return null;
    const exact = knownPlayerNameSuggestions.find(name => normalizePlayerAutocompleteText(name) === normalized);
    if (exact) return exact;
    if (!allowPrefix) return null;
    return knownPlayerNameSuggestions.find(name => normalizePlayerAutocompleteText(name).startsWith(normalized)) || null;
}

function completePlayerNameInput(input, allowPrefix) {
    if (!input) return;
    const original = input.value;
    const cleaned = original.trim().replace(/\s+/g, " ");
    const canonical = findCanonicalPlayerName(cleaned, allowPrefix);
    const finalValue = canonical || cleaned;
    if (input.value !== finalValue) {
        input.value = finalValue;
        input.dispatchEvent(new Event("input", { bubbles: true }));
    } else {
        updatePlayerNameGhost(input);
    }
}

function updatePlayerNameGhost(input) {
    const wrapper = input?.closest(".player-name-autocomplete");
    const ghost = wrapper?.querySelector(".player-name-ghost");
    if (!input || !ghost) return;

    const value = input.value;
    const caretAtEnd = input.selectionStart === value.length && input.selectionEnd === value.length;
    if (!value || !caretAtEnd) {
        ghost.hidden = true;
        delete input.dataset.playerSuggestion;
        return;
    }

    const prefix = normalizePlayerAutocompleteText(value);
    const candidate = knownPlayerNameSuggestions.find(name => {
        const normalized = normalizePlayerAutocompleteText(name);
        return normalized.startsWith(prefix) && normalized.length > prefix.length;
    });
    if (!candidate) {
        ghost.hidden = true;
        delete input.dataset.playerSuggestion;
        return;
    }

    const typed = ghost.querySelector(".player-name-ghost-typed");
    const suffix = ghost.querySelector(".player-name-ghost-suffix");
    typed.textContent = value;
    suffix.textContent = candidate.slice(value.length);
    ghost.hidden = false;
    input.dataset.playerSuggestion = candidate;
}

function attachPlayerNameAutocomplete(input) {
    if (!input || input.dataset.playerAutocomplete === "true") return;
    input.removeAttribute("list");
    input.setAttribute("autocomplete", "off");
    input.classList.add("name-input");

    const parent = input.parentNode;
    if (!parent) return;
    const wrapper = document.createElement("div");
    wrapper.className = "player-name-autocomplete";
    wrapper.style.marginTop = input.style.marginTop || "";
    wrapper.style.marginBottom = input.style.marginBottom || "";
    input.style.marginTop = "0";
    input.style.marginBottom = "0";
    const ghost = document.createElement("div");
    ghost.className = "player-name-ghost";
    ghost.setAttribute("aria-hidden", "true");
    const typed = document.createElement("span");
    typed.className = "player-name-ghost-typed";
    const suffix = document.createElement("span");
    suffix.className = "player-name-ghost-suffix";
    ghost.append(typed, suffix);
    wrapper.appendChild(ghost);

    parent.insertBefore(wrapper, input);
    wrapper.appendChild(input);
    input.dataset.playerAutocomplete = "true";
    input.addEventListener("input", () => updatePlayerNameGhost(input));
    input.addEventListener("keyup", () => updatePlayerNameGhost(input));
    input.addEventListener("click", () => updatePlayerNameGhost(input));
    input.addEventListener("select", () => updatePlayerNameGhost(input));
    input.addEventListener("blur", () => completePlayerNameInput(input, true));
    input.addEventListener("keydown", event => {
        const candidate = input.dataset.playerSuggestion;
        if (event.key === "Tab") return;
        if (!candidate || event.key !== "ArrowRight") return;
        if (input.selectionStart !== input.value.length || input.selectionEnd !== input.value.length) return;
        event.preventDefault();
        input.value = candidate;
        input.setSelectionRange(candidate.length, candidate.length);
        input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    updatePlayerNameGhost(input);
}

function refreshPlayerNameSuggestions() {
    knownPlayerNameSuggestions = computePlayerRanking(allPostsData)
        .filter(player => !/^Jogador\s+\d+$/i.test(player.name))
        .sort((a, b) => b.games - a.games || a.name.localeCompare(b.name, "pt-BR"))
        .map(player => player.name);
    document.querySelectorAll(".player-name-autocomplete input").forEach(updatePlayerNameGhost);
}

function initializeExistingPlayerNameAutocomplete() {
    [
        "add-match-p1-name", "add-match-p2-name", "add-match-a1-name",
        "add-match-a2-name", "add-match-b1-name", "add-match-b2-name",
        "me-name1", "me-name2"
    ].forEach(id => attachPlayerNameAutocomplete(document.getElementById(id)));
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeExistingPlayerNameAutocomplete, { once: true });
} else {
    initializeExistingPlayerNameAutocomplete();
}

const FEED_CACHE_KEY = 'unmatched_feed_cache_v1';
let feedDirty = false;
function paintCachedFeed() {
    try {
        const cached = JSON.parse(localStorage.getItem(FEED_CACHE_KEY) || 'null');
        if (!cached || Object.keys(allPostsData).length) return;
        renderFeed(cached);
        // Enquanto o histórico completo não chega, a prévia não aceita cliques.
        document.getElementById('home-feed-list').classList.add('is-preview');
        document.getElementById('home-feed-pagination').innerHTML = '';
    } catch (_) { /* sem prévia */ }
}
function saveFeedCache() {
    try {
        const first = Object.entries(allPostsData).filter(([, p]) => p && !p.hidden)
            .sort((a, b) => (b[1].timestamp || 0) - (a[1].timestamp || 0)).slice(0, FEED_PAGE_SIZE);
        localStorage.setItem(FEED_CACHE_KEY, JSON.stringify(Object.fromEntries(first)));
    } catch (_) { /* sem armazenamento */ }
}
// Fora da tela inicial, o feed só é redesenhado quando a pessoa volta para ela.
function refreshFeed() {
    if (document.getElementById('screen-home')?.style.display === 'none') { feedDirty = true; return; }
    feedDirty = false;
    document.getElementById('home-feed-list')?.classList.remove('is-preview');
    renderFeed(allPostsData);
}
function attachFeedListener() {
    if (!feedRef) {
        paintCachedFeed();
        feedRef = db.ref('posts');
        feedRef.on('value', snapshot => {
            allPostsData = snapshot.val() || {};
            refreshPlayerNameSuggestions();
            refreshFeed();
            saveFeedCache();
            if (document.getElementById('screen-player-rank')?.style.display === 'block') renderPlayerRanking();
            if (document.getElementById('screen-player-h2h')?.style.display === 'block') refreshPlayerH2H();
        });
    }
    if (!playerRankHiddenRef) {
        playerRankHiddenRef = db.ref('playerRankingHidden');
        playerRankHiddenRef.on('value', snapshot => {
            const saved = snapshot.val() || {};
            playerNameAliases = saved.__aliasesV1 || {};
            playerRankingHiddenEntries = Object.fromEntries(Object.entries(saved).filter(([, value]) => typeof value === "string"));
            playerRankingHiddenNames = new Set(
                Object.values(saved).filter(name => typeof name === 'string').map(name => canonicalPlayerName(name))
            );
            if (Object.keys(allPostsData).length) refreshFeed();
            refreshPlayerNameSuggestions();
            if (document.getElementById('screen-player-rank')?.style.display === 'block') {
                renderPlayerRanking();
                if (playerMergeModeActive) renderHiddenPlayerNames();
            }
        });
    }
}
function computePlayerRanking(posts) {
    const stats = new Map();
    Object.values(posts || {}).filter(post => post && !post.hidden).forEach(source => {
        PlayerStatsGames.expand(source).forEach(post => {
            if (post.statResult === "unknown") return;
            const participants = playerPostParticipants(post);
            if (!participants.length) return;
            const hasWinner = participants.some(p => p && p.won);
            const isDraw = post.statResult === "draw" || (!hasWinner && participants.some(p => /empate/i.test(p?.note || '')));
            participants.forEach(p => {
                if (!p || !String(p.name || '').trim()) return;
                const name = canonicalPlayerName(p.name);
                if (playerRankingHiddenNames.has(name)) return;
                const row = stats.get(name) || { name, wins: 0, losses: 0, draws: 0, games: 0 };
                row.games++;
                if (isDraw) row.draws++;
                else if (p.won) row.wins++;
                else row.losses++;
                stats.set(name, row);
            });
        });
    });
    const rows = [...stats.values()];
    rows.forEach(r => {
        const decisions = r.wins + r.losses;
        r.pct = decisions ? Math.round(r.wins / decisions * 100) : 0;
        r.rating = Math.round(((r.wins + 10) / (decisions + 20)) * 100);
    });
    rows.sort((a, b) => b.rating - a.rating || b.games - a.games || b.pct - a.pct || b.wins - a.wins || a.name.localeCompare(b.name, 'pt-BR'));
    rows.forEach((r, i) => { r.rank = i + 1; });
    return rows;
}

let playerMergeModeActive = false;
const playerMergeSelectedNames = new Set();

function updatePlayerMergeSelectionCount() {
    const selected = [...playerMergeSelectedNames];
    const count = document.getElementById("player-merge-selected-count");
    const mergeButton = document.getElementById("btn-player-merge-apply");
    const hideButton = document.getElementById("btn-player-merge-hide");
    const canonicalInput = document.getElementById("player-merge-canonical");
    if (count) count.innerText = selected.length + (selected.length === 1 ? " nome selecionado" : " nomes selecionados");
    if (canonicalInput && !canonicalInput.value.trim() && selected.length) canonicalInput.value = selected[0];
    if (mergeButton) mergeButton.disabled = selected.length < 1 || !canonicalInput?.value.trim();
    if (hideButton) hideButton.disabled = selected.length < 1;
}

function renderHiddenPlayerNames() {
    const list = document.getElementById("player-merge-hidden-list");
    if (!list || !playerMergeModeActive) return;
    list.innerHTML = "";
    const names = [...playerRankingHiddenNames].sort((a, b) => a.localeCompare(b, "pt-BR"));
    const heading = document.createElement("p");
    heading.className = "rank-note";
    heading.innerText = names.length ? "Removidos do ranking (as partidas continuam no feed):" : "Nao ha jogadores removidos do ranking.";
    list.appendChild(heading);
    names.forEach(name => {
        const row = document.createElement("div");
        row.className = "player-merge-hidden-row";
        const label = document.createElement("span");
        label.innerText = name;
        const restore = document.createElement("button");
        restore.type = "button";
        restore.className = "btn-secondary";
        restore.innerText = "Restaurar";
        restore.onclick = async () => {
            if (!ensureAdmin() || !window.confirm("Restaurar " + name + " ao ranking?")) return;
            try {
                const updates = {};
                Object.entries(playerRankingHiddenEntries).forEach(([key, value]) => {
                    if (canonicalPlayerName(value) === name) updates["playerRankingHidden/" + key] = null;
                });
                await db.ref().update(updates);
            } catch (error) {
                alert("Nao foi possivel restaurar o jogador. " + (error?.message || ""));
            }
        };
        row.append(label, restore);
        list.appendChild(row);
    });
}
let expandedPlayerName = null;
let playerDetailMatchLimit = 10;

function normalizePlayerProfileName(value) {
    return String(value || "").trim().replace(/\s+/g, " ").toLocaleLowerCase("pt-BR");
}

function playerPostParticipants(post) {
    return Array.isArray(post?.participants) ? post.participants : Object.values(post?.participants || {});
}

function playerPostCombats(post) {
    return Array.isArray(post?.combats) ? post.combats : Object.values(post?.combats || {});
}

function isPlayerProfileDuel(post, participants) {
    if (!post || participants.length !== 2 || participants.some(p => !p || !String(p.name || "").trim())) return false;
    const mode = String(post.mode || "").trim().toLowerCase();
    const duelModes = ["single", "1v1", "manual-1v1", "bestof3", "quick"];
    if (mode && !duelModes.includes(mode)) return false;
    // Alguns registros antigos identificam equipes apenas pela observação.
    return !participants.some(p => /^equipe\s+[ab]\b/i.test(String(p.note || "").trim()));
}

function getPlayerProfileData(playerName) {
    const wantedName = playerIdentityCompare(playerName);
    const characterStats = new Map();
    const matches = [];

    const recordCharacter = (heroName, won) => {
        const name = PlayerStatsGames.canonicalHeroName(String(heroName || "").trim());
        if (!name || name === "?") return;
        const row = characterStats.get(name) || { name, plays: 0, wins: 0 };
        row.plays++;
        if (won) row.wins++;
        characterStats.set(name, row);
    };

    Object.entries(allPostsData || {}).forEach(([postId, source]) => {
        if (!source || source.hidden) return;
        PlayerStatsGames.expand(source).forEach(post => {
            const participants = playerPostParticipants(post);
            const playerIndex = participants.findIndex(participant =>
                playerIdentityCompare(participant?.name) === wantedName
            );
            if (playerIndex < 0) return;

            const participant = participants[playerIndex];
            const combats = playerPostCombats(post);
            if (isPlayerProfileDuel(post, participants)) {
                let combatHeroCount = 0;
                combats.forEach(combat => {
                    const hero = playerIndex === 0 ? combat?.p1Hero : combat?.p2Hero;
                    if (!hero || String(hero).trim() === "?") return;
                    const winner = playerIdentityCompare(combat?.winnerName);
                    const wonCombat = winner ? winner === wantedName : post.mode !== "bestof3" && !!participant.won;
                    recordCharacter(hero, wonCombat);
                    combatHeroCount++;
                });
                if (!combatHeroCount) recordCharacter(participant.hero, !!participant.won);
            }

            if (!post.statUsageOnly) matches.push({ postId, post, participant, participants, playerIndex, combats });
        });
    });

    matches.sort((a, b) => (Number(b.post.timestamp) || 0) - (Number(a.post.timestamp) || 0) ||
        (a.postId === b.postId ? (b.post.statSeriesRound || 0) - (a.post.statSeriesRound || 0) : 0));
    const characters = [...characterStats.values()].sort((a, b) =>
        b.plays - a.plays || b.wins - a.wins || a.name.localeCompare(b.name, "pt-BR")
    );
    const bestCharacter = [...characterStats.values()].filter(character => character.wins > 0).sort((a, b) =>
        b.wins - a.wins || b.plays - a.plays || a.name.localeCompare(b.name, "pt-BR")
    )[0] || null;
    return { matches, characters, mostUsed: characters[0] || null, bestCharacter };
}

function createPlayerProfilePanel(playerName) {
    const data = getPlayerProfileData(playerName);
    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
    const panel = el("section", "player-detail-panel");
    panel.setAttribute("aria-label", "Perfil de " + playerName);
    const resultOf = ({ post, participant, participants }) => {
        if (post.statResult === "unknown") return ["?", "Resultado não registrado", "unknown"];
        if (participant.won) return ["V", "Vitória", "win"];
        const draw = !participants.some(p => p?.won) && participants.some(p => /empate/i.test(p?.note || ""));
        return draw ? ["E", "Empate", "draw"] : ["D", "Derrota", "loss"];
    };
    const best = data.bestCharacter || data.mostUsed;

    // Topo: carta do melhor herói, resumo e sequência recente
    const top = el("header", "pp-top");
    if (best) top.append(heroPortraits([best.name], 320));
    const intro = el("div", "pp-intro");
    intro.append(el("h3", "", playerName));
    if (best) intro.append(el("p", "", data.bestCharacter
        ? "Melhor com " + best.name + ": " + plural(best.wins, "vitória", "vitórias") + " em " + plural(best.plays, "jogo", "jogos") + "."
        : "Mais jogado: " + best.name + ", " + plural(best.plays, "jogo", "jogos") + "."));
    const form = data.matches.slice(0, 10).map(resultOf).reverse();
    if (form.length) {
        const strip = el("div", "pp-form");
        strip.setAttribute("role", "img");
        strip.setAttribute("aria-label", "Últimos resultados, do mais antigo ao mais recente: " + form.map(f => f[1]).join(", "));
        form.forEach(([letter, , cls]) => strip.append(el("span", cls, letter)));
        intro.append(el("small", "", "Últimas " + form.length + " partidas"), strip);
    }
    const trophies = TournamentSummaryData.awards(allPostsData, canonicalPlayerName).get(playerName);
    if (trophies?.some(Boolean)) {
        intro.append(trophyBadges(trophies));
        const titles = el("div", "player-tournament-titles");
        TournamentSummaryData.awardTitles(allPostsData, playerName, canonicalPlayerName).forEach(t => {
            const link = el("a", "", "🏆 " + t.place + "º em " + t.title);
            link.href = "tournament-summary.html?t=" + encodeURIComponent(t.code);
            titles.append(link);
        });
        intro.append(titles);
    }
    top.append(intro); panel.append(top);

    if (data.characters.length) {
        panel.append(el("h4", "", "Heróis mais usados"));
        const heroes = el("div", "pp-heroes");
        data.characters.slice(0, 6).forEach(c => {
            const pct = Math.round(c.wins / c.plays * 100), row = el("div", "pp-hero"), text = el("div");
            text.append(el("strong", "", c.name), el("small", "", plural(c.plays, "jogo", "jogos") + ", " + pct + "% de vitórias"));
            const bar = el("span", "pp-bar"), fill = el("i"); fill.style.width = pct + "%"; bar.append(fill); text.append(bar);
            row.append(heroPortraits([c.name], 120), text); heroes.append(row);
        });
        panel.append(heroes);
    }

    panel.append(el("h4", "", "Partidas (" + data.matches.length + ")"));
    const list = el("div", "pp-matches");
    const visible = data.matches.slice(0, playerDetailMatchLimit);
    visible.forEach(match => {
        const { post, participant, participants, playerIndex, combats } = match;
        const [letter, label, cls] = resultOf(match), row = el("article", "pp-match " + cls);
        const badge = el("span", "pp-result", letter); badge.title = label; badge.setAttribute("aria-label", label);
        const own = [], rival = [];
        combats.forEach(c => { own.push(playerIndex === 0 ? c?.p1Hero : playerIndex === 1 ? c?.p2Hero : null); rival.push(playerIndex === 0 ? c?.p2Hero : playerIndex === 1 ? c?.p1Hero : null); });
        if (!own.some(Boolean)) { own.push(participant.hero); participants.forEach((p, i) => { if (i !== playerIndex) rival.push(p?.hero); }); }
        const names = items => [...new Set(items.filter(h => h && h !== "?"))].join(", ") || "Herói não registrado";
        const opponents = participants.filter((p, i) => i !== playerIndex && p?.name).map(p => p.name).join(", ");
        const text = el("div");
        text.append(el("strong", "", opponents ? "contra " + opponents : label), el("span", "", names(own) + " × " + names(rival)));
        const duration = Number(post.durationMs) || combats.reduce((n, c) => n + (Number(c?.durationMs) || 0), 0);
        const maps = [...new Set(combats.map(c => String(c?.mapName || "").trim()).filter(Boolean).map(CatalogReleases.canonicalMapName))];
        text.append(el("small", "", [post.timestamp ? formatTimestamp(post.timestamp) : "Sem data",
            post.statSeries && (post.statSeriesRound ? "Melhor de 3, combate " + post.statSeriesRound : "Melhor de 3"),
            duration > 0 && formatDuration(duration), maps.join(", ")].filter(Boolean).join("  |  ")));
        row.append(badge, text, heroPortraits(own, 120)); list.append(row);
    });
    if (!data.matches.length) list.append(el("p", "player-detail-empty", "Nenhuma partida registrada para este jogador."));
    panel.append(list);
    if (data.matches.length > visible.length) {
        const more = el("button", "btn-secondary player-detail-more", "Mostrar mais partidas");
        more.type = "button";
        more.addEventListener("click", () => { playerDetailMatchLimit += 10; renderPlayerRanking(); });
        panel.append(more);
    }
    return panel;
}

function trophyBadges(places) {
    const wrap = document.createElement("span"); wrap.className = "trophy-badges";
    const medals = ["🏆", "🥈", "🥉"];
    places.forEach((count, i) => {
        if (!count) return;
        const badge = document.createElement("span"); badge.className = "trophy-place";
        badge.textContent = medals[i] + " " + (i + 1) + "º ×" + count;
        badge.title = (i + 1) + "º lugar · " + count + (count === 1 ? " torneio" : " torneios");
        badge.setAttribute("aria-label", badge.title); wrap.appendChild(badge);
    });
    return wrap;
}

function renderPlayerRanking() {
    const list = document.getElementById("player-rank-list");
    if (!list) return;
    const q = (document.getElementById("player-rank-filter")?.value || "").trim().toLocaleLowerCase();
    const rows = computePlayerRanking(allPostsData).filter(r => !q || r.name.toLocaleLowerCase().includes(q));
    const medals = { 1: "🥇", 2: "🥈", 3: "🥉" };
    const awards = TournamentSummaryData.awards(allPostsData, canonicalPlayerName);
    list.innerHTML = "";
    if (!rows.length) {
        list.innerHTML = '<p class="waiting-text">Ainda não há jogadores no feed que correspondam à busca.</p>';
        updatePlayerMergeSelectionCount();
        return;
    }
    rows.forEach(r => {
        const row = document.createElement("div");
        row.className = "rank-row" + (r.rank <= 3 ? " r" + r.rank : "") + (playerMergeModeActive ? "" : " rank-row-expandable");
        const isExpanded = !playerMergeModeActive && expandedPlayerName === r.name;
        row.setAttribute("aria-expanded", String(isExpanded));
        if (!playerMergeModeActive) {
            row.setAttribute("role", "button");
            row.tabIndex = 0;
            const toggleProfile = event => {
                if (event.target.closest(".player-merge-select")) return;
                expandedPlayerName = isExpanded ? null : r.name;
                playerDetailMatchLimit = 10;
                renderPlayerRanking();
            };
            row.addEventListener("click", toggleProfile);
            row.addEventListener("keydown", event => {
                if (event.key !== "Enter" && event.key !== " ") return;
                if (event.target !== row) return;
                event.preventDefault();
                toggleProfile(event);
            });
        }
        const pos = document.createElement("div");
        pos.className = "rank-pos";
        pos.innerText = medals[r.rank] || ("#" + r.rank);
        const info = document.createElement("div");
        info.className = "rank-info";
        const name = document.createElement("div");
        name.className = "rank-name";
        name.innerText = r.name;
        const record = document.createElement("div");
        record.className = "rank-record";
        record.innerText = r.wins + "V · " + r.losses + "D · " + r.draws + "E · " + r.games + " " + (r.games === 1 ? "partida" : "partidas");
        info.append(name, record);
        const podium = awards.get(r.name);
        if (podium?.some(Boolean)) info.appendChild(trophyBadges(podium));
        const pct = document.createElement("div");
        pct.className = "rank-pct";
        pct.innerText = r.rating + "%";
        const realPct = document.createElement("small");
        realPct.className = "rank-real-pct";
        realPct.innerText = "real " + r.pct + "%";
        pct.appendChild(realPct);
        const bar = document.createElement("div");
        bar.className = "rank-bar";
        const fill = document.createElement("i");
        fill.style.width = r.rating + "%";
        fill.style.background = r.rating >= 60 ? "#2ecc71" : (r.rating >= 45 ? "#f1c40f" : "#ff4757");
        bar.appendChild(fill);
        pct.appendChild(bar);
        if (playerMergeModeActive) {
            const select = document.createElement("label");
            select.className = "player-merge-select";
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.className = "player-merge-checkbox";
            checkbox.value = r.name;
            checkbox.checked = playerMergeSelectedNames.has(r.name);
            checkbox.setAttribute("aria-label", "Selecionar " + r.name + " para mesclar");
            checkbox.addEventListener("change", () => {
                if (checkbox.checked) playerMergeSelectedNames.add(r.name);
                else playerMergeSelectedNames.delete(r.name);
                updatePlayerMergeSelectionCount();
            });
            select.appendChild(checkbox);
            row.appendChild(select);
        }
        row.append(pos, info, pct);
        list.appendChild(row);
        if (isExpanded) list.appendChild(createPlayerProfilePanel(r.name));
    });
    updatePlayerMergeSelectionCount();
}


document.getElementById('btn-go-player-rank')?.addEventListener('click', () => {
    showScreen('screen-player-rank');
    document.getElementById('player-rank-filter').value = '';
    renderPlayerRanking();
});
document.getElementById('btn-player-rank-back')?.addEventListener('click', () => showScreen('screen-home'));

// ============================================================
// CONFRONTO DIRETO ENTRE JOGADORES (dentro de "Jogadores")
// Escolhe 2 jogadores e estima a chance de vitória de cada um contra o outro.
// ============================================================
const H2H_PRIOR_GAMES = 4;   // peso do desempenho geral, em "partidas", frente ao histórico direto

// Frases do confronto direto: uma para cada faixa de 2% da chance de vitória.
// A posição na lista é a faixa (0 = 0–1%, 1 = 2–3%, ... 49 = 98–100%).
// Para mudar uma frase, é só editar o texto da linha correspondente.
const H2H_PHRASES = [
    "Irá perder de certeza.",   // 0–1%
    "Se ganhar, é um milagre.",   // 2–3%
    "Só um milagre muito bem ensaiado salva.",   // 4–5%
    "Vitória? Só em sonho.",   // 6–7%
    "Precisa que tudo dê errado para o outro lado.",   // 8–9%
    "Chance quase nula.",   // 10–11%
    "Ainda respira… tecnicamente.",   // 12–13%
    "Melhor rezar antes de começar.",   // 14–15%
    "Quase sem esperança, mas a esperança é a última que morre.",   // 16–17%
    "Pouquíssima chance de vencer.",   // 18–19%
    "Precisa de muita sorte.",   // 20–21%
    "Está bem difícil, mas não é impossível.",   // 22–23%
    "Pouca chance de vencer.",   // 24–25%
    "Só ganha se o adversário distrair no meio da partida.",   // 26–27%
    "Tem chance, mas pequena.",   // 28–29%
    "Zebra à vista: pode surpreender, mas é improvável.",   // 30–31%
    "Está atrás, mas pode dar susto.",   // 32–33%
    "Vai ter que se esforçar bem mais.",   // 34–35%
    "Dá para tentar, mas o cenário não ajuda.",   // 36–37%
    "Leve desvantagem, mas a virada é possível.",   // 38–39%
    "Está na briga, ainda que um pouco atrás.",   // 40–41%
    "Quase lá: falta pouco para equilibrar.",   // 42–43%
    "Pequena desvantagem.",   // 44–45%
    "Equilibrado, com leve vantagem para o outro lado.",   // 46–47%
    "Duelo parelho: um detalhe decide.",   // 48–49%
    "Cara ou coroa: pode cair para qualquer lado.",   // 50–51%
    "Leve vantagem. Nada decidido.",   // 52–53%
    "Talvez ganhe.",   // 54–55%
    "Tem uma ligeira vantagem.",   // 56–57%
    "Está um passo à frente.",   // 58–59%
    "Favoritismo moderado.",   // 60–61%
    "Boa chance de vencer.",   // 62–63%
    "Leva vantagem, mas não pode relaxar.",   // 64–65%
    "Tem o favoritismo.",   // 66–67%
    "Muito bem posicionado.",   // 68–69%
    "Grande chance de vitória.",   // 70–71%
    "Deve ganhar na maioria das vezes.",   // 72–73%
    "Vitória bem encaminhada.",   // 74–75%
    "Só perde se facilitar.",   // 76–77%
    "Favoritismo gigante.",   // 78–79%
    "Só um azar sério tira a vitória.",   // 80–81%
    "Muito provável que ganhe.",   // 82–83%
    "Está com a mão na taça.",   // 84–85%
    "Vitória quase garantida.",   // 86–87%
    "Perder seria uma surpresa enorme.",   // 88–89%
    "Se perder, é zebra histórica.",   // 90–91%
    "Pode comemorar com antecedência.",   // 92–93%
    "Praticamente já ganhou.",   // 94–95%
    "Só um milagre impede a vitória.",   // 96–97%
    "Vai ganhar de certeza.",   // 98–100%
];

function h2hPhrase(pct) {
    const band = Math.max(0, Math.min(H2H_PHRASES.length - 1, Math.floor(pct / 2)));
    return H2H_PHRASES[band];
}

function getH2HPlayerOptions() {
    return computePlayerRanking(allPostsData)
        .filter(r => !/^Jogador\s+\d+$/i.test(r.name))
        .sort((a, b) => b.games - a.games || a.name.localeCompare(b.name, 'pt-BR'));
}

// Chance de A vencer B: parte do desempenho geral de cada um (método "log5") e vai
// sendo puxada para o histórico direto conforme existirem partidas entre os dois.
function computePlayerH2H(nameA, nameB) {
    const rows = computePlayerRanking(allPostsData);
    const ra = rows.find(r => r.name === nameA);
    const rb = rows.find(r => r.name === nameB);
    if (!ra || !rb) return null;

    let winsA = 0, winsB = 0, draws = 0;
    const recent = [];
    Object.values(allPostsData || {}).forEach(source => {
        if (!source || source.hidden) return;
        PlayerStatsGames.expand(source).forEach(post => {
            if (post.statResult === "unknown") return;
            const parts = playerPostParticipants(post).filter(p => p && String(p.name || '').trim());
            const pa = parts.find(p => canonicalPlayerName(p.name) === nameA);
            const pb = parts.find(p => canonicalPlayerName(p.name) === nameB);
            if (!pa || !pb) return;
            const hasWinner = parts.some(p => p.won);
            const isDraw = post.statResult === "draw" || (!hasWinner && parts.some(p => /empate/i.test(p.note || '')));
            let result = null;
            if (isDraw) { draws++; result = 'draw'; }
            else if (pa.won && !pb.won) { winsA++; result = 'a'; }
            else if (pb.won && !pa.won) { winsB++; result = 'b'; }
            else return;
            recent.push({ ts: Number(post.timestamp) || 0, result, mode: post.mode,
                heroA: pa.hero, heroB: pb.hero, series: !!post.statSeries,
                round: post.statSeriesRound, inferred: !!post.statInferred });
        });
    });
    recent.sort((x, y) => y.ts - x.ts || (y.round || 0) - (x.round || 0));

    const pA = (ra.wins + 10) / (ra.wins + ra.losses + 20);
    const pB = (rb.wins + 10) / (rb.wins + rb.losses + 20);
    const prior = (pA * (1 - pB)) / ((pA * (1 - pB)) + (pB * (1 - pA)));
    const direct = winsA + winsB;
    const chanceA = (winsA + H2H_PRIOR_GAMES * prior) / (direct + H2H_PRIOR_GAMES);
    return { ra, rb, winsA, winsB, draws, direct, recent, prior, chanceA };
}

function fillH2HSelect(select, options, keep) {
    select.innerHTML = '';
    const first = document.createElement('option');
    first.value = '';
    first.textContent = 'Escolha um jogador';
    select.appendChild(first);
    options.forEach(r => {
        const opt = document.createElement('option');
        opt.value = r.name;
        opt.textContent = r.name + ' (' + r.games + ')';
        select.appendChild(opt);
    });
    select.value = options.some(r => r.name === keep) ? keep : '';
}

function refreshPlayerH2H() {
    const selA = document.getElementById('h2h-player-a');
    const selB = document.getElementById('h2h-player-b');
    if (!selA || !selB) return;
    const options = getH2HPlayerOptions();
    fillH2HSelect(selA, options, selA.value);
    fillH2HSelect(selB, options, selB.value);
    renderPlayerH2H();
}

function renderPlayerH2H() {
    const out = document.getElementById('h2h-result');
    if (!out) return;
    const nameA = document.getElementById('h2h-player-a').value;
    const nameB = document.getElementById('h2h-player-b').value;
    out.innerHTML = '';
    const note = text => {
        const p = document.createElement('p');
        p.className = 'waiting-text';
        p.textContent = text;
        out.appendChild(p);
    };
    if (!nameA || !nameB) { note('Escolha dois jogadores para ver a chance de vitória.'); return; }
    if (nameA === nameB) { note('Escolha dois jogadores diferentes.'); return; }
    const d = computePlayerH2H(nameA, nameB);
    if (!d) { note('Não encontrei partidas de um dos jogadores no feed.'); return; }

    const pctA = Math.round(d.chanceA * 100);
    const pctB = 100 - pctA;
    const el = (tag, cls, text) => {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text !== undefined) e.textContent = text;
        return e;
    };

    const card = el('div', 'h2h-card');
    const head = el('div', 'h2h-head');
    const side = (name, pct, cls, other) => {
        const box = el('div', 'h2h-side ' + cls + (pct > other ? ' fav' : ''));
        box.append(el('div', 'h2h-name', name), el('div', 'h2h-pct', pct + '%'), el('div', 'h2h-phrase', h2hPhrase(pct)));
        return box;
    };
    head.append(side(nameA, pctA, 'a', pctB), el('div', 'h2h-vs', 'VS'), side(nameB, pctB, 'b', pctA));
    const bar = el('div', 'h2h-bar');
    const fill = el('i');
    fill.style.width = pctA + '%';
    bar.appendChild(fill);
    card.append(head, bar);

    let confidence;
    if (d.direct === 0) confidence = 'Eles ainda não se enfrentaram: a estimativa usa só o desempenho geral de cada um.';
    else if (d.direct < 5) confidence = 'Poucos confrontos diretos (' + d.direct + '): estimativa pouco confiável.';
    else confidence = 'Baseado em ' + d.direct + ' confrontos diretos e no desempenho geral.';
    card.appendChild(el('p', 'h2h-confidence', confidence));

    const facts = el('div', 'h2h-facts');
    const directText = d.direct || d.draws
        ? nameA + ' ' + d.winsA + ' × ' + d.winsB + ' ' + nameB + (d.draws ? ' · ' + d.draws + (d.draws === 1 ? ' empate' : ' empates') : '')
        : 'nenhum confronto registrado';
    const fact = (label, value) => {
        const row = el('div', 'h2h-fact');
        row.append(el('span', 'h2h-fact-label', label), el('span', 'h2h-fact-value', value));
        return row;
    };
    facts.append(
        fact('Confrontos diretos', directText),
        fact('Desempenho geral', nameA + ' ' + d.ra.rating + '% (' + d.ra.wins + 'V · ' + d.ra.losses + 'D) · ' + nameB + ' ' + d.rb.rating + '% (' + d.rb.wins + 'V · ' + d.rb.losses + 'D)'),
        fact('Só pelo desempenho geral', nameA + ' ' + Math.round(d.prior * 100) + '% · ' + nameB + ' ' + (100 - Math.round(d.prior * 100)) + '%')
    );
    card.appendChild(facts);

    if (d.recent.length) {
        card.appendChild(el('h3', 'h2h-recent-title', 'Últimos confrontos'));
        const list = el('ul', 'h2h-recent');
        d.recent.slice(0, 5).forEach(m => {
            const li = el('li');
            const who = m.result === 'draw' ? 'Empate' : ('Vitória de ' + (m.result === 'a' ? nameA : nameB));
            const heroes = (m.heroA && m.heroB && m.heroA !== '?' && m.heroB !== '?') ? ' · ' + m.heroA + ' vs ' + m.heroB : '';
            const series = m.series ? (m.round ? ' · Melhor de 3, combate ' + m.round : ' · Melhor de 3') : '';
            li.textContent = formatAuditDate(m.ts) + ' · ' + who + heroes + series;
            list.appendChild(li);
        });
        card.appendChild(list);
    }
    card.appendChild(el('p', 'rank-note', 'É uma estimativa feita com as partidas do feed, não uma garantia de resultado.'));
    out.appendChild(card);
}

document.getElementById('btn-go-player-h2h')?.addEventListener('click', () => {
    showScreen('screen-player-h2h');
    refreshPlayerH2H();
});
document.getElementById('btn-player-h2h-back')?.addEventListener('click', () => showScreen('screen-player-rank'));
document.getElementById('h2h-player-a')?.addEventListener('change', renderPlayerH2H);
document.getElementById('h2h-player-b')?.addEventListener('change', renderPlayerH2H);
document.getElementById('btn-h2h-swap')?.addEventListener('click', () => {
    const a = document.getElementById('h2h-player-a');
    const b = document.getElementById('h2h-player-b');
    const tmp = a.value; a.value = b.value; b.value = tmp;
    renderPlayerH2H();
});


document.getElementById('player-rank-filter')?.addEventListener('input', renderPlayerRanking);

document.getElementById("btn-player-merge-enable")?.addEventListener("click", () => {
    if (!ensureAdmin()) return;
    playerMergeModeActive = true;
    document.getElementById("btn-player-merge-enable").style.display = "none";
    document.getElementById("player-merge-panel").style.display = "block";
    renderPlayerRanking();
    renderHiddenPlayerNames();
});

document.getElementById("btn-player-merge-cancel")?.addEventListener("click", () => {
    playerMergeModeActive = false;
    playerMergeSelectedNames.clear();
    document.getElementById("player-merge-canonical").value = "";
    document.getElementById("player-merge-panel").style.display = "none";
    document.getElementById("btn-player-merge-enable").style.display = "";
    renderPlayerRanking();
    updatePlayerMergeSelectionCount();
});

document.getElementById("player-merge-canonical")?.addEventListener("input", updatePlayerMergeSelectionCount);

document.getElementById("btn-player-merge-hide")?.addEventListener("click", async () => {
    if (!playerMergeModeActive || !ensureAdmin()) return;
    const names = [...playerMergeSelectedNames];
    if (!names.length) {
        alert("Selecione pelo menos um jogador.");
        return;
    }
    const message = "Remover " + names.join(", ") + " do ranking? As partidas permanecem no feed, mas esse(s) nome(s) deixa(m) de aparecer na lista de jogadores.";
    if (!window.confirm(message)) return;
    const updates = {};
    names.forEach(name => { updates["playerRankingHidden/" + heroKey(name)] = name; });
    const hideButton = document.getElementById("btn-player-merge-hide");
    hideButton.disabled = true;
    try {
        await db.ref().update(updates);
        names.forEach(name => playerRankingHiddenNames.add(name));
        playerMergeSelectedNames.clear();
        renderPlayerRanking();
        renderHiddenPlayerNames();
    } catch (error) {
        alert("Nao foi possivel remover o jogador do ranking. As partidas nao foram alteradas. " + (error?.message || ""));
    } finally {
        updatePlayerMergeSelectionCount();
    }
});
document.getElementById("btn-player-merge-apply")?.addEventListener("click", async () => {
    if (!playerMergeModeActive || !ensureAdmin()) return;
    const names = [...playerMergeSelectedNames];
    const input = document.getElementById("player-merge-canonical");
    const destination = PlayerIdentity.clean(input?.value);
    if (!names.length || !destination) { alert("Selecione um nome e informe o nome final."); return; }
    let entries;
    try { entries = PlayerIdentity.mergeEntries(names, destination); }
    catch (error) { alert(error.message); return; }
    if (!window.confirm("Associar " + names.join(", ") + ' ao nome "' + destination +
        '"? As estatísticas serão somadas e as partidas originais serão preservadas.')) return;
    const button = document.getElementById("btn-player-merge-apply");
    button.disabled = true;
    try {
        await db.ref("playerRankingHidden/__aliasesV1").update(entries);
        playerNameAliases = { ...playerNameAliases, ...entries };
        playerMergeSelectedNames.clear(); input.value = "";
        renderPlayerRanking(); renderFeed(allPostsData); refreshPlayerNameSuggestions();
        alert("Nomes associados. O ranking usa o nome escolhido.");
    } catch (error) {
        alert("Não foi possível associar os nomes. As partidas foram preservadas. " + (error?.message || ""));
    } finally { updatePlayerMergeSelectionCount(); }
});

function detachFeedListener() {
    if (feedRef) feedRef.off();
    if (playerRankHiddenRef) playerRankHiddenRef.off();
    feedRef = null;
    playerRankHiddenRef = null;
}

// ============================================================
// CONTADOR SEPARADO DE ESTATÍSTICAS (heroStats) — leve e rápido
// ============================================================
// Em vez de reler o feed inteiro toda vez (o que pesaria conforme o
// número de partidas cresce), cada resultado de combate 1x1 atualiza
// direto um pequeno "banco de dados" próprio no Firebase:
//   heroStats/{heroKey}/wins            -> vitórias totais do herói
//   heroStats/{heroKey}/losses          -> derrotas totais do herói
//   heroStats/{heroKey}/vs/{oppKey}/wins -> vitórias desse herói especificamente contra o outro
// Consultar a porcentagem entre dois heróis vira uma leitura direta de
// 2 valores (O(1)), em vez de varrer todas as partidas já jogadas.

// Nomes de heróis podem ter caracteres que o Firebase não aceita em
// chaves (. # $ [ ] /), então codificamos em base64 seguro pra URL.
function heroKey(name) {
    const b64 = btoa(unescape(encodeURIComponent(CatalogReleases.legacyHeroName(name))));
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

// Registra o resultado de um combate no contador separado.
// winnerNames/loserNames: listas de nomes de heróis (normalmente 1 de
// cada lado numa luta 1x1; podem ter mais de 1 em combates de equipe,
// caso em que só as vitórias/derrotas gerais são contadas — o confronto
// direto "A vs B" só é gravado quando é claramente 1 herói contra 1).
function recordHeroBattleResult(winnerNames, loserNames) {
    winnerNames = (winnerNames || []).filter(Boolean);
    loserNames = (loserNames || []).filter(Boolean);
    if (winnerNames.length === 0) return;

    const updates = {};

    winnerNames.forEach(name => {
        const k = heroKey(name);
        updates['heroStats/' + k + '/name'] = name;
    });
    loserNames.forEach(name => {
        const k = heroKey(name);
        updates['heroStats/' + k + '/name'] = name;
    });

    if (Object.keys(updates).length > 0) {
        db.ref().update(updates);
    }

    winnerNames.forEach(name => {
        db.ref('heroStats/' + heroKey(name) + '/wins').transaction(v => (v || 0) + 1);
    });
    loserNames.forEach(name => {
        db.ref('heroStats/' + heroKey(name) + '/losses').transaction(v => (v || 0) + 1);
    });

    if (winnerNames.length === 1 && loserNames.length === 1 && winnerNames[0] !== loserNames[0]) {
        const wKey = heroKey(winnerNames[0]);
        const lKey = heroKey(loserNames[0]);
        // IMPORTANTE: grava dos DOIS lados do confronto — as vitórias do
        // vencedor contra o perdedor E as derrotas do perdedor contra o
        // vencedor. Antes só gravava o lado do vencedor, então quando o
        // perdedor nunca tinha vencido esse confronto específico (em outra
        // partida), o confronto direto ficava sempre em 0x0 = 50%, mesmo
        // já tendo sido jogado várias vezes.
        db.ref('heroStats/' + wKey + '/vs/' + lKey + '/wins').transaction(v => (v || 0) + 1);
        db.ref('heroStats/' + wKey + '/vs/' + lKey + '/name').set(loserNames[0]);
        db.ref('heroStats/' + lKey + '/vs/' + wKey + '/losses').transaction(v => (v || 0) + 1);
        db.ref('heroStats/' + lKey + '/vs/' + wKey + '/name').set(winnerNames[0]);
    }

    // Invalida o cache local da tela "Heróis": assim, se alguém consultar as
    // estatísticas no meio de uma Melhor de 3 (depois só do 1º combate, por
    // exemplo), a busca já baixa os números atualizados na hora, em vez de
    // mostrar dados de antes desse combate.
    heroStatsCache = null;
    heroRankRows = null;
}

// Lê direto do contador separado (poucas leituras rápidas, sem varrer partidas).
// Retorna:
//   source 'h2h'     -> existe histórico direto A x B (pctA/pctB somam 100, total = nº de jogos)
//   source 'general' -> nunca se enfrentaram: usa o aproveitamento GERAL de cada herói
//                       (genA/genB = { pct, games } ou null se o herói nunca jogou)
//   source 'none'    -> sem nenhum dado
async function getHeroHeadToHead(heroA, heroB) {
    if (!heroA || !heroB || heroA === heroB) {
        return { source: 'none', pctA: 50, pctB: 50, total: 0 };
    }

    const kA = heroKey(heroA);
    const kB = heroKey(heroB);

    const [snapABwins, snapBAwins, snapABlosses, snapBAlosses] = await Promise.all([
        db.ref('heroStats/' + kA + '/vs/' + kB + '/wins').once('value'),
        db.ref('heroStats/' + kB + '/vs/' + kA + '/wins').once('value'),
        db.ref('heroStats/' + kB + '/vs/' + kA + '/losses').once('value'),
        db.ref('heroStats/' + kA + '/vs/' + kB + '/losses').once('value')
    ]);

    // Usa o maior dos dois sinais possíveis pra cada lado: o próprio "wins"
    // contra o outro, ou o "losses" que o outro registrou contra ele —
    // cobre tanto partidas novas (grava os dois) quanto antigas (só
    // gravavam o lado do vencedor).
    const winsA = Math.max(snapABwins.val() || 0, snapABlosses.val() || 0);
    const winsB = Math.max(snapBAwins.val() || 0, snapBAlosses.val() || 0);
    const total = winsA + winsB;

    if (total > 0) {
        const pctA = Math.round((winsA / total) * 100);
        return { source: 'h2h', pctA, pctB: 100 - pctA, total, winsA, winsB };
    }

    // Nunca se enfrentaram: cai pro aproveitamento geral de cada herói.
    const [wA, lA, wB, lB] = await Promise.all([
        db.ref('heroStats/' + kA + '/wins').once('value'),
        db.ref('heroStats/' + kA + '/losses').once('value'),
        db.ref('heroStats/' + kB + '/wins').once('value'),
        db.ref('heroStats/' + kB + '/losses').once('value')
    ]);
    const mk = (w, l) => {
        const wins = w.val() || 0, losses = l.val() || 0, games = wins + losses;
        return games > 0 ? { pct: Math.round((wins / games) * 100), games } : null;
    };
    const genA = mk(wA, lA);
    const genB = mk(wB, lB);

    if (!genA && !genB) return { source: 'none', pctA: 50, pctB: 50, total: 0 };
    return { source: 'general', genA, genB, pctA: 50, pctB: 50, total: 0 };
}

// Mesma regra de cores do Ranking: verde (60%+), amarelo (45–59%),
// vermelho (abaixo de 45%) e cinza (sem dados).
function pctTone(pct) {
    if (pct === null || pct === undefined) return 'none';
    return pct >= 60 ? 'good' : (pct >= 45 ? 'mid' : 'bad');
}

// Cria (ou atualiza) o selo de porcentagem dentro do card do lutador.
// `main` é o número/símbolo grande; `sub` (opcional) é a legenda pequena;
// `pct` (opcional) define a cor do selo.
function renderMatchupOddsBadge(cardEl, main, sub, pct) {
    if (!cardEl) return;
    let badge = cardEl.querySelector('.matchup-odds-badge');
    if (!badge) {
        badge = document.createElement('div');
        cardEl.appendChild(badge);
    }
    badge.className = 'matchup-odds-badge odds-' + pctTone(pct);
    badge.innerText = '';
    const mainEl = document.createElement('span');
    mainEl.innerText = main;
    badge.appendChild(mainEl);
    if (sub) {
        const subEl = document.createElement('small');
        subEl.className = 'odds-sub';
        subEl.innerText = sub;
        badge.appendChild(subEl);
    }
}

// Nota discreta abaixo do confronto quando os dois heróis nunca se enfrentaram.
function setOddsNote(cardEl, show) {
    const row = cardEl && cardEl.parentElement;
    if (!row) return;
    let note = row.nextElementSibling;
    if (!note || !note.classList.contains('odds-note')) {
        if (!show) return;
        note = document.createElement('p');
        note.className = 'odds-note';
        row.insertAdjacentElement('afterend', note);
    }
    note.innerText = 'Sem embates desses personagens';
    note.style.display = show ? '' : 'none';
}

function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

// Calcula e exibe a porcentagem de vitória de cada lado dentro dos cards
// de dois lutadores 1x1, lendo do contador separado (rápido, não pesa
// conforme o site acumula partidas).
//  - Com confrontos diretos: "62%" + "8 jogos"
//  - Sem confrontos diretos: aproveitamento geral do herói + "geral · N jogos"
//  - Sem nenhum dado: "—" + "sem dados"
async function renderMatchupOdds(cardP1El, heroP1, cardP2El, heroP2) {
    if (!heroP1 || !heroP2) return;
    setOddsNote(cardP1El, false);
    renderMatchupOddsBadge(cardP1El, '...');
    renderMatchupOddsBadge(cardP2El, '...');
    const odds = await getHeroHeadToHead(heroP1.nome, heroP2.nome);

    if (odds.source === 'h2h') {
        const sub = plural(odds.total, 'jogo', 'jogos');
        renderMatchupOddsBadge(cardP1El, odds.pctA + '%', sub, odds.pctA);
        renderMatchupOddsBadge(cardP2El, odds.pctB + '%', sub, odds.pctB);
    } else if (odds.source === 'general') {
        setOddsNote(cardP1El, true);
        const show = (el, g) => g
            ? renderMatchupOddsBadge(el, g.pct + '%', 'geral · ' + plural(g.games, 'jogo', 'jogos'), g.pct)
            : renderMatchupOddsBadge(el, '—', 'sem dados');
        show(cardP1El, odds.genA);
        show(cardP2El, odds.genB);
    } else {
        renderMatchupOddsBadge(cardP1El, '—', 'sem dados');
        renderMatchupOddsBadge(cardP2El, '—', 'sem dados');
    }
}

// ============================================================
// TELA "HERÓIS": busca um herói e mostra contra quem ele costuma
// vencer/perder, olhando o contador leve (heroStats) inteiro de uma vez.
// ============================================================
// Como o heroStats cresce com o número de HERÓIS (fixo, ~60), não com o
// número de PARTIDAS, dá pra baixar a árvore inteira de uma vez só (é
// pequena) e fazer todos os cálculos localmente, sem nenhuma consulta
// extra ao Firebase por herói pesquisado.
let heroStatsCache = null;
let heroStatsCachePromise = null;

async function ensureHeroStatsCache(forceRefresh) {
    if (!forceRefresh && heroStatsCache) return heroStatsCache;
    if (!forceRefresh && heroStatsCachePromise) return heroStatsCachePromise;

    heroStatsCachePromise = db.ref('heroStats').once('value').then(snap => {
        heroStatsCache = snap.val() || {};
        heroStatsCachePromise = null;
        return heroStatsCache;
    });
    return heroStatsCachePromise;
}

function classifyMatchup(pct, total) {
    if (total === 0) return { key: 'unknown', label: 'Desconhecido' };
    if (pct >= 65) return { key: 'favoured', label: 'Ganha contra' };
    if (pct >= 55) return { key: 'slightly-favoured', label: 'Levemente Favorito' };
    if (pct >= 45) return { key: 'balanced', label: 'Equilibrado' };
    if (pct >= 35) return { key: 'slightly-losing', label: 'Levemente Perdendo' };
    if (pct >= 25) return { key: 'losing', label: 'Perdendo' };
    return { key: 'nightmare', label: 'Perde contra' };
}

// Monta, pra um herói escolhido, o confronto contra TODOS os outros
// heróis da lista de personagens — usando só o cache já baixado.
function computeHeroMatchups(heroName) {
    const heroKeyX = heroKey(heroName);
    const heroNode = (heroStatsCache && heroStatsCache[heroKeyX]) || {};

    return PERSONAGENS
        .filter(p => p.nome !== heroName)
        .map(p => {
            const keyY = heroKey(p.nome);
            const oppNode = (heroStatsCache && heroStatsCache[keyY]) || {};
            // Mesma lógica robusta do getHeroHeadToHead: usa o maior entre o
            // "wins" do próprio lado e o "losses" que o outro lado gravou.
            const winsX = Math.max(
                (heroNode.vs && heroNode.vs[keyY] && heroNode.vs[keyY].wins) || 0,
                (oppNode.vs && oppNode.vs[heroKeyX] && oppNode.vs[heroKeyX].losses) || 0
            );
            const winsY = Math.max(
                (oppNode.vs && oppNode.vs[heroKeyX] && oppNode.vs[heroKeyX].wins) || 0,
                (heroNode.vs && heroNode.vs[keyY] && heroNode.vs[keyY].losses) || 0
            );
            const total = winsX + winsY;
            const pct = total === 0 ? 50 : Math.round((winsX / total) * 100);
            return {
                hero: p,
                winsX,
                winsY,
                total,
                pct,
                bucket: classifyMatchup(pct, total)
            };
        });
}

async function renderHeroStatsResults(heroName) {
    const hero = PERSONAGENS.find(p => p.nome.toLowerCase() === CatalogReleases.canonicalHeroName(heroName.trim()).toLowerCase());
    const page = document.getElementById('hero-page');
    if (!hero) { page.replaceChildren(); return; }
    currentHeroName = hero.nome;

    const record = document.createElement('p');
    record.className = 'hero-record';
    record.textContent = 'Carregando desempenho…';
    const actions = document.createElement('div');
    actions.className = 'hero-actions';
    [['📋 Partidas', openHeroMatches], ['⚔️ Ganha e perde contra', openHeroMatchups]].forEach(([label, open]) => {
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'btn-secondary'; button.textContent = label;
        button.onclick = () => open(hero.nome);
        actions.appendChild(button);
    });
    HeroPage.render(page, hero, { record, actions });

    try {
        const rows = await ensureHeroRankRows();
        const row = rows?.find(r => r.hero.nome === hero.nome);
        record.textContent = row?.games
            ? row.pct + '% de vitórias, ' + plural(row.wins, 'vitória', 'vitórias') + ' e ' + plural(row.losses, 'derrota', 'derrotas') + '. Posição ' + row.rank + ' no ranking.'
            : 'Ainda sem partidas registradas.';
    } catch (_) { record.textContent = 'Desempenho indisponível agora.'; }
}

// Tela "Ganha e perde contra": três blocos com uma linha por adversário.
async function renderHeroMatchups(heroName) {
    const title = document.getElementById('hero-matchups-title'), list = document.getElementById('hero-matchups-list');
    title.textContent = heroName;
    list.innerHTML = '<p class="waiting-text">Carregando confrontos…</p>';
    try { await ensureHeroStatsCache(false); }
    catch (_) { list.innerHTML = '<p class="waiting-text">Não foi possível carregar os confrontos. Verifique sua internet.</p>'; return; }
    if (title.textContent !== heroName) return;
    const matchups = computeHeroMatchups(heroName).filter(m => m.total > 0);
    if (!matchups.length) { list.innerHTML = '<p class="waiting-text">Nenhum confronto registrado para este herói.</p>'; return; }
    const groups = [['Ganha contra', 'good', m => m.pct > 50], ['Equilibrado', 'even', m => m.pct === 50], ['Perde contra', 'bad', m => m.pct < 50]];
    list.replaceChildren(...groups.map(([label, tone, test]) => {
        const rows = matchups.filter(test).sort((x, y) => (tone === 'bad' ? x.pct - y.pct : y.pct - x.pct) || y.total - x.total);
        if (!rows.length) return '';
        const section = document.createElement('section'), heading = document.createElement('h2'), grid = document.createElement('div');
        section.className = 'matchup-group ' + tone;
        heading.textContent = label + ' (' + rows.length + ')';
        grid.className = 'matchup-grid';
        rows.forEach(m => {
            const row = document.createElement('button');
            row.type = 'button'; row.className = 'matchup-row';
            row.onclick = () => openHeroDetail(m.hero.nome);
            const img = document.createElement('img'); img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
            if (m.hero.img) setThumb(img, m.hero.img, 120);
            const text = document.createElement('span'), name = document.createElement('strong'), games = document.createElement('small');
            name.textContent = m.hero.nome; games.textContent = plural(m.total, 'jogo', 'jogos');
            text.append(name, games);
            const pct = document.createElement('b'); pct.textContent = m.pct + '%';
            row.append(img, text, pct); grid.appendChild(row);
        });
        section.append(heading, grid);
        return section;
    }));
}

function openHeroMatchups(heroName) {
    suppressHistoryPush = true;
    showScreen('screen-hero-matchups');
    suppressHistoryPush = false;
    navStack.push('screen-hero-matchups');
    window.history.pushState({ appScreen: 'screen-hero-matchups', navIndex: navStack.length - 1, hero: heroName }, '', window.location.href);
    renderHeroMatchups(heroName);
}
document.getElementById('btn-hero-matchups-back')?.addEventListener('click', () => window.history.back());

// Abre a tela de um herói. Cada herói aberto vira uma entrada no histórico, então
// Ranking > A > B > C volta na ordem certa: C > B > A > Ranking > início.
function openHeroDetail(heroName) {
    const top = navStack[navStack.length - 1];
    const current = window.history.state && window.history.state.hero;
    if (top === 'screen-hero-stats' && current === heroName) return;   // já está nele

    suppressHistoryPush = true;
    showScreen('screen-hero-stats');
    suppressHistoryPush = false;
    ensureHeroStatsCache(false); // já começa a baixar em segundo plano

    navStack.push('screen-hero-stats');
    window.history.pushState({ appScreen: 'screen-hero-stats', navIndex: navStack.length - 1, hero: heroName }, '', window.location.href);
    window.scrollTo(0, 0);
    renderHeroStatsResults(heroName);
    updateHeroBackButton();
}

function updateHeroBackButton() {
    const btn = document.getElementById('btn-hero-stats-back');
    if (btn) btn.innerText = navStack[navStack.length - 2] === 'screen-hero-rank' ? '← Voltar ao ranking' : '← Voltar';
}

// ============================================================
// PARTIDAS DE UM HERÓI (botão "Partidas" na tela do herói)
// ============================================================
// Lê o histórico do feed e lista todas as partidas do herói: jogador, jogador
// adversário, herói adversário, data e resultado (verde = vitória, vermelho =
// derrota). Cada combate de uma Melhor de 3 conta como uma partida.
let currentHeroName = null;
let heroMatchLogs = null;
let heroMatchLogsAt = 0;
let heroMatchesToken = 0;

async function ensureHeroMatchLogs() {
    // reaproveita por 1 minuto para a tela abrir rápido ao ir e voltar
    if (heroMatchLogs && Date.now() - heroMatchLogsAt < 60000) return heroMatchLogs;
    const snap = await db.ref('posts').once('value');
    heroMatchLogs = aggregateHeroStatsFromPosts(snap.val() || {}).logs;
    heroMatchLogsAt = Date.now();
    return heroMatchLogs;
}

async function renderHeroMatches(heroName) {
    const list = document.getElementById('hero-matches-list');
    const title = document.getElementById('hero-matches-title');
    const token = ++heroMatchesToken;
    title.innerText = heroName;
    list.innerHTML = '<p class="waiting-text">Carregando partidas...</p>';

    let logs;
    try {
        logs = await ensureHeroMatchLogs();
    } catch (e) {
        if (token === heroMatchesToken) list.innerHTML = '<p class="waiting-text">Não foi possível carregar as partidas. Verifique sua internet.</p>';
        return;
    }
    if (token !== heroMatchesToken) return;   // a pessoa já abriu outra tela/herói

    const games = (logs[heroName] || []).slice().sort((a, b) => b.ts - a.ts);
    const wins = games.filter(g => g.won).length;
    title.innerText = heroName + ' · ' + games.length + (games.length === 1 ? ' partida' : ' partidas') +
        ' · ' + wins + 'V · ' + (games.length - wins) + 'D';

    list.innerHTML = '';
    if (!games.length) {
        list.innerHTML = '<p class="waiting-text">Nenhuma partida registrada para este herói.</p>';
        return;
    }

    const frag = document.createDocumentFragment();
    games.forEach(g => {
        const row = document.createElement('div');
        row.className = 'hero-match ' + (g.won ? 'win' : 'loss');

        const top = document.createElement('div');
        top.className = 'hero-match-top';
        const result = document.createElement('span');
        result.className = 'hero-match-result';
        result.innerText = g.won ? '✓ Vitória' : '✗ Derrota';
        const meta = document.createElement('span');
        meta.className = 'hero-match-date';
        const tag = g.mode === 'bestof3' ? 'Melhor de 3 · ' : (g.imported ? 'BG Stats · ' : '');
        meta.innerText = tag + formatAuditDate(g.ts);
        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'hero-match-edit';
        editBtn.innerText = '✏️';
        editBtn.title = 'Editar ou excluir esta partida';
        editBtn.onclick = () => { if (g.postId) openMatchEdit(g.postId); };
        const right = document.createElement('span');
        right.className = 'hero-match-right';
        right.appendChild(meta);
        right.appendChild(editBtn);
        top.appendChild(result);
        top.appendChild(right);

        const players = document.createElement('div');
        players.className = 'hero-match-players';
        players.innerText = (g.player || 'Jogador não registrado') + '  vs  ' + (g.oppPlayer || 'adversário não registrado');

        const opp = document.createElement('div');
        opp.className = 'hero-match-opp';
        opp.innerText = g.opp ? 'contra ' + g.opp : 'herói adversário não registrado';

        row.appendChild(top);
        row.appendChild(players);
        row.appendChild(opp);
        frag.appendChild(row);
    });
    list.appendChild(frag);
}

// Abre a lista como uma etapa do histórico: Herói > Partidas, e o voltar leva ao herói.
function openHeroMatches(heroName) {
    suppressHistoryPush = true;
    showScreen('screen-hero-matches');
    suppressHistoryPush = false;
    navStack.push('screen-hero-matches');
    window.history.pushState({ appScreen: 'screen-hero-matches', navIndex: navStack.length - 1, hero: heroName }, '', window.location.href);
    window.scrollTo(0, 0);
    renderHeroMatches(heroName);
}

document.getElementById('btn-hero-matches-back')?.addEventListener('click', () => window.history.back());

// ============================================================
// Edição e exclusão de partidas pelo administrador
// A janela e os resultados são tratados em match-manager.js.
const ADMIN_PASSWORD = 'bolas';
let adminUnlocked = false;

function ensureAdmin(force = false) {
    if (adminUnlocked && !force) return true;
    const pass = window.prompt('Digite a senha do administrador:');
    if (pass === null) return false;
    if (pass !== ADMIN_PASSWORD) { alert('Senha incorreta. Nada foi alterado.'); return false; }
    adminUnlocked = true;
    return true;
}

// Descarta os dados em memória para que Ranking, herói e partidas sejam relidos
function refreshAfterMatchChange() {
    heroStatsCache = null;
    heroRankRows = null;
    heroMatchLogs = null;
}

// ============================================================
// RANKING DE HERÓIS (todos os heróis, do mais forte ao mais fraco)
// ============================================================
// Usa o mesmo contador leve (heroStats) da tela Heróis. A ordem é pela
// PORCENTAGEM DE VITÓRIA (vitórias ÷ jogos), da maior para a menor, comparada
// de forma exata (sem arredondar). Se duas porcentagens forem iguais, quem tem
// mais jogos fica na frente. Heróis sem nenhum jogo ficam no final.
let heroRankRows = null;
let rankScrollY = 0;

function computeHeroRanking(stats) {
    const rows = PERSONAGENS.map(p => {
        const node = (stats && stats[heroKey(p.nome)]) || {};
        const wins = node.wins || 0;
        const losses = node.losses || 0;
        const games = wins + losses;
        return {
            hero: p, wins, losses, games,
            pct: games ? Math.round((wins / games) * 100) : null
        };
    });
    rows.sort((a, b) =>
        (b.games > 0) - (a.games > 0) ||
        (b.wins * a.games - a.wins * b.games) ||   // maior % primeiro (a/b vs c/d sem dividir)
        b.games - a.games ||                        // mesma %: mais jogos na frente
        a.hero.nome.localeCompare(b.hero.nome, 'pt-BR'));
    rows.forEach((r, i) => { r.rank = i + 1; });
    return rows;
}

function renderHeroRank() {
    const list = document.getElementById('rank-list'), podium = document.getElementById('rank-podium');
    if (!list || !heroRankRows) return;
    const q = document.getElementById('rank-filter').value.trim().toLowerCase();
    const shown = heroRankRows.filter(r => !q || r.hero.nome.toLowerCase().includes(q) || String(r.hero.numero) === q.replace(/^#/, ''));
    const tone = pct => pct >= 60 ? 'good' : pct >= 45 ? 'even' : 'bad';
    const recordOf = r => r.games ? r.wins + 'V ' + r.losses + 'D' : 'Sem jogos';
    const portrait = (r, width) => {
        const img = document.createElement('img');
        img.alt = ''; img.decoding = 'async'; img.loading = 'lazy';
        if (r.hero.img) setThumb(img, r.hero.img, width);
        return img;
    };
    // Pódio com as cartas dos três primeiros (some durante a busca)
    const top = q ? [] : heroRankRows.filter(r => r.games > 0 && r.rank <= 3).slice(0, 3);
    podium.hidden = top.length < 3;
    podium.replaceChildren(...(top.length < 3 ? [] : [top[1], top[0], top[2]]).map(r => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'podium-hero place-' + r.rank; b.onclick = () => openHeroFromRank(r.hero.nome);
        const place = document.createElement('span'), name = document.createElement('strong'), pct = document.createElement('b'), rec = document.createElement('small');
        place.className = 'podium-place'; place.textContent = r.rank + 'º';
        name.textContent = r.hero.nome; pct.textContent = r.pct + '%'; rec.textContent = recordOf(r);
        b.append(portrait(r, 360), place, name, pct, rec);
        return b;
    }));
    const rest = podium.hidden ? shown : shown.filter(r => !top.includes(r));
    list.replaceChildren(...rest.map(r => {
        const row = document.createElement('button');
        row.type = 'button'; row.className = 'hero-rank-row' + (r.games ? '' : ' nogames'); row.onclick = () => openHeroFromRank(r.hero.nome);
        const pos = document.createElement('span'), name = document.createElement('strong'), rec = document.createElement('small'),
            bar = document.createElement('span'), fill = document.createElement('i'), pct = document.createElement('b');
        pos.className = 'hr-pos'; pos.textContent = r.games ? r.rank + 'º' : '';
        name.textContent = r.hero.nome; rec.textContent = recordOf(r);
        bar.className = 'hr-bar'; fill.style.width = (r.games ? r.pct : 0) + '%'; bar.appendChild(fill);
        pct.className = bar.className + '-pct'; pct.textContent = r.games ? r.pct + '%' : '';
        if (r.games) row.classList.add(tone(r.pct));
        row.append(pos, portrait(r, 120), name, rec, bar, pct);
        return row;
    }));
    if (!shown.length) list.innerHTML = '<p class="waiting-text">Nenhum herói encontrado.</p>';
}

// restore=true: volta da tela de um herói mantendo a busca e a posição da lista.
async function goToHeroRank(restore) {
    showScreen('screen-hero-rank');
    if (!restore) {
        document.getElementById('rank-filter').value = '';
        rankScrollY = 0;
    }
    const loading = document.getElementById('rank-loading');
    const restoreScroll = () => requestAnimationFrame(() => window.scrollTo(0, restore ? rankScrollY : 0));

    // Se já tem uma versão em memória, mostra na hora e atualiza em seguida.
    if (heroRankRows) { renderHeroRank(); restoreScroll(); } else loading.style.display = 'block';
    try {
        const stats = await ensureHeroStatsCache(true);
        heroRankRows = computeHeroRanking(stats);
    } catch (e) {
        if (!heroRankRows) {
            loading.style.display = 'none';
            document.getElementById('rank-list').innerHTML = '<p class="waiting-text">Não foi possível carregar o ranking. Verifique sua internet.</p>';
            return;
        }
    }
    loading.style.display = 'none';
    renderHeroRank();
    restoreScroll();
}

function openHeroFromRank(heroName) {
    rankScrollY = window.scrollY;
    openHeroDetail(heroName);
}

document.querySelectorAll('.js-go-rank').forEach(btn => btn.addEventListener('click', () => goToHeroRank()));
document.getElementById('btn-rank-back')?.addEventListener('click', () => showScreen('screen-home'));
document.getElementById('rank-filter')?.addEventListener('input', renderHeroRank);

// Vibração curtinha ao tocar (só onde o aparelho suporta) — dá retorno
// imediato nos botões e cartas.
document.addEventListener('click', (e) => {
    if (navigator.vibrate && e.target.closest('button:not(:disabled), .card, .name-claim-item, .rank-row')) {
        navigator.vibrate(8);
    }
}, { passive: true });

// ============================================================
// CONFRONTOS: escolha 2 heróis e veja a porcentagem de cada um
// ============================================================
// Usa os mesmos dados do site (heroStats). Com confrontos diretos mostra a
// porcentagem entre os dois; sem confrontos, mostra o desempenho geral de
// cada um. Aceita link direto: ?h1=alice&h2=robin-hood
let muPicks = [null, null];   // nomes dos heróis escolhidos
let muPickingSlot = 0;
let muRenderToken = 0;

function heroSlug(name) {
    return String(name).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function findHeroBySlugParam(value) {
    if (!value) return null;
    const s = heroSlug(value);
    if (!s) return null;
    return PERSONAGENS.find(p => heroSlug(p.nome) === s)
        || PERSONAGENS.find(p => heroSlug(p.nome).startsWith(s))
        || PERSONAGENS.find(p => heroSlug(p.nome).includes(s))
        || null;
}

function goToMatchup(name1, name2) {
    showScreen('screen-matchup');
    if (name1 !== undefined || name2 !== undefined) muPicks = [name1 || null, name2 || null];
    renderMatchupSlots();
    renderMatchupResult();
}

function renderMatchupSlots() {
    [0, 1].forEach(i => {
        const slot = document.getElementById('mu-slot-' + (i + 1));
        if (!slot) return;
        slot.innerHTML = '';
        const hero = muPicks[i] ? PERSONAGENS.find(p => p.nome === muPicks[i]) : null;
        slot.classList.toggle('filled', !!hero);
        if (hero) {
            if (hero.img) {
                const img = document.createElement('img');
                setThumb(img, hero.img, 360);
                img.alt = hero.nome;
                img.loading = 'lazy';
                img.decoding = 'async';
                slot.appendChild(img);
            }
            const name = document.createElement('span');
            name.innerText = hero.nome;
            slot.appendChild(name);
        } else {
            const plus = document.createElement('span');
            plus.className = 'mu-plus';
            plus.innerText = '+';
            const txt = document.createElement('span');
            txt.innerText = 'Escolher herói ' + (i + 1);
            slot.appendChild(plus);
            slot.appendChild(txt);
        }
    });
}

function openMatchupPicker(slotNumber) {
    muPickingSlot = slotNumber;
    const filter = document.getElementById('mu-picker-filter');
    filter.value = '';
    renderMatchupPickerList();
    document.getElementById('mu-picker').style.display = 'flex';
}

function closeMatchupPicker() {
    document.getElementById('mu-picker').style.display = 'none';
}

function renderMatchupPickerList() {
    const list = document.getElementById('mu-picker-list');
    const q = document.getElementById('mu-picker-filter').value.trim().toLowerCase();
    const frag = document.createDocumentFragment();
    PERSONAGENS.slice().sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')).forEach(p => {
        if (q && !p.nome.toLowerCase().includes(q) && String(p.numero) !== q.replace(/^#/, '')) return;
        const row = document.createElement('div');
        row.className = 'rank-row';
        row.onclick = () => {
            muPicks[muPickingSlot - 1] = p.nome;
            closeMatchupPicker();
            renderMatchupSlots();
            renderMatchupResult();
        };
        if (p.img) {
            const img = document.createElement('img');
            img.className = 'rank-img';
            img.loading = 'lazy';
            img.decoding = 'async';
            img.alt = '';
            setThumb(img, p.img, 120);
            row.appendChild(img);
        }
        const info = document.createElement('div');
        info.className = 'rank-info';
        const name = document.createElement('div');
        name.className = 'rank-name';
        name.innerText = heroNumberLabel(p.nome);
        info.appendChild(name);
        row.appendChild(info);
        frag.appendChild(row);
    });
    list.innerHTML = '';
    if (!frag.childNodes.length) list.innerHTML = '<p class="waiting-text">Nenhum herói encontrado.</p>';
    else list.appendChild(frag);
}

// Monta o resultado: duas caixas coloridas (esquerda = herói 1, direita = herói 2)
function buildMatchupResult(left, right, note, split) {
    const wrap = document.createElement('div');

    const grid = document.createElement('div');
    grid.className = 'mu-pcts';
    [left, right].forEach(side => {
        const box = document.createElement('div');
        box.className = 'mu-pct mu-' + pctTone(side.pct);
        const big = document.createElement('b');
        big.innerText = side.pct === null ? '—' : side.pct + '%';
        const small = document.createElement('small');
        small.innerText = side.sub || '';
        box.appendChild(big);
        box.appendChild(small);
        grid.appendChild(box);
    });
    wrap.appendChild(grid);

    if (split) {
        const bar = document.createElement('div');
        bar.className = 'mu-bar';
        [left, right].forEach(side => {
            const seg = document.createElement('i');
            seg.style.width = side.pct + '%';
            seg.className = 'mu-seg-' + pctTone(side.pct);
            bar.appendChild(seg);
        });
        wrap.appendChild(bar);
    }

    if (note) {
        const p = document.createElement('p');
        p.className = 'odds-note';
        p.innerText = note;
        wrap.appendChild(p);
    }
    return wrap;
}

async function renderMatchupResult() {
    const box = document.getElementById('mu-result');
    if (!box) return;
    const [a, b] = muPicks;
    const token = ++muRenderToken;
    box.innerHTML = '';

    if (!a || !b) {
        box.innerHTML = '<p class="waiting-text">Escolha os dois heróis para ver a porcentagem.</p>';
        return;
    }
    if (a === b) {
        box.appendChild(buildMatchupResult({ pct: 50 }, { pct: 50 }, 'Mesmo herói: confronto espelho', true));
        return;
    }

    box.innerHTML = '<p class="waiting-text">Calculando...</p>';
    let odds;
    try {
        odds = await getHeroHeadToHead(a, b);
    } catch (e) {
        if (token === muRenderToken) box.innerHTML = '<p class="waiting-text">Não foi possível carregar. Verifique sua internet.</p>';
        return;
    }
    if (token !== muRenderToken) return; // o usuário já trocou de herói

    box.innerHTML = '';
    const games = n => n + (n === 1 ? ' jogo' : ' jogos');
    if (odds.source === 'h2h') {
        box.appendChild(buildMatchupResult(
            { pct: odds.pctA, sub: odds.winsA + (odds.winsA === 1 ? ' vitória' : ' vitórias') },
            { pct: odds.pctB, sub: odds.winsB + (odds.winsB === 1 ? ' vitória' : ' vitórias') },
            games(odds.total) + ' entre eles', true));
    } else if (odds.source === 'general') {
        const side = g => g ? { pct: g.pct, sub: 'geral · ' + games(g.games) } : { pct: null, sub: 'sem dados' };
        box.appendChild(buildMatchupResult(side(odds.genA), side(odds.genB), 'Sem embates desses personagens', false));
    } else {
        box.appendChild(buildMatchupResult({ pct: null, sub: 'sem dados' }, { pct: null, sub: 'sem dados' }, 'Sem embates desses personagens', false));
    }
}

['mu-slot-1', 'mu-slot-2'].forEach((id, i) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('click', () => openMatchupPicker(i + 1));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openMatchupPicker(i + 1); } });
});
document.getElementById('mu-picker-filter')?.addEventListener('input', renderMatchupPickerList);
document.getElementById('btn-mu-picker-close')?.addEventListener('click', closeMatchupPicker);
document.getElementById('mu-picker')?.addEventListener('click', (e) => { if (e.target.id === 'mu-picker') closeMatchupPicker(); });
document.getElementById('btn-go-matchup')?.addEventListener('click', () => goToMatchup());
document.getElementById('btn-mu-back')?.addEventListener('click', () => showScreen('screen-tools'));
document.getElementById('btn-mu-swap')?.addEventListener('click', () => {
    muPicks = [muPicks[1], muPicks[0]];
    renderMatchupSlots();
    renderMatchupResult();
});
document.getElementById('btn-mu-copy')?.addEventListener('click', () => {
    const params = new URLSearchParams();
    if (muPicks[0]) params.set('h1', heroSlug(muPicks[0]));
    if (muPicks[1]) params.set('h2', heroSlug(muPicks[1]));
    const link = window.location.origin + window.location.pathname + '?' + params.toString();
    const btn = document.getElementById('btn-mu-copy');
    const original = btn.innerText;
    navigator.clipboard.writeText(link).then(() => {
        btn.innerText = 'Copiado! ✅';
        setTimeout(() => { btn.innerText = original; }, 1500);
    }).catch(() => { window.prompt('Copie o link:', link); });
});

// ============================================================
// VERIFICAR ESTATÍSTICAS: compara o contador (heroStats) com o histórico
// ============================================================
// Lê TODOS os posts do feed de uma vez (o feed em páginas é só visual: no
// banco é um nó único) e recalcula, para cada herói, vitórias/derrotas e
// cada confronto direto. Cada combate de uma Melhor de 3 conta como 1 jogo
// pros dois heróis; nos demais modos vale o resultado de cada participante.
// Empates (ninguém venceu) não contam, igual ao contador ao vivo.
let auditAgg = null;
let auditLogs = {};

function aggregateHeroStatsFromPosts(posts) {
    const agg = {};
    const logs = {};
    let draws = 0;
    const ensure = n => { n = CatalogReleases.canonicalHeroName(n); return agg[n] || (agg[n] = { wins: 0, losses: 0, vs: {} }); };
    const bump = (n, f) => { if (n) ensure(n)[f]++; };
    const addLog = (name, post, won, opp, player, oppPlayer, postId) => {
        if (!name) return;
        name = CatalogReleases.canonicalHeroName(name);
        opp = CatalogReleases.canonicalHeroName(opp);
        (logs[name] = logs[name] || []).push({
            ts: post.timestamp || 0, won, opp, mode: post.mode,
            player: player || '', oppPlayer: oppPlayer || '', imported: !!post.imported, postId: postId || null
        });
    };
    const bumpVs = (w, l) => {
        w = CatalogReleases.canonicalHeroName(w); l = CatalogReleases.canonicalHeroName(l);
        if (!w || !l || w === l) return;
        const a = ensure(w), b = ensure(l);
        if (!a.vs[l]) a.vs[l] = { wins: 0, losses: 0 };
        if (!b.vs[w]) b.vs[w] = { wins: 0, losses: 0 };
        a.vs[l].wins++;
        b.vs[w].losses++;
    };
    const combatResult = (c, participants) => {
        if (!c || !c.p1Hero || !c.p2Hero) return null;
        if (c.p1Hero.includes(',') || c.p2Hero.includes(',') || (c.p1Hero.includes(' & ') && !heroObjectByName(c.p1Hero)) || (c.p2Hero.includes(' & ') && !heroObjectByName(c.p2Hero))) return null;
        if (c.p1Hero === c.p2Hero) return null;
        let side = null;
        if (c.winnerName != null && participants[0] && participants[0].name === c.winnerName) side = 1;
        else if (c.winnerName != null && participants[1] && participants[1].name === c.winnerName) side = 2;
        else if (c.winner === 1 || c.winner === 2) side = c.winner;
        else return null;
        const nameOf = i => (participants[i] && participants[i].name) || '';
        return side === 1
            ? { winner: c.p1Hero, loser: c.p2Hero, winnerPlayer: nameOf(0), loserPlayer: nameOf(1) }
            : { winner: c.p2Hero, loser: c.p1Hero, winnerPlayer: nameOf(1), loserPlayer: nameOf(0) };
    };

    Object.entries(posts || {}).forEach(([postId, post]) => {
        const participants = post.participants || [];
        const combats = post.combats || [];
        if (post.mode === 'bestof3') {
            combats.forEach(c => {
                const r = combatResult(c, participants);
                if (!r) return;
                bump(r.winner, 'wins');
                bump(r.loser, 'losses');
                bumpVs(r.winner, r.loser);
                addLog(r.winner, post, true, r.loser, r.winnerPlayer, r.loserPlayer, postId);
                addLog(r.loser, post, false, r.winner, r.loserPlayer, r.winnerPlayer, postId);
            });
        } else {
            if (!participants.some(p => p && p.won)) { draws++; return; } // empate: não conta
            participants.forEach(p => {
                if (!p || !p.hero) return;
                bump(p.hero, p.won ? 'wins' : 'losses');
                // Registros antigos guardavam só o vencedor: o que não souber fica vazio
                // (a lista de partidas mostra "não registrado" e dá para completar pela edição)
                const rivals = participants.filter(q => q && !!q.won !== !!p.won);
                let opp = rivals.filter(q => q.hero).map(q => q.hero).join(' & ');
                if (!opp && combats[0]) {
                    const c = combats[0];
                    opp = c.p1Hero === p.hero ? (c.p2Hero || '') : (c.p2Hero === p.hero ? (c.p1Hero || '') : '');
                }
                addLog(p.hero, post, !!p.won, opp, p.name, rivals.map(q => q.name).filter(Boolean).join(' & '), postId);
            });
            if (combats.length === 1) {
                const r = combatResult(combats[0], participants);
                if (r) bumpVs(r.winner, r.loser);
            }
        }
    });
    return { agg, logs, draws };
}

// Confrontos diretos como pares {a, b, wa, wb} (a < b em ordem alfabética)
function collectPairs(entries) {
    const pairs = {};
    entries.forEach(([name, vsMap]) => {
        Object.entries(vsMap).forEach(([opp, v]) => {
            const [a, b] = name < opp ? [name, opp] : [opp, name];
            const key = a + '||' + b;
            const p = pairs[key] || (pairs[key] = { a, b, wa: 0, wb: 0 });
            // grava dos dois lados: vitórias de quem é "name" e derrotas contra "opp"
            if (name === a) { p.wa = Math.max(p.wa, v.wins || 0); p.wb = Math.max(p.wb, v.losses || 0); }
            else { p.wb = Math.max(p.wb, v.wins || 0); p.wa = Math.max(p.wa, v.losses || 0); }
        });
    });
    return pairs;
}

function formatAuditDate(ts) {
    if (!ts) return 'sem data';
    try { return new Date(ts).toLocaleDateString('pt-BR'); } catch (e) { return 'sem data'; }
}

async function runStatsAudit() {
    const out = document.getElementById('audit-result');
    ['btn-audit-fix', 'audit-fix-note', 'btn-audit-undo'].forEach(id => { document.getElementById(id).style.display = 'none'; });
    out.innerHTML = '<p class="waiting-text">Lendo todo o histórico do feed...</p>';
    try {
        const [postsSnap, statsSnap, backupSnap] = await Promise.all([
            db.ref('posts').once('value'),
            db.ref('heroStats').once('value'),
            db.ref('heroStatsBackup/latest').once('value')
        ]);
        const posts = postsSnap.val() || {};
        const stats = statsSnap.val() || {};
        const result = aggregateHeroStatsFromPosts(posts);
        auditAgg = result.agg;
        auditLogs = result.logs;

        // Contador por herói e por confronto
        const counter = {};
        const counterVs = [];
        Object.values(stats).forEach(n => {
            if (!n || !n.name) return;
            counter[n.name] = { wins: n.wins || 0, losses: n.losses || 0 };
            const vsMap = {};
            Object.values(n.vs || {}).forEach(v => { if (v && v.name) vsMap[v.name] = v; });
            counterVs.push([n.name, vsMap]);
        });

        // Diferenças por herói
        const names = new Set([...Object.keys(counter), ...Object.keys(auditAgg)]);
        const diffs = [];
        let more = 0, fewer = 0;
        names.forEach(name => {
            const c = counter[name] || { wins: 0, losses: 0 };
            const a = auditAgg[name] || { wins: 0, losses: 0 };
            if (c.wins !== a.wins || c.losses !== a.losses) {
                const delta = (c.wins + c.losses) - (a.wins + a.losses);
                if (delta > 0) more++; else if (delta < 0) fewer++;
                diffs.push({ name, c, a, delta });
            }
        });
        diffs.sort((x, y) => Math.abs(y.delta) - Math.abs(x.delta) || x.name.localeCompare(y.name, 'pt-BR'));

        // Diferenças por confronto direto
        const cPairs = collectPairs(counterVs);
        const hPairs = collectPairs(Object.entries(auditAgg).map(([name, s]) => [name, s.vs]));
        const pairDiffs = [];
        new Set([...Object.keys(cPairs), ...Object.keys(hPairs)]).forEach(key => {
            const c = cPairs[key] || { wa: 0, wb: 0 };
            const h = hPairs[key] || { wa: 0, wb: 0 };
            const base = hPairs[key] || cPairs[key];
            if (c.wa !== h.wa || c.wb !== h.wb) pairDiffs.push({ a: base.a, b: base.b, c, h });
        });
        pairDiffs.sort((x, y) => (Math.abs(y.c.wa + y.c.wb - y.h.wa - y.h.wb)) - (Math.abs(x.c.wa + x.c.wb - x.h.wa - x.h.wb)));

        out.innerHTML = '';
        const addP = (cls, text) => {
            const p = document.createElement('p');
            p.className = cls;
            p.innerText = text;
            out.appendChild(p);
        };

        addP('audit-summary', Object.keys(posts).length + ' partidas lidas no histórico · ' + names.size + ' heróis · ' + Object.keys(hPairs).length + ' confrontos'
            + (result.draws ? ' · ' + result.draws + (result.draws === 1 ? ' empate ignorado' : ' empates ignorados') : ''));

        // Botão de desfazer (se já houve uma correção)
        const undoBtn = document.getElementById('btn-audit-undo');
        const backup = backupSnap.val();
        if (backup && backup.data) {
            undoBtn.innerText = '↩️ Desfazer última correção (' + formatAuditDate(backup.savedAt) + ')';
            undoBtn.style.display = 'block';
        }

        if (!diffs.length && !pairDiffs.length) {
            addP('waiting-text', '✅ O contador está igual ao histórico do feed (heróis e confrontos).');
            return;
        }

        if (diffs.length) {
            addP('audit-summary', '⚠️ ' + diffs.length + (diffs.length === 1 ? ' herói' : ' heróis') + ' com números diferentes. '
                + 'Contador com MAIS jogos que o histórico: ' + more + ' · com MENOS: ' + fewer + '. Toque num herói para ver os jogos do histórico.');
            const fmt = s => s.wins + 'V · ' + s.losses + 'D (' + (s.wins + s.losses) + ' jogos)';
            diffs.slice(0, 60).forEach(d => {
                const row = document.createElement('div');
                row.className = 'audit-row';
                const nm = document.createElement('b');
                nm.innerText = d.name;
                const l1 = document.createElement('div');
                l1.innerText = 'Contador: ' + fmt(d.c);
                const l2 = document.createElement('div');
                l2.innerText = 'Histórico: ' + fmt(d.a);
                const detail = document.createElement('div');
                detail.className = 'audit-detail';
                row.appendChild(nm);
                row.appendChild(l1);
                row.appendChild(l2);
                row.appendChild(detail);
                row.onclick = () => {
                    if (!detail.dataset.built) {
                        detail.dataset.built = '1';
                        const list = (auditLogs[d.name] || []).slice().sort((x, y) => y.ts - x.ts);
                        if (!list.length) detail.innerText = 'Nenhum jogo deste herói no histórico.';
                        list.forEach(g => {
                            const line = document.createElement('div');
                            const modeLabel = g.mode === 'bestof3' ? ' · melhor de 3' : (String(g.mode).startsWith('manual') ? ' · manual' : '');
                            line.innerText = formatAuditDate(g.ts) + ' · ' + (g.won ? 'V' : 'D') + ' contra ' + g.opp + modeLabel;
                            detail.appendChild(line);
                        });
                    }
                    detail.style.display = detail.style.display === 'block' ? 'none' : 'block';
                };
                out.appendChild(row);
            });
            if (diffs.length > 60) addP('odds-note', '... e mais ' + (diffs.length - 60) + ' heróis.');
        }

        if (pairDiffs.length) {
            addP('audit-summary', '⚔️ ' + pairDiffs.length + (pairDiffs.length === 1 ? ' confronto' : ' confrontos') + ' com números diferentes:');
            pairDiffs.slice(0, 40).forEach(p => {
                const row = document.createElement('div');
                row.className = 'audit-row';
                const nm = document.createElement('b');
                nm.innerText = p.a + ' x ' + p.b;
                const l1 = document.createElement('div');
                l1.innerText = 'Contador: ' + p.c.wa + ' x ' + p.c.wb;
                const l2 = document.createElement('div');
                l2.innerText = 'Histórico: ' + p.h.wa + ' x ' + p.h.wb;
                row.appendChild(nm);
                row.appendChild(l1);
                row.appendChild(l2);
                out.appendChild(row);
            });
            if (pairDiffs.length > 40) addP('odds-note', '... e mais ' + (pairDiffs.length - 40) + ' confrontos.');
        }

        document.getElementById('audit-fix-note').style.display = 'block';
        document.getElementById('btn-audit-fix').style.display = 'block';
    } catch (e) {
        out.innerHTML = '<p class="waiting-text">Não foi possível verificar. Confira a internet e as permissões do Firebase.</p>';
    }
}

async function applyStatsFix() {
    if (!auditAgg) return;
    const pass = window.prompt('Digite a senha para corrigir as estatísticas:');
    if (pass === null) return;
    if (pass !== 'bolas') { alert('Senha incorreta. Nada foi alterado.'); return; }
    if (!window.confirm(
        'O contador atual será SUBSTITUÍDO pelos números do histórico do feed.\n\n' +
        'Jogos que estão no contador mas não existem como partida no feed serão perdidos (por exemplo, partidas apagadas ou lançadas direto no contador).\n\n' +
        'Antes de substituir, o site guarda um backup e você poderá desfazer. Continuar?')) return;

    const tree = {};
    Object.entries(auditAgg).forEach(([name, s]) => {
        const node = { name, wins: s.wins, losses: s.losses };
        const vs = {};
        Object.entries(s.vs).forEach(([opp, r]) => { vs[heroKey(opp)] = { name: opp, wins: r.wins, losses: r.losses }; });
        if (Object.keys(vs).length) node.vs = vs;
        tree[heroKey(name)] = node;
    });
    try {
        const current = (await db.ref('heroStats').once('value')).val();
        if (current) await db.ref('heroStatsBackup/latest').set({ savedAt: Date.now(), data: current });
        await db.ref('heroStats').set(tree);
        heroStatsCache = null;
        heroRankRows = null;
        alert('Estatísticas corrigidas! O backup do contador anterior foi guardado.');
        runStatsAudit();
    } catch (e) {
        alert('Não foi possível gravar a correção. Nada foi alterado.');
    }
}

async function undoStatsFix() {
    const pass = window.prompt('Digite a senha para desfazer a correção:');
    if (pass === null) return;
    if (pass !== 'bolas') { alert('Senha incorreta. Nada foi alterado.'); return; }
    try {
        const backup = (await db.ref('heroStatsBackup/latest').once('value')).val();
        if (!backup || !backup.data) { alert('Não há backup para restaurar.'); return; }
        if (!window.confirm('Restaurar o contador de ' + formatAuditDate(backup.savedAt) + ' (antes da última correção)?')) return;
        await db.ref('heroStats').set(backup.data);
        heroStatsCache = null;
        heroRankRows = null;
        alert('Contador restaurado.');
        runStatsAudit();
    } catch (e) {
        alert('Não foi possível restaurar.');
    }
}

// Zera só o contador de estatísticas (heroStats). O feed (posts) não é tocado.
async function resetHeroStats() {
    const pass = window.prompt('Digite a senha para zerar as estatísticas:');
    if (pass === null) return;
    if (pass !== 'bolas') { alert('Senha incorreta. Nada foi alterado.'); return; }
    if (!window.confirm(
        'Isso APAGA todos os contadores de vitórias e derrotas dos heróis (Ranking, porcentagens e confrontos).\n\n' +
        'As partidas do feed NÃO são mexidas. Um backup é guardado e você pode desfazer.\n\n' +
        'Para recalcular depois, use "Verificar agora" e "Corrigir com o histórico". Continuar?')) return;
    try {
        const current = (await db.ref('heroStats').once('value')).val();
        if (current) await db.ref('heroStatsBackup/latest').set({ savedAt: Date.now(), data: current });
        await db.ref('heroStats').remove();
        heroStatsCache = null;
        heroRankRows = null;
        alert('Estatísticas zeradas. O feed continua igual.');
        runStatsAudit();
    } catch (e) {
        alert('Não foi possível zerar. Nada foi alterado.');
    }
}

document.getElementById('btn-audit-reset')?.addEventListener('click', resetHeroStats);

document.getElementById('btn-go-audit')?.addEventListener('click', () => {
    showScreen('screen-stats-audit');
    document.getElementById('audit-result').innerHTML = '';
    ['btn-audit-fix', 'audit-fix-note', 'btn-audit-undo'].forEach(id => { document.getElementById(id).style.display = 'none'; });
});
document.getElementById('btn-audit-run')?.addEventListener('click', runStatsAudit);
document.getElementById('btn-audit-fix')?.addEventListener('click', applyStatsFix);
document.getElementById('btn-audit-undo')?.addEventListener('click', undoStatsFix);
document.getElementById('btn-audit-back')?.addEventListener('click', () => showScreen('screen-tools'));

// ============================================================
// ESCOLHA DE CAIXAS (quais personagens entram no sorteio)
// ============================================================
// Ao criar uma sala (ou um Sorteio Rápido) a pessoa toca nas capas das caixas
// que vai usar. Cada caixa selecionada coloca os personagens dela no sorteio.
// "Usar todas" inclui os heróis liberados no momento da seleção. A escolha fica salva
// neste aparelho e vai junto com a sala (heroPool), então os dois jogadores
// sorteiam entre os mesmos personagens.
const BOX_STORAGE_KEY = 'unmatched_selected_boxes';
const EXCLUDED_HEROES_KEY = 'unmatched_excluded_heroes';
let excludedBoxHeroes = new Set();
let boxSelection = new Set();
let boxNext = 'room';            // o que fazer ao continuar: 'room' | 'quick'
let boxConfig = { ids: null, heroPool: null, mapBoxIds: null };
let quickPool = null;            // lista de heróis do Sorteio Rápido (null = legado)
let catalogReleaseState = {};
function applyCatalogReleases(raw) {
    const before = getAllBoxes();
    const hadAllSelected = boxSelection.size > 0 && before.every(b => boxSelection.has(b.id));
    catalogReleaseState = CatalogReleases.records(raw);
    const changed = CatalogReleases.apply(catalogReleaseState, {
        heroes: PERSONAGENS, boxes: BOXES, maps: MAPAS_TODOS, largeMaps: MAPAS_GRANDES, smallMaps: MAPAS_PEQUENOS
    });
    if (!changed) return;
    heroMatchIndex = null;
    heroRankRows = null;
    window.TournamentFirebase?.configureMaps(MAPAS_TODOS);
    // Se a seleção de caixas estiver aberta, refletem-se liberações ao vivo.
    if (document.getElementById('screen-box-select')?.style.display === 'block') {
        const available = getAllBoxes();
        boxSelection = hadAllSelected ? new Set(available.map(b => b.id)) :
            new Set([...boxSelection].filter(id => available.some(b => b.id === id)));
        saveBoxes(); renderBoxGrid(); updateBoxSummary();
    }
    if (document.getElementById('screen-hero-rank')?.style.display === 'block') {
        if (heroStatsCache) { heroRankRows = computeHeroRanking(heroStatsCache); renderHeroRank(); }
        else goToHeroRank(true);
    }
}
window.applyCatalogReleases = applyCatalogReleases;

// Todas as caixas + "Outros personagens" (heróis do site que não estão em nenhuma caixa)
function getAllBoxes() {
    const inBoxes = new Set(BOXES.flatMap(b => b.herois));
    const others = PERSONAGENS.filter(p => !inBoxes.has(p.nome)).map(p => p.nome);
    return others.length ? BOXES.concat([{ id: 'outros', nome: 'Outros personagens', img: null, herois: others }]) : BOXES;
}

function heroNamesOfBoxes(ids) {
    const valid = new Set(PERSONAGENS.map(p => p.nome));
    const names = new Set();
    getAllBoxes().forEach(b => { if (ids.has(b.id)) b.herois.forEach(h => { if (valid.has(h)) names.add(h); }); });
    return Array.from(names);
}

function boxSummaryText(ids, pool) {
    if (!ids || !ids.length) return pool ? '📦 Todas as caixas · ' + pool.length + ' personagens' : '📦 Todas as caixas';
    return '📦 ' + ids.length + (ids.length === 1 ? ' caixa' : ' caixas') + ' · ' + (pool ? pool.length : '?') + ' personagens';
}

function loadSavedBoxes() {
    try {
        const saved = JSON.parse(localStorage.getItem(BOX_STORAGE_KEY) || '[]');
        const valid = new Set(getAllBoxes().map(b => b.id));
        return new Set(saved.filter(id => valid.has(id)));
    } catch (e) { return new Set(); }
}

function saveBoxes() {
    try { localStorage.setItem(BOX_STORAGE_KEY, JSON.stringify(Array.from(boxSelection))); } catch (e) { /* sem armazenamento */ }
}

function openBoxSelect(next) {
    boxNext = next;
    boxSelection = loadSavedBoxes();
    try { excludedBoxHeroes = new Set(JSON.parse(localStorage.getItem(EXCLUDED_HEROES_KEY) || '[]').map(CatalogReleases.canonicalHeroName)); }
    catch (_) { excludedBoxHeroes = new Set(); }
    renderBoxGrid();
    updateBoxSummary();
    showScreen('screen-box-select');
}

function renderBoxGrid() {
    const grid = document.getElementById('box-grid');
    grid.innerHTML = '';
    const frag = document.createDocumentFragment();
    const available = getAllBoxes();
    const locked = CatalogReleases.locked(catalogReleaseState);
    [...available, ...locked].forEach(box => {
        const unavailable = locked.some(b => b.id === box.id);
        const tile = document.createElement('div');
        tile.className = 'box-tile' + (unavailable ? ' unavailable' : boxSelection.has(box.id) ? ' selected' : '');
        tile.dataset.id = box.id;
        tile.setAttribute('role', 'button');
        tile.setAttribute('aria-label', box.nome + (unavailable ? ' — indisponível' : ''));
        tile.setAttribute('aria-disabled', String(unavailable));
        tile.tabIndex = unavailable ? -1 : 0;

        const addName = () => {
            const label = document.createElement('div');
            label.className = 'box-name';
            label.innerText = box.nome;
            tile.insertBefore(label, tile.firstChild);
        };
        if (box.img) {
            const img = document.createElement('img');
            img.src = box.img;
            img.alt = box.nome;
            img.loading = 'lazy';
            img.decoding = 'async';
            img.referrerPolicy = 'no-referrer';
            img.onerror = () => { img.remove(); addName(); };   // sem capa: mostra o nome
            tile.appendChild(img);
        } else {
            addName();
        }

        const count = document.createElement('span');
        count.className = 'box-count';
        count.innerText = box.herois.length;
        tile.appendChild(count);

        if (unavailable) {
            const badge = document.createElement('span');
            badge.className = 'box-unavailable-label';
            badge.textContent = 'Indisponível';
            tile.appendChild(badge);
            frag.appendChild(tile);
            return;
        }
        const check = document.createElement('span');
        check.className = 'box-check';
        check.innerText = '✓';
        tile.appendChild(check);

        tile.onclick = () => {
            if (boxSelection.has(box.id)) boxSelection.delete(box.id); else boxSelection.add(box.id);
            tile.classList.toggle('selected', boxSelection.has(box.id));
            saveBoxes();
            tile.setAttribute('aria-pressed', String(boxSelection.has(box.id)));
            updateBoxSummary();
        };
        tile.setAttribute('aria-pressed', String(boxSelection.has(box.id)));
        tile.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tile.onclick(); } };
        frag.appendChild(tile);
    });
    grid.appendChild(frag);
}

function selectedBoxHeroes() {
    return heroNamesOfBoxes(boxSelection).filter(name => !excludedBoxHeroes.has(name));
}
function saveExcludedBoxHeroes() {
    try { localStorage.setItem(EXCLUDED_HEROES_KEY, JSON.stringify([...excludedBoxHeroes])); } catch (_) {}
}
function updateBoxSummary(renderChoices = true) {
    const boxes = getAllBoxes(), pool = selectedBoxHeroes();
    const summary = document.getElementById('box-summary'), btn = document.getElementById('btn-box-continue');
    summary.innerText = boxSelection.size
        ? boxSelection.size + (boxSelection.size === 1 ? ' caixa' : ' caixas') + ' · ' + pool.length + ' personagens · ' + CatalogReleases.mapPool(MAPAS_TODOS, Array.from(boxSelection)).length + ' mapas no sorteio'
        : 'Nenhuma caixa escolhida ainda';
    const busy = busyHeroNames(), taken = pool.filter(name => busy.has(name)).length;
    const live = document.getElementById('box-availability');
    live.hidden = !boxSelection.size;
    live.textContent = taken
        ? (pool.length - taken) + ' livres agora. ' + taken + (taken === 1 ? ' está' : ' estão') + ' em uso em outras salas e não ' + (taken === 1 ? 'entra' : 'entram') + ' no sorteio.'
        : 'Todos os ' + pool.length + ' personagens estão livres agora.';
    live.classList.toggle('has-busy', taken > 0);
    const minimum = boxNext === 'quick' ? 2 : 4;
    btn.disabled = pool.length < minimum;
    btn.innerText = pool.length < minimum && boxSelection.size ? 'Selecione pelo menos ' + minimum + ' personagens' : 'Continuar';
    document.getElementById('btn-box-all').innerText = boxSelection.size === boxes.length
        ? '↩️ Desmarcar todas' : '✅ Usar todas as caixas';
    document.getElementById('box-heroes-details').style.display = boxSelection.size ? 'block' : 'none';
    if (!renderChoices) return;
    const list = document.getElementById('box-heroes-list'); list.replaceChildren();
    const all = document.createElement('button'); all.type = 'button'; all.className = 'btn-secondary';
    all.textContent = 'Selecionar todos os personagens das caixas';
    all.onclick = () => {
        heroNamesOfBoxes(boxSelection).forEach(name => excludedBoxHeroes.delete(name));
        saveExcludedBoxHeroes(); updateBoxSummary();
    };
    list.appendChild(all);
    const shown = new Set();
    boxes.filter(b => boxSelection.has(b.id)).forEach(b => {
        const group = document.createElement('div'); group.className = 'box-hero-group';
        const title = document.createElement('strong'); title.textContent = b.nome; group.appendChild(title);
        b.herois.forEach(name => {
            if (shown.has(name) || !PERSONAGENS.some(h => h.nome === name)) return;
            shown.add(name);
            const label = document.createElement('label'); label.className = 'box-hero-choice';
            const check = document.createElement('input'); check.type = 'checkbox'; check.checked = !excludedBoxHeroes.has(name);
            check.onchange = () => {
                if (check.checked) excludedBoxHeroes.delete(name); else excludedBoxHeroes.add(name);
                saveExcludedBoxHeroes(); updateBoxSummary(false);
            };
            label.append(check, document.createTextNode(heroNumberLabel(name))); group.appendChild(label);
        });
        list.appendChild(group);
    });
}

function confirmBoxSelection() {
    const boxes = getAllBoxes();
    const all = boxSelection.size === boxes.length;
    const ids = all ? null : Array.from(boxSelection);
    const selected = selectedBoxHeroes();
    // Congela a lista da sala; futuras liberações não mudam partidas já criadas.
    boxConfig = { ids, heroPool: selected, mapBoxIds: Array.from(boxSelection) };

    if (boxNext === 'quick') {
        quickPool = boxConfig.heroPool;
        startQuickSetup();
    } else {
        pendingConfig = null;
        buildNameInputs(2, 'single');
        showScreen('screen-configure');
    }
}

document.getElementById('btn-box-all')?.addEventListener('click', () => {
    const boxes = getAllBoxes();
    if (boxSelection.size === boxes.length) boxSelection = new Set();
    else boxSelection = new Set(boxes.map(b => b.id));
    saveBoxes();
    renderBoxGrid();
    updateBoxSummary();
});
document.getElementById('btn-box-continue')?.addEventListener('click', confirmBoxSelection);
document.getElementById('btn-box-back')?.addEventListener('click', () => showScreen('screen-home'));

// ============================================================
// IDENTIFICAÇÃO DE HERÓIS POR SEMELHANÇA
// ============================================================
function normHeroText(s) {
    return String(s || '').replace(/[\u00AD\u200B-\u200D\uFEFF]/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .toLowerCase().replace(/&/g, ' e ').replace(/[^a-z0-9]+/g, ' ').trim();
}

function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    let prev = new Array(b.length + 1);
    for (let j = 0; j <= b.length; j++) prev[j] = j;
    for (let i = 1; i <= a.length; i++) {
        const cur = [i];
        for (let j = 1; j <= b.length; j++) {
            cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        }
        prev = cur;
    }
    return prev[b.length];
}

function textSimilarity(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 1;
    const charSim = 1 - levenshtein(a, b) / Math.max(a.length, b.length);
    const wa = a.split(' '), wb = b.split(' ');
    const wordScore = (xs, ys) => xs.reduce((sum, x) =>
        sum + Math.max(...ys.map(y => 1 - levenshtein(x, y) / Math.max(x.length, y.length))), 0) / xs.length;
    const wordSim = (wordScore(wa, wb) + wordScore(wb, wa)) / 2;
    return Math.max(charSim, wordSim * 0.95);
}

let heroMatchIndex = null;

// Candidatos de texto de um grupo: o grupo inteiro, só o 1º nome (o herói, sem os
// ajudantes que o site não tem) e o que estiver entre parênteses (apelido).
function groupCandidates(text) {
    const c = [{ t: normHeroText(text), w: 1 }];
    const first = text.split('|')[0];
    c.push({ t: normHeroText(first.replace(/\(.*?\)/g, '')), w: 0.95 });
    const paren = text.match(/\(([^)]+)\)/);
    if (paren) c.push({ t: normHeroText(paren[1]), w: 0.95 });
    return c.filter(x => x.t);
}

function matchHeroText(text) {
    if (!heroMatchIndex) {
        heroMatchIndex = PERSONAGENS.map(p => {
            const parts = p.nome.split(/ \| | & /);
            return {
                hero: p,
                full: normHeroText(p.nome),
                main: normHeroText(parts[0]),
                side: parts.length > 1 ? normHeroText(parts[parts.length - 1]) : null
            };
        });
    }
    const cands = groupCandidates(text);
    let best = { hero: null, score: 0 };
    heroMatchIndex.forEach(e => {
        let s = 0;
        cands.forEach(c => {
            s = Math.max(s, c.w * textSimilarity(c.t, e.full), c.w * 0.92 * textSimilarity(c.t, e.main));
            if (e.side) s = Math.max(s, c.w * 0.88 * textSimilarity(c.t, e.side));
        });
        if (s > best.score) best = { hero: e.hero, score: s };
    });
    return best;
}

// "A | B | C | D" -> os dois lados. Heróis do site podem ter ajudante ("Herói | Ajudante")
// ou não ("Homem Aranha"), então testa todas as formas de dividir a lista em 2 grupos
// e fica com a que casa melhor com os heróis do site.
function splitAndMatchHeroes(tokens) {
    let best = null;
    for (let k = 1; k < tokens.length; k++) {
        const textA = tokens.slice(0, k).join(' | ');
        const textB = tokens.slice(k).join(' | ');
        const a = matchHeroText(textA), b = matchHeroText(textB);
        const total = a.score + b.score;
        if (!best || total > best.total) best = { total, a: { text: textA, ...a }, b: { text: textB, ...b } };
    }
    return best;
}

// Conserta acentos quebrados (UTF-8 lido como Latin-1): "PÃ© Grande" -> "Pé Grande".
// Só troca sequências que viram UTF-8 válido, então texto normal fica intacto.
function fixMojibake(line) {
    return line.replace(/[\u00C2-\u00F4][\u0080-\u00BF]{1,3}/g, seq => {
        try {
            const bytes = Uint8Array.from(seq, ch => ch.charCodeAt(0));
            return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
        } catch (e) {
            return seq;
        }
    });
}

function parseBgStatsText(text) {
    const entries = [];
    String(text).replace(/^\uFEFF/, '').split(/\r?\n/).map(fixMojibake).join('\n').split(/^\s*---\s*$/m).forEach(block => {
        const f = {};
        block.split(/\r?\n/).forEach(line => {
            const m = line.match(/^\s*([A-ZÇÃÕ]+)\s*:\s*(.*)$/);
            if (m) f[m[1]] = m[2].trim();
        });
        if (!f.DATA || !f.JOGADORES || !f.PERSONAGENS) return;
        const dm = f.DATA.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/);
        if (!dm) return;
        const players = f.JOGADORES.split(',').map(s => s.trim()).filter(Boolean);
        const tokens = f.PERSONAGENS.split('|').map(s => s.trim()).filter(Boolean);
        if (players.length !== 2 || tokens.length < 2) return;
        entries.push({
            dateStr: f.DATA,
            ts: new Date(+dm[1], +dm[2] - 1, +dm[3], +dm[4], +dm[5], +(dm[6] || 0)).getTime(),
            players, tokens,
            winner: f.VENCEDOR || ''
        });
    });
    return entries;
}

// ============================================================
// IMPORTAR PARTIDAS (arquivo de texto do BG Stats)
// ============================================================
// Formato de cada partida (separadas por ---):
//   DATA: 2026-08-21 22:02:15
//   JOGADORES: Fernando, Lucas Augusto
//   PERSONAGENS: Liche Ancião | Lobos | Eredin | Cavaleiros Vermelhos
//   VENCEDOR: Lucas Augusto
// Cada partida vira um post no feed (igual "Adicionar Partida"), com a data
// original e duração padrão de 30 minutos. Os heróis são identificados por
// semelhança de nome. As estatísticas NÃO são mexidas aqui: depois de importar,
// use "Verificar estatísticas" > "Corrigir com o histórico" para refazê-las.
const IMPORT_DURATION_MS = 30 * 60 * 1000;
const IMPORT_MIN_SCORE = 0.7;   // abaixo disso, o usuário escolhe o herói na mão
let importEntries = [];
let importOverrides = {};       // texto do herói no arquivo -> nome do herói do site
let importExisting = { keys: new Set(), sigs: new Set() };

function importSignature(participants) {
    return participants.map(p => (p.name || '') + '|' + (p.hero || '') + '|' + (p.won ? 1 : 0)).sort().join('||');
}

function importHeroFor(group) {
    if (group.score >= IMPORT_MIN_SCORE && group.hero) return group.hero;
    const name = importOverrides[group.text];
    return name ? (PERSONAGENS.find(p => p.nome === name) || null) : null;
}

// Transforma uma partida lida do arquivo em post pronto (ou diz por que não dá)
function buildImportPost(e, skipDups) {
    const heroA = importHeroFor(e.a);
    const heroB = importHeroFor(e.b);
    if (!heroA || !heroB) return { status: 'review' };

    const importKey = 'bgstats:' + e.dateStr + '|' + e.players.join('+');
    if (importExisting.keys.has(importKey)) return { status: 'already' };

    const winnerIdx = e.players.indexOf(e.winner);
    const isDraw = winnerIdx === -1;
    const p1 = { name: e.players[0], hero: heroA.nome, colorClass: PLAYER_COLORS[1].class, won: winnerIdx === 0 };
    const p2 = { name: e.players[1], hero: heroB.nome, colorClass: PLAYER_COLORS[2].class, won: winnerIdx === 1 };
    if (isDraw) p1.note = 'Empate';
    const participants = [p1, p2];

    if (skipDups && importExisting.sigs.has(importSignature(participants))) return { status: 'duplicate' };

    return {
        status: 'ready',
        mirror: heroA.nome === heroB.nome,
        post: {
            participants,
            mode: 'manual-1v1',
            combats: [{
                round: 1,
                p1Hero: heroA.nome,
                p2Hero: heroB.nome,
                winnerName: isDraw ? null : e.winner,
                durationMs: IMPORT_DURATION_MS
            }],
            durationMs: IMPORT_DURATION_MS,
            timestamp: e.ts,
            importKey,
            imported: 'bgstats'
        }
    };
}

function renderImportPreview() {
    const out = document.getElementById('import-preview');
    const confirmBtn = document.getElementById('btn-import-confirm');
    const skipDups = document.getElementById('import-skip-dups').checked;
    out.innerHTML = '';
    confirmBtn.style.display = 'none';
    if (!importEntries.length) return;

    const counts = { ready: 0, review: 0, already: 0, duplicate: 0, mirror: 0 };
    importEntries.forEach(e => {
        const r = buildImportPost(e, skipDups);
        counts[r.status]++;
        if (r.status === 'ready' && r.mirror) counts.mirror++;
    });

    const addP = (cls, text) => {
        const p = document.createElement('p');
        p.className = cls;
        p.innerText = text;
        out.appendChild(p);
    };

    const dates = importEntries.map(e => e.ts);
    addP('audit-summary',
        importEntries.length + ' partidas lidas · de ' + formatAuditDate(Math.min(...dates)) + ' a ' + formatAuditDate(Math.max(...dates)));

    // Heróis do arquivo que NÃO tinham o mesmo nome do site (identificados por semelhança)
    const fuzzy = {};
    const needReview = {};
    importEntries.forEach(e => [e.a, e.b].forEach(g => {
        if (g.score >= IMPORT_MIN_SCORE && g.hero && normHeroText(g.text) !== normHeroText(g.hero.nome)) {
            fuzzy[g.text] = g.hero.nome;
        } else if (g.score < IMPORT_MIN_SCORE) {
            needReview[g.text] = true;
        }
    }));

    // Heróis que o programa não conseguiu identificar: o usuário escolhe
    Object.keys(needReview).forEach(text => {
        const row = document.createElement('div');
        row.className = 'audit-row';
        const label = document.createElement('b');
        label.innerText = '❓ Não identifiquei: ' + text;
        const select = document.createElement('select');
        select.className = 'text-input import-select';
        const none = document.createElement('option');
        none.value = '';
        none.innerText = 'Escolha o herói do site...';
        select.appendChild(none);
        PERSONAGENS.slice().sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')).forEach(p => {
            const o = document.createElement('option');
            o.value = p.nome;
            o.innerText = p.nome;
            if (importOverrides[text] === p.nome) o.selected = true;
            select.appendChild(o);
        });
        select.onchange = () => {
            if (select.value) importOverrides[text] = select.value; else delete importOverrides[text];
            renderImportPreview();
        };
        row.appendChild(label);
        row.appendChild(select);
        out.appendChild(row);
    });

    const fuzzyList = Object.entries(fuzzy);
    if (fuzzyList.length) {
        const det = document.createElement('details');
        det.className = 'audit-row';
        const sum = document.createElement('summary');
        sum.innerText = '🧠 ' + fuzzyList.length + ' nomes identificados por semelhança (toque para conferir)';
        det.appendChild(sum);
        const box = document.createElement('div');
        box.className = 'audit-detail';
        box.style.display = 'block';
        fuzzyList.forEach(([from, to]) => {
            const line = document.createElement('div');
            line.innerText = from + '  →  ' + to;
            box.appendChild(line);
        });
        det.appendChild(box);
        out.appendChild(det);
    }

    const parts = ['✅ ' + counts.ready + ' prontas para importar'];
    if (counts.already) parts.push(counts.already + ' já importadas antes (ignoradas)');
    if (counts.duplicate) parts.push(counts.duplicate + ' parecem já estar no feed (ignoradas)');
    if (counts.review) parts.push('⚠️ ' + counts.review + ' aguardando você escolher o herói');
    if (counts.mirror) parts.push(counts.mirror + ' com o mesmo herói nos dois lados (espelho)');
    addP('audit-summary', parts.join(' · '));

    if (counts.ready > 0) {
        confirmBtn.innerText = 'Importar ' + counts.ready + (counts.ready === 1 ? ' partida' : ' partidas');
        confirmBtn.style.display = 'block';
    }
}

async function loadImportFile(file) {
    const out = document.getElementById('import-preview');
    document.getElementById('btn-import-confirm').style.display = 'none';
    if (!file) { out.innerHTML = ''; importEntries = []; return; }
    out.innerHTML = '<p class="waiting-text">Lendo o arquivo...</p>';
    try {
        const text = await file.text();
        importEntries = parseBgStatsText(text).map(e => {
            const m = splitAndMatchHeroes(e.tokens);
            return { ...e, a: m.a, b: m.b };
        });
        importOverrides = {};
        if (!importEntries.length) {
            out.innerHTML = '<p class="waiting-text">Não encontrei partidas nesse arquivo. Confira o formato (DATA, JOGADORES, PERSONAGENS, VENCEDOR).</p>';
            return;
        }

        // Partidas que já existem no feed (para não duplicar)
        const snap = await db.ref('posts').once('value');
        importExisting = { keys: new Set(), sigs: new Set() };
        Object.values(snap.val() || {}).forEach(post => {
            if (post.importKey) importExisting.keys.add(post.importKey);
            const parts = post.participants || [];
            if (parts.length === 2 && (post.combats || []).length === 1 && post.mode !== 'bestof3') {
                importExisting.sigs.add(importSignature(parts));
            }
        });
        renderImportPreview();
    } catch (err) {
        out.innerHTML = '<p class="waiting-text">Não foi possível ler o arquivo.</p>';
    }
}

async function runImport() {
    const pass = window.prompt('Digite a senha para importar as partidas:');
    if (pass === null) return;
    if (pass !== 'bolas') { alert('Senha incorreta. Nada foi importado.'); return; }

    const skipDups = document.getElementById('import-skip-dups').checked;
    const posts = importEntries.map(e => buildImportPost(e, skipDups)).filter(r => r.status === 'ready').map(r => r.post);
    if (!posts.length) return;
    if (!window.confirm('Importar ' + posts.length + ' partidas para o feed?')) return;

    const btn = document.getElementById('btn-import-confirm');
    btn.disabled = true;
    try {
        const postsRef = db.ref('posts');
        for (let i = 0; i < posts.length; i += 50) {
            btn.innerText = 'Importando... ' + Math.min(i + 50, posts.length) + '/' + posts.length;
            const batch = {};
            posts.slice(i, i + 50).forEach(post => { batch[postsRef.push().key] = post; });
            await postsRef.update(batch);
        }
        alert(posts.length + ' partidas importadas!\n\nAgora abra Ferramentas > Verificar estatísticas, toque em "Verificar agora" e depois em "Corrigir com o histórico" para refazer as estatísticas com tudo.');
        document.getElementById('import-file').value = '';
        importEntries = [];
        document.getElementById('import-preview').innerHTML = '<p class="waiting-text">✅ Importação concluída.</p>';
        btn.style.display = 'none';
    } catch (err) {
        alert('Não foi possível importar. Parte das partidas pode ter sido gravada; rode de novo (as já importadas são ignoradas).');
    }
    btn.disabled = false;
}

// Importar partidas e Verificar estatísticas ficam escondidas em Ferramentas.
// Para mostrar/esconder: toque 5 vezes seguidas no título "Ferramentas".
(function () {
    let taps = 0, timer = null;
    document.getElementById('tools-title')?.addEventListener('click', () => {
        taps++;
        clearTimeout(timer);
        timer = setTimeout(() => { taps = 0; }, 2500);
        if (taps >= 5) {
            taps = 0;
            const box = document.getElementById('tools-admin');
            if (box) box.style.display = box.style.display === 'none' ? 'block' : 'none';
        }
    });
})();

document.getElementById('btn-go-import')?.addEventListener('click', () => {
    showScreen('screen-import');
    document.getElementById('import-file').value = '';
    document.getElementById('import-preview').innerHTML = '';
    document.getElementById('btn-import-confirm').style.display = 'none';
    importEntries = [];
});
document.getElementById('import-file')?.addEventListener('change', (e) => loadImportFile(e.target.files[0]));
document.getElementById('import-skip-dups')?.addEventListener('change', renderImportPreview);
document.getElementById('btn-import-confirm')?.addEventListener('click', runImport);
document.getElementById('btn-import-back')?.addEventListener('click', () => showScreen('screen-tools'));

// ============================================================
// MIGRAÇÃO ÚNICA: preenche o contador separado com as partidas que já
// aconteceram e estão salvas no feed (posts). Roda sozinha, uma única
// vez, na primeira vez que qualquer pessoa abrir o site depois desta
// atualização — usa uma trava (transaction) pra garantir que só um
// dispositivo faça a migração, mesmo que várias pessoas abram o site
// ao mesmo tempo. Depois disso, cada partida nova já atualiza o
// contador na hora (recordHeroBattleResult), sem precisar migrar de novo.
async function runHeroStatsMigrationIfNeeded() {
    try {
        const flagRef = db.ref('migrations/heroStatsV1Done');
        const already = await flagRef.once('value');
        if (already.val()) return;

        const lock = await flagRef.transaction(current => current ? undefined : 'running');
        if (!lock.committed || lock.snapshot.val() !== 'running') return;

        const postsSnap = await db.ref('posts').once('value');
        const posts = postsSnap.val() || {};

        // Agrega tudo em memória primeiro, pra gravar no Firebase de uma vez só
        const agg = {}; // nome do herói -> { wins, losses, vs: { nomeAdversario: vitórias } }
        function bump(name, field) {
            if (!agg[name]) agg[name] = { wins: 0, losses: 0, vs: {} };
            agg[name][field]++;
        }

        Object.values(posts).forEach(post => {
            const participants = post.participants || [];

            // Vitórias/derrotas gerais: usa os participantes de qualquer modo
            // (single, melhor de 3, equipe, sorteio rápido e battle royale).
            participants.forEach(p => {
                if (!p || !p.hero) return;
                bump(p.hero, p.won ? 'wins' : 'losses');
            });

            // Confronto direto (vs): só combates realmente 1 herói contra 1.
            (post.combats || []).forEach(c => {
                if (!c.p1Hero || !c.p2Hero) return;
                if (c.p1Hero.includes(',') || c.p2Hero.includes(',')) return;
                if (c.p1Hero === c.p2Hero) return;

                let winningHero = null;
                let losingHero = null;
                if (participants[0] && participants[0].name === c.winnerName) {
                    winningHero = c.p1Hero;
                    losingHero = c.p2Hero;
                } else if (participants[1] && participants[1].name === c.winnerName) {
                    winningHero = c.p2Hero;
                    losingHero = c.p1Hero;
                } else {
                    return;
                }

                if (!agg[winningHero]) agg[winningHero] = { wins: 0, losses: 0, vs: {} };
                agg[winningHero].vs[losingHero] = (agg[winningHero].vs[losingHero] || 0) + 1;
            });
        });

        const updates = {};
        Object.entries(agg).forEach(([heroName, stats]) => {
            const k = heroKey(heroName);
            updates['heroStats/' + k + '/name'] = heroName;
            updates['heroStats/' + k + '/wins'] = stats.wins;
            updates['heroStats/' + k + '/losses'] = stats.losses;
            Object.entries(stats.vs).forEach(([oppName, wins]) => {
                const ok = heroKey(oppName);
                updates['heroStats/' + k + '/vs/' + ok + '/wins'] = wins;
                updates['heroStats/' + k + '/vs/' + ok + '/name'] = oppName;
            });
        });

        if (Object.keys(updates).length > 0) {
            await db.ref().update(updates);
        }

        await flagRef.set(true);
    } catch (e) {
        // Se algo falhar (ex: sem permissão), não trava o site — só não migra agora.
        console.warn('Migração de heroStats não concluída:', e);
        db.ref('migrations/heroStatsV1Done').transaction(v => v === 'running' ? null : v).catch(() => {});
    }
}

// ============================================================
// MIGRAÇÃO V2: corrige a contagem de vitórias/derrotas da Melhor de 3.
// ------------------------------------------------------------
// A migração V1 (acima) e o post do feed só guardam, pra cada jogador,
// o herói FINAL da série (post.participants). Numa melhor de 3, isso faz
// cada série contar como "1 vitória/1 derrota" no total geral de um herói,
// mesmo quando ele venceu 2 combates diferentes (ou usou mais de 1 herói
// ao longo da série). Esta migração refaz o total geral (wins/losses) e o
// confronto direto (vs) usando o registro round a round (post.combats),
// que é o que realmente aconteceu em cada combate da série. Roda uma
// única vez (nova trava, independente da V1) e RECALCULA os números do
// zero a partir de todas as partidas já postadas — corrigindo o que a
// migração antiga (e partidas antigas) deixaram errado.
async function runHeroStatsMigrationV3IfNeeded() {
    try {
        const flagRef = db.ref('migrations/heroStatsV3Done');
        const already = await flagRef.once('value');
        if (already.val()) return;

        const lock = await flagRef.transaction(current => current ? undefined : 'running');
        if (!lock.committed || lock.snapshot.val() !== 'running') return;

        const postsSnap = await db.ref('posts').once('value');
        const posts = postsSnap.val() || {};

        const agg = {}; // nome do herói -> { wins, losses, vs: { nomeAdversario: vitórias } }
        function bump(name, field) {
            if (!name) return;
            if (!agg[name]) agg[name] = { wins: 0, losses: 0, vs: {} };
            agg[name][field]++;
        }
        function bumpVs(winner, loser) {
            if (!winner || !loser || winner === loser) return;
            if (!agg[winner]) agg[winner] = { wins: 0, losses: 0, vs: {} };
            agg[winner].vs[loser] = (agg[winner].vs[loser] || 0) + 1;
        }

        // Extrai o herói vencedor/perdedor de UM combate individual (1 herói
        // contra 1), usando participants pra descobrir de que lado (p1/p2)
        // veio a vitória. Ignora combates de equipe (heróis juntados com
        // ", " ou " & ") e combates sem os dois lados definidos.
        function combatResult(c, participants) {
            if (!c || !c.p1Hero || !c.p2Hero) return null;
            if (c.p1Hero.includes(',') || c.p2Hero.includes(',')) return null;
            if ((c.p1Hero.includes(' & ') && !heroObjectByName(c.p1Hero)) || (c.p2Hero.includes(' & ') && !heroObjectByName(c.p2Hero))) return null;
            if (c.p1Hero === c.p2Hero) return null;

            let side = null;
            if (c.winnerName != null && participants[0] && participants[0].name === c.winnerName) side = 1;
            else if (c.winnerName != null && participants[1] && participants[1].name === c.winnerName) side = 2;
            else if (c.winner === 1 || c.winner === 2) side = c.winner;
            else return null;

            return side === 1
                ? { winner: c.p1Hero, loser: c.p2Hero }
                : { winner: c.p2Hero, loser: c.p1Hero };
        }

        Object.values(posts).forEach(post => {
            const participants = post.participants || [];
            const combats = post.combats || [];

            if (post.mode === 'bestof3') {
                // Cada combate da série conta separadamente pro total geral.
                // Se a série foi finalizada sem nenhum combate jogado (ex:
                // encerrada logo de cara como empate), não há nada a somar.
                combats.forEach(c => {
                    const r = combatResult(c, participants);
                    if (!r) return;
                    bump(r.winner, 'wins');
                    bump(r.loser, 'losses');
                    bumpVs(r.winner, r.loser);
                });
            } else {
                // Modos com 1 combate por post (single, equipe, sorteio
                // rápido): os participantes já refletem o resultado
                // exato daquele único combate.
                participants.forEach(p => {
                    if (!p || !p.hero) return;
                    bump(p.hero, p.won ? 'wins' : 'losses');
                });
                if (combats.length === 1) {
                    const r = combatResult(combats[0], participants);
                    if (r) bumpVs(r.winner, r.loser);
                }
            }
        });

        const updates = {};
        Object.entries(agg).forEach(([heroName, stats]) => {
            const k = heroKey(heroName);
            updates['heroStats/' + k + '/name'] = heroName;
            updates['heroStats/' + k + '/wins'] = stats.wins;
            updates['heroStats/' + k + '/losses'] = stats.losses;
            Object.entries(stats.vs).forEach(([oppName, wins]) => {
                const ok = heroKey(oppName);
                updates['heroStats/' + k + '/vs/' + ok + '/wins'] = wins;
                updates['heroStats/' + k + '/vs/' + ok + '/name'] = oppName;
            });
        });

        if (Object.keys(updates).length > 0) {
            await db.ref().update(updates);
        }

        await flagRef.set(true);
        heroStatsCache = null; // força recarregar o cache com os números corrigidos
    } catch (e) {
        console.warn('Migração V2 de heroStats não concluída:', e);
        db.ref('migrations/heroStatsV3Done').transaction(v => v === 'running' ? null : v).catch(() => {});
    }
}

// ============================================================
// MIGRAÇÃO V4: corrige o confronto direto (vs) que só gravava o lado de
// quem VENCIA, nunca o lado de quem PERDIA.
// ------------------------------------------------------------
// heroStats/{herói}/vs/{adversário}/wins só era gravado pro VENCEDOR do
// confronto — o perdedor nunca tinha nada gravado sobre aquele confronto
// específico (só o nome do adversário, sem número). Resultado: até um
// herói jogar contra o mesmo adversário e VENCER pelo menos uma vez, o
// confronto direto sempre aparecia como 0 x 0 = 50%, mesmo já tendo sido
// jogado várias vezes (e sempre com o mesmo lado ganhando). Esta migração
// recalcula o confronto direto do zero, gravando os dois lados (vitórias
// de quem venceu E derrotas de quem perdeu), pra ficar completo mesmo que
// um dos lados nunca tenha vencido esse confronto específico.
async function runHeroStatsMigrationV4IfNeeded() {
    try {
        const flagRef = db.ref('migrations/heroStatsV4Done');
        const already = await flagRef.once('value');
        if (already.val()) return;

        const lock = await flagRef.transaction(current => current ? undefined : 'running');
        if (!lock.committed || lock.snapshot.val() !== 'running') return;

        const postsSnap = await db.ref('posts').once('value');
        const posts = postsSnap.val() || {};

        const agg = {}; // nome do herói -> { wins, losses, vs: { nomeAdversario: {wins, losses} } }
        function ensure(name) {
            if (!agg[name]) agg[name] = { wins: 0, losses: 0, vs: {} };
            return agg[name];
        }
        function bump(name, field) {
            if (!name) return;
            ensure(name)[field]++;
        }
        function bumpVs(winner, loser) {
            if (!winner || !loser || winner === loser) return;
            const w = ensure(winner);
            if (!w.vs[loser]) w.vs[loser] = { wins: 0, losses: 0 };
            w.vs[loser].wins++;

            const l = ensure(loser);
            if (!l.vs[winner]) l.vs[winner] = { wins: 0, losses: 0 };
            l.vs[winner].losses++;
        }

        function combatResult(c, participants) {
            if (!c || !c.p1Hero || !c.p2Hero) return null;
            if (c.p1Hero.includes(',') || c.p2Hero.includes(',')) return null;
            if ((c.p1Hero.includes(' & ') && !heroObjectByName(c.p1Hero)) || (c.p2Hero.includes(' & ') && !heroObjectByName(c.p2Hero))) return null;
            if (c.p1Hero === c.p2Hero) return null;

            let side = null;
            if (c.winnerName != null && participants[0] && participants[0].name === c.winnerName) side = 1;
            else if (c.winnerName != null && participants[1] && participants[1].name === c.winnerName) side = 2;
            else if (c.winner === 1 || c.winner === 2) side = c.winner;
            else return null;

            return side === 1
                ? { winner: c.p1Hero, loser: c.p2Hero }
                : { winner: c.p2Hero, loser: c.p1Hero };
        }

        Object.values(posts).forEach(post => {
            const participants = post.participants || [];
            const combats = post.combats || [];

            if (post.mode === 'bestof3') {
                combats.forEach(c => {
                    const r = combatResult(c, participants);
                    if (!r) return;
                    bump(r.winner, 'wins');
                    bump(r.loser, 'losses');
                    bumpVs(r.winner, r.loser);
                });
            } else {
                participants.forEach(p => {
                    if (!p || !p.hero) return;
                    bump(p.hero, p.won ? 'wins' : 'losses');
                });
                if (combats.length === 1) {
                    const r = combatResult(combats[0], participants);
                    if (r) bumpVs(r.winner, r.loser);
                }
            }
        });

        const updates = {};
        Object.entries(agg).forEach(([heroName, stats]) => {
            const k = heroKey(heroName);
            updates['heroStats/' + k + '/name'] = heroName;
            updates['heroStats/' + k + '/wins'] = stats.wins;
            updates['heroStats/' + k + '/losses'] = stats.losses;
            Object.entries(stats.vs).forEach(([oppName, rec]) => {
                const ok = heroKey(oppName);
                updates['heroStats/' + k + '/vs/' + ok + '/wins'] = rec.wins;
                updates['heroStats/' + k + '/vs/' + ok + '/losses'] = rec.losses;
                updates['heroStats/' + k + '/vs/' + ok + '/name'] = oppName;
            });
        });

        if (Object.keys(updates).length > 0) {
            await db.ref().update(updates);
        }

        await flagRef.set(true);
        heroStatsCache = null;
    } catch (e) {
        console.warn('Migração V4 de heroStats não concluída:', e);
        db.ref('migrations/heroStatsV4Done').transaction(v => v === 'running' ? null : v).catch(() => {});
    }
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.innerText = str == null ? '' : str;
    return div.innerHTML;
}

function formatTimestamp(ts) {
    if (!ts) return '';
    try {
        return new Date(ts).toLocaleString('pt-BR');
    } catch (e) {
        return '';
    }
}

const FEED_PAGE_SIZE = 6;
let feedCurrentPage = 0;

const PAGE_BUTTONS_GROUP_SIZE = 5;

function renderFeedPagination(container, totalEntries) {
    container.innerHTML = '';
    const totalPages = Math.max(1, Math.ceil(totalEntries / FEED_PAGE_SIZE));
    if (totalPages <= 1) return;

    // Mostra só um grupo de 5 números de página por vez, com setas pra
    // navegar entre os grupos (em vez de mostrar todos os números de uma vez).
    const groupStart = Math.floor(feedCurrentPage / PAGE_BUTTONS_GROUP_SIZE) * PAGE_BUTTONS_GROUP_SIZE;
    const groupEnd = Math.min(groupStart + PAGE_BUTTONS_GROUP_SIZE, totalPages);

    if (groupStart > 0) {
        const prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.className = 'feed-page-btn feed-page-nav';
        prevBtn.innerText = '‹';
        prevBtn.title = 'Páginas anteriores';
        prevBtn.onclick = () => {
            feedCurrentPage = groupStart - 1;
            renderFeed(allPostsData);
        };
        container.appendChild(prevBtn);
    }

    for (let i = groupStart; i < groupEnd; i++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'feed-page-btn' + (i === feedCurrentPage ? ' active' : '');
        btn.innerText = String(i + 1);
        btn.onclick = () => {
            feedCurrentPage = i;
            renderFeed(allPostsData);
        };
        container.appendChild(btn);
    }

    if (groupEnd < totalPages) {
        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'feed-page-btn feed-page-nav';
        nextBtn.innerText = '›';
        nextBtn.title = 'Próximas páginas';
        nextBtn.onclick = () => {
            feedCurrentPage = groupEnd;
            renderFeed(allPostsData);
        };
        container.appendChild(nextBtn);
    }
}

function renderTournamentSummaryCard(post, id) {
    const data = post.tournamentSummary || {};
    const card = document.createElement("article"); card.className = "feed-post tournament-summary-card";
    const eyebrow = document.createElement("small"); eyebrow.className = "summary-eyebrow"; eyebrow.textContent = "🏆 Resumo de torneio";
    const title = document.createElement("h3"); title.textContent = data.title || "Torneio";
    const podium = document.createElement("div"); podium.className = "summary-podium-inline";
    const medals = ["🥇", "🥈", "🥉"];
    (data.podium || []).forEach(p => {
        const item = document.createElement("span");
        item.textContent = (medals[p.place - 1] || "") + " " + p.place + "º · " + canonicalPlayerName(p.name);
        podium.appendChild(item);
    });
    const link = document.createElement("a"); link.className = "summary-link";
    link.href = "tournament-summary.html?t=" + encodeURIComponent(String(data.code || "").toLowerCase());
    link.textContent = "Ver resumo do torneio →";
    card.append(eyebrow, title, podium, link);
    if (post.timestamp) {
        const date = document.createElement("small"); date.className = "summary-date";
        date.textContent = formatTimestamp(post.timestamp); card.appendChild(date);
    }
    return card;
}

// Retratos dos heróis usados por um jogador; tocar abre a ficha do herói.
function heroPortraits(names, width = 160) {
    const wrap = document.createElement('div');
    wrap.className = 'hero-portraits';
    [...new Set(names.filter(n => n && n !== '?').map(CatalogReleases.canonicalHeroName))].forEach(name => {
        const hero = heroObjectByName(name);
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'hero-portrait';
        button.title = name; button.setAttribute('aria-label', 'Ver ' + name);
        if (hero?.img) {
            const img = document.createElement('img');
            img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
            setThumb(img, hero.img, width);
            button.appendChild(img);
        } else button.textContent = name.charAt(0);
        button.disabled = !hero;
        button.onclick = event => { event.stopPropagation(); HeroPage.openSheet(name); };
        wrap.appendChild(button);
    });
    return wrap;
}

function feedSide(player, heroes) {
    const side = document.createElement('div');
    side.className = 'feed-side' + (player.won ? ' won' : '');
    const text = document.createElement('div'), name = document.createElement('strong'), list = document.createElement('small');
    name.textContent = (player.won ? '🏆 ' : '') + player.name;
    list.textContent = [...new Set(heroes.filter(Boolean).map(CatalogReleases.canonicalHeroName))].join(', ');
    text.append(name, list);
    side.append(heroPortraits(heroes), text);
    return side;
}

function feedDuel(post, participants, combats) {
    const row = document.createElement('div');
    row.className = 'feed-duel';
    const heroesOf = i => {
        const used = combats.map(c => i === 0 ? c.p1Hero : c.p2Hero).filter(h => h && h !== '?');
        return used.length ? used : [participants[i].hero];
    };
    const wins = i => combats.filter(c => c.winnerName === participants[i].name).length;
    const score = document.createElement('div');
    score.className = 'feed-score';
    score.textContent = post.mode === 'bestof3' ? wins(0) + ' × ' + wins(1)
        : participants.some(p => p.won) ? (participants[0].won ? '1 × 0' : '0 × 1') : 'Empate';
    row.append(feedSide(participants[0], heroesOf(0)), score, feedSide(participants[1], heroesOf(1)));
    return row;
}

function feedRoster(participants) {
    const row = document.createElement('div');
    row.className = 'feed-roster';
    participants.slice().sort((a, b) => Number(!!b.won) - Number(!!a.won)).forEach(p => row.appendChild(feedSide(p, [p.hero])));
    return row;
}

function renderFeed(posts) {
    const list = document.getElementById('home-feed-list');
    const paginationEl = document.getElementById('home-feed-pagination');
    if (!list) return;
    list.innerHTML = '';

    const entries = Object.entries(posts)
        .filter(([, p]) => p && !p.hidden)
        .sort((a, b) => (b[1].timestamp || 0) - (a[1].timestamp || 0));

    if (entries.length === 0) {
        list.innerHTML = '<p class="feed-empty">Nenhuma partida postada ainda. Jogue uma partida para ela aparecer aqui automaticamente!</p>';
        if (paginationEl) paginationEl.innerHTML = '';
        return;
    }

    const totalPages = Math.max(1, Math.ceil(entries.length / FEED_PAGE_SIZE));
    if (feedCurrentPage >= totalPages) feedCurrentPage = totalPages - 1;
    if (feedCurrentPage < 0) feedCurrentPage = 0;

    const pageEntries = entries.slice(feedCurrentPage * FEED_PAGE_SIZE, feedCurrentPage * FEED_PAGE_SIZE + FEED_PAGE_SIZE);

    pageEntries.forEach(([postId, rawPost]) => {
        if (rawPost.kind === "tournament-summary") {
            list.appendChild(renderTournamentSummaryCard(rawPost, postId));
            return;
        }
        const post = PlayerIdentity.displayPost(rawPost, playerNameAliases);
        const div = document.createElement('article');
        div.className = 'feed-post';
        const participants = post.participants || [], combats = post.combats || [];
        div.appendChild(participants.length === 2 ? feedDuel(post, participants, combats) : feedRoster(participants));

        const info = document.createElement('div');
        info.className = 'feed-info';
        const addInfo = text => { const span = document.createElement('span'); span.textContent = text; info.appendChild(span); };
        if (post.mode === 'bestof3') addInfo('Melhor de 3');
        if (post.durationMs) addInfo('⏱️ ' + formatDuration(post.durationMs));
        const maps = [...new Set(combats.map(c => c.mapName).filter(Boolean).map(CatalogReleases.canonicalMapName))];
        if (maps.length) addInfo('🗺️ ' + maps.join(', '));
        const note = participants[0]?.note;
        if (note && !(participants.length === 2 && /^\d+\s*x\s*\d+$/i.test(note))) addInfo(note);
        addInfo(formatTimestamp(post.timestamp));
        div.appendChild(info);

        const tournamentCode = String(post.tournament?.code || '');
        const isTournament = /^[A-Z2-9]{8}$/.test(tournamentCode);
        if (isTournament) {
            const link = document.createElement('a');
            const url = new URL(window.location.href);
            url.search = ''; url.hash = '';
            url.searchParams.set('tournament', tournamentCode);
            link.href = url.toString();
            link.className = 'feed-tournament-link';
            link.textContent = '🏆 ' + (post.tournament.title || tournamentCode) + ' · ' +
                (post.tournament.stage || ('Rodada ' + post.tournament.round + ' · Combate ' + post.tournament.fight));
            div.appendChild(link);
        } else if (typeof post.tournamentLabel === 'string' && post.tournamentLabel.trim()) {
            const label = document.createElement('span');
            label.className = 'feed-tournament-link';
            label.textContent = '🏆 ' + post.tournamentLabel;
            div.appendChild(label);
        }

        if (combats.length > 1) {
            const box = document.createElement('details'), summary = document.createElement('summary');
            box.className = 'feed-combats';
            summary.textContent = 'Ver os ' + combats.length + ' combates';
            box.appendChild(summary);
            combats.forEach(c => {
                const row = document.createElement('div');
                row.className = 'feed-combat-row';
                const side = (hero, won) => {
                    const span = document.createElement('span');
                    span.className = won ? 'won' : '';
                    span.textContent = hero ? CatalogReleases.canonicalHeroName(hero) : '?';
                    return span;
                };
                const middle = document.createElement('small');
                middle.textContent = [formatDuration(c.durationMs || 0), c.mapName && CatalogReleases.canonicalMapName(c.mapName)].filter(Boolean).join(', ');
                row.append(side(c.p1Hero, c.winnerName === participants[0]?.name), middle, side(c.p2Hero, c.winnerName === participants[1]?.name));
                box.appendChild(row);
            });
            div.appendChild(box);
        }

        // Texto livre escrito por quem postou (ou resumo antigo, para posts anteriores a essa versão)
        const bodyText = post.description || post.summary || '';
        if (bodyText) {
            const desc = document.createElement('p');
            desc.className = 'feed-post-text';
            desc.innerText = bodyText;
            div.appendChild(desc);
        }

        const feedActions = document.createElement('div');
        feedActions.className = 'feed-actions';

        const bgStatsBtn = document.createElement('button');
        bgStatsBtn.type = 'button';
        bgStatsBtn.className = 'btn-secondary feed-bgstats-btn';
        bgStatsBtn.innerText = '📤 BG Stats';
        bgStatsBtn.title = 'Enviar para o BG Stats';
        bgStatsBtn.onclick = () => downloadBgStatsFile(createBgStatsPlayFileFromFeed(post), 'Unmatched-partida-' + postId + '.bgsplay');
        feedActions.appendChild(bgStatsBtn);

        // Comentários: área recolhível, fechada por padrão
        const comments = post.comments
            ? Object.entries(post.comments).sort((a, b) => (a[1].timestamp || 0) - (b[1].timestamp || 0))
            : [];

        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'btn-secondary feed-toggle-comments';
        const setToggleLabel = (open) => {
            toggleBtn.innerText = (open ? '▲ Ocultar comentários' : '💬 Comentários') + ' (' + comments.length + ')';
        };
        setToggleLabel(false);

        const commentsSection = document.createElement('div');
        commentsSection.className = 'feed-comments-section';
        commentsSection.style.display = 'none';

        const commentsList = document.createElement('div');
        commentsList.className = 'feed-comments';
        comments.forEach(([, c]) => {
            const cDiv = document.createElement('div');
            cDiv.className = 'feed-comment';
            cDiv.innerHTML = '<strong>' + escapeHtml(c.name) + ':</strong> ' + escapeHtml(c.text);
            commentsList.appendChild(cDiv);
        });
        if (comments.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'feed-comment-empty';
            empty.innerText = 'Nenhum comentário ainda. Seja o primeiro!';
            commentsList.appendChild(empty);
        }
        commentsSection.appendChild(commentsList);

        const form = document.createElement('div');
        form.className = 'feed-comment-form';

        const nameInput = document.createElement('input');
        nameInput.type = 'text';
        nameInput.className = 'text-input feed-comment-name';
        nameInput.placeholder = 'Seu nome';

        const textInput = document.createElement('input');
        textInput.type = 'text';
        textInput.className = 'text-input feed-comment-text';
        textInput.placeholder = 'Escreva um comentário...';

        const sendBtn = document.createElement('button');
        sendBtn.type = 'button';
        sendBtn.innerText = 'Comentar';
        sendBtn.onclick = () => {
            const name = nameInput.value.trim();
            const text = textInput.value.trim();
            if (!name || !text) return;
            sendBtn.disabled = true;
            db.ref('posts/' + postId + '/comments').push({
                name,
                text,
                timestamp: Date.now()
            }).then(() => {
                nameInput.value = '';
                textInput.value = '';
                sendBtn.disabled = false;
            }).catch(() => {
                sendBtn.disabled = false;
            });
        };

        form.appendChild(nameInput);
        form.appendChild(textInput);
        form.appendChild(sendBtn);
        commentsSection.appendChild(form);

        toggleBtn.onclick = () => {
            const isOpen = commentsSection.style.display !== 'none';
            commentsSection.style.display = isOpen ? 'none' : 'block';
            setToggleLabel(!isOpen);
        };

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'btn-secondary feed-edit-btn';
        editBtn.innerText = '✏️';
        editBtn.title = isTournament ? 'Abrir torneio para corrigir' : 'Editar ou excluir partida';
        editBtn.setAttribute('aria-label', editBtn.title);
        editBtn.onclick = () => isTournament && window.openTournamentByCode
            ? window.openTournamentByCode(tournamentCode) : openMatchEdit(postId);
        feedActions.prepend(toggleBtn);
        feedActions.appendChild(editBtn);
        div.appendChild(feedActions);
        div.appendChild(commentsSection);

        list.appendChild(div);
    });

    if (paginationEl) renderFeedPagination(paginationEl, entries.length);
}

document.getElementById('btn-rematch')?.addEventListener('click', async () => {
    if (!roomRef) return;
    try {
        await HeroDraw.changeRoom(db, roomRef.key, (current, blocked, _, rotation) => {
            if (!current || current.phase !== 'post-game') return;
            const updates = { winner: null, winnerTeam: null, isDraw: null, matchPosted: false,
                finalWinnerHero: null, finalLoserHero: null, finalP1Hero: null, finalP2Hero: null,
                combatTimer: null, startingPlayer: null, combatLogs: [], matchDurationMs: null, rerollRequest: null,
                rerollCount: null, roll: null, postKey: null, finishedAt: null, currentMap: null };
            // A revanche evita repetir os personagens da partida que acabou.
            const previous = [current.p1Cards, current.p2Cards, current.teamPool].flatMap(list => list || []).map(h => h?.nome).filter(Boolean);
            if (current.mode === 'single' || current.mode === 'bestof3') Object.assign(updates, buildDealUpdates(current, blocked, rotation, previous));
            else if (current.mode === 'team') {
                const indices = shuffleArray([0,1,2,3]);
                Object.assign(updates, buildTeamDraftState(), { previousHeroes: previous, phase: 'team-assignment', slotAssignments: {1:indices[0],2:indices[1],3:indices[2],4:indices[3]} });
            } else return;
            return { ...current, ...updates };
        });
    } catch (error) { alert(error.message); }
});

document.getElementById('btn-close-room')?.addEventListener('click', () => {
    if (!roomRef) return;
    const canonical = roomId, code = gameState?.savedCode;
    roomRef.remove().then(() => {
        SavedRooms.releaseAlias(db, code, canonical).catch(() => {});
        localStorage.removeItem('unmatched_role_' + roomId);
        localStorage.removeItem('unmatched_nameidx_' + roomId);
        goHome();
    });
});

// ============================================================
// SORTEIO RÁPIDO (sem sala, sem link — tudo local nesta tela)
// ============================================================
function buildQuickNameInputs(count) {
    const container = document.getElementById('quick-names-inputs');
    const previous = Array.from(container.querySelectorAll('.quick-name-input')).map(inp => inp.value);
    container.innerHTML = '';
    for (let i = 0; i < count; i++) {
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'text-input name-input quick-name-input';
        input.removeAttribute('list');
        input.placeholder = 'Jogador ' + (i + 1);
        input.value = previous[i] || '';
        input.dataset.index = i;
        if (i > 0) input.style.marginTop = '10px';
        container.appendChild(input);
        attachPlayerNameAutocomplete(input);
    }
}

function getQuickNameInputs() {
    return Array.from(document.querySelectorAll('.quick-name-input')).map(inp => inp.value.trim() || inp.placeholder);
}

function getQuickFormat() {
    const checked = document.querySelector('input[name="quick-format"]:checked');
    return checked ? checked.value : 'ffa';
}

function getQuickTeamSize() {
    const checked = document.querySelector('input[name="quick-team-size"]:checked');
    return checked ? parseInt(checked.value) : 2;
}

// Botões de 2 a 10 jogadores (antes era um campo de número: ao apagar o valor ele
// voltava para 2 na hora e o próximo dígito se juntava a ele, então só dava para
// chegar em 2 ou 10).
function renderQuickCountChips() {
    const box = document.getElementById('quick-count-chips');
    const current = parseInt(document.getElementById('quick-player-count').value) || 2;
    if (!box.childElementCount) {
        for (let n = 2; n <= 10; n++) {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'count-chip';
            chip.dataset.n = n;
            chip.innerText = n;
            chip.onclick = () => {
                document.getElementById('quick-player-count').value = n;
                updateQuickSetupUI();
            };
            box.appendChild(chip);
        }
    }
    box.querySelectorAll('.count-chip').forEach(chip => {
        chip.classList.toggle('active', parseInt(chip.dataset.n) === current);
    });
}

function updateQuickSetupUI() {
    const count = parseInt(document.getElementById('quick-player-count').value) || 2;
    renderQuickCountChips();
    buildQuickNameInputs(count);

    const format = getQuickFormat();
    const teamSection = document.getElementById('quick-team-size-section');
    teamSection.style.display = format === 'team' ? 'block' : 'none';

    const warning = document.getElementById('quick-setup-warning');
    if (format === 'team') {
        const teamSize = getQuickTeamSize();
        if (count < teamSize * 2) {
            warning.style.display = 'block';
            warning.innerText = '⚠️ São necessários pelo menos ' + (teamSize * 2) + ' jogadores para equipes de ' + teamSize + '.';
        } else if (count % teamSize !== 0) {
            warning.style.display = 'block';
            warning.innerText = '⚠️ ' + count + ' jogadores não divide igualmente em equipes de ' + teamSize + '. Uma equipe ficará com um número diferente de jogadores.';
        } else {
            warning.style.display = 'none';
        }
    } else {
        warning.style.display = 'none';
    }
}

function startQuickSetup() {
    quickState = null;
    showScreen('screen-quick-setup');
    document.getElementById('quick-names-inputs').innerHTML = '';   // começa com as caixas vazias
    document.getElementById('quick-player-count').value = 2;
    document.querySelector('input[name="quick-format"][value="ffa"]').checked = true;
    document.querySelector('input[name="quick-team-size"][value="2"]').checked = true;
    updateQuickSetupUI();
}

// Divide os jogadores (já embaralhados) em equipes do tamanho pedido.
// Se não dividir igualmente, o excedente é distribuído, um a um, entre as
// primeiras equipes (ex: 5 jogadores em equipes de 2 -> 3 e 2; nunca sobra um
// jogador sozinho). Sempre há pelo menos 2 equipes.
function splitIntoTeams(playerIndexes, teamSize) {
    const total = playerIndexes.length;
    const teamCount = Math.max(2, Math.floor(total / teamSize));
    const extra = total - teamCount * teamSize;
    const teams = [];
    let i = 0;
    for (let t = 0; t < teamCount; t++) {
        const size = teamSize + (t < extra ? 1 : 0);
        teams.push(playerIndexes.slice(i, i + size));
        i += size;
    }
    return teams;
}

// Gera todos os pares possíveis (round-robin) entre os índices fornecidos
function buildRoundRobinPairs(indexes) {
    const pairs = [];
    for (let i = 0; i < indexes.length; i++) {
        for (let j = i + 1; j < indexes.length; j++) {
            pairs.push([indexes[i], indexes[j]]);
        }
    }
    return pairs;
}

async function startQuickDraft() {
    const names = getQuickNameInputs();
    const format = getQuickFormat();

    if (names.length < 2) {
        alert('É necessário pelo menos 2 jogadores.');
        return;
    }
    if (new Set(names.map(n => n.toLowerCase())).size !== names.length) {
        alert('Cada jogador precisa ter um nome diferente.');
        return;
    }
    if (format === 'team') {
        const teamSize = getQuickTeamSize();
        if (names.length < teamSize * 2) {
            alert('São necessários pelo menos ' + (teamSize * 2) + ' jogadores para equipes de ' + teamSize + '.');
            return;
        }
    }

    const button = document.getElementById('btn-quick-start');
    if (button.disabled) return;
    button.disabled = true;
    try {
        const heroes = await HeroDraw.drawLocal(db, (blocked, rotation) =>
            drawUniqueHeroes(names.length, [], blocked, quickPool, rotation));
        finishQuickDraft(names, format, heroes);
    } catch (error) { alert(error.message || 'Não foi possível sortear os personagens.'); }
    finally { button.disabled = false; }
}

// Monta a partida do Sorteio Rápido com os heróis sorteados
function finishQuickDraft(names, format, drawnHeroes) {
    const players = names.map((name, idx) => ({
        name,
        hero: drawnHeroes[idx],
        wins: 0
    }));

    let teams = null;
    let matches = [];

    if (format === 'team') {
        const teamSize = getQuickTeamSize();
        const shuffledPlayerIdx = shuffleArray(players.map((_, idx) => idx));
        teams = splitIntoTeams(shuffledPlayerIdx, teamSize).map(members => ({ members, wins: 0 }));
        const teamIndexes = teams.map((_, idx) => idx);
        matches = buildRoundRobinPairs(teamIndexes).map(([a, b]) => ({ type: 'team', teamA: a, teamB: b }));
    } else {
        // Todos Contra Todos = uma única partida battle royale com todo mundo ao mesmo tempo
        matches = [{ type: 'ffa', players: players.map((_, idx) => idx) }];
    }

    quickState = {
        format,
        mapBoxIds: boxConfig.mapBoxIds,
        savedPool: quickPool,
        players,
        teams,
        matches,
        matchIndex: 0,
        combatLog: [],
        timer: newTimer()
    };

    showScreen('screen-quick-combat');
    renderQuickCombat();
    startQuickTimer();
}

// Resorteia os heróis só do confronto atual do Sorteio Rápido (sem afetar
// os outros jogadores/partidas), evitando repetir herói de quem não está
// nesse confronto.
function quickRerollPlayers(state, blocked, poolNames, rotation) {
    const match = state.matches[state.matchIndex];
    if (!match) return;
    const involved = match.type === 'ffa' ? match.players.slice() :
        [...state.teams[match.teamA].members, ...state.teams[match.teamB].members];
    const otherNames = state.players.filter((p, i) => !involved.includes(i)).map(p => p.hero?.nome).filter(Boolean);
    const currentNames = involved.map(i => state.players[i].hero?.nome).filter(Boolean);
    const heroes = drawUniqueHeroes(involved.length, currentNames, [...otherNames, ...blocked], poolNames, rotation);
    return state.players.map((player, i) => involved.includes(i) ? { ...player, hero: heroes[involved.indexOf(i)] } : player);
}

async function rerollCurrentQuickMatchHeroes() {
    if (!quickState) return;
    try {
        if (roomRef && gameState?.mode === 'quick-saved') {
            const expected = quickState.matchIndex;
            const result = await HeroDraw.changeRoom(db, roomRef.key, (current, blocked, _, rotation) => {
                if (current?.mode !== 'quick-saved' || current.phase !== 'quick-combat' || current.quickState?.matchIndex !== expected) return;
                const players = quickRerollPlayers(current.quickState, blocked, current.quickState.savedPool, rotation);
                if (!players) return;
                return { ...current, quickState: { ...current.quickState, players } };
            });
            if (!result.committed) alert('A partida mudou. Tente novamente.');
        } else {
            const players = await HeroDraw.drawLocal(db, (blocked, rotation) => quickRerollPlayers(quickState, blocked, quickPool, rotation));
            if (players) { quickState.players = players; renderQuickCombat(); }
        }
    } catch (error) { alert(error.message || 'Não foi possível sortear personagens livres.'); }
}

document.getElementById('btn-quick-reroll')?.addEventListener('click', rerollCurrentQuickMatchHeroes);

function renderQuickCombat() {
    if (!quickState) return;
    const match = quickState.matches[quickState.matchIndex];
    if (!match) return;

    // "Partida X de Y" só aparece quando há mais de uma partida
    const progressEl = document.getElementById('quick-match-progress');
    progressEl.innerText = 'Partida ' + (quickState.matchIndex + 1) + ' de ' + quickState.matches.length;
    progressEl.style.display = quickState.matches.length > 1 ? 'block' : 'none';

    const ffaBox = document.getElementById('quick-matchup-ffa');
    const teamsBox = document.getElementById('quick-matchup-teams');
    const brGrid = document.getElementById('quick-br-grid');
    const judgeText = document.getElementById('quick-judge-text');
    const btnP1 = document.getElementById('btn-quick-winner-p1');
    const btnP2 = document.getElementById('btn-quick-winner-p2');

    if (match.type === 'ffa' && match.players.length === 2) {
        ffaBox.style.display = 'flex';
        teamsBox.style.display = 'none';
        brGrid.style.display = 'none';

        const p1idx = match.players[0];
        const p2idx = match.players[1];
        const p1 = quickState.players[p1idx];
        const p2 = quickState.players[p2idx];

        const fP1 = document.getElementById('quick-fighter-p1');
        const fP2 = document.getElementById('quick-fighter-p2');
        fP1.innerHTML = '';
        fP2.innerHTML = '';
        fillCardContent(fP1, p1.hero);
        fillCardContent(fP2, p2.hero);

        const p1NameTag = document.createElement('small');
        p1NameTag.className = 'fighter-player-name';
        p1NameTag.innerText = p1.name;
        setPlayerNameEditable(p1NameTag, 'quick', p1idx);
        fP1.appendChild(p1NameTag);

        const p2NameTag = document.createElement('small');
        p2NameTag.className = 'fighter-player-name';
        p2NameTag.innerText = p2.name;
        setPlayerNameEditable(p2NameTag, 'quick', p2idx);
        fP2.appendChild(p2NameTag);
        renderMatchupOdds(fP1, p1.hero, fP2, p2.hero);

        judgeText.style.display = 'none';

        btnP1.style.display = 'inline-block';
        btnP2.style.display = 'inline-block';
        btnP1.innerText = 'Venceu ' + p1.name;
        btnP2.innerText = 'Venceu ' + p2.name;
        btnP1.onclick = () => registerFfaWinner(p1idx);
        btnP2.onclick = () => registerFfaWinner(p2idx);
    } else if (match.type === 'ffa') {
        ffaBox.style.display = 'none';
        teamsBox.style.display = 'none';
        btnP1.style.display = 'none';
        btnP2.style.display = 'none';

        judgeText.style.display = 'block';
        judgeText.innerText = '🏆 Clique no jogador que venceu:';

        brGrid.style.display = 'grid';
        brGrid.className = 'br-grid br-count-' + match.players.length;
        brGrid.innerHTML = '';

        match.players.forEach((idx, i) => {
            const p = quickState.players[idx];
            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'br-card player-' + ((i % 10) + 1);

            if (p.hero.img) {
                const img = document.createElement('img');
                setThumb(img, p.hero.img, 360);
                img.alt = p.hero.nome;
                card.appendChild(img);
            }

            const nameEl = document.createElement('span');
            nameEl.className = 'br-card-name';
            nameEl.innerText = p.name;
            setPlayerNameEditable(nameEl, 'quick', idx);
            card.appendChild(nameEl);

            const heroEl = document.createElement('span');
            heroEl.className = 'br-card-hero';
            heroEl.innerText = CatalogReleases.canonicalHeroName(p.hero.nome);
            card.appendChild(heroEl);

            card.onclick = () => registerFfaWinner(idx);
            brGrid.appendChild(card);
        });
    } else {
        ffaBox.style.display = 'none';
        teamsBox.style.display = 'flex';
        brGrid.style.display = 'none';
        btnP1.style.display = 'inline-block';
        btnP2.style.display = 'inline-block';

        const teamA = quickState.teams[match.teamA];
        const teamB = quickState.teams[match.teamB];
        const teamANames = teamA.members.map(i => quickState.players[i].name).join(' + ');
        const teamBNames = teamB.members.map(i => quickState.players[i].name).join(' + ');

        document.getElementById('quick-team-a-label').innerText = 'Equipe A: ' + teamANames;
        document.getElementById('quick-team-b-label').innerText = 'Equipe B: ' + teamBNames;

        const fightersA = document.getElementById('quick-team-a-fighters');
        const fightersB = document.getElementById('quick-team-b-fighters');
        fightersA.innerHTML = '';
        fightersB.innerHTML = '';

        teamA.members.forEach(i => {
            const p = quickState.players[i];
            const div = document.createElement('div');
            div.className = 'fighter-card';
            fillCardContent(div, p.hero);
            const label = document.createElement('small');
            label.innerText = p.name;
            setPlayerNameEditable(label, 'quick', i);
            div.appendChild(label);
            fightersA.appendChild(div);
        });

        teamB.members.forEach(i => {
            const p = quickState.players[i];
            const div = document.createElement('div');
            div.className = 'fighter-card';
            fillCardContent(div, p.hero);
            const label = document.createElement('small');
            label.innerText = p.name;
            setPlayerNameEditable(label, 'quick', i);
            div.appendChild(label);
            fightersB.appendChild(div);
        });

        judgeText.style.display = 'none';

        btnP1.innerText = 'Venceu Equipe A';
        btnP2.innerText = 'Venceu Equipe B';
        btnP1.onclick = () => registerTeamMatchWinner(1);
        btnP2.onclick = () => registerTeamMatchWinner(2);
    }

    renderQuickStartingPlayer(match);
    applyRankBadges('screen-quick-combat');
    updateQuickTimerDisplay();
    renderQuickMapDraw(match);
}

function renderQuickMapDraw(match) {
    const onlyLarge = match.type === 'team' || (match.type === 'ffa' && match.players.length > 2);
    renderMapDrawSection({
        btn: 'btn-quick-draw-map',
        result: 'quick-map-draw-result',
        img: 'quick-map-draw-image',
        name: 'quick-map-draw-name',
        reroll: 'btn-quick-reroll-map',
        getMap: () => match.map || null,
        getUsed: () => quickState ? quickState.matches.filter(m => m !== match && m.map).map(m => m.map.nome) : []
    }, onlyLarge, (map) => {
        match.map = map;
        firstQuickTimerStart(match);
        syncSharedQuick(['matches', 'timer', 'startingPlayer']);
        renderQuickMapDraw(match);
        renderQuickStartingPlayer(match);
    }, CatalogReleases.selectionIds(quickState.mapBoxIds, quickState.savedPool, getAllBoxes()));
}

// Sorteia quem começa jogando (só na 1ª vez que o cronômetro do Sorteio
// Rápido é ligado de verdade — não redesenha se já tiver sido iniciado
// antes, mesmo que esteja pausado agora).
function firstQuickTimerStart(match) {
    if (!quickState) return;
    const timer = quickState.timer;
    const neverStarted = !timer || (timer.paused && (timer.accumulatedMs || 0) === 0);
    if (!neverStarted) return;
    quickState.timer = resumeTimer(timer || newTimer());
    if (match && (match.type === 'ffa' && match.players.length === 2 || match.type === 'team')) {
        quickState.startingPlayer = secureRandomInt(2) + 1;
    }
    updateQuickTimerDisplay();
}

function renderQuickStartingPlayer(match) {
    const el = document.getElementById('quick-starting-player');
    if (el) el.style.display = 'none';
    const screen = document.getElementById('screen-quick-combat');
    if (!screen) return;
    clearStarterTags(screen);
    if (!quickState || !quickState.startingPlayer || !match) return;

    let target = null;
    if (match.type === 'ffa' && match.players.length === 2) {
        target = document.getElementById(quickState.startingPlayer === 1 ? 'quick-fighter-p1' : 'quick-fighter-p2');
    } else if (match.type === 'team') {
        target = screen.querySelector(quickState.startingPlayer === 1 ? '.team-side.team-a' : '.team-side.team-b');
    }
    if (target) setStarterTag(target);
}

function updateQuickTimerDisplay() {
    if (!quickState) return;
    const el = document.getElementById('quick-combat-timer');
    if (el) el.innerText = '⏱️ ' + formatDuration(getElapsedMs(quickState.timer));
    const pauseBtn = document.getElementById('btn-quick-pause');
    if (pauseBtn) pauseBtn.innerText = pauseBtnLabel(quickState.timer);
}

function updateQuickPauseBtn() {
    updateQuickTimerDisplay();
}

function startQuickTimer() {
    stopQuickTimer();
    updateQuickTimerDisplay();
    quickTimerInterval = setInterval(updateQuickTimerDisplay, 1000);
}

function stopQuickTimer() {
    if (quickTimerInterval) {
        clearInterval(quickTimerInterval);
        quickTimerInterval = null;
    }
}

window.registerFfaWinner = function(winnerIdx) {
    if (!quickState) return;
    if (gameState?.mode === 'quick-saved') { submitSharedQuickWinner(winnerIdx); return; }

    const match = quickState.matches[quickState.matchIndex];
    const elapsed = getElapsedMs(quickState.timer);
    const winner = quickState.players[winnerIdx];
    winner.wins++;

    const winnerHeroName = winner.hero.nome;
    const loserHeroNames = match.players
        .filter(idx => idx !== winnerIdx)
        .map(idx => quickState.players[idx].hero.nome);
    recordHeroBattleResult([winnerHeroName], loserHeroNames);

    const participants = match.players.map((idx, i) => ({
        name: quickState.players[idx].name,
        hero: quickState.players[idx].hero.nome,
        colorClass: 'player-' + ((i % 10) + 1),
        won: idx === winnerIdx
    }));

    const combatEntry = {
        round: quickState.matchIndex + 1,
        winnerName: winner.name,
        durationMs: elapsed,
        mapName: match.map ? match.map.nome : null
    };
    if (match.players.length === 2) {
        combatEntry.p1Hero = quickState.players[match.players[0]].hero.nome;
        combatEntry.p2Hero = quickState.players[match.players[1]].hero.nome;
    }

    db.ref('posts').push({
        participants,
        mode: 'quick',
        combats: [combatEntry],
        durationMs: elapsed,
        timestamp: Date.now()
    });

    quickState.matchIndex++;
    quickState.startingPlayer = null;

    if (quickState.matchIndex < quickState.matches.length) {
        renderQuickCombat();
    } else {
        stopQuickTimer();
        showQuickResult(elapsed);
    }
};

window.registerTeamMatchWinner = function(winnerNum) {
    if (!quickState) return;
    if (gameState?.mode === 'quick-saved') { submitSharedQuickWinner(winnerNum); return; }

    const match = quickState.matches[quickState.matchIndex];
    const elapsed = getElapsedMs(quickState.timer);

    const teamA = quickState.teams[match.teamA];
    const teamB = quickState.teams[match.teamB];
    const winnerTeam = winnerNum === 1 ? teamA : teamB;
    winnerTeam.wins++;
    const winnerName = winnerNum === 1
        ? teamA.members.map(i => quickState.players[i].name).join(' + ')
        : teamB.members.map(i => quickState.players[i].name).join(' + ');
    const p1Hero = teamA.members.map(i => quickState.players[i].hero.nome).join(', ');
    const p2Hero = teamB.members.map(i => quickState.players[i].hero.nome).join(', ');
    const teamAHeroNames = teamA.members.map(i => quickState.players[i].hero.nome);
    const teamBHeroNames = teamB.members.map(i => quickState.players[i].hero.nome);
    recordHeroBattleResult(
        winnerNum === 1 ? teamAHeroNames : teamBHeroNames,
        winnerNum === 1 ? teamBHeroNames : teamAHeroNames
    );
    const participants = [
        ...teamA.members.map(i => ({ name: quickState.players[i].name, hero: quickState.players[i].hero.nome, colorClass: 'player-1', won: winnerNum === 1 })),
        ...teamB.members.map(i => ({ name: quickState.players[i].name, hero: quickState.players[i].hero.nome, colorClass: 'player-2', won: winnerNum === 2 }))
    ];

    db.ref('posts').push({
        participants,
        mode: 'quick',
        combats: [{
            round: quickState.matchIndex + 1,
            p1Hero,
            p2Hero,
            winnerName,
            durationMs: elapsed,
            mapName: match.map ? match.map.nome : null
        }],
        durationMs: elapsed,
        timestamp: Date.now()
    });

    quickState.matchIndex++;
    quickState.startingPlayer = null;

    if (quickState.matchIndex < quickState.matches.length) {
        renderQuickCombat();
    } else {
        stopQuickTimer();
        showQuickResult(elapsed);
    }
};

function showQuickResult(elapsed) {
    showScreen('screen-quick-result');

    const standingsEl = document.getElementById('quick-result-standings');
    standingsEl.innerHTML = '';

    if (quickState.format === 'team') {
        const ranked = [...quickState.teams]
            .map((team, idx) => ({ team, idx }))
            .sort((a, b) => b.team.wins - a.team.wins);
        const topWins = ranked[0].team.wins;
        const winners = ranked.filter(r => r.team.wins === topWins);
        const winnerLabel = winners.length > 1 ? 'Empate!' :
            winners[0].team.members.map(i => quickState.players[i].name).join(' + ') + ' venceu!';
        document.getElementById('quick-result-message').innerText = '🏆 ' + winnerLabel;

        ranked.forEach(r => {
            const teamNames = r.team.members.map(i => quickState.players[i].name).join(' + ');
            const row = document.createElement('div');
            row.className = 'waiting-player';
            row.innerText = teamNames + ' — ' + r.team.wins + ' vitória(s)';
            standingsEl.appendChild(row);
        });
    } else {
        const ranked = [...quickState.players].sort((a, b) => b.wins - a.wins);
        const topWins = ranked[0].wins;
        const winners = ranked.filter(p => p.wins === topWins);
        const winnerLabel = winners.length > 1 ? 'Empate!' : winners[0].name + ' venceu!';
        document.getElementById('quick-result-message').innerText = '🏆 ' + winnerLabel;

        ranked.forEach(p => {
            const row = document.createElement('div');
            row.className = 'waiting-player';
            row.innerText = p.name + ' (' + p.hero.nome + ') — ' + p.wins + ' vitória(s)';
            standingsEl.appendChild(row);
        });
    }

    document.getElementById('quick-result-duration').innerText = '⏱️ Duração total: ' + formatDuration(elapsed);
}

// ============================================================
// CARROSSEL DA TELA INICIAL: todos os heróis, em ordem sorteada
// ============================================================
// Arraste para os lados, use as setas ou toque em uma carta lateral.
// Tocar na carta do centro abre a página do herói.
function setupHomeCarousel() {
    const stage = document.getElementById('home-deal'), label = document.getElementById('home-deal-name');
    if (!stage) return;
    let heroes = HeroDraw.shuffle(PERSONAGENS.filter(h => h.img), secureRandomInt);
    let pos = 0, frame = 0, drag = null;
    const cards = new Map(), still = matchMedia('(prefers-reduced-motion: reduce)');
    const at = i => heroes[((i % heroes.length) + heroes.length) % heroes.length];
    function draw() {
        const width = stage.querySelector('.home-card')?.offsetWidth || 200, center = Math.round(pos);
        for (const [i, card] of cards) if (Math.abs(i - center) > 3) { card.remove(); cards.delete(i); }
        for (let i = center - 3; i <= center + 3; i++) {
            let card = cards.get(i);
            if (!card) {
                const hero = at(i), img = document.createElement('img');
                card = document.createElement('div'); card.className = 'home-card'; card.dataset.name = hero.nome; card.dataset.i = i;
                img.alt = ''; img.draggable = false; img.decoding = 'async';
                setThumb(img, hero.img, 440, () => img.remove());
                card.appendChild(img); stage.appendChild(card); cards.set(i, card);
            }
            const d = i - pos, far = Math.abs(d), x = Math.sign(d) * (Math.min(far, 1) * .46 + Math.max(far - 1, 0) * .3) * width;
            card.style.transform = 'translate(' + x + 'px,' + Math.min(far, 2.5) * 12 + 'px) rotate(' + Math.max(-20, Math.min(20, d * 9)) + 'deg) scale(' + (1 - Math.min(far, 3) * .08) + ')';
            card.style.zIndex = 100 - Math.round(far * 10);
            card.style.opacity = far > 2 ? Math.max(0, 3 - far) : 1;
        }
        if (label.textContent !== at(center).nome) label.textContent = at(center).nome;
    }
    function goTo(target) {
        cancelAnimationFrame(frame);
        if (still.matches) { pos = target; draw(); return; }
        const step = () => {
            pos += (target - pos) * .16;
            if (Math.abs(target - pos) < .002) { pos = target; draw(); return; }
            draw(); frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
    }
    stage.addEventListener('pointerdown', e => {
        if (e.button) return;
        cancelAnimationFrame(frame);
        drag = { id: e.pointerId, x: e.clientX, from: pos, moved: false, lastX: e.clientX, lastT: e.timeStamp, speed: 0, target: e.target.closest('.home-card') };
        stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener('pointermove', e => {
        if (!drag || drag.id !== e.pointerId) return;
        const dx = e.clientX - drag.x, width = (stage.querySelector('.home-card')?.offsetWidth || 200) * .55;
        if (!drag.moved && Math.abs(dx) < 6) return;
        drag.moved = true; stage.classList.add('dragging');
        const dt = Math.max(1, e.timeStamp - drag.lastT);
        drag.speed = drag.speed * .6 + (e.clientX - drag.lastX) / dt * .4; drag.lastX = e.clientX; drag.lastT = e.timeStamp;
        pos = drag.from - dx / width; drag.width = width; draw();
    });
    const release = e => {
        if (!drag || drag.id !== e.pointerId) return;
        const d = drag; drag = null; stage.classList.remove('dragging');
        if (d.moved) {
            const fling = e.type === 'pointerup' && e.timeStamp - d.lastT < 80 ? d.speed * 260 / d.width : 0;
            goTo(Math.round(pos - Math.max(-6, Math.min(6, fling))));
            return;
        }
        if (e.type !== 'pointerup' || !d.target) { goTo(Math.round(pos)); return; }
        const i = Number(d.target.dataset.i);
        if (i === Math.round(pos)) openHeroDetail(at(i).nome); else goTo(i);
    };
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', release);
    stage.addEventListener('keydown', e => {
        const center = Math.round(pos);
        if (e.key === 'ArrowLeft') goTo(center - 1);
        else if (e.key === 'ArrowRight') goTo(center + 1);
        else if (e.key === 'Enter') openHeroDetail(at(center).nome);
        else return;
        e.preventDefault();
    });
    document.getElementById('home-deal-prev').onclick = () => goTo(Math.round(pos) - 1);
    document.getElementById('home-deal-next').onclick = () => goTo(Math.round(pos) + 1);
    window.addEventListener('resize', draw);
    draw(); draw();
}

// ============================================================
// INICIALIZAÇÃO
// ============================================================
window.addEventListener('DOMContentLoaded', () => {
    if (!window.history.state || !window.history.state.appScreen) {
        window.history.replaceState({ appScreen: 'screen-home' }, '', window.location.href);
    }

    // Lançamentos oficiais estão disponíveis mesmo antes da conexão com o banco.
    applyCatalogReleases({});
    watchBusyHeroes();
    setupHomeCarousel();
    // Liberações de futuras caixas e tamanhos confirmados no servidor.
    db.ref(CatalogReleases.path).on('value', snap => applyCatalogReleases(snap.val()), () => {});
    document.getElementById('btn-go-create').onclick = () => openBoxSelect('room');

    document.getElementById('btn-go-join').onclick = () => showScreen('screen-enter-code');

    document.getElementById('btn-go-quick').onclick = () => openBoxSelect('quick');
    document.getElementById('btn-go-tools').onclick = () => showScreen('screen-tools');
    document.getElementById('btn-tools-back').onclick = () => showScreen('screen-home');
    document.getElementById('btn-go-add-match').onclick = () => {
        showScreen('screen-add-match');
        openAddMatchScreen();
    };
    document.getElementById('btn-back-add-match').onclick = () => showScreen('screen-tools');
    document.getElementById('btn-submit-add-match').onclick = submitAddMatch;
    document.getElementById('btn-hero-stats-back').onclick = () => {
        if (navStack.length > 1) window.history.back(); else goToHeroRank(true);
    };
    document.getElementById('btn-quick-back').onclick = () => showScreen('screen-box-select');
    document.getElementById('btn-quick-start').onclick = startQuickDraft;
    document.getElementById('btn-quick-again').onclick = () => startQuickSetup();
    document.getElementById('btn-quick-home').onclick = () => { stopQuickTimer(); if (gameState?.mode === 'quick-saved') goHome(); else showScreen('screen-home'); };
    document.getElementById('btn-quick-pause').onclick = () => {
        if (!quickState) return;
        const timer = quickState.timer;
        const neverStarted = !timer || (timer.paused && (timer.accumulatedMs || 0) === 0);
        if (neverStarted) {
            const match = quickState.matches[quickState.matchIndex];
            firstQuickTimerStart(match);
            syncSharedQuick(['timer', 'startingPlayer']);
            renderQuickStartingPlayer(match);
            return;
        }
        quickState.timer = quickState.timer.paused ? resumeTimer(quickState.timer) : pauseTimer(quickState.timer);
        syncSharedQuick(['timer']);
        updateQuickPauseBtn();
    };

    document.querySelectorAll('input[name="quick-format"]').forEach(radio => {
        radio.addEventListener('change', updateQuickSetupUI);
    });
    document.querySelectorAll('input[name="quick-team-size"]').forEach(radio => {
        radio.addEventListener('change', updateQuickSetupUI);
    });

    document.getElementById('btn-back-home').onclick = goHome;
    document.getElementById('btn-back-config').onclick = () => showScreen('screen-box-select');

    document.getElementById('btn-join-room').onclick = () => {
        const code = document.getElementById('input-room-code').value.trim();
        if (!code) return;
        joinRoomByCode(code);
    };

    document.getElementById('btn-rejoin-p1').onclick = () => rejoinAsRole(1);
    document.getElementById('btn-rejoin-p2').onclick = () => rejoinAsRole(2);

    document.querySelectorAll('input[name="game-mode"]').forEach(radio => {
        radio.addEventListener('change', () => {
            const mode = getSelectedMode();
            buildNameInputs(mode === 'team' ? 4 : 2, mode, true);
        });
    });

    document.getElementById('btn-confirm-create').onclick = () => {
        const mode = getSelectedMode();
        const playerNames = getNameInputs();
        const cafeComLeite = mode === 'team' ? {} : getCafeComLeiteFlags();

        if (new Set(playerNames.map(n => n.toLowerCase())).size !== playerNames.length) {
            alert('Cada jogador precisa ter um nome diferente.');
            return;
        }

        // As caixas escolhidas precisam ter heróis suficientes para o modo
        const needed = mode === 'team' ? 12 : (mode === 'bestof3' ? 8 : 4);
        if (boxConfig.heroPool && boxConfig.heroPool.length < needed) {
            alert('As caixas escolhidas têm só ' + boxConfig.heroPool.length + ' personagens, e esse modo precisa de pelo menos ' + needed + '. Volte e escolha mais caixas.');
            return;
        }
        const busyNow = busyHeroNames();
        const freeNow = (boxConfig.heroPool || PERSONAGENS.map(h => h.nome)).filter(name => !busyNow.has(name)).length;
        if (freeNow < needed && !window.confirm('Agora há só ' + freeNow + ' personagens livres nessas caixas, e esse modo precisa de ' + needed +
            '. Os outros estão em uso em salas abertas.\n\nCriar a sala mesmo assim? O sorteio só acontece quando houver personagens livres.')) return;
        pendingConfig = { mode, playerNames, cafeComLeite, heroPool: boxConfig.heroPool, boxIds: boxConfig.ids, mapBoxIds: boxConfig.mapBoxIds };

        if (mode === 'team') {
            createRoomFromConfig();
        } else {
            showCreatorRolePick();
        }
    };

    document.getElementById('btn-creator-role-back').onclick = () => showScreen('screen-configure');

    const copyLinkBtn = document.getElementById('btn-copy-link');
    if (canShareRoomLink()) copyLinkBtn.innerText = '📤 Compartilhar Link';
    copyLinkBtn.dataset.label = copyLinkBtn.innerText;
    copyLinkBtn.onclick = copyRoomLink;
    document.getElementById('btn-copy-code').onclick = copyRoomCode;

    const params = new URLSearchParams(window.location.search);
    const urlRoom = params.get('room');

    attachFeedListener();
    runHeroStatsMigrationIfNeeded().then(() => runHeroStatsMigrationV3IfNeeded()).then(() => runHeroStatsMigrationV4IfNeeded());

    if (urlRoom) {
        roomId = urlRoom.toUpperCase();
        updateRoomHeader();
        tryJoinRoom();
    } else if (params.get('h1') || params.get('h2')) {
        const h1 = findHeroBySlugParam(params.get('h1'));
        const h2 = findHeroBySlugParam(params.get('h2'));
        window.history.replaceState({ appScreen: 'screen-home' }, '', window.location.pathname);
        goToMatchup(h1 ? h1.nome : null, h2 ? h2.nome : null);
    } else {
        showScreen('screen-home');
    }
});

window.goHome = goHome;

// ============================================================
// CONEXÃO: aviso de "sem internet" e reconexão ao voltar para o app
// ============================================================
// No celular, o navegador pausa a conexão quando a tela apaga ou o app vai para
// segundo plano. Ao voltar, forçamos a reconexão e buscamos o estado atual da
// sala, para a partida (ou o fim dela) aparecer na hora.
(function setupConnectionWatch() {
    const banner = document.createElement('div');
    banner.id = 'offline-banner';
    banner.innerText = '⚠️ Sem conexão. Suas ações serão enviadas quando a internet voltar.';
    banner.style.display = 'none';
    document.body.appendChild(banner);

    let offlineTimer = null;
    db.ref('.info/connected').on('value', snap => {
        clearTimeout(offlineTimer);
        if (snap.val() === false) {
            offlineTimer = setTimeout(() => { banner.style.display = 'block'; }, 3000);   // evita piscar na abertura
        } else {
            banner.style.display = 'none';
        }
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) return;
        try { db.goOnline(); } catch (e) { /* já online */ }
        if (roomRef && typeof roomRef.get === 'function') {
            try { roomRef.get().catch(() => {}); } catch (e) { /* sem get() */ }
        }
    });
})();
