// Página do herói: carta que vira, miniatura, baralho em português e estatísticas.
// Os dados dos baralhos (hero-decks.js) só são baixados quando alguém abre um herói.
window.HeroPage = (function () {
    'use strict';
    const STORE = 'https://yptpnirqgfmxphjvsdjz.supabase.co/storage/v1/object/public/';
    const TYPES = { a: ['Ataque', 'Ataques'], v: ['Versátil', 'Versáteis'], d: ['Defesa', 'Defesas'], e: ['Estratagema', 'Estratagemas'] };
    const el = (tag, cls, text) => {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined && text !== null) n.textContent = text;
        return n;
    };
    let loading = null;
    function loadDecks() {
        if (window.HERO_DECKS) return Promise.resolve(window.HERO_DECKS);
        return loading ||= new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = 'assets/js/hero-decks.js?v=1005';
            s.onload = () => resolve(window.HERO_DECKS);
            s.onerror = () => { loading = null; s.remove(); reject(Error('Sem dados')); };
            document.head.appendChild(s);
        });
    }
    const reach = code => code === 'd' || code === 'range' ? 'À distância' : 'Corpo a corpo';

    // Soma cópias e valores por quem pode usar a carta.
    function tally(cards) {
        const rows = new Map(), blank = () => ({ a: 0, v: 0, d: 0, e: 0, total: 0, va: 0, vv: 0, vd: 0 });
        const total = blank();
        cards.forEach(([, , type, value, , copies, who]) => {
            if (!rows.has(who)) rows.set(who, blank());
            [rows.get(who), total].forEach(r => {
                r[type] += copies; r.total += copies;
                if (type !== 'e') r['v' + type] += value * copies;
            });
        });
        const list = [...rows].sort((x, y) => (x[0] === 'Qualquer um') - (y[0] === 'Qualquer um') || y[1].total - x[1].total);
        return { rows: list, total };
    }

    function flipCard(hero, deck) {
        const b = el('button', 'flip'); b.type = 'button';
        b.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-label', 'Virar a carta de ' + hero.nome);
        const inner = el('span', 'flip-inner'), back = el('span', 'flip-side flip-cover'), front = el('span', 'flip-side flip-front');
        if (hero.img) { const img = el('img'); img.alt = ''; setThumb(img, hero.img, 560); back.append(img); }
        else back.append(el('span', 'flip-name', hero.nome));
        if (deck) {
            const names = hero.nome.split(/ [|&] /);
            const head = el('span', 'ff-head'); head.append(el('strong', '', names[0]), el('span', '', reach(deck.a)));
            const nums = el('span', 'ff-nums');
            [['Vida', (deck.qtd ? deck.qtd + ' × ' : '') + deck.hp], ['Movimento', deck.mv]].forEach(([k, v]) => {
                const s = el('span'); s.append(el('b', '', v), el('small', '', k)); nums.append(s);
            });
            front.append(head, nums, el('span', 'ff-text', deck.hab));
            deck.sk.forEach(([name, hp, attack, count]) => {
                const s = el('span', 'ff-side');
                s.append(el('strong', '', name + (count > 1 ? ' ×' + count : '')), el('span', '', reach(attack) + ', ' + hp + ' de vida'));
                front.append(s);
            });
        }
        inner.append(back, front); b.append(inner);
        b.onclick = () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
        if (!deck) b.disabled = true;
        return b;
    }

    function cardTile(card) {
        const [name, original, type, value, boost, copies, who, image, text] = card;
        const t = el('article', 'deck-card type-' + type);
        const top = el('div', 'dc-top');
        top.append(el('span', 'dc-value', type === 'e' ? '★' : value), el('span', 'dc-type', TYPES[type][0]), el('span', 'dc-copies', copies + '×'));
        const body = el('div', 'dc-body');
        body.append(el('h4', '', name), el('p', 'dc-original', original));
        if (text) body.append(el('p', 'dc-text', text));
        const foot = el('div', 'dc-foot');
        foot.append(el('span', '', who));
        if (boost) foot.append(el('span', 'dc-boost', 'Impulso ' + boost));
        t.append(top, body, foot);
        if (image) {
            const a = el('a', 'dc-link', 'Ver carta original');
            a.href = STORE + 'decks/' + image; a.target = '_blank'; a.rel = 'noopener noreferrer';
            t.append(a);
        }
        return t;
    }

    function chart(cards) {
        const box = el('div', 'deck-chart'), max = Math.max(6, ...cards.map(c => Math.max(c[3], c[4] || 0)));
        box.style.setProperty('--max', max);
        box.setAttribute('role', 'img');
        box.setAttribute('aria-label', 'Valor e impulso de cada carta do baralho');
        for (let n = max; n >= 1; n--) { const g = el('span', 'dh-line', n); g.style.bottom = n / max * 100 + '%'; box.append(g); }
        cards.forEach(([name, , type, value, boost, copies]) => {
            const c = el('span', 'dh-bar type-' + type); c.style.flexGrow = copies;
            c.title = name + ': ' + (type === 'e' ? 'estratagema' : 'valor ' + value) + ', impulso ' + (boost || 0) + ', ' + copies + '×';
            const f = el('i'); f.style.height = (type === 'e' ? 2 : Math.max(2, value / max * 100)) + '%'; c.append(f);
            if (boost) { const b = el('b'); b.style.bottom = boost / max * 100 + '%'; c.append(b); }
            box.append(c);
        });
        return box;
    }

    function statsTable(cards) {
        const { rows, total } = tally(cards), wrap = el('div', 'deck-table-wrap'), table = el('table', 'deck-table');
        const head = el('tr');
        ['Quem usa', 'Ataque', 'Defesa', 'Versátil', 'Estratagema', 'Cartas', 'Soma ataque', 'Soma defesa', 'Soma versátil'].forEach(h => { const th = el('th', '', h); th.scope = 'col'; head.append(th); });
        const thead = el('thead'); thead.append(head);
        const body = el('tbody');
        [...rows, ['Total', total]].forEach(([who, r], i) => {
            const tr = el('tr', i === rows.length ? 'is-total' : ''), th = el('th', '', who); th.scope = 'row'; tr.append(th);
            [['a', r.a], ['d', r.d], ['v', r.v], ['e', r.e], ['', r.total], ['a', r.va], ['d', r.vd], ['v', r.vv]].forEach(([type, n]) => {
                const td = el('td'); td.append(el('span', (type ? 'num type-' + type : 'num') + (n ? '' : ' zero'), n)); tr.append(td);
            });
            body.append(tr);
        });
        table.append(thead, body); wrap.append(table); return wrap;
    }

    // opts.record: texto do desempenho; opts.actions: botões extras (Partidas, Confrontos).
    async function render(root, hero, opts = {}) {
        const token = root.heroToken = {};
        root.replaceChildren(el('p', 'waiting-text', 'Carregando herói…'));
        let decks = {}, failed = false;
        try { decks = await loadDecks(); } catch (_) { failed = true; }
        if (root.heroToken !== token) return;
        const deck = decks[hero.numero];
        const page = el('div', 'hero-page');
        if (deck) page.style.setProperty('--hero', deck.cor);

        const top = el('header', 'hero-top'), info = el('div', 'hero-info');
        const boxName = getAllBoxes().find(b => b.herois.includes(hero.nome))?.nome;
        if (boxName) info.append(el('p', 'hero-box', boxName));
        info.append(el('h1', '', hero.nome));
        if (opts.record) info.append(opts.record);
        if (deck) {
            info.append(el('h3', '', 'Habilidade'), el('p', 'hero-ability', deck.hab));
            const facts = el('dl', 'hero-facts');
            [['Ataque', reach(deck.a)], ['Vida', (deck.qtd ? deck.qtd + ' × ' : '') + deck.hp], ['Movimento', deck.mv],
                ...deck.sk.map(([n, hp, a, q]) => [n + (q > 1 ? ' ×' + q : ''), reach(a) + ', ' + hp + ' de vida'])].forEach(([k, v]) => {
                const d = el('div'); d.append(el('dt', '', k), el('dd', '', v)); facts.append(d);
            });
            info.append(facts);
        } else info.append(el('p', 'hero-ability', failed ? 'Não foi possível carregar o baralho. Verifique sua internet e abra o herói de novo.'
            : 'Este personagem ainda não tem baralho cadastrado no site.'));
        if (opts.actions) info.append(opts.actions);
        const art = el('div', 'hero-art');
        if (deck?.mini) {
            const fig = el('div', 'hero-mini'), img = el('img'); img.alt = 'Miniatura de ' + hero.nome;
            setThumb(img, STORE + 'heroes/minis/' + deck.mini, 520, () => fig.remove()); fig.append(img); art.append(fig);
        }
        const flipWrap = el('div', 'flip-wrap'); flipWrap.append(flipCard(hero, deck));
        if (deck) flipWrap.append(el('p', 'flip-hint', 'Toque na carta para virar'));
        art.append(flipWrap);
        top.append(info, art); page.append(top);

        if (deck) {
            const total = deck.cards.reduce((n, c) => n + c[5], 0);
            const tabs = el('div', 'hero-tabs'); tabs.setAttribute('role', 'tablist');
            const cards = el('section', 'deck-grid'), stats = el('section', 'deck-stats');
            deck.cards.forEach(c => cards.append(cardTile(c)));
            const legend = el('p', 'deck-legend');
            Object.entries(TYPES).forEach(([k, [, many]]) => legend.append(el('span', 'type-' + k, many)));
            legend.append(el('span', 'is-boost', 'Impulso'));
            stats.append(chart(deck.cards), legend, statsTable(deck.cards));
            if (total !== 30) stats.append(el('p', 'deck-note', 'A fonte lista ' + total + ' cartas para este herói, contando variações ou cartas ainda não cadastradas.'));
            const panes = [['Cartas (' + total + ')', cards], ['Estatísticas', stats]];
            const buttons = panes.map(([label, pane], i) => {
                const b = el('button', 'hero-tab', label); b.type = 'button'; b.setAttribute('role', 'tab');
                b.onclick = () => buttons.forEach((x, j) => { x.setAttribute('aria-selected', String(i === j)); panes[j][1].hidden = i !== j; });
                tabs.append(b); return b;
            });
            page.append(tabs, cards, stats); buttons[0].click();
            const credit = el('p', 'deck-credit', 'Dados do baralho: ');
            const a = el('a', '', 'The Unmatched Club'); a.href = 'https://www.the-unmatched.club/heroes/' + deck.s; a.target = '_blank'; a.rel = 'noopener noreferrer';
            credit.append(a); page.append(credit);
        }
        root.replaceChildren(page);
    }

    // Consulta por cima da tela atual, sem sair da sala.
    function openSheet(name) {
        const hero = heroObjectByName(name);
        if (!hero) return;
        const dialog = document.getElementById('hero-sheet'), body = document.getElementById('hero-sheet-body');
        render(body, hero);
        if (!dialog.open) dialog.showModal();
        dialog.scrollTop = 0;
    }
    const dialog = document.getElementById('hero-sheet');
    document.getElementById('btn-hero-sheet-close')?.addEventListener('click', () => dialog.close());
    dialog?.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    dialog?.addEventListener('close', () => document.getElementById('hero-sheet-body').replaceChildren());
    return { render, openSheet, tally };
})();
