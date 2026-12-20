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
            version: 'V0.9.9.4',
            rev: 9, // reúne as novidades dos torneios
            items: [
                { icon: '👥', text: 'A mesclagem associa nomes sem reescrever partidas. O ranking e os perfis somam as estatísticas.' },
                { icon: '🏆', text: 'Novos torneios concluídos ganham resumo no feed, histórico e troféus de 1º a 3º no perfil.' },
                { icon: '📦', text: 'Na criação de salas, desmarque personagens individuais dentro das caixas selecionadas.' },
                { icon: '🎲', text: 'A roleta é opcional e mais rápida. O sorteio independe do toque e evita heróis em outras salas abertas.' },
                { icon: '🏆', text: 'O suíço prepara as semifinais após a última rodada. O admin pode ajustar a quantidade de rodadas, definir vencedores ou pular pendências.' },
                { icon: '📌', text: 'O feed identifica semifinais, final e 3º lugar. O botão Ao Vivo mostra quantas salas estão abertas.' },
                { icon: '🔄', text: 'O suíço continua quando não há mais uma rodada completa sem reencontros.' },
                { icon: '📱', text: 'Torneios com tela móvel de rolagem única, painel simplificado e acesso lembrado no aparelho.' },
                { icon: '⚔️', text: 'Confrontos sugeridos automaticamente, com códigos editáveis, mapa e primeiro jogador sorteados. O código da sala abre o confronto pela página inicial.' },
                { icon: '🔄', text: 'Atualizações em tempo real e reconexão automática. O suíço aceita mais rodadas e classifica os quatro melhores para as semifinais.' },
                { icon: '🧪', text: 'No simulador local, o admin pode editar os nomes dos NPCs antes de iniciar.' },
                { icon: '🏆', text: 'Pódio ilustrado do 1º ao 3º lugar. Nas semifinais, a prioridade de escolha segue pontos, derrotas e moeda. Cada jogador escolhe um herói já jogado e recebe os demais sem repetição. O admin pode baixar o histórico em JSON.' },
                { icon: '🏆', text: 'O suíço classifica os quatro melhores para as semifinais e a final. O administrador define os confrontos e decide empates na última vaga.' },
                { icon: '📊', text: 'A classificação usa pontos. Em todos os sistemas, o administrador escolhe confrontos simultâneos ou um por vez.' },
                { icon: '🧪', text: 'O simulador permite definir pares, revelar e escolher personagens e registrar vitórias. Também aceita nome e exclusões dentro do limite disponível.' },
                { icon: '📋', text: 'Ao definir confrontos, veja se os jogadores já se enfrentaram, com rodada, vencedor e placar.' },
                { icon: '🔑', text: 'Entre pelo menu Torneio ou pelo Ao Vivo selecionando seu nome. Outro aparelho pode exigir liberação do administrador.' },
                { icon: '🗑', text: 'Destrua um torneio aberto pelo Ao Vivo com a conta que o criou. Os resultados publicados permanecem no feed.' },
                { icon: '💾', text: 'Salve uma partida comum com código personalizado e retome o combate em outro momento.' },
                { icon: '⚔️', text: 'Semifinais com formato próprio: Melhor de 3 com banimento ou 1v1 com quatro personagens, com ou sem banimento.' },
                { icon: '🏅', text: 'Os vencedores das semifinais disputam a final e os perdedores disputam o 3º lugar. O admin escolhe manter os quatro heróis da semifinal ou sortear novamente.' }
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
