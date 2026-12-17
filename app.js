// Lista de personagens
const PERSONAGENS = [
    { nome: "Alice | O Jaguadarte", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/UyRTRFSeylTWqKpnkSIus.png" },
    { nome: "Chapeuzinho Vermelho & O Caçador", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/xLyD7qzSKyz94f_F6QtEi.webp" },
    { nome: "Sherlock Holmes | Dr. Watson", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/ZTs8B3IyqHabuE3aeXHF_.png" },
    { nome: "Drácula | As Três Irmãs", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/vI43Lyv3aAGgUa9vfv-uT.png" },
    { nome: "Medusa | Harpias", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/ROSMO3sRi6Jh1o7S_riGI.png" },
    { nome: "Robin Hood | Os Fora-da-lei", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/nTLDla5Mkj_Hc2DfFQULj.jpg" },
    { nome: "Aquiles | Pátroclo", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/INWx-zVx8tsyrlQD4gFE2.gif" },
    { nome: "Beowulf & Wiglaf", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/UQLFTSR_LuIMa60bOFMPl.webp" },
    { nome: "Maria Sangrenta", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/_R8K6Xw1JWJfBSOOfhB9t.gif" },
    { nome: "O Gênio", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/iZi7oBFoZ34YyVa1Qg28u.webp" },
    { nome: "Pé Grande | O Lebrílope", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/mbjF8pursj8AYkalODyXa.jpg" },
    { nome: "Houdini | Bess", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/HkwPbbhKUMb_XWpndh6DN.webp" },
    { nome: "Simbad | O Carregador", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/iX3R40hAP80XJ-UalPt6E.png" },
    { nome: "Demolidor", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/B0qnKxZyoG3KLwRNvKsrG.webp" },
    { nome: "Yennenga | Arqueiras", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/QQfafCmj_R9Qhz1-XKvhr.jpg" },
    { nome: "Dr. Jekyll | Sr. Hyde", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/ALEF6sBXvEA3kUuJEb3gb.png" },
    { nome: "Homem Invisível", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/UaF-LncvMygaqpZvmecew.png" },
    { nome: "Annie Christmas | Charlie", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/tM1nfezImPsBo-Dnd6wNG.webp" },
    { nome: "Mercenário", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/RBfXKmTmIQ_rAq7TjQ1bV.webp" },
    { nome: "Raptores", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/591BE1ij7PVn6uzsqucd1.webp" },
    { nome: "Rei Arthur | Merlin", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/WWzu16BEFGsEdu5NsMbMI.png" },
    { nome: "Robert Muldoon | Trabalhadores Ingen", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/8TYpVxAqscVJYDfMuPeyk.webp" },
    { nome: "Shakespeare | Atores", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/pqYPwbvPq9hp_RtpsQB5B.webp" },
    { nome: "She hulk", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/dfiv68ElGn0Gf-G0Il-Vy.webp" },
    { nome: "Sun Wukong", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/EoDLc4PNqSqST9akf5nVn.jpg" },
    { nome: "Tomoe Gozen", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/8P9zI-HHRr-qgJASxttfi.webp" },
    { nome: "Eletrika | O Tentáculo", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/BiC5iLlqu_RyyelKidLWp.webp" },
    { nome: "Titânia | Oberon", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/hq3qeQJWxR1UIcSt9aIkw.webp" },
    { nome: "As Irmãs Estranhas", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/epUAsiZCbo09Q_Tew3OxK.webp" },
    { nome: "Darth Vader", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQGLmpFnjkvmn-NLbixmiel5H3davC2VTHxJAB8HiRCnxLTjmQdxGQ6npg&s=10" },
    { nome: "Deadpool", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/mF-7XGbmp7eHQrbMSaX6v.webp" },
    { nome: "Dra. Ellie Sattler | Dr. Ian Malcolm", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/xrt_5GcTzDQd9Bb0P2Z56.webp" },
    { nome: "Fantomas", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/A891P2gL7IPp2_Kjk3P7b.webp" },
    { nome: "Motoqueiro Fantasma", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/LRuz2YID8471dnTGfM1_b.webp" },
    { nome: "Cavaleiro Banana", img: "https://i.imgur.com/SQtDNjJ.png" },
    { nome: "Hamlet", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/bg3s8IEdB07YlbFJQSGS5.webp" },
    { nome: "Nicolas Tesla", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/byq-c3l_HktvangjGc33q.webp" },
    { nome: "Oda Nobunaga | Guarda de Honra", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/_hVP2Ah-uMSD_kH5-LUol.webp" },
    { nome: "T-Rex", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/mURpEFDw_zxQRn19mYXgG.webp" },
    { nome: "Homem-Mariposa | Sapo de Loveland", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/npcs/villains/card-covers/XMvDZU9R1vCn5dT4Do6iZ.webp" },
    { nome: "Invasor Marciano", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/npcs/villains/card-covers/x83yAUgQGlJDoSWVi-CXQ.webp" },
    { nome: "Jill Trent | Daizy", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/CvsgmaMFob3JNZ9OFOjgA.webp" },
    { nome: "Cavaleiro da Lua", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/nh0wyjVp6hYSrGY8HS47C.webp" },
    { nome: "Homem Aranha", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/Kngv_p0P1hdxfOANliL7Y.webp" },
    { nome: "Luke Cage | Misty Knight", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/SkGReM3sdO9x2AGIumUao.webp" },
    { nome: "Dr. Estranho | Wong", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/nV6hmlXVda7Kf4ABbW26Y.webp" },
    { nome: "Yennefer | Triss", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/wyF2xEhMaHY_hYfRIkWWv.webp" },
    { nome: "Eredin | Cavaleiros Vermelhos", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/s3I7T0MDElqnYmN5Kzv3r.webp" },
    { nome: "Philippa | Dijkstra", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/u0_PFJIp0z0ITwRgpitzx.webp" },
    { nome: "Geralt of Rivia | Dandelion", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/CNnTH-5_N8SAAWXV_RSZV.webp" },
    { nome: "Ciri | Ihuarraquax", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/sr7i7S_M7FHSAVuqn21jE.webp" },
    { nome: "Liche Ancião | Lobos", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/A-XrmwVNY2Gf9TvYj6FES.webp" },
    { nome: "Pantera Negra | Shuri", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/VuFF0FGwy-spBM3-5NfDA.webp" },
    { nome: "Soldado Invernal", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/JxKGaAvQQUDqjJK1ec8Ua.webp" },
    { nome: "Viuva Negra | Maria Hill", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/wlWum83DPKQPdY0TfJEcm.webp" },
    { nome: "Angel | Faith", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/zOn8WP6ucoOiZ4aFxZ5Rb.webp" },
    { nome: "Spike | Drusilla", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/NK3Qs9KU2YSv7HERD-zm4.webp" },
    { nome: "Buffy | Giles", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/jQ74IjwVi4uRKQfRxjE2i.webp" },
    { nome: "Willow | Tara", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/rsxAPjEmhngg8mZ-yXDIk.webp" },
    { nome: "Lampião | Corisco", img: "https://storage.googleapis.com/ludopedia-imagens-jogo/3741e_230447.jpg" },
    { nome: "Manto e Adaga", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/WK4lDtMPBv8cTVuZXVBzv.webp" },
    { nome: "Garota esquilos | Esquilos", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/5eoggYWJKVJ_PNs8bQOCr.webp" },
    { nome: "Ms. Marvel", img: "https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/heroes/card-covers/MFiQb6grYsbNNYwR_hoh1.webp" }
];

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
    { nome: "Streets of Novigrad", img: "maps/grande/streets-of-novigrad.webp", tamanho: "grande" }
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
function drawRandomMap(onlyLarge, excludeNames, avoidNames) {
    const fullPool = onlyLarge ? MAPAS_GRANDES : MAPAS_TODOS;

    let pool = fullPool.filter(m => !(excludeNames || []).includes(m.nome));
    if (!pool.length) pool = fullPool;

    if (avoidNames && avoidNames.length) {
        const fresh = pool.filter(m => !avoidNames.includes(m.nome));
        if (fresh.length) pool = fresh;
    }

    // Peso: mapa nunca visto = 1; visto agora há pouco ≈ 0,15; volta a subir
    // até ≈ 0,9 quando está para sair da memória.
    const recent = getRecentMapNames();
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
// Antes de sortear heróis para uma sala nova, olha as outras salas ainda
// em andamento (não finalizadas, criadas nas últimas horas) e evita
// sortear heróis que já estão sendo usados nelas — assim, se tiver mais
// de uma sala rolando ao mesmo tempo (ex: um evento com várias mesas),
// dificilmente vai repetir o mesmo personagem em mesas diferentes.
const ACTIVE_ROOM_WINDOW_MS = 6 * 60 * 60 * 1000; // salas de até 6h atrás contam como "em andamento"

async function getActiveRoomHeroNames() {
    try {
        const cutoff = Date.now() - ACTIVE_ROOM_WINDOW_MS;
        const snap = await db.ref('rooms').once('value');
        const rooms = snap.val() || {};
        const names = new Set();

        const addHero = (h) => {
            if (!h) return;
            if (typeof h === 'string') names.add(h);
            else if (h.nome) names.add(h.nome);
        };
        const addArr = (arr) => { (arr || []).forEach(addHero); };

        Object.values(rooms).forEach(room => {
            if (!room) return;
            if (room.phase === 'post-game') return; // partida já terminou, libera os heróis
            if (typeof room.createdAt === 'number' && room.createdAt < cutoff) return; // sala velha/abandonada

            addArr(room.p1Cards);
            addArr(room.p2Cards);
            addHero(room.p1Pick);
            addHero(room.p2Pick);
            addHero(room.p1Final);
            addHero(room.p2Final);
            addHero(room.p1CombatChoice);
            addHero(room.p2CombatChoice);
            addArr(room.p1Used);
            addArr(room.p2Used);
            addArr(room.teamPool);
            if (room.roll && room.roll.picks) Object.values(room.roll.picks).forEach(addHero);
            if (room.teamPicks) Object.values(room.teamPicks).forEach(addHero);
            if (room.cafePicks) {
                Object.values(room.cafePicks).forEach(v => {
                    if (Array.isArray(v)) v.forEach(addHero); else addHero(v);
                });
            }
        });

        return Array.from(names);
    } catch (e) {
        return []; // se a consulta falhar, segue sem excluir nada — não trava o sorteio
    }
}

// Motor de sorteio ÚNICO, usado por todos os modos (combate único, melhor
// de 3, equipe, sorteio rápido, revanche, café com leite e re-sorteio).
//   count          -> quantos heróis sortear (sempre únicos entre si)
//   excludeNames   -> preferência: evita esses heróis (ex: já em uso em outras
//                     salas ou que acabaram de sair), mas só se sobrar gente
//                     suficiente depois de tirá-los
//   mandatoryNames -> obrigatório: esses heróis NUNCA podem sair (ex: já
//                     escolhidos manualmente por um jogador café com leite)
// Todos os heróis elegíveis têm a mesma chance. O histórico local não altera
// as probabilidades: ele era diferente em cada dispositivo e podia reduzir
// demais o conjunto disponível. Todo o aleatório usa o gerador seguro.
//   poolNames      -> (opcional) só sorteia entre esses heróis; é a lista das
//                     CAIXAS escolhidas na criação da sala. null = todos.
function drawUniqueHeroes(count, excludeNames, mandatoryNames, poolNames) {
    const mandatory = new Set(mandatoryNames || []);
    const allowed = poolNames && poolNames.length ? new Set(poolNames) : null;
    const available = PERSONAGENS.filter(p => !mandatory.has(p.nome) && (!allowed || allowed.has(p.nome)));

    let basePool = available;
    if (excludeNames && excludeNames.length > 0) {
        const soft = new Set(excludeNames);
        const filtered = available.filter(p => !soft.has(p.nome));
        if (filtered.length >= count) basePool = filtered;
    }

    const n = Math.min(count, basePool.length);
    // Fisher–Yates uniforme; a ordem do array não favorece p1 nem p2.
    return shuffleArray(basePool).slice(0, n);
}

// Versão que já consulta as outras salas abertas antes de sortear.
async function drawHeroes(count, extraExclude, mandatoryNames, poolNames) {
    const otherRoomHeroes = await getActiveRoomHeroNames();
    return drawUniqueHeroes(count, [...otherRoomHeroes, ...(extraExclude || [])], mandatoryNames, poolNames);
}

// Monta as atualizações de "distribuição de heróis" de uma sala 1v1
// (combate único ou melhor de 3). Usada na entrada do 2º jogador e na
// revanche — assim as duas situações sempre seguem exatamente o mesmo fluxo
// (inclusive o Café com Leite).
async function buildDealUpdates(data) {
    const updates = {};
    const cafeFlags = data.cafeComLeite || {};
    const hasCafe = Object.values(cafeFlags).some(Boolean);

    if (data.mode === 'single') {
        Object.assign(updates, { p1Cards: null, p2Cards: null, p1Pick: null, p2Pick: null });
        if (hasCafe) {
            updates.phase = 'cafe-pick-single';
            updates.cafePicks = null;
            updates.cafeResolving = null;
        } else {
            Object.assign(updates, await startRoomRoll(data, 'single', [1, 1, 2, 2], 'single-pick'));
        }
    } else if (data.mode === 'bestof3') {
        Object.assign(updates, buildBestOf3State());
        if (hasCafe) {
            updates.phase = 'cafe-pick-b3';
            updates.cafePicks = null;
            updates.cafeResolving = null;
        } else {
            Object.assign(updates, await startRoomRoll(data, 'b3', [1, 1, 1, 1, 2, 2, 2, 2], 'phase1-j1-save'));
        }
    }
    return updates;
}

// ============================================================
// ROLETA DE PERSONAGENS
// ============================================================
// Em vez de sortear tudo de uma vez, a sala entra na fase "roll": todos os heróis
// elegíveis (as caixas escolhidas, sem os que estão em uso em outras salas e
// sem os já escolhidos à mão pelo "café com leite") passam na caixa de
// personagens, trocando a cada 0,1 s. Quando o jogador toca em "Parar sorteio",
// o herói que está na tela é o sorteado. A ordem em que os heróis passam
// (o "anel") é embaralhada com o gerador seguro, e cada herói já sorteado
// sai da roleta, então ninguém recebe o mesmo herói.
const ROLL_STEP_MS = 100;     // troca de herói a cada 0,1 s
const ROLL_LAND_MS = 1100;    // tempo que o herói sorteado fica em destaque

function heroObjectByName(name) {
    return PERSONAGENS.find(p => p.nome === name) || null;
}

// Anel = lista embaralhada de todos os heróis que podem sair
function buildRollRing(slotCount, excludeNames, mandatoryNames, poolNames) {
    const mandatory = new Set(mandatoryNames || []);
    const allowed = poolNames && poolNames.length ? new Set(poolNames) : null;
    const available = PERSONAGENS.filter(p => !mandatory.has(p.nome) && (!allowed || allowed.has(p.nome)));
    let pool = available;
    if (excludeNames && excludeNames.length) {
        const soft = new Set(excludeNames);
        const filtered = available.filter(p => !soft.has(p.nome));
        if (filtered.length >= slotCount) pool = filtered;
    }
    return shuffleArray(pool).map(p => p.nome);
}

// slotRoles: de quem é cada "vaga" de herói, na ordem (ex: [1,1,2,2])
function makeRoll(kind, slotRoles, next, ring) {
    return {
        id: Date.now().toString(36) + secureRandomInt(1000000).toString(36),
        kind, next, ring,
        slots: slotRoles.map((role, i) => ({ key: 's' + i, role }))
    };
}

async function startRoomRoll(data, kind, slotRoles, next, opts) {
    opts = opts || {};
    const otherRoomHeroes = await getActiveRoomHeroNames();
    const ring = buildRollRing(slotRoles.length, [...otherRoomHeroes, ...(opts.exclude || [])], opts.mandatory, data.heroPool);
    return { phase: 'roll', roll: makeRoll(kind, slotRoles, next, ring) };
}

// Quando todas as vagas foram sorteadas: entrega as cartas e segue o fluxo normal
function finalizeRollUpdates(room) {
    const roll = room.roll;
    const picks = roll.picks || {};
    const updates = { phase: roll.next };
    if (roll.kind === 'team') {
        updates.teamPool = roll.slots.map(s => heroObjectByName(picks[s.key]));
    } else {
        const byRole = {};
        roll.slots.forEach(s => { (byRole[s.role] = byRole[s.role] || []).push(heroObjectByName(picks[s.key])); });
        Object.entries(byRole).forEach(([role, heroes]) => { updates['p' + role + 'Cards'] = heroes; });
    }
    return updates;
}

// Aplica uma parada da roleta à sala (roda dentro de uma transaction).
// Se outro aparelho levou esse mesmo herói no mesmo instante, cai no próximo
// herói livre do anel. Devolve null se a parada não vale mais.
function applyRollPick(room, slotKey, heroName) {
    const roll = room && room.roll;
    if (!room || room.phase !== 'roll' || !roll || !roll.ring) return null;
    const picks = roll.picks || {};
    if (!(roll.slots || []).some(s => s.key === slotKey) || picks[slotKey]) return null;

    const taken = new Set(Object.values(picks));
    const ring = roll.ring;
    const start = Math.max(0, ring.indexOf(heroName));
    let chosen = null;
    for (let k = 0; k < ring.length; k++) {
        const candidate = ring[(start + k) % ring.length];
        if (!taken.has(candidate)) { chosen = candidate; break; }
    }
    if (!chosen) return null;

    const next = { ...room, roll: { ...roll, picks: { ...picks, [slotKey]: chosen } } };
    if (Object.keys(next.roll.picks).length >= roll.slots.length) {
        Object.assign(next, finalizeRollUpdates(next));
        delete next.roll;
    }
    return { room: next, hero: chosen };
}

// ---------- tela da roleta ----------
const rollUi = {
    rollId: null, timer: null, t0: 0, offset: 0, shown: null,
    ring: [], taken: new Set(), busy: false, landing: false, deferred: false,
    slotKey: null, remainingKeys: () => [], pickFn: null, refresh: null, local: null
};
const rollImageCache = new Set();

function rollEl(id) { return document.getElementById(id); }
function rollSleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

function preloadRollImages(names) {
    names.forEach(name => {
        if (rollImageCache.has(name)) return;
        rollImageCache.add(name);
        const hero = heroObjectByName(name);
        if (hero && hero.img) { const im = new Image(); im.decoding = 'async'; im.src = hero.img; }
    });
}

function showRollHero(name, landed) {
    const hero = name ? heroObjectByName(name) : null;
    const img = rollEl('roll-img');
    if (hero && hero.img) {
        if (img.getAttribute('src') !== hero.img) img.setAttribute('src', hero.img);
        img.style.visibility = 'visible';
    } else {
        img.style.visibility = 'hidden';
    }
    rollEl('roll-name').innerText = name || '—';
    rollEl('roll-window').classList.toggle('landed', !!landed);
}

function rollAvailable() { return rollUi.ring.filter(h => !rollUi.taken.has(h)); }

function paintRoll() {
    const avail = rollAvailable();
    if (!avail.length) return;
    const tick = Math.floor((performance.now() - rollUi.t0) / ROLL_STEP_MS);
    rollUi.shown = avail[(rollUi.offset + tick) % avail.length];
    showRollHero(rollUi.shown, false);
}

function startRollCycle() {
    if (rollUi.timer || !rollUi.ring.length) return;
    rollUi.t0 = performance.now();
    rollUi.offset = secureRandomInt(rollUi.ring.length);   // cada aparelho começa num ponto diferente
    paintRoll();
    rollUi.timer = setInterval(paintRoll, ROLL_STEP_MS);
    rollEl('roll-window').classList.add('rolling');
}

function stopRollCycle() {
    if (rollUi.timer) { clearInterval(rollUi.timer); rollUi.timer = null; }
    const win = document.getElementById('roll-window');
    if (win) win.classList.remove('rolling');
}

function syncRollCycle(canStop) {
    if (canStop && !rollUi.landing && !rollUi.busy) startRollCycle();
    else if (!canStop && !rollUi.landing) stopRollCycle();
}

function updateRollScreen(m) {
    rollEl('roll-subtitle').innerText = m.subtitle || '';

    const chips = rollEl('roll-chips');
    chips.innerHTML = '';
    (m.chips || []).forEach(c => {
        const chip = document.createElement('div');
        chip.className = 'roll-chip' + (c.hero ? ' done' : '');
        const hero = c.hero ? heroObjectByName(c.hero) : null;
        if (hero && hero.img) {
            const im = document.createElement('img');
            im.src = hero.img;
            im.alt = '';
            im.decoding = 'async';
            chip.appendChild(im);
        }
        const text = document.createElement('span');
        text.innerText = c.hero ? c.hero : c.label;
        chip.appendChild(text);
        chips.appendChild(chip);
    });

    const waiting = rollEl('roll-waiting');
    waiting.style.display = m.waiting ? 'block' : 'none';
    waiting.innerText = m.waiting || '';

    rollEl('btn-roll-stop').style.display = m.canStop ? 'block' : 'none';
    rollEl('btn-roll-stop').disabled = rollUi.busy;
    rollEl('btn-roll-auto').style.display = m.canStop ? 'block' : 'none';
    rollEl('btn-roll-auto').disabled = rollUi.busy;
}

// Sorteio em sala: cada jogador sorteia os próprios heróis no seu aparelho
function renderRoll() {
    showScreen('screen-roll');
    syncMyRole();
    const roll = gameState.roll;
    if (!roll || !roll.slots) {
        stopRollCycle();
        updateRollScreen({ subtitle: 'Preparando o sorteio...', chips: [], waiting: '⏳ Aguarde um instante...', canStop: false });
        return;
    }

    if (rollUi.rollId !== roll.id) {
        stopRollCycle();
        Object.assign(rollUi, {
            rollId: roll.id, ring: roll.ring || [], busy: false, landing: false, local: null,
            pickFn: pickRoomSlot, refresh: () => { if (gameState && gameState.phase === 'roll') renderRoll(); }
        });
        preloadRollImages(rollUi.ring);
        showRollHero(null);
    }

    const picks = roll.picks || {};
    rollUi.taken = new Set(Object.values(picks));
    const mine = roll.slots.filter(s => s.role === myRole);
    const remaining = mine.filter(s => !picks[s.key]);
    rollUi.slotKey = remaining.length ? remaining[0].key : null;
    rollUi.remainingKeys = () => remaining.map(s => s.key);

    const others = [...new Set(roll.slots.filter(s => s.role !== myRole).map(s => s.role))];
    const pendingOthers = others.filter(role => roll.slots.some(s => s.role === role && !picks[s.key]));

    let subtitle, waiting = '';
    if (!mine.length) {
        subtitle = 'Os heróis estão sendo sorteados pelos jogadores.';
        waiting = '⏳ Aguardando o sorteio...';
    } else if (remaining.length) {
        subtitle = (mine.length > 1 ? 'Seu herói ' + (mine.length - remaining.length + 1) + ' de ' + mine.length + ': ' : '') +
            'toque em "Parar sorteio" quando quiser.';
    } else {
        subtitle = '✅ Seus heróis foram sorteados!';
        waiting = pendingOthers.length
            ? '⏳ Aguardando ' + pendingOthers.map(r => getPlayerDisplayName(r)).join(', ') + '...'
            : '⏳ Começando...';
    }

    updateRollScreen({
        subtitle,
        chips: mine.map((s, i) => ({ label: 'Herói ' + (i + 1), hero: picks[s.key] || null })),
        waiting,
        canStop: remaining.length > 0
    });
    syncRollCycle(remaining.length > 0);
}

// Uma parada da roleta, gravada na sala por transaction (devolve o herói que caiu)
function pickRoomSlot(slotKey, hero) {
    return new Promise((resolve, reject) => {
        let landed = null;
        roomRef.transaction(current => {
            if (current === null) return null;        // sem cópia local: o servidor manda a versão real e roda de novo
            const result = applyRollPick(current, slotKey, hero);
            if (!result) return;                      // vaga já sorteada / fase mudou: cancela
            landed = result.hero;
            return result.room;
        }, (error, committed) => {
            if (error) reject(error);
            else resolve(committed ? landed : null);
        });
    });
}

async function onRollStop() {
    if (rollUi.busy || rollUi.landing || !rollUi.shown || !rollUi.slotKey) return;
    const slotKey = rollUi.slotKey;
    const hero = rollUi.shown;
    rollUi.busy = true;
    stopRollCycle();
    showRollHero(hero, false);
    rollEl('btn-roll-stop').disabled = true;
    rollEl('btn-roll-auto').disabled = true;

    let landed = null;
    try {
        landed = await rollUi.pickFn(slotKey, hero);
    } catch (e) {
        alert('Não foi possível registrar o sorteio. Verifique sua internet e tente de novo.');
    }
    rollUi.busy = false;

    if (landed) {
        rollUi.taken.add(landed);
        showRollHero(landed, true);
        rollUi.landing = true;
        await rollSleep(ROLL_LAND_MS);
        rollUi.landing = false;
    }
    finishRollLanding();
}

// Sorteia automaticamente as vagas que ainda faltam (atalho, sem roleta)
async function onRollAuto() {
    if (rollUi.busy || rollUi.landing) return;
    rollUi.busy = true;
    stopRollCycle();
    updateRollScreenButtonsDisabled();
    for (const key of rollUi.remainingKeys()) {
        const avail = rollAvailable();
        if (!avail.length) break;
        const hero = avail[secureRandomInt(avail.length)];
        let landed = null;
        try { landed = await rollUi.pickFn(key, hero); } catch (e) { break; }
        if (landed) { rollUi.taken.add(landed); showRollHero(landed, true); await rollSleep(350); }
    }
    rollUi.busy = false;
    finishRollLanding();
}

function updateRollScreenButtonsDisabled() {
    rollEl('btn-roll-stop').disabled = true;
    rollEl('btn-roll-auto').disabled = true;
}

// Depois do destaque do herói: redesenha a tela (ou segue o jogo, se já acabou)
function finishRollLanding() {
    if (rollUi.deferred) {            // a fase mudou enquanto o último herói estava em destaque
        rollUi.deferred = false;
        if (gameState) renderGame();
        return;
    }
    if (rollUi.refresh) rollUi.refresh();
}

// Sorteio local (Sorteio Rápido): um aparelho sorteia o herói de cada jogador, em ordem
function startLocalRoll(ring, slots, onDone) {
    stopRollCycle();
    const picks = {};
    Object.assign(rollUi, {
        rollId: 'local-' + Date.now(), ring, taken: new Set(), busy: false, landing: false, deferred: false,
        pickFn: (key, hero) => { picks[key] = hero; rollUi.taken.add(hero); return Promise.resolve(hero); },
        refresh: () => renderLocalRoll(),
        local: { slots, picks, onDone }
    });
    preloadRollImages(ring);
    showRollHero(null);
    showScreen('screen-roll');
    renderLocalRoll();
}

function renderLocalRoll() {
    const L = rollUi.local;
    if (!L) return;
    const remaining = L.slots.filter(s => !L.picks[s.key]);
    if (!remaining.length) {
        stopRollCycle();
        rollUi.local = null;
        L.onDone(L.picks);
        return;
    }
    rollUi.slotKey = remaining[0].key;
    rollUi.remainingKeys = () => L.slots.filter(s => !L.picks[s.key]).map(s => s.key);
    updateRollScreen({
        subtitle: 'Herói de ' + remaining[0].label + ' (' + (L.slots.length - remaining.length + 1) + ' de ' + L.slots.length + '): toque em "Parar sorteio".',
        chips: L.slots.map(s => ({ label: s.label, hero: L.picks[s.key] || null })),
        waiting: '',
        canStop: true
    });
    syncRollCycle(true);
}

document.getElementById('btn-roll-stop')?.addEventListener('click', onRollStop);
document.getElementById('btn-roll-auto')?.addEventListener('click', onRollAuto);

function generateRoomId() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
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
    stopRollCycle();
    rollUi.local = null;
    const editModal = document.getElementById('match-edit-modal');
    if (editModal) editModal.style.display = 'none';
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
        document.getElementById('room-code-display').innerText = roomId;
    } else {
        header.style.display = 'none';
    }
}

function fillCardContent(div, char) {
    if (char.img) {
        let img = document.createElement('img');
        img.className = 'card-image';
        img.src = char.img;
        img.alt = char.nome;
        img.loading = 'lazy';
        img.decoding = 'async';
        div.appendChild(img);
    }
    let textSpan = document.createElement('span');
    textSpan.innerText = char.nome;
    if (!char.img) textSpan.style.margin = "auto";
    div.appendChild(textSpan);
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
                player.name = newName;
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
    updateQuickTimerDisplay();
});

document.getElementById('btn-finish-bestof3')?.addEventListener('click', () => {
    window.finishBestOf3Early();
});

function goHome() {
    stopCombatTimerDisplay();
    window.stopLiveRoomPresence?.();
    if (roomRef) roomRef.off();
    stopRollCycle();
    rollUi.local = null;
    hideRerollUI();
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
        const otherRoomHeroes = await getActiveRoomHeroNames();
        Object.assign(initialState, buildTeamDraftState(otherRoomHeroes, pendingConfig.heroPool));
    }

    roomRef = db.ref('rooms/' + roomId);
    roomRef.set(initialState).then(() => {
        const link = window.location.origin + window.location.pathname + '?room=' + roomId;
        document.getElementById('room-link-input').value = link;
        document.getElementById('waiting-room-code').innerText = roomId;
        document.getElementById('waiting-boxes').innerText = boxSummaryText(pendingConfig.boxIds, pendingConfig.heroPool);
        updateRoomHeader();
        window.history.replaceState({}, '', link);
        showScreen('screen-waiting-room');
        attachRoomListener();
    });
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
        teamPool: null,   // sorteado na roleta, depois da formação das equipes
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

function tryJoinRoom() {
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

        if (data.mode === 'team') {
            roomRef = ref;
            attachRoomListener();
            return;
        }

        roomRef = ref;

        if (!data.player2Joined) {
            // Vaga livre: entra com o papel que o criador não escolheu.
            const freeRole = (data.creatorRole === 2) ? 1 : 2;
            myRole = freeRole;
            localStorage.setItem('unmatched_role_' + roomId, String(freeRole));

            const updates = Object.assign({ player2Joined: true }, await buildDealUpdates(data));

            roomRef.update(updates).then(() => attachRoomListener());
            return;
        }

        // A sala já tem os 2 jogadores e este dispositivo não tem registro local
        // dessa sala (ex: perdeu a conexão, trocou de navegador/app, limpou o cache).
        // Em vez de bloquear, deixa a pessoa dizer quem ela é para retomar a posição.
        showRejoinChoice(data);
    }).catch(() => {
        showJoinError('Não foi possível conectar. Verifique sua internet.');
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
    navigator.clipboard.writeText(roomId).then(() => {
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
}

function renderGame() {
    updateRoomHeader();
    renderRerollUI();

    const phase = gameState.phase;

    // Roleta de personagens (sorteio por toque em "Parar sorteio")
    if (phase !== 'roll') stopRollCycle();
    if (rollUi.landing && phase !== 'roll') { rollUi.deferred = true; return; }   // deixa o último herói em destaque
    if (phase === 'roll') {
        renderRoll();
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
    const link = window.location.origin + window.location.pathname + '?room=' + roomId;
    document.getElementById('room-link-input').value = link;
    document.getElementById('waiting-room-code').innerText = roomId;

    const list = document.getElementById('waiting-players-list');
    list.innerHTML = '';

    if (gameState.mode === 'team') {
        document.getElementById('waiting-title').innerText = '⚔️ Sala de Equipe ⚔️';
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
        document.getElementById('waiting-title').innerText = '⚔️ Sala Criada! ⚔️';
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

// "Continuar" na tela das equipes: abre a roleta dos 12 heróis (3 para cada jogador).
// A transaction garante que só um clique cria a roleta, mesmo com vários jogadores tocando.
document.getElementById('btn-continue-team')?.addEventListener('click', async () => {
    if (!roomRef || !gameState || gameState.phase !== 'team-assignment') return;
    const rollStart = await startRoomRoll(gameState, 'team', [1, 2, 3, 4, 1, 2, 3, 4, 1, 2, 3, 4], 'team-ban-j4');
    roomRef.transaction(current => {
        if (current === null) return null;
        if (current.phase !== 'team-assignment') return;
        return { ...current, ...rollStart };
    });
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
    cafeRoles.forEach(r => (cafePicks[r] || []).forEach(h => takenNames.add(h.nome)));

    gridEl.innerHTML = '';
    confirmBtn.disabled = cafeTempSelection.length !== required;
    if (counterEl) counterEl.innerText = cafeTempSelection.length + ' / ' + required;

    const cafeAllowed = gameState.heroPool && gameState.heroPool.length ? new Set(gameState.heroPool) : null;
    PERSONAGENS.filter(char => !takenNames.has(char.nome) && (!cafeAllowed || cafeAllowed.has(char.nome))).forEach(char => {
        const div = document.createElement('div');
        const isSelected = cafeTempSelection.some(h => h.nome === char.nome);
        div.className = 'card' + (isSelected ? ' selected' : '');
        fillCardContent(div, char);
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

document.getElementById('btn-confirm-cafe-pick')?.addEventListener('click', () => {
    const required = cafeRequiredCount();
    if (cafeTempSelection.length !== required || !myRole || !roomRef) return;
    const cafeFlags = gameState.cafeComLeite || {};
    const cafeRoles = [1, 2].filter(r => cafeFlags[r - 1]);
    const cafePicks = gameState.cafePicks || {};
    const currentTurnRole = cafeRoles.find(r => (cafePicks[r] || []).length < required);
    if (currentTurnRole !== myRole) return; // não é minha vez ainda
    roomRef.update({ ['cafePicks/' + myRole]: cafeTempSelection }).then(() => {
        cafeTempSelection = [];
    });
});

// Sorteia os heróis dos jogadores NÃO marcados como café com leite
// (excluindo os heróis já escolhidos manualmente, e preferindo evitar os
// que já estão em uso em outras salas abertas) e segue o fluxo normal
// do modo. Protegido por transaction pra rodar uma única vez, mesmo com
// os dois dispositivos percebendo a condição ao mesmo tempo.
async function finalizeCafePickIfNeeded() {
    if (!roomRef) return;
    const otherRoomHeroes = await getActiveRoomHeroNames();

    roomRef.child('cafeResolving').transaction(current => {
        if (current) return; // já está sendo (ou já foi) resolvido
        return true;
    }, (error, committed) => {
        if (error || !committed) return;

        const isB3 = gameState.phase === 'cafe-pick-b3';
        const cafeFlags = gameState.cafeComLeite || {};
        const cafePicks = gameState.cafePicks || {};
        const cafeRoles = [1, 2].filter(r => cafeFlags[r - 1]);
        const normalRoles = [1, 2].filter(r => !cafeFlags[r - 1]);
        const perPlayer = isB3 ? 4 : 2;
        const needed = normalRoles.length * perPlayer;

        const chosenNames = new Set();
        cafeRoles.forEach(r => (cafePicks[r] || []).forEach(h => chosenNames.add(h.nome)));

        // Os já escolhidos pelos café com leite nunca podem sair da roleta (obrigatório);
        // evitar heróis de outras salas é só preferência.
        const updates = {};
        const nextPhase = isB3 ? 'phase1-j1-save' : 'single-pick';
        const slotRoles = normalRoles.flatMap(r => Array(perPlayer).fill(r));

        if (slotRoles.length) {
            const ring = buildRollRing(needed, otherRoomHeroes, Array.from(chosenNames), gameState.heroPool);
            updates.phase = 'roll';
            updates.roll = makeRoll(isB3 ? 'b3' : 'single', slotRoles, nextPhase, ring);
        } else {
            updates.phase = nextPhase;   // todos são café com leite: nada para sortear
        }

        if (isB3) {
            cafeRoles.forEach(r => {
                updates['p' + r + 'Cards'] = cafePicks[r] || [];
            });
        } else {
            cafeRoles.forEach(r => {
                updates['p' + r + 'Pick'] = (cafePicks[r] || [])[0] || null;
            });
            updates.p1Pick = updates.hasOwnProperty('p1Pick') ? updates.p1Pick : (gameState.p1Pick || null);
            updates.p2Pick = updates.hasOwnProperty('p2Pick') ? updates.p2Pick : (gameState.p2Pick || null);
        }

        roomRef.update(updates);
    });
}

// ============================================================
// DRAFT MELHOR DE 3
// ============================================================
function isMyDraftTurn(phase) {
    if (phase.includes('j1')) return myRole === 1;
    if (phase.includes('j2')) return myRole === 2;
    return false;
}

function buildDraftInterface() {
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
        return;
    }

    if (!isMyDraftTurn(gameState.phase)) {
        draftActive.style.display = 'none';
        draftWaiting.style.display = 'block';
        document.getElementById('draft-waiting-text').innerText = 'Aguardando ' + getPlayerDisplayName(gameState.phase.includes('j1') ? 1 : 2) + '...';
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

    const cafeFlags = gameState.cafeComLeite || {};
    const rerollRoles = [1, 2].filter(r => !cafeFlags[r - 1]);
    const cafeRoles = [1, 2].filter(r => cafeFlags[r - 1]);
    const namesOf = r => (gameState['p' + r + 'Cards'] || []).map(c => c.nome);

    const oldNames = rerollRoles.flatMap(namesOf);          // evita repetir o que acabou de sair
    const cafeNames = cafeRoles.flatMap(namesOf);           // nunca pode sair (já escolhidos à mão)
    const needed = rerollRoles.length * 4;

    const otherRoomHeroes = await getActiveRoomHeroNames();
    const ring = buildRollRing(needed, [...otherRoomHeroes, ...oldNames], cafeNames, gameState.heroPool);
    if (ring.length < needed) {
        alert('Não há heróis suficientes para re-sortear.');
        roomRef.child('rerollRequest').update({ status: 'denied' });
        return;
    }

    // Os heróis dos jogadores normais voltam para a roleta; o draft recomeça depois dela
    const updates = {
        phase: 'roll',
        roll: makeRoll('b3', rerollRoles.flatMap(r => [r, r, r, r]), 'phase1-j1-save', ring),
        p1Saved: null, p2Saved: null,
        p1Banned: null, p2Banned: null,
        p1Final: null, p2Final: null,
        rerollRequest: null,
        rerollCount: (gameState.rerollCount || 0) + 1
    };
    roomRef.update(updates);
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

    const draftActive = document.getElementById('draft-active');
    const draftWaiting = document.getElementById('draft-waiting');

    if (myRole !== phaseInfo.actor) {
        draftActive.style.display = 'none';
        draftWaiting.style.display = 'block';
        document.getElementById('draft-waiting-text').innerText = 'Aguardando ' + getPlayerDisplayName(phaseInfo.actor) + ' (' + PLAYER_COLORS[phaseInfo.actor].name + ')...';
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

function renderMapDrawSection(ids, onlyLarge, onDraw) {
    const btn = document.getElementById(ids.btn);
    const resultBox = document.getElementById(ids.result);
    const img = document.getElementById(ids.img);
    const nameEl = document.getElementById(ids.name);
    const rerollBtn = ids.reroll ? document.getElementById(ids.reroll) : null;
    if (!btn) return;

    const map = ids.getMap();
    const used = ids.getUsed ? ids.getUsed() : [];
    if (map) {
        btn.style.display = 'none';
        resultBox.style.display = 'flex';
        img.src = map.img;
        img.alt = map.nome;
        nameEl.innerText = '🗺️ Mapa sorteado: ' + map.nome;
        if (rerollBtn) {
            rerollBtn.style.display = 'inline-flex';
            rerollBtn.onclick = () => onDraw(drawRandomMap(onlyLarge, [map.nome], used));
        }
    } else {
        btn.style.display = 'inline-block';
        resultBox.style.display = 'none';
        if (rerollBtn) rerollBtn.style.display = 'none';
        btn.onclick = () => onDraw(drawRandomMap(onlyLarge, null, used));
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
    return {
        combatTimer: resumeTimer(timer || newTimer()),
        startingPlayer: secureRandomInt(2) + 1
    };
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
    });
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

        if (gameState.p1Score >= 2 || gameState.p2Score >= 2) {
            if (gameState.phase !== 'post-game') {
                const winner = gameState.p1Score >= 2 ? 1 : 2;
                roomRef.update({ phase: 'post-game', winner, winnerTeam: null });
            }
            return;
        }
    }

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
            const field = myRole === 1 ? 'p1CombatChoice' : 'p2CombatChoice';
            roomRef.update({ [field]: tempChoice });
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

    let updates = {
        p1CombatChoice: null,
        p2CombatChoice: null,
        currentMap: null
    };
    let newP1Score = gameState.p1Score || 0;
    let newP2Score = gameState.p2Score || 0;

    const p1HeroName = gameState.p1CombatChoice ? gameState.p1CombatChoice.nome : null;
    const p2HeroName = gameState.p2CombatChoice ? gameState.p2CombatChoice.nome : null;
    recordHeroBattleResult(
        [winnerNum === 1 ? p1HeroName : p2HeroName],
        [winnerNum === 1 ? p2HeroName : p1HeroName]
    );

    const priorLogs = gameState.combatLogs || [];
    const roundLog = {
        round: priorLogs.length + 1,
        p1Hero: p1HeroName || '?',
        p2Hero: p2HeroName || '?',
        winnerName: getPlayerDisplayName(winnerNum),
        durationMs: elapsed,
        mapName
    };
    const combatLogs = [...priorLogs, roundLog];
    updates.combatLogs = combatLogs;

    if (winnerNum === 1) {
        newP1Score += 1;
        updates.p1Score = newP1Score;
        updates.p1Used = [...(gameState.p1Used || []), gameState.p1CombatChoice];
    } else {
        newP2Score += 1;
        updates.p2Score = newP2Score;
        updates.p2Used = [...(gameState.p2Used || []), gameState.p2CombatChoice];
    }

    if (newP1Score >= 2 || newP2Score >= 2) {
        updates.phase = 'post-game';
        updates.winner = newP1Score >= 2 ? 1 : 2;
        updates.winnerTeam = null;
        updates.finalWinnerHero = winnerNum === 1 ? gameState.p1CombatChoice : gameState.p2CombatChoice;
        updates.finalLoserHero = winnerNum === 1 ? gameState.p2CombatChoice : gameState.p1CombatChoice;
        updates.matchDurationMs = combatLogs.reduce((sum, c) => sum + (c.durationMs || 0), 0);
        updates.combatTimer = null;
    } else {
        // Novo timer independente para o próximo combate da melhor de 3
        updates.combatTimer = newTimer();
    }

    if (updates.phase === 'post-game') finishRoomMatch(updates);
    else roomRef.update(updates);
};

// Encerra uma "Melhor de 3" antes dos 3 combates (ex: um jogador precisa
// sair, ou os dois concordam em não jogar o combate decisivo). O placar
// atual decide tudo, sem perguntar quem deve vencer: quem estiver na
// frente vence; se estiver empatado (0x0 ou 1x1), a série termina em
// EMPATE. Não conta vitória/derrota extra nas estatísticas — só fecha a
// série com o que já foi jogado até aqui.
window.finishBestOf3Early = function() {
    if (!gameState || gameState.mode !== 'bestof3' || !roomRef) return;

    const p1s = gameState.p1Score || 0;
    const p2s = gameState.p2Score || 0;

    const p1Used = gameState.p1Used || [];
    const p2Used = gameState.p2Used || [];
    const p1LastHero = gameState.p1CombatChoice || p1Used[p1Used.length - 1] || null;
    const p2LastHero = gameState.p2CombatChoice || p2Used[p2Used.length - 1] || null;
    const combatLogs = gameState.combatLogs || [];
    const durationMs = combatLogs.reduce((sum, c) => sum + (c.durationMs || 0), 0);

    if (p1s === p2s) {
        const ok = window.confirm('Finalizar a Melhor de 3 agora? Placar ' + p1s + ' x ' + p2s + ' — vai terminar em EMPATE.');
        if (!ok) return;

        finishRoomMatch({
            winner: null,
            winnerTeam: null,
            isDraw: true,
            finalWinnerHero: null,
            finalLoserHero: null,
            finalP1Hero: p1LastHero,
            finalP2Hero: p2LastHero,
            matchDurationMs: durationMs,
            combatTimer: null,
            p1CombatChoice: null,
            p2CombatChoice: null
        });
        return;
    }

    const winnerNum = p1s > p2s ? 1 : 2;
    const winnerName = getPlayerDisplayName(winnerNum);
    const ok = window.confirm('Finalizar a Melhor de 3 agora?\n\nPlacar: ' + p1s + ' x ' + p2s + '\nVencedor: ' + winnerName);
    if (!ok) return;

    const winnerHero = winnerNum === 1 ? p1LastHero : p2LastHero;
    const loserHero = winnerNum === 1 ? p2LastHero : p1LastHero;

    finishRoomMatch({
        winner: winnerNum,
        winnerTeam: null,
        isDraw: false,
        finalWinnerHero: winnerHero,
        finalLoserHero: loserHero,
        finalP1Hero: null,
        finalP2Hero: null,
        matchDurationMs: durationMs,
        combatTimer: null,
        p1CombatChoice: null,
        p2CombatChoice: null
    });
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
        const p1Won = combat ? combat.winnerName === getPlayerDisplayName(1) : (!gameState.isDraw && winner === 1);
        const p2Won = combat ? combat.winnerName === getPlayerDisplayName(2) : (!gameState.isDraw && winner === 2);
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
function updateAddMatchModeUI() {
    const mode = document.querySelector('input[name="add-match-mode"]:checked')?.value || '1v1';
    document.getElementById('add-match-1v1-fields').style.display = (mode === '1v1') ? 'block' : 'none';
    document.getElementById('add-match-2v2-fields').style.display = (mode === '2v2') ? 'block' : 'none';
}

function openAddMatchScreen() {
    const datalist = document.getElementById('add-match-heroes-datalist');
    if (datalist && datalist.children.length === 0) {
        PERSONAGENS.forEach(h => {
            const opt = document.createElement('option');
            opt.value = h.nome;
            datalist.appendChild(opt);
        });
    }

    ['add-match-p1-name', 'add-match-p1-hero', 'add-match-p2-name', 'add-match-p2-hero',
     'add-match-a1-name', 'add-match-a1-hero', 'add-match-a2-name', 'add-match-a2-hero',
     'add-match-b1-name', 'add-match-b1-hero', 'add-match-b2-name', 'add-match-b2-hero'
    ].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.value = '';
        if (el.dataset.playerAutocomplete === 'true') updatePlayerNameGhost(el);
    });

    document.querySelector('input[name="add-match-mode"][value="1v1"]').checked = true;
    updateAddMatchModeUI();
}

// Acha o herói pelo nome digitado (via datalist). Aceita correspondência
// exata (ignorando maiúsculas/espaços) — se não encontrar, retorna null.
function findHeroByName(typedName) {
    const clean = (typedName || '').trim().toLowerCase();
    if (!clean) return null;
    return PERSONAGENS.find(h => h.nome.trim().toLowerCase() === clean) || null;
}

function submitAddMatch() {
    const mode = document.querySelector('input[name="add-match-mode"]:checked')?.value || '1v1';

    if (mode === '1v1') {
        const p1Name = document.getElementById('add-match-p1-name').value.trim() || 'Jogador 1';
        const p2Name = document.getElementById('add-match-p2-name').value.trim() || 'Jogador 2';
        const p1Hero = findHeroByName(document.getElementById('add-match-p1-hero').value);
        const p2Hero = findHeroByName(document.getElementById('add-match-p2-hero').value);
        const winnerVal = document.getElementById('add-match-1v1-winner').value;

        if (!p1Hero || !p2Hero) {
            alert('Escolha os heróis dos 2 jogadores a partir da lista sugerida.');
            return;
        }

        const isDraw = winnerVal === 'draw';
        const p1 = { name: p1Name, hero: p1Hero.nome, colorClass: PLAYER_COLORS[1].class, won: winnerVal === '1' };
        const p2 = { name: p2Name, hero: p2Hero.nome, colorClass: PLAYER_COLORS[2].class, won: winnerVal === '2' };
        if (isDraw) p1.note = 'Empate';
        const participants = [p1, p2];
        const combats = [{
            round: 1,
            p1Hero: p1Hero.nome,
            p2Hero: p2Hero.nome,
            winnerName: isDraw ? null : (winnerVal === '1' ? p1Name : p2Name)
        }];

        db.ref('posts').push({
            participants,
            mode: 'manual-1v1',
            combats,
            durationMs: null,
            timestamp: Date.now()
        });

        if (!isDraw) {
            const winnerHero = winnerVal === '1' ? p1Hero.nome : p2Hero.nome;
            const loserHero = winnerVal === '1' ? p2Hero.nome : p1Hero.nome;
            recordHeroBattleResult([winnerHero], [loserHero]);
        }
    } else {
        const a1Name = document.getElementById('add-match-a1-name').value.trim() || 'Jogador 1';
        const a2Name = document.getElementById('add-match-a2-name').value.trim() || 'Jogador 2';
        const b1Name = document.getElementById('add-match-b1-name').value.trim() || 'Jogador 3';
        const b2Name = document.getElementById('add-match-b2-name').value.trim() || 'Jogador 4';
        const a1Hero = findHeroByName(document.getElementById('add-match-a1-hero').value);
        const a2Hero = findHeroByName(document.getElementById('add-match-a2-hero').value);
        const b1Hero = findHeroByName(document.getElementById('add-match-b1-hero').value);
        const b2Hero = findHeroByName(document.getElementById('add-match-b2-hero').value);
        const winnerVal = document.getElementById('add-match-2v2-winner').value;

        if (!a1Hero || !a2Hero || !b1Hero || !b2Hero) {
            alert('Escolha os heróis dos 4 jogadores a partir da lista sugerida.');
            return;
        }

        const isDraw = winnerVal === 'draw';
        const teamAHeroes = [a1Hero.nome, a2Hero.nome];
        const teamBHeroes = [b1Hero.nome, b2Hero.nome];

        const participants = [
            { name: a1Name, hero: a1Hero.nome, colorClass: PLAYER_COLORS[1].class, won: winnerVal === 'A', note: 'Equipe A' + (isDraw ? ' (Empate)' : '') },
            { name: b1Name, hero: b1Hero.nome, colorClass: PLAYER_COLORS[2].class, won: winnerVal === 'B', note: 'Equipe B' + (isDraw ? ' (Empate)' : '') },
            { name: a2Name, hero: a2Hero.nome, colorClass: PLAYER_COLORS[3].class, won: winnerVal === 'A', note: 'Equipe A' + (isDraw ? ' (Empate)' : '') },
            { name: b2Name, hero: b2Hero.nome, colorClass: PLAYER_COLORS[4].class, won: winnerVal === 'B', note: 'Equipe B' + (isDraw ? ' (Empate)' : '') }
        ];
        const combats = [{
            round: 1,
            p1Hero: teamAHeroes.join(' & '),
            p2Hero: teamBHeroes.join(' & '),
            winnerName: isDraw ? null : ('Equipe ' + winnerVal)
        }];

        db.ref('posts').push({
            participants,
            mode: 'manual-team',
            combats,
            durationMs: null,
            timestamp: Date.now()
        });

        if (!isDraw) {
            recordHeroBattleResult(
                winnerVal === 'A' ? teamAHeroes : teamBHeroes,
                winnerVal === 'A' ? teamBHeroes : teamAHeroes
            );
        }
    }

    alert('Partida registrada! Ela já aparece no feed e nas estatísticas dos heróis.');
    showScreen('screen-tools');
}

let feedRef = null;
let playerRankHiddenRef = null;
let playerRankingHiddenNames = new Set();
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

function attachFeedListener() {
    if (!feedRef) {
        feedRef = db.ref('posts');
        feedRef.on('value', snapshot => {
            allPostsData = snapshot.val() || {};
            refreshPlayerNameSuggestions();
            renderFeed(allPostsData);
            if (document.getElementById('screen-player-rank')?.style.display === 'block') renderPlayerRanking();
            if (document.getElementById('screen-player-h2h')?.style.display === 'block') refreshPlayerH2H();
        });
    }
    if (!playerRankHiddenRef) {
        playerRankHiddenRef = db.ref('playerRankingHidden');
        playerRankHiddenRef.on('value', snapshot => {
            playerRankingHiddenNames = new Set(
                Object.values(snapshot.val() || {}).filter(name => typeof name === 'string').map(name => name.trim())
            );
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
    Object.values(posts || {}).filter(post => post && !post.hidden).forEach(post => {
        const participants = post.participants || [];
        if (!participants.length) return;
        const hasWinner = participants.some(p => p && p.won);
        const isDraw = !hasWinner && (participants.some(p => /empate/i.test(p.note || '')) || /empate/i.test(participants[0]?.note || ''));
        participants.forEach(p => {
            if (!p || !String(p.name || '').trim()) return;
            const name = String(p.name).trim();
            if (playerRankingHiddenNames.has(name)) return;
            const row = stats.get(name) || { name, wins: 0, losses: 0, draws: 0, games: 0 };
            row.games++;
            if (isDraw) row.draws++;
            else if (p.won) row.wins++;
            else row.losses++;
            stats.set(name, row);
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
    if (mergeButton) mergeButton.disabled = selected.length < 2 || !canonicalInput?.value.trim();
    if (hideButton) hideButton.disabled = selected.length < 1;
    if (canonicalInput && !canonicalInput.value.trim() && selected.length) canonicalInput.value = selected[0];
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
                await db.ref("playerRankingHidden/" + heroKey(name)).remove();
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

function getPlayerProfileData(playerName) {
    const wantedName = normalizePlayerProfileName(playerName);
    const characterStats = new Map();
    const matches = [];

    const recordCharacter = (heroName, won) => {
        const name = String(heroName || "").trim();
        if (!name || name === "?") return;
        const row = characterStats.get(name) || { name, plays: 0, wins: 0 };
        row.plays++;
        if (won) row.wins++;
        characterStats.set(name, row);
    };

    Object.entries(allPostsData || {}).forEach(([postId, post]) => {
        if (!post || post.hidden) return;
        const participants = playerPostParticipants(post);
        const playerIndex = participants.findIndex(participant =>
            normalizePlayerProfileName(participant?.name) === wantedName
        );
        if (playerIndex < 0) return;

        const participant = participants[playerIndex];
        const combats = playerPostCombats(post);
        let combatHeroCount = 0;
        combats.forEach(combat => {
            const hero = playerIndex === 0 ? combat?.p1Hero : (playerIndex === 1 ? combat?.p2Hero : null);
            if (!hero || String(hero).trim() === "?") return;
            const winner = normalizePlayerProfileName(combat?.winnerName);
            const wonCombat = winner ? winner === wantedName : post.mode !== "bestof3" && !!participant.won;
            recordCharacter(hero, wonCombat);
            combatHeroCount++;
        });
        if (!combatHeroCount) recordCharacter(participant.hero, !!participant.won);

        matches.push({ postId, post, participant, participants, playerIndex, combats });
    });

    matches.sort((a, b) => (Number(b.post.timestamp) || 0) - (Number(a.post.timestamp) || 0));
    const characters = [...characterStats.values()].sort((a, b) =>
        b.plays - a.plays || b.wins - a.wins || a.name.localeCompare(b.name, "pt-BR")
    );
    const bestCharacter = [...characterStats.values()].sort((a, b) =>
        b.wins - a.wins || b.plays - a.plays || a.name.localeCompare(b.name, "pt-BR")
    )[0] || null;
    return { matches, characters, mostUsed: characters[0] || null, bestCharacter };
}

function createPlayerProfilePanel(playerName) {
    const data = getPlayerProfileData(playerName);
    const panel = document.createElement("section");
    panel.className = "player-detail-panel";
    panel.setAttribute("aria-label", "Partidas e personagens de " + playerName);

    const summary = document.createElement("div");
    summary.className = "player-detail-summary";
    const heading = document.createElement("h3");
    heading.textContent = "Perfil de " + playerName;
    const count = document.createElement("span");
    count.textContent = data.matches.length + (data.matches.length === 1 ? " partida registrada" : " partidas registradas");
    summary.append(heading, count);
    panel.appendChild(summary);

    const stats = document.createElement("div");
    stats.className = "player-detail-stats";
    const createStat = (label, character, extra) => {
        const card = document.createElement("div");
        card.className = "player-detail-stat";
        const title = document.createElement("span");
        title.textContent = label;
        const art = document.createElement("div");
        art.className = "player-detail-hero-art";
        art.setAttribute("aria-hidden", "true");
        if (character && label === "Mais vitórias com") {
            const flames = document.createElement("span");
            flames.className = "player-detail-hero-flames";
            flames.setAttribute("aria-hidden", "true");
            art.appendChild(flames);
        }
        const hero = character && PERSONAGENS.find(item =>
            normalizePlayerProfileName(item.nome) === normalizePlayerProfileName(character.name)
        );
        if (hero?.img) {
            const image = document.createElement("img");
            image.src = hero.img;
            image.alt = "";
            image.loading = "lazy";
            image.decoding = "async";
            art.appendChild(image);
        } else {
            const fallback = document.createElement("span");
            fallback.className = "player-detail-hero-fallback";
            fallback.textContent = character ? character.name : "🎴";
            art.appendChild(fallback);
        }
        const value = document.createElement("strong");
        value.textContent = character ? character.name : "Sem dados";
        const detail = document.createElement("small");
        detail.textContent = character
            ? extra(character)
            : "Os personagens aparecerão nas próximas partidas.";
        card.append(title, art, value, detail);
        return card;
    };
    stats.append(
        createStat("Personagem mais usado", data.mostUsed, character =>
            character.plays + (character.plays === 1 ? " partida" : " partidas")
        ),
        createStat("Mais vitórias com", data.bestCharacter, character =>
            character.wins + (character.wins === 1 ? " vitória" : " vitórias") + " · " + character.plays + " usos"
        )
    );
    panel.appendChild(stats);

    const matchesHeading = document.createElement("h4");
    matchesHeading.className = "player-detail-match-heading";
    matchesHeading.textContent = "Partidas no site";
    panel.appendChild(matchesHeading);

    const matchList = document.createElement("div");
    matchList.className = "player-detail-matches";
    const visibleMatches = data.matches.slice(0, playerDetailMatchLimit);
    visibleMatches.forEach(({ post, participant, participants, playerIndex, combats }) => {
        const card = document.createElement("article");
        card.className = "player-detail-match";
        const title = document.createElement("strong");
        const hasWinner = participants.some(player => player?.won);
        const isDraw = !hasWinner && participants.some(player => /empate/i.test(player?.note || ""));
        const result = participant.won ? "Vitória" : (isDraw ? "Empate" : "Derrota");
        const opponents = participants
            .filter((player, index) => index !== playerIndex && player?.name)
            .map(player => player.name);
        title.textContent = result + (opponents.length ? " · vs " + opponents.join(", ") : "");
        const meta = document.createElement("div");
        meta.className = "player-detail-match-meta";
        const date = post.timestamp ? formatTimestamp(post.timestamp) : "Data não informada";
        const durationMs = Number(post.durationMs) || combats.reduce((sum, combat) => sum + (Number(combat?.durationMs) || 0), 0);
        const mapNames = [...new Set(combats.map(combat => String(combat?.mapName || "").trim()).filter(Boolean))];
        const metaParts = [date];
        if (durationMs > 0) metaParts.push(formatDuration(durationMs));
        if (mapNames.length) metaParts.push(mapNames.join(", "));
        meta.textContent = metaParts.join(" · ");

        const roundLines = combats.map((combat, index) => {
            const hero = playerIndex === 0 ? combat?.p1Hero : (playerIndex === 1 ? combat?.p2Hero : null);
            const opponentHero = playerIndex === 0 ? combat?.p2Hero : (playerIndex === 1 ? combat?.p1Hero : null);
            if (!hero && !opponentHero) return "";
            const round = combat?.round || index + 1;
            const winner = normalizePlayerProfileName(combat?.winnerName);
            let line = "Combate " + round + ": " + (hero || participant.hero || "?");
            if (opponentHero) line += " vs " + opponentHero;
            if (winner) line += winner === normalizePlayerProfileName(participant.name) ? " · venceu" : " · perdeu";
            return line;
        }).filter(Boolean);
        if (!roundLines.length) {
            const ownHero = participant.hero || "?";
            const opponentHeroes = participants
                .filter((player, index) => index !== playerIndex)
                .map(player => player?.hero)
                .filter(hero => hero && hero !== "?");
            roundLines.push(ownHero + (opponentHeroes.length ? " vs " + opponentHeroes.join(", ") : ""));
        }

        const matchup = document.createElement("div");
        matchup.className = "player-detail-match-heroes";
        matchup.textContent = roundLines.join("  |  ");
        card.append(title, meta, matchup);
        matchList.appendChild(card);
    });
    if (!data.matches.length) {
        const empty = document.createElement("p");
        empty.className = "player-detail-empty";
        empty.textContent = "Nenhuma partida registrada para este jogador.";
        matchList.appendChild(empty);
    }
    panel.appendChild(matchList);

    if (data.matches.length > visibleMatches.length) {
        const more = document.createElement("button");
        more.type = "button";
        more.className = "player-detail-more";
        more.textContent = "Mostrar mais partidas";
        more.addEventListener("click", () => {
            playerDetailMatchLimit += 10;
            renderPlayerRanking();
        });
        panel.appendChild(more);
    }
    return panel;
}

function renderPlayerRanking() {
    const list = document.getElementById("player-rank-list");
    if (!list) return;
    const q = (document.getElementById("player-rank-filter")?.value || "").trim().toLocaleLowerCase();
    const rows = computePlayerRanking(allPostsData).filter(r => !q || r.name.toLocaleLowerCase().includes(q));
    const medals = { 1: "🥇", 2: "🥈", 3: "🥉" };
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
    Object.values(allPostsData || {}).forEach(post => {
        if (!post || post.hidden) return;
        const parts = playerPostParticipants(post).filter(p => p && String(p.name || '').trim());
        const pa = parts.find(p => String(p.name).trim() === nameA);
        const pb = parts.find(p => String(p.name).trim() === nameB);
        if (!pa || !pb) return;
        const hasWinner = parts.some(p => p.won);
        const isDraw = !hasWinner && parts.some(p => /empate/i.test(p.note || ''));
        let result = null;
        if (isDraw) { draws++; result = 'draw'; }
        else if (pa.won && !pb.won) { winsA++; result = 'a'; }
        else if (pb.won && !pa.won) { winsB++; result = 'b'; }
        else return;   // na mesma equipe (ou sem vencedor): não é confronto direto
        recent.push({ ts: Number(post.timestamp) || 0, result, mode: post.mode, heroA: pa.hero, heroB: pb.hero });
    });
    recent.sort((x, y) => y.ts - x.ts);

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
            li.textContent = formatAuditDate(m.ts) + ' · ' + who + heroes;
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
    const sourceNames = [...playerMergeSelectedNames];
    const canonicalInput = document.getElementById("player-merge-canonical");
    const canonicalName = (canonicalInput?.value || "").trim().replace(/\s+/g, " ");
    if (sourceNames.length < 2) {
        alert("Selecione pelo menos dois nomes para mesclar.");
        return;
    }
    if (!canonicalName) {
        alert("Digite o nome que deve permanecer.");
        canonicalInput?.focus();
        return;
    }

    const selectedNames = new Set(sourceNames);
    const updates = {};
    const affectedPosts = new Set();
    Object.entries(allPostsData || {}).forEach(([postId, post]) => {
        if (!post) return;
        Object.entries(post.participants || {}).forEach(([participantIndex, participant]) => {
            if (!participant || !selectedNames.has(String(participant.name || "").trim())) return;
            if (participant.name !== canonicalName) {
                updates["posts/" + postId + "/participants/" + participantIndex + "/name"] = canonicalName;
                affectedPosts.add(postId);
            }
        });
        Object.entries(post.combats || {}).forEach(([combatIndex, combat]) => {
            const winnerName = String(combat?.winnerName || "").trim();
            if (!combat || !selectedNames.has(winnerName) || combat.winnerName === canonicalName) return;
            updates["posts/" + postId + "/combats/" + combatIndex + "/winnerName"] = canonicalName;
            affectedPosts.add(postId);
        });
    });

    if (!Object.keys(updates).length) {
        alert("As partidas ja estao usando esse nome. Nada foi alterado.");
        return;
    }
    const message = "Mesclar " + sourceNames.join(", ") + " como \"" + canonicalName + "\" em " + affectedPosts.size + " partida(s)?\n\nEssa alteracao atualiza os nomes nas partidas e muda o ranking.";
    if (!window.confirm(message)) return;

    const applyButton = document.getElementById("btn-player-merge-apply");
    applyButton.disabled = true;
    try {
        await db.ref().update(updates);
        playerMergeSelectedNames.clear();
        canonicalInput.value = "";
        alert("Nomes mesclados. O ranking sera atualizado com as partidas registradas.");
        renderPlayerRanking();
        updatePlayerMergeSelectionCount();
    } catch (error) {
        alert("Nao foi possivel mesclar os nomes. Nenhuma partida foi atualizada. " + (error?.message || ""));
    } finally {
        updatePlayerMergeSelectionCount();
    }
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
    const b64 = btoa(unescape(encodeURIComponent(name)));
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
    const hero = PERSONAGENS.find(p => p.nome.toLowerCase() === heroName.trim().toLowerCase());
    const summaryEl = document.getElementById('hero-stats-summary');
    const resultsEl = document.getElementById('hero-stats-results');
    const loadingEl = document.getElementById('hero-stats-loading');

    const matchesBtn = document.getElementById('btn-hero-matches');
    if (!hero) {
        summaryEl.style.display = 'none';
        matchesBtn.style.display = 'none';
        resultsEl.innerHTML = '';
        return;
    }

    currentHeroName = hero.nome;
    matchesBtn.style.display = 'block';
    resultsEl.innerHTML = '';
    summaryEl.style.display = 'none';
    loadingEl.style.display = 'block';

    await ensureHeroStatsCache(false);
    loadingEl.style.display = 'none';

    const heroKeyX = heroKey(hero.nome);
    const heroNode = (heroStatsCache && heroStatsCache[heroKeyX]) || {};
    const overallWins = heroNode.wins || 0;
    const overallLosses = heroNode.losses || 0;
    const overallTotal = overallWins + overallLosses;
    const overallPct = overallTotal === 0 ? null : Math.round((overallWins / overallTotal) * 100);

    summaryEl.style.display = 'flex';
    summaryEl.className = 'hero-stats-summary-card';
    summaryEl.innerHTML = '';
    if (hero.img) {
        const img = document.createElement('img');
        img.src = hero.img;
        img.alt = hero.nome;
        summaryEl.appendChild(img);
    }
    const textWrap = document.createElement('div');
    const nameEl = document.createElement('div');
    nameEl.className = 'hero-stats-summary-name';
    nameEl.innerText = hero.nome;
    textWrap.appendChild(nameEl);
    const recordEl = document.createElement('div');
    recordEl.className = 'hero-stats-summary-record';
    recordEl.innerText = overallTotal === 0
        ? 'Ainda sem partidas registradas'
        : overallWins + ' vitórias, ' + overallLosses + ' derrotas no total (' + overallPct + '% de vitória geral)';
    textWrap.appendChild(recordEl);
    const rankRow = heroRankRows && heroRankRows.find(r => r.hero.nome === hero.nome);
    if (rankRow && rankRow.games > 0) {
        const rk = document.createElement('div');
        rk.className = 'hero-stats-summary-record';
        rk.innerText = '🏅 #' + rankRow.rank + ' no ranking';
        textWrap.appendChild(rk);
    }
    summaryEl.appendChild(textWrap);

    const matchups = computeHeroMatchups(hero.nome);

    const order = ['favoured', 'slightly-favoured', 'balanced', 'slightly-losing', 'losing', 'nightmare', 'unknown'];
    const grouped = {};
    order.forEach(k => grouped[k] = []);
    matchups.forEach(m => grouped[m.bucket.key].push(m));

    // Dentro de cada categoria, mostra primeiro quem tem mais jogos (mais confiável)
    order.forEach(k => grouped[k].sort((a, b) => b.total - a.total));

    resultsEl.innerHTML = '';
    order.forEach(key => {
        const items = grouped[key];
        if (items.length === 0) return;

        const section = document.createElement('div');
        section.className = 'hero-stat-section ' + key;

        const label = document.createElement('span');
        label.className = 'hero-stat-section-label';
        label.innerText = items[0].bucket.label;
        section.appendChild(label);

        const grid = document.createElement('div');
        grid.className = 'hero-stat-grid';

        items.forEach(m => {
            const card = document.createElement('div');
            card.className = 'hero-stat-card';
            card.onclick = () => openHeroDetail(m.hero.nome);

            if (m.hero.img) {
                const img = document.createElement('img');
                img.src = m.hero.img;
                img.alt = m.hero.nome;
                card.appendChild(img);
            }

            const nameTag = document.createElement('div');
            nameTag.className = 'hero-stat-card-name';
            nameTag.innerText = m.hero.nome;
            card.appendChild(nameTag);

            const recordTag = document.createElement('div');
            recordTag.className = 'hero-stat-card-record';
            recordTag.innerText = m.total + ' jogo' + (m.total === 1 ? '' : 's');
            card.appendChild(recordTag);

            const pctTag = document.createElement('div');
            pctTag.className = 'hero-stat-card-pct';
            pctTag.innerText = m.pct + '%';
            card.appendChild(pctTag);

            grid.appendChild(card);
        });

        section.appendChild(grid);
        resultsEl.appendChild(section);
    });
}

// Abre a tela de um herói. Cada herói aberto vira uma entrada no histórico, então
// Ranking > A > B > C volta na ordem certa: C > B > A > Ranking > início.
function openHeroDetail(heroName) {
    const top = navStack[navStack.length - 1];
    const current = window.history.state && window.history.state.hero;
    if (top === 'screen-hero-stats' && current === heroName) return;   // já está nele

    suppressHistoryPush = true;
    showScreen('screen-hero-stats');
    suppressHistoryPush = false;
    document.getElementById('hero-stats-summary').style.display = 'none';
    document.getElementById('btn-hero-matches').style.display = 'none';
    document.getElementById('hero-stats-results').innerHTML = '';
    ensureHeroStatsCache(false); // já começa a baixar em segundo plano

    navStack.push('screen-hero-stats');
    window.history.pushState({ appScreen: 'screen-hero-stats', navIndex: navStack.length - 1, hero: heroName }, '', window.location.href);
    window.scrollTo(0, 0);
    renderHeroStatsResults(heroName);
    updateHeroBackButton();
}

// Quantos heróis seguidos há no topo da pilha (Ranking > A > B => 2)
function heroStackDepth() {
    let depth = 0;
    for (let i = navStack.length - 1; i >= 0 && navStack[i] === 'screen-hero-stats'; i--) depth++;
    return depth;
}

function updateHeroBackButton() {
    const btn = document.getElementById('btn-hero-stats-back');
    if (btn) btn.innerText = heroStackDepth() > 1 ? '← Voltar' : '← Voltar ao Ranking';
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

document.getElementById('btn-hero-matches')?.addEventListener('click', () => { if (currentHeroName) openHeroMatches(currentHeroName); });
document.getElementById('btn-hero-matches-back')?.addEventListener('click', () => window.history.back());

// ============================================================
// EDITAR / EXCLUIR PARTIDA (botão ✏️ na lista de partidas do herói)
// ============================================================
// Exige a senha do administrador (pedida uma vez por visita). Ao salvar ou
// excluir, o post é atualizado no Firebase e as estatísticas são corrigidas na
// hora: o que a partida antiga contava é desfeito e o que a nova conta é somado,
// então o Ranking, as porcentagens e os confrontos já saem certos.
// Partidas de 1x1 podem ser editadas por inteiro (jogadores, heróis, vencedor,
// data). Melhor de 3, equipes e todos contra todos permitem mudar a data ou excluir.
const ADMIN_PASSWORD = 'bolas';
let adminUnlocked = false;
let matchEditCtx = null;

function ensureAdmin() {
    if (adminUnlocked) return true;
    const pass = window.prompt('Digite a senha do administrador:');
    if (pass === null) return false;
    if (pass !== ADMIN_PASSWORD) { alert('Senha incorreta. Nada foi alterado.'); return false; }
    adminUnlocked = true;
    return true;
}

// Soma/subtrai da tabela de estatísticas a diferença entre a partida antiga e a nova
// (oldPost = null: partida nova; newPost = null: partida excluída).
async function applyStatsDelta(oldPost, newPost) {
    const before = oldPost ? aggregateHeroStatsFromPosts({ x: oldPost }).agg : {};
    const after = newPost ? aggregateHeroStatsFromPosts({ x: newPost }).agg : {};
    const deltas = {};
    new Set([...Object.keys(before), ...Object.keys(after)]).forEach(name => {
        const a = before[name] || { wins: 0, losses: 0, vs: {} };
        const b = after[name] || { wins: 0, losses: 0, vs: {} };
        const d = { wins: b.wins - a.wins, losses: b.losses - a.losses, vs: {} };
        new Set([...Object.keys(a.vs), ...Object.keys(b.vs)]).forEach(opp => {
            const av = a.vs[opp] || { wins: 0, losses: 0 };
            const bv = b.vs[opp] || { wins: 0, losses: 0 };
            if (bv.wins !== av.wins || bv.losses !== av.losses) d.vs[opp] = { wins: bv.wins - av.wins, losses: bv.losses - av.losses };
        });
        if (d.wins || d.losses || Object.keys(d.vs).length) deltas[name] = d;
    });
    if (!Object.keys(deltas).length) return;

    await db.ref('heroStats').transaction(cur => {
        cur = cur || {};
        Object.entries(deltas).forEach(([name, d]) => {
            const key = heroKey(name);
            const node = cur[key] || { name, wins: 0, losses: 0 };
            node.name = name;
            node.wins = Math.max(0, (node.wins || 0) + d.wins);
            node.losses = Math.max(0, (node.losses || 0) + d.losses);
            Object.entries(d.vs).forEach(([opp, v]) => {
                const vkey = heroKey(opp);
                node.vs = node.vs || {};
                const vn = node.vs[vkey] || { name: opp, wins: 0, losses: 0 };
                vn.name = opp;
                vn.wins = Math.max(0, (vn.wins || 0) + v.wins);
                vn.losses = Math.max(0, (vn.losses || 0) + v.losses);
                node.vs[vkey] = vn;
            });
            cur[key] = node;
        });
        return cur;
    });
}

// Descarta os dados em memória para que Ranking, herói e partidas sejam relidos
function refreshAfterMatchChange() {
    heroStatsCache = null;
    heroRankRows = null;
    heroMatchLogs = null;
}

function toLocalInputValue(ts) {
    const d = new Date(ts || Date.now());
    const pad = n => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
}

function fillHeroSelect(select, current) {
    select.innerHTML = '';
    const blank = document.createElement('option');
    blank.value = '';
    blank.innerText = 'Escolha o herói...';
    select.appendChild(blank);
    const names = PERSONAGENS.map(p => p.nome);
    if (current && !names.includes(current)) {   // nome antigo que não existe mais na lista
        const old = document.createElement('option');
        old.value = current;
        old.innerText = current + ' (nome antigo)';
        select.appendChild(old);
    }
    PERSONAGENS.slice().sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')).forEach(p => {
        const o = document.createElement('option');
        o.value = p.nome;
        o.innerText = p.nome;
        select.appendChild(o);
    });
    select.value = current || '';
}

async function openMatchEdit(postId) {
    if (!ensureAdmin()) return;
    let post;
    try {
        post = (await db.ref('posts/' + postId).once('value')).val();
    } catch (e) {
        alert('Não foi possível abrir a partida. Verifique sua internet.');
        return;
    }
    if (!post) {
        alert('Essa partida não existe mais.');
        refreshAfterMatchChange();
        if (currentHeroName) renderHeroMatches(currentHeroName);
        return;
    }

    const parts = post.participants || [];
    const combat = (post.combats || [])[0] || null;
    const fullEdit = post.mode !== 'bestof3' && parts.length <= 2 && (post.combats || []).length <= 1;
    matchEditCtx = { postId, old: post, fullEdit };

    document.getElementById('me-date').value = toLocalInputValue(post.timestamp);
    document.getElementById('me-fields').style.display = fullEdit ? 'block' : 'none';
    document.getElementById('match-edit-note').innerText = fullEdit
        ? 'Complete ou corrija os dados da partida.'
        : 'Esta partida é de Melhor de 3, equipes ou todos contra todos: aqui dá para mudar a data ou excluir a partida inteira.';

    if (fullEdit) {
        const p1 = parts[0] || {}, p2 = parts[1] || {};
        document.getElementById('me-name1').value = p1.name || '';
        document.getElementById('me-name2').value = p2.name || '';
        updatePlayerNameGhost(document.getElementById('me-name1'));
        updatePlayerNameGhost(document.getElementById('me-name2'));
        fillHeroSelect(document.getElementById('me-hero1'), p1.hero || (combat && combat.p1Hero) || '');
        fillHeroSelect(document.getElementById('me-hero2'), p2.hero || (combat && combat.p2Hero) || '');
        const isDraw = !parts.some(p => p && p.won) && parts.some(p => p && p.note && /empate/i.test(p.note));
        const winner = p1.won ? '1' : (p2.won ? '2' : (isDraw ? '0' : ''));
        document.querySelectorAll('input[name="me-winner"]').forEach(r => { r.checked = r.value === winner; });
    }
    document.getElementById('match-edit-modal').style.display = 'flex';
}

function closeMatchEdit() {
    document.getElementById('match-edit-modal').style.display = 'none';
    matchEditCtx = null;
}

async function saveMatchEdit() {
    if (!matchEditCtx) return;
    const { postId, old, fullEdit } = matchEditCtx;
    const dateVal = document.getElementById('me-date').value;
    const ts = dateVal ? new Date(dateVal).getTime() : (old.timestamp || Date.now());
    if (isNaN(ts)) { alert('Data inválida.'); return; }

    let fields = { timestamp: ts };
    if (fullEdit) {
        const name1 = document.getElementById('me-name1').value.trim() || 'Jogador 1';
        const name2 = document.getElementById('me-name2').value.trim() || 'Jogador 2';
        const hero1 = document.getElementById('me-hero1').value;
        const hero2 = document.getElementById('me-hero2').value;
        const checked = document.querySelector('input[name="me-winner"]:checked');
        if (!hero1 || !hero2) { alert('Escolha o herói dos dois jogadores.'); return; }
        if (!checked) { alert('Escolha quem venceu (ou Empate).'); return; }
        if (name1.toLowerCase() === name2.toLowerCase()) { alert('Cada jogador precisa ter um nome diferente.'); return; }

        const w = checked.value;
        const isDraw = w === '0';
        const p1 = { name: name1, hero: hero1, colorClass: PLAYER_COLORS[1].class, won: w === '1' };
        const p2 = { name: name2, hero: hero2, colorClass: PLAYER_COLORS[2].class, won: w === '2' };
        if (isDraw) p1.note = 'Empate';
        const combat = { round: 1, p1Hero: hero1, p2Hero: hero2, winnerName: isDraw ? null : (w === '1' ? name1 : name2) };
        const oldDuration = ((old.combats || [])[0] || {}).durationMs;
        if (oldDuration != null) combat.durationMs = oldDuration;
        fields = { ...fields, participants: [p1, p2], combats: [combat], mode: old.mode || 'manual-1v1' };
    }

    const btn = document.getElementById('me-save');
    btn.disabled = true;
    try {
        await db.ref('posts/' + postId).update(fields);
        await applyStatsDelta(old, { ...old, ...fields });
        closeMatchEdit();
        refreshAfterMatchChange();
        if (currentHeroName) renderHeroMatches(currentHeroName);
    } catch (e) {
        alert('Não foi possível salvar. Verifique sua internet e tente de novo.');
    }
    btn.disabled = false;
}

async function deleteMatchFromEdit() {
    if (!matchEditCtx) return;
    const { postId, old } = matchEditCtx;
    if (!window.confirm('Excluir esta partida definitivamente?\n\nEla some do feed e as estatísticas e o ranking são corrigidos.')) return;
    try {
        await db.ref('posts/' + postId).remove();
        await applyStatsDelta(old, null);
        closeMatchEdit();
        refreshAfterMatchChange();
        if (currentHeroName) renderHeroMatches(currentHeroName);
    } catch (e) {
        alert('Não foi possível excluir. Verifique sua internet e tente de novo.');
    }
}

document.getElementById('me-save')?.addEventListener('click', saveMatchEdit);
document.getElementById('me-cancel')?.addEventListener('click', closeMatchEdit);
document.getElementById('me-delete')?.addEventListener('click', deleteMatchFromEdit);
document.getElementById('match-edit-modal')?.addEventListener('click', (e) => { if (e.target.id === 'match-edit-modal') closeMatchEdit(); });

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
    const list = document.getElementById('rank-list');
    if (!list || !heroRankRows) return;
    const q = document.getElementById('rank-filter').value.trim().toLowerCase();
    const medals = { 1: '🥇', 2: '🥈', 3: '🥉' };
    const frag = document.createDocumentFragment();

    heroRankRows.forEach(r => {
        if (q && !r.hero.nome.toLowerCase().includes(q)) return;
        const row = document.createElement('div');
        row.className = 'rank-row' + (r.games === 0 ? ' nogames' : (r.rank <= 3 ? ' r' + r.rank : ''));
        row.onclick = () => openHeroFromRank(r.hero.nome);

        const pos = document.createElement('div');
        pos.className = 'rank-pos';
        pos.innerText = (r.games > 0 && medals[r.rank]) || ('#' + r.rank);
        row.appendChild(pos);

        if (r.hero.img) {
            const img = document.createElement('img');
            img.className = 'rank-img';
            img.loading = 'lazy';
            img.decoding = 'async';
            img.alt = '';
            img.src = r.hero.img;
            row.appendChild(img);
        }

        const info = document.createElement('div');
        info.className = 'rank-info';
        const name = document.createElement('div');
        name.className = 'rank-name';
        name.innerText = r.hero.nome;
        const rec = document.createElement('div');
        rec.className = 'rank-record';
        rec.innerText = r.games ? (r.wins + 'V · ' + r.losses + 'D · ' + r.games + (r.games === 1 ? ' jogo' : ' jogos')) : 'sem jogos';
        info.appendChild(name);
        info.appendChild(rec);
        row.appendChild(info);

        const pct = document.createElement('div');
        pct.className = 'rank-pct';
        if (r.games) {
            const color = r.pct >= 60 ? '#2ecc71' : (r.pct >= 45 ? '#f1c40f' : '#ff4757');
            pct.style.color = color;
            pct.innerText = r.pct + '%';
            const bar = document.createElement('div');
            bar.className = 'rank-bar';
            const fill = document.createElement('i');
            fill.style.width = r.pct + '%';
            fill.style.background = color;
            bar.appendChild(fill);
            pct.appendChild(bar);
        } else {
            pct.innerText = '—';
        }
        row.appendChild(pct);
        frag.appendChild(row);
    });

    list.innerHTML = '';
    if (!frag.childNodes.length) {
        list.innerHTML = '<p class="waiting-text">Nenhum herói encontrado.</p>';
        return;
    }
    list.appendChild(frag);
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
                img.src = hero.img;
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
        if (q && !p.nome.toLowerCase().includes(q)) return;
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
            img.src = p.img;
            row.appendChild(img);
        }
        const info = document.createElement('div');
        info.className = 'rank-info';
        const name = document.createElement('div');
        name.className = 'rank-name';
        name.innerText = p.nome;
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
    const ensure = n => agg[n] || (agg[n] = { wins: 0, losses: 0, vs: {} });
    const bump = (n, f) => { if (n) ensure(n)[f]++; };
    const addLog = (name, post, won, opp, player, oppPlayer, postId) => {
        if (!name) return;
        (logs[name] = logs[name] || []).push({
            ts: post.timestamp || 0, won, opp, mode: post.mode,
            player: player || '', oppPlayer: oppPlayer || '', imported: !!post.imported, postId: postId || null
        });
    };
    const bumpVs = (w, l) => {
        if (!w || !l || w === l) return;
        const a = ensure(w), b = ensure(l);
        if (!a.vs[l]) a.vs[l] = { wins: 0, losses: 0 };
        if (!b.vs[w]) b.vs[w] = { wins: 0, losses: 0 };
        a.vs[l].wins++;
        b.vs[w].losses++;
    };
    const combatResult = (c, participants) => {
        if (!c || !c.p1Hero || !c.p2Hero) return null;
        if (c.p1Hero.includes(',') || c.p2Hero.includes(',') || c.p1Hero.includes(' & ') || c.p2Hero.includes(' & ')) return null;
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
// "Usar todas" = sem restrição (todos os heróis do site). A escolha fica salva
// neste aparelho e vai junto com a sala (heroPool), então os dois jogadores
// sorteiam entre os mesmos personagens.
const BOX_STORAGE_KEY = 'unmatched_selected_boxes';
let boxSelection = new Set();
let boxNext = 'room';            // o que fazer ao continuar: 'room' | 'quick'
let boxConfig = { ids: null, heroPool: null };
let quickPool = null;            // lista de heróis do Sorteio Rápido (null = todos)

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
    if (!ids || !ids.length) return '📦 Todas as caixas';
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
    renderBoxGrid();
    updateBoxSummary();
    showScreen('screen-box-select');
}

function renderBoxGrid() {
    const grid = document.getElementById('box-grid');
    grid.innerHTML = '';
    const frag = document.createDocumentFragment();
    getAllBoxes().forEach(box => {
        const tile = document.createElement('div');
        tile.className = 'box-tile' + (boxSelection.has(box.id) ? ' selected' : '');
        tile.dataset.id = box.id;
        tile.setAttribute('role', 'button');
        tile.setAttribute('aria-label', box.nome);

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

        const check = document.createElement('span');
        check.className = 'box-check';
        check.innerText = '✓';
        tile.appendChild(check);

        tile.onclick = () => {
            if (boxSelection.has(box.id)) boxSelection.delete(box.id); else boxSelection.add(box.id);
            tile.classList.toggle('selected', boxSelection.has(box.id));
            saveBoxes();
            updateBoxSummary();
        };
        frag.appendChild(tile);
    });
    grid.appendChild(frag);
}

function updateBoxSummary() {
    const boxes = getAllBoxes();
    const pool = heroNamesOfBoxes(boxSelection);
    const summary = document.getElementById('box-summary');
    const btn = document.getElementById('btn-box-continue');

    summary.innerText = boxSelection.size
        ? boxSelection.size + (boxSelection.size === 1 ? ' caixa' : ' caixas') + ' · ' + pool.length + ' personagens no sorteio'
        : 'Nenhuma caixa escolhida ainda';
    btn.disabled = pool.length < 4;
    btn.innerText = pool.length < 4 && boxSelection.size ? 'Escolha mais caixas (mínimo 4 personagens)' : 'Continuar';

    const allSelected = boxSelection.size === boxes.length;
    document.getElementById('btn-box-all').innerText = allSelected ? '↩️ Desmarcar todas' : '✅ Usar todas as caixas';

    // Lista de conferência: personagens agrupados por caixa
    const list = document.getElementById('box-heroes-list');
    list.innerHTML = '';
    boxes.filter(b => boxSelection.has(b.id)).forEach(b => {
        const line = document.createElement('div');
        const title = document.createElement('b');
        title.innerText = b.nome + ': ';
        line.appendChild(title);
        line.appendChild(document.createTextNode(b.herois.join(', ')));
        list.appendChild(line);
    });
    document.getElementById('box-heroes-details').style.display = boxSelection.size ? 'block' : 'none';
}

function confirmBoxSelection() {
    const boxes = getAllBoxes();
    const all = boxSelection.size === boxes.length;
    const ids = all ? null : Array.from(boxSelection);
    boxConfig = { ids, heroPool: all ? null : heroNamesOfBoxes(boxSelection) };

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
            if (c.p1Hero.includes(' & ') || c.p2Hero.includes(' & ')) return null;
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
            if (c.p1Hero.includes(' & ') || c.p2Hero.includes(' & ')) return null;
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

const FEED_PAGE_SIZE = 5;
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

function renderFeed(posts) {
    const list = document.getElementById('home-feed-list');
    const paginationEl = document.getElementById('home-feed-pagination');
    if (!list) return;
    list.innerHTML = '';

    const entries = Object.entries(posts)
        .filter(([, p]) => !p.hidden)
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

    pageEntries.forEach(([postId, post]) => {
        const div = document.createElement('div');
        div.className = 'feed-post';

        // Linha do topo: chips dos jogadores + botão de apagar
        const topRow = document.createElement('div');
        topRow.className = 'feed-post-top';

        const participants = post.participants || [];
        if (participants.length > 0) {
            const chipsRow = document.createElement('div');
            chipsRow.className = 'feed-participants';
            const isBestOf3 = post.mode === 'bestof3';
            const combats = post.combats || [];
            participants.forEach((p, i) => {
                const chip = document.createElement('span');
                chip.className = 'feed-chip ' + (p.colorClass || '') + (p.won ? '' : ' feed-chip-loser');

                if (isBestOf3) {
                    // Heróis com os quais ESTE jogador venceu cada combate da série
                    // (participants[0] = jogador 1 / p1Hero, participants[1] = jogador 2 / p2Hero
                    // em todos os combates registrados, independente de quem venceu a série).
                    const winHeroes = combats
                        .filter(c => c.winnerName === p.name)
                        .map(c => (i === 0 ? c.p1Hero : c.p2Hero))
                        .filter(Boolean);

                    const trophies = winHeroes.length > 0 ? '🏆'.repeat(winHeroes.length) + ' ' : '';
                    const heroesText = winHeroes.length > 0
                        ? ' · venceu com ' + winHeroes.join(', ')
                        : ' · ' + p.hero;
                    chip.innerText = trophies + p.name + heroesText;
                } else {
                    chip.innerText = (p.won ? '🏆 ' : '') + p.name + ' · ' + p.hero;
                }

                chipsRow.appendChild(chip);
            });
            topRow.appendChild(chipsRow);
        } else {
            topRow.appendChild(document.createElement('span'));
        }

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'feed-delete-btn';
        deleteBtn.innerText = '🗑️';
        deleteBtn.title = 'Apagar post';
        deleteBtn.onclick = () => {
            const pass = window.prompt('Digite a senha para gerenciar este post:');
            if (pass === null) return;
            if (pass !== 'bolas') {
                alert('Senha incorreta. Nada foi alterado.');
                return;
            }
            const wantsDelete = window.confirm(
                'Senha correta!\n\n' +
                'Toque OK para APAGAR esse post definitivamente,\n' +
                'ou Cancelar para apenas OCULTAR ele do feed (fica escondido, mas não é apagado).'
            );
            if (wantsDelete) {
                db.ref('posts/' + postId).remove()
                    .then(() => applyStatsDelta(post, null))
                    .then(() => refreshAfterMatchChange())
                    .catch(() => {});
            } else {
                db.ref('posts/' + postId + '/hidden').set(true);
            }
        };
        topRow.appendChild(deleteBtn);

        div.appendChild(topRow);

        if (participants[0] && participants[0].note) {
            const note = document.createElement('span');
            note.className = 'feed-post-note';
            note.innerText = participants[0].note;
            div.appendChild(note);
        }

        if (post.durationMs != null) {
            const durationSpan = document.createElement('span');
            durationSpan.className = 'feed-post-note';
            durationSpan.innerText = '⏱️ Tempo total: ' + formatDuration(post.durationMs);
            div.appendChild(durationSpan);
        }

        // Detalhamento de cada combate (útil sobretudo na melhor de 3, que pode ter até 3 combates)
        const combats = post.combats || [];
        if (combats.length > 0) {
            const combatsBox = document.createElement('div');
            combatsBox.className = 'feed-combats';
            combats.forEach(c => {
                const row = document.createElement('div');
                row.className = 'feed-combat-row';
                const matchup = (c.p1Hero && c.p2Hero) ? (c.p1Hero + ' vs ' + c.p2Hero + ' — ') : '';
                const mapTag = c.mapName ? (' 🗺️ ' + c.mapName) : '';
                row.innerText = 'Combate ' + c.round + ': ' + matchup + '🏆 ' + c.winnerName + ' (' + formatDuration(c.durationMs || 0) + ')' + mapTag;
                combatsBox.appendChild(row);
            });
            div.appendChild(combatsBox);
        }

        // Texto livre escrito por quem postou (ou resumo antigo, para posts anteriores a essa versão)
        const bodyText = post.description || post.summary || '';
        if (bodyText) {
            const desc = document.createElement('p');
            desc.className = 'feed-post-text';
            desc.innerText = bodyText;
            div.appendChild(desc);
        }

        const time = document.createElement('span');
        time.className = 'feed-post-time';
        time.innerText = formatTimestamp(post.timestamp);
        div.appendChild(time);

        const bgStatsBtn = document.createElement('button');
        bgStatsBtn.type = 'button';
        bgStatsBtn.className = 'btn-secondary feed-bgstats-btn';
        bgStatsBtn.innerText = 'Enviar para o BG Stats';
        bgStatsBtn.onclick = () => downloadBgStatsFile(createBgStatsPlayFileFromFeed(post), 'Unmatched-partida-' + postId + '.bgsplay');
        div.appendChild(bgStatsBtn);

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

        div.appendChild(toggleBtn);
        div.appendChild(commentsSection);

        list.appendChild(div);
    });

    if (paginationEl) renderFeedPagination(paginationEl, entries.length);
}

document.getElementById('btn-rematch')?.addEventListener('click', async () => {
    if (!roomRef) return;
    let updates = { phase: null, winner: null, winnerTeam: null, isDraw: null, matchPosted: false, finalWinnerHero: null, finalLoserHero: null, finalP1Hero: null, finalP2Hero: null, combatTimer: null, startingPlayer: null, combatLogs: [], matchDurationMs: null };

    const otherRoomHeroes = await getActiveRoomHeroNames();

    updates.rerollRequest = null;
    updates.rerollCount = null;
    updates.roll = null;
    updates.postKey = null;
    updates.finishedAt = null;

    if (gameState.mode === 'single' || gameState.mode === 'bestof3') {
        Object.assign(updates, await buildDealUpdates(gameState));
    } else if (gameState.mode === 'team') {
        const shuffledIndices = shuffleArray([0, 1, 2, 3]);
        updates.slotAssignments = {
            1: shuffledIndices[0],
            2: shuffledIndices[1],
            3: shuffledIndices[2],
            4: shuffledIndices[3]
        };
        updates.teamPool = null;
        updates.teamPicks = { 1: null, 2: null, 3: null, 4: null };
        updates.teamBans = [];
        updates.phase = 'team-assignment';
    }

    roomRef.update(updates);
});

document.getElementById('btn-close-room')?.addEventListener('click', () => {
    if (!roomRef) return;
    roomRef.remove().then(() => {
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

    const otherRoomHeroes = await getActiveRoomHeroNames();
    if (quickPool && quickPool.length < names.length) {
        alert('As caixas escolhidas têm só ' + quickPool.length + ' personagens e você precisa de ' + names.length + '. Volte e escolha mais caixas.');
        return;
    }
    // Cada jogador sorteia o próprio herói na roleta, em ordem
    const ring = buildRollRing(names.length, otherRoomHeroes, null, quickPool);
    const slots = names.map((name, idx) => ({ key: 'q' + idx, label: name }));
    startLocalRoll(ring, slots, picks => {
        finishQuickDraft(names, format, names.map((_, idx) => heroObjectByName(picks['q' + idx])));
    });
}

// Monta a partida do Sorteio Rápido com os heróis que saíram na roleta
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
function rerollCurrentQuickMatchHeroes() {
    if (!quickState) return;
    const match = quickState.matches[quickState.matchIndex];
    if (!match) return;

    let involvedIndexes = [];
    if (match.type === 'ffa') {
        involvedIndexes = match.players.slice();
    } else {
        const teamA = quickState.teams[match.teamA];
        const teamB = quickState.teams[match.teamB];
        involvedIndexes = [...teamA.members, ...teamB.members];
    }
    if (!involvedIndexes.length) return;

    const otherHeroNames = new Set();
    quickState.players.forEach((p, idx) => {
        if (!involvedIndexes.includes(idx) && p.hero) otherHeroNames.add(p.hero.nome);
    });

    // Os heróis que acabaram de sair são evitados (pra não "re-sortear" o
    // mesmo herói); os de quem não está no confronto são proibidos.
    const currentNames = involvedIndexes
        .map(idx => quickState.players[idx].hero && quickState.players[idx].hero.nome)
        .filter(Boolean);
    const pool = drawUniqueHeroes(involvedIndexes.length, currentNames, Array.from(otherHeroNames), quickPool);
    if (pool.length < involvedIndexes.length) {
        alert('Não há heróis suficientes disponíveis pra sortear de novo sem repetir.');
        return;
    }

    involvedIndexes.forEach((idx, i) => {
        quickState.players[idx].hero = pool[i];
    });

    renderQuickCombat();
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
                img.src = p.hero.img;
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
            heroEl.innerText = p.hero.nome;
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
        renderQuickMapDraw(match);
        renderQuickStartingPlayer(match);
    });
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
// LIMPEZA DE SALAS ANTIGAS (mais de 1 semana)
// ============================================================
function cleanupOldRooms() {
    const oneWeekAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
    db.ref('rooms')
        .orderByChild('createdAt')
        .endAt(oneWeekAgo)
        .once('value')
        .then(snapshot => {
            const updates = {};
            snapshot.forEach(child => {
                updates[child.key] = null;
            });
            if (Object.keys(updates).length > 0) {
                db.ref('rooms').update(updates);
            }
        })
        .catch(() => { /* silencioso: limpeza é best-effort */ });
}

// ============================================================
// INICIALIZAÇÃO
// ============================================================
window.addEventListener('DOMContentLoaded', () => {
    cleanupOldRooms();
    if (!window.history.state || !window.history.state.appScreen) {
        window.history.replaceState({ appScreen: 'screen-home' }, '', window.location.href);
    }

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
    document.querySelectorAll('input[name="add-match-mode"]').forEach(radio => {
        radio.addEventListener('change', updateAddMatchModeUI);
    });
    document.getElementById('btn-submit-add-match').onclick = submitAddMatch;
    document.getElementById('btn-hero-stats-back').onclick = () => {
        if (heroStackDepth() > 1) window.history.back(); else goToHeroRank(true);
    };
    document.getElementById('btn-quick-back').onclick = () => showScreen('screen-box-select');
    document.getElementById('btn-quick-start').onclick = startQuickDraft;
    document.getElementById('btn-quick-again').onclick = () => startQuickSetup();
    document.getElementById('btn-quick-home').onclick = () => { stopQuickTimer(); showScreen('screen-home'); };
    document.getElementById('btn-quick-pause').onclick = () => {
        if (!quickState) return;
        const timer = quickState.timer;
        const neverStarted = !timer || (timer.paused && (timer.accumulatedMs || 0) === 0);
        if (neverStarted) {
            const match = quickState.matches[quickState.matchIndex];
            firstQuickTimerStart(match);
            renderQuickStartingPlayer(match);
            return;
        }
        quickState.timer = quickState.timer.paused ? resumeTimer(quickState.timer) : pauseTimer(quickState.timer);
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
        pendingConfig = { mode, playerNames, cafeComLeite, heroPool: boxConfig.heroPool, boxIds: boxConfig.ids };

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
