// ===================================================================
// NOVIDADES DA VERSÃO
// Para lançar uma nova atualização: adicione um novo bloco NO TOPO da lista
// "versions" (a mais nova primeiro). A aba aparece uma vez para cada pessoa
// (fica salvo no navegador) mostrando as versões que ela ainda não viu (ou cuja
// "rev" mudou, para reexibir uma versão já vista), e pode
// ser reaberta pelo "Novidades" na tela inicial.
// ===================================================================
const CHANGELOG = {
    title: 'Novidades da atualização',
    versions: [
        {
            version: 'V1.0.0',
            rev: 1,
            items: [
                { icon: '🎲', text: 'Sorteio mais imprevisível em todas as salas: qualquer herói livre pode sair, com chance um pouco maior para quem saiu menos. Os heróis novos deixaram de aparecer em quase toda partida.' },
                { icon: '♻️', text: 'Heróis banidos voltam na hora ao sorteio das outras salas. Os que sobram do draft voltam quando cada jogador fecha sua escolha.' },
                { icon: '📦', text: 'A tela de caixas mostra quantos personagens estão livres agora e quantos estão em uso em outras salas.' },
                { icon: '🔁', text: 'A revanche evita repetir os personagens da partida anterior.' },
                { icon: '🃏', text: 'Cada herói tem uma página com miniatura, carta que vira, baralho com nomes em português e estatísticas. Nas salas, toque no "i" da carta para consultar.' },
                { icon: '⚔️', text: 'Na Melhor de 3, o primeiro combate sorteia quem começa. Nos seguintes, quem venceu o combate anterior escolhe.' },
                { icon: '⚡', text: 'Imagens muito mais leves e feed que aparece na hora.' },
                { icon: '🎨', text: 'Visual novo, com as cartas inteiras no draft, etapas no topo e seus personagens visíveis enquanto você espera.' }
            ]
        },
        {
            version: 'V0.9.9.5',
            rev: 8,
            items: [
                { icon: '🗺️', text: 'Sorteie mapas somente das caixas escolhidas. A seleção é mantida nas salas e nas partidas rápidas salvas.' },
                { icon: '📦', text: 'Battle of Legends volume 3 e Lee vs Ali foram liberadas! Seis novos heróis e quatro mapas já estão disponíveis para novas partidas e torneios.' },
                { icon: '🛠️', text: 'Recupere torneios travados, conclua escolhas pendentes das semifinais e finalize manualmente sem apagar o histórico.' },
                { icon: '🏆', text: 'Em Ferramentas, registre torneios realizados fora do site, com participantes, pódio e confrontos opcionais.' },
                { icon: '👥', text: 'Mescle nomes no ranking sem alterar as partidas originais.' },
                { icon: '🏆', text: 'Novos torneios têm resumo no feed, histórico e troféus de 1º a 3º nos perfis.' },
                { icon: '🎲', text: 'Sorteio direto, sem roleta: personagens menos sorteados recebem prioridade, sem repetir os heróis das salas abertas.' },
                { icon: '✅', text: 'Corrija o vencedor de cada combate durante a Melhor de 3. O placar e as estatísticas são recalculados.' },
                { icon: '⚔️', text: 'O confronto do torneio abre em uma página própria. O admin pode personalizar o código de cada sala.' },
                { icon: '🎯', text: 'Na escolha de heróis do torneio, o card selecionado fica vermelho e a confirmação aparece abaixo dos personagens.' }
            ]
        },
        {
            version: 'V0.9.9.4',
            rev: 8,
            items: [
                { icon: '🏆', text: 'Torneios com suíço, semifinais, final, disputa de 3º lugar e pódio. O admin escolhe o formato e o sorteio das finais.' },
                { icon: '⚔️', text: 'Confrontos sugeridos com mapa, primeiro jogador e código editável. O admin pode corrigir resultados e escolher o ritmo das rodadas.' },
                { icon: '📱', text: 'Painel móvel simplificado, reconexão e acesso pelo Ao Vivo, que mostra a quantidade de salas abertas.' },
                { icon: '🧪', text: 'Simulador com nomes de NPCs, personagens, confrontos e resultados editáveis.' },
                { icon: '📋', text: 'Histórico de confrontos e sorteios disponível para o admin. Torneios abertos podem ser encerrados sem apagar resultados publicados.' },
                { icon: '💾', text: 'Salve partidas comuns com código personalizado e retome depois.' }
            ]
        },
        {
            version: 'V0.9.9.3',
            rev: 1,
            items: [
                { icon: '🎲', text: 'Novos formatos 1v1 com quatro personagens, banimento opcional e sorteio fixo ou por rodada na aba torneio.' },
                { icon: '🧪', text: 'Simulação local com NPCs para testar os formatos sem enviar convites.' }
            ]
        },
        {
            version: 'V0.9.9.2',
            rev: 1,
            items: [
                { icon: '🎯', text: 'Conferidos os destaques de heróis por combate 1v1 da Melhor de 3. O perfil mostra os usos individuais e só destaca um herói vencedor quando há vitórias registradas.' }
            ]
        },
        {
            version: 'V0.9.9.1',
            rev: 1,
            items: [
                { icon: '🛠️', text: 'Correção das estatísticas: cada combate da Melhor de 3 conta como um 1v1 no ranking, nos perfis e nos confrontos diretos. O histórico é recalculado a partir do feed.' }
            ]
        },
        {
            version: 'V0.9.9',
            rev: 12, // aumente este número para a janela aparecer de novo para quem já viu esta versão
            items: [
                { icon: '🏆', text: 'Torneios pelo botão Torneio, com senha, confrontos manuais e modos de eliminação normal, dupla e suíço.' },
                { icon: '🎲', text: 'Personagens fixos ou sorteados por rodada. Ao vivo mostra quem já sorteou.' },
                { icon: '✏️', text: 'O administrador pode corrigir confrontos, vencedores e tempos, reiniciar confrontos e reabrir torneios. As correções ajustam o feed e as estatísticas.' },
                { icon: '🖼️', text: 'Edite ou exclua partidas pelo feed e registre partidas manualmente com busca visual de heróis.' },
                { icon: '🟢', text: 'Ao vivo mostra salas, jogadores, heróis, tempos e histórico. O admin pode remover salas. Elas não são apagadas após sete dias.' },
                { icon: '🎯', text: 'Compare jogadores e veja os destaques de heróis dos duelos na área Jogadores.' },
                { icon: '🗺️', text: 'Navy Pier entrou no sorteio de mapas.' }
            ]
        },
        {
            version: 'V0.9.8',
            rev: 19, // aumente este número para a janela aparecer de novo para quem já viu esta versão
            items: [
                { icon: '🎰', text: 'Pare a roleta para sortear heróis em todos os modos.' },
                { icon: '🔒', text: 'Ao declarar o vencedor, a partida termina para todos e vai ao feed. Há aviso quando falta conexão.' }
            ]
        },
        {
            "version": "V0.9.7",
            "rev": 2,
            "items": [
                {
                    "icon": "📦",
                    "text": "Escolha das caixas: ao criar uma sala ou Sorteio Rápido, toque nas capas das caixas que vão usar e os personagens delas entram no sorteio. Tem também o botão \"Usar todas as caixas\"."
                },
                {
                    "icon": "🗺️",
                    "text": "Sorteio de mapas melhorado: não repete mapa dentro da mesma série ou sessão, o re-sorteio nunca traz o mesmo mapa e os mapas vistos há pouco saem bem menos."
                },
                {
                    "icon": "🏅",
                    "text": "Os cards do confronto agora mostram, num cantinho da imagem, a posição de cada herói no Ranking (ex.: #12)."
                },
                {
                    "icon": "🧭",
                    "text": "Correção: o botão voltar do navegador e do celular agora passa pelas telas na ordem certa até a tela principal (ex.: Ranking → herói → Ranking → início)."
                },
                {
                    "icon": "✍️",
                    "text": "Caixas de nome dos jogadores agora começam vazias, com \"Jogador 1\", \"Jogador 2\"... em cinza claro como dica. É só tocar e digitar."
                },
                {
                    "icon": "📤",
                    "text": "Link da sala: no celular, o botão agora abre o compartilhar do aparelho (WhatsApp, Instagram e outros apps)."
                }
            ]
        },
        {
            "version": "V0.9.6",
            "rev": 1,
            "items": [
                {
                    "icon": "🎲",
                    "text": "Melhor de 3: novo botão para re-sortear os personagens. O outro jogador precisa permitir."
                },
                {
                    "icon": "🔍",
                    "text": "Nova ferramenta Verificar estatísticas: compara o contador dos heróis com o histórico de partidas e corrige diferenças."
                },
                {
                    "icon": "⚔️",
                    "text": "Nova ferramenta Confrontos: escolha dois heróis e veja a porcentagem de vitória de cada um, com link para compartilhar."
                },
                {
                    "icon": "🏅",
                    "text": "Novo Ranking de heróis, do mais forte ao mais fraco, com busca. Tocando num herói você vê contra quem ele ganha e perde (a tela Heróis agora faz parte do Ranking)."
                },
                {
                    "icon": "📊",
                    "text": "Porcentagem de vitória mais clara: mostra o número de jogos e, sem confrontos diretos, o desempenho geral."
                },
                {
                    "icon": "🎨",
                    "text": "Porcentagens de vitória com as mesmas cores do Ranking: verde, amarelo, vermelho e cinza (sem dados)."
                },
                {
                    "icon": "⏱️",
                    "text": "Cronômetro: se alguém pausar e esquecer, agora dá para ajustar o tempo manualmente no botão ✏️."
                },
                {
                    "icon": "🧹",
                    "text": "Removida a lista \"Heróis sorteados\" do Sorteio Rápido, para a tela ficar mais limpa."
                },
                {
                    "icon": "🧼",
                    "text": "Tela de combate mais limpa: \"Jogador inicial\" vira uma etiqueta no card do herói e saíram textos desnecessários."
                },
                {
                    "icon": "🔀",
                    "text": "Sorteio melhorado em todos os modos, com menos repetição de heróis."
                },
                {
                    "icon": "🛠️",
                    "text": "Correção: a revanche no Melhor de 3 agora sorteia heróis novos."
                },
                {
                    "icon": "📱",
                    "text": "Layout mais rápido e prático no celular."
                },
                {
                    "icon": "🗑️",
                    "text": "Modo Torneio removido, para deixar o site mais leve."
                }
            ]
        }
    ]
};

(function () {
    const SEEN_KEY = 'unmatched_seen_version';

    function getSeen() {
        try { return localStorage.getItem(SEEN_KEY); } catch (e) { return null; }
    }
    const tokenOf = v => v.version + '#' + (v.rev || 1);
    const LATEST = CHANGELOG.versions[0].version;

    function setSeen() {
        try { localStorage.setItem(SEEN_KEY, tokenOf(CHANGELOG.versions[0])); } catch (e) { /* sem localStorage: só mostra de novo */ }
    }

    // A abertura automática mostra somente a atualização mais recente.
    function unseenVersions() {
        const latest = CHANGELOG.versions[0];
        return getSeen() === tokenOf(latest) ? [] : [latest];
    }

    function injectStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .cl-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.75); display: flex; align-items: center; justify-content: center; z-index: 3000; padding: 16px; animation: clFade .18s ease-out; }
            .cl-box { background: #1e1e24; border: 2px solid #ff4757; border-radius: 16px; padding: 20px 18px 16px; max-width: 400px; width: 100%; max-height: 85vh; max-height: 85dvh; display: flex; flex-direction: column; box-shadow: 0 10px 40px rgba(0,0,0,.6); text-align: left; }
            .cl-badge { align-self: flex-start; background: rgba(255,71,87,.18); color: #ff6b81; border: 1px solid rgba(255,71,87,.5); border-radius: 999px; padding: 2px 10px; font-size: 12px; font-weight: 800; margin-bottom: 8px; }
            .cl-title { color: #fff; font-size: 18px; font-weight: 800; margin: 0 0 12px; }
            .cl-content { overflow-y: auto; min-height: 0; overscroll-behavior: contain; margin-bottom: 14px; }
            .cl-history-version { margin: 0 0 9px; }
            .cl-history-summary { display: list-item; cursor: pointer; list-style-position: inside; padding: 8px 10px; border-radius: 9px; }
            .cl-history-version[open] .cl-history-summary { background: rgba(255,71,87,.25); }
            .cl-history-version .cl-list { padding: 10px 3px 0; }
            .cl-content .cl-badge { margin-top: 4px; }
            .cl-list { list-style: none; margin: 0 0 14px; padding: 0; display: flex; flex-direction: column; gap: 10px; }
            .cl-list li { display: flex; gap: 10px; align-items: flex-start; color: #ced6e0; font-size: 14px; line-height: 1.4; }
            .cl-list li span:first-child { flex: 0 0 22px; text-align: center; }
            .cl-close { width: 100%; min-height: 46px; }
            .cl-open { background: none !important; box-shadow: none !important; color: #747d8c; font-size: 12px; font-weight: 600; min-height: 36px !important; padding: 6px !important; margin-top: 10px; width: auto !important; }
            @keyframes clFade { from { opacity: 0; } to { opacity: 1; } }
        `;
        document.head.appendChild(style);
    }

    function closeChangelog() {
        const el = document.getElementById('changelog-overlay');
        if (!el) return;
        el.remove();
        setSeen();
        el.previousFocus?.focus();
    }

    function openChangelog(versions, history = false) {
        if (document.getElementById('changelog-overlay')) return;
        versions = versions || [CHANGELOG.versions[0]];

        const overlay = document.createElement('div');
        overlay.id = 'changelog-overlay';
        overlay.className = 'cl-overlay';
        overlay.previousFocus = document.activeElement;
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-labelledby', 'changelog-title');
        overlay.addEventListener('click', (e) => { if (e.target === overlay) closeChangelog(); });
        overlay.addEventListener('keydown', (e) => {
            if (e.key !== 'Tab') return;
            const controls = [...overlay.querySelectorAll('summary, button')];
            const first = controls[0], last = controls[controls.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
        });

        const box = document.createElement('div');
        box.className = 'cl-box';

        const title = document.createElement('h3');
        title.className = 'cl-title';
        title.id = 'changelog-title';
        title.textContent = history ? 'Histórico de novidades' : CHANGELOG.title;

        const content = document.createElement('div');
        content.className = 'cl-content';
        versions.forEach((v, index) => {
            const badge = document.createElement(history ? 'summary' : 'div');
            badge.className = history ? 'cl-badge cl-history-summary' : 'cl-badge';
            badge.textContent = v.version;
            let container = content;
            if (history) {
                container = document.createElement('details');
                container.className = 'cl-history-version';
                container.open = index === 0;
                container.appendChild(badge);
                content.appendChild(container);
            } else {
                content.appendChild(badge);
            }

            const list = document.createElement('ul');
            list.className = 'cl-list';
            v.items.forEach(item => {
                const li = document.createElement('li');
                const icon = document.createElement('span');
                icon.textContent = item.icon;
                const text = document.createElement('span');
                text.textContent = item.text;
                li.appendChild(icon);
                li.appendChild(text);
                list.appendChild(li);
            });
            container.appendChild(list);
        });

        const btn = document.createElement('button');
        btn.className = 'cl-close';
        btn.type = 'button';
        btn.textContent = history ? 'Fechar' : 'Entendi';
        btn.addEventListener('click', closeChangelog);

        box.appendChild(title);
        box.appendChild(content);
        box.appendChild(btn);
        overlay.appendChild(box);
        document.body.appendChild(overlay);
        btn.focus();
    }

    window.addEventListener('DOMContentLoaded', () => {
        injectStyles();

        // Link discreto para reabrir as novidades na tela inicial
        const home = document.getElementById('screen-home');
        if (home) {
            const link = document.createElement('button');
            link.className = 'cl-open';
            link.textContent = LATEST + ' · Novidades';
            link.type = 'button';
            link.addEventListener('click', () => openChangelog(CHANGELOG.versions, true));
            home.appendChild(link);
        }

        // Aparece só na página principal (não atrapalha quem entra por link de sala)
        // e só uma vez por versão.
        const onHome = home && home.style.display !== 'none';
        const unseen = unseenVersions();
        if (onHome && unseen.length) openChangelog(unseen);
    });

    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeChangelog(); });
})();
