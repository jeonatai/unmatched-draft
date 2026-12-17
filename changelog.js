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
            version: 'V0.9.9',
            rev: 13, // aumente este número para a janela aparecer de novo para quem já viu esta versão
            items: [
                { icon: '🏆', text: 'A página inicial agora reúne as opções de criar e entrar em torneios no botão Torneio.' },
                { icon: '🏆', text: 'Torneios com eliminação normal, dupla ou sistema suíço, acesso por senha e acompanhamento ao vivo. A criação exige a senha de administrador dos torneios.' },
                { icon: '✏️', text: 'O administrador pode corrigir confrontos já iniciados, vencedores e tempos dos combates do torneio.' },
                { icon: '🔄', text: 'O administrador pode reiniciar um confronto ou reabrir um torneio cancelado por engano.' },
                { icon: '🏆', text: 'As correções recalculam a classificação e ajustam o feed e as estatísticas. Rodadas posteriores podem precisar ser refeitas.' },
                { icon: '🏆', text: 'Novo sistema suíço com rodadas, pontos, folgas, classificação e confrontos sem repetição.' },
                { icon: '🎲', text: 'Na criação do torneio, escolha personagens fixos até o fim ou novo sorteio a cada rodada.' },
                { icon: '🟢', text: 'Ao vivo mostra quem já sorteou e aguarda a rodada.' },
                { icon: '🔐', text: 'Criar torneio exige senha de administrador. Escolha a quantidade de jogadores e defina manualmente os confrontos e as folgas de cada rodada.' },
                { icon: '🏆', text: 'Torneios agora permitem eliminação normal ou dupla. Na dupla, o administrador define os confrontos de cada rodada e o jogador sai após duas derrotas.' },
                { icon: '🏆', text: 'Torneios eliminatórios com acesso por senha, sorteio exclusivo por rodada, confrontos definidos pelo administrador e acompanhamento ao vivo.' },
                { icon: '🎯', text: 'Os destaques de personagens no perfil consideram apenas duelos 1v1, Melhor de 3 e Sorteio Rápido com dois jogadores.' },
                { icon: '✏️', text: 'O lápis do feed permite editar ou excluir partidas com a senha de administrador. Na Melhor de 3, é possível corrigir o vencedor e o tempo de cada combate.' },
                { icon: '🖼️', text: 'Adicionar Partida agora aceita data, horário, duração, jogadores e vencedor em 1v1, 2v2 e Melhor de 3. Os personagens podem ser escolhidos pela imagem ou pela busca.' },
                { icon: '⏳', text: 'As salas deixam de ser apagadas automaticamente após sete dias.' },
                { icon: '🟢', text: 'Ao vivo mostra o status de cada jogador e a data e hora de criação da sala.' },
                { icon: '🟢', text: 'O botão Ao vivo abre a lista de salas com jogadores, heróis revelados, cronômetros e histórico da Melhor de 3.' },
                { icon: '🔒', text: 'A janela Ao vivo permite destruir uma sala com a senha de administrador.' },
                { icon: '⚔️', text: 'Novo confronto direto entre jogadores: em Jogadores, escolha dois nomes e veja a chance de vitória de cada um.' },
                { icon: '🗺️', text: 'Novo mapa grande: Navy Pier. Ele já entra no sorteio de mapas.' }
            ]
        },
        {
            version: 'V0.9.8',
            rev: 19, // aumente este número para a janela aparecer de novo para quem já viu esta versão
            items: [
                { icon: '🛠️', text: 'Correção de bugs.' },
                { icon: '🎰', text: 'Novo sorteio de personagens com roleta: todos os heróis passam rápido na caixa (0,1 s cada) e, ao tocar em "Parar sorteio", o herói que está na tela é o sorteado. Vale em todos os modos: combate único, melhor de 3, equipes e Sorteio Rápido.' },
                { icon: '🔒', text: 'Fim da partida: quando um jogador marca o vencedor, a partida é encerrada para todos e já vai para o feed na hora, sem depender do outro aparelho. Também aparece um aviso quando falta internet.' }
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

    // Versões que a pessoa ainda não viu (no máximo 3, da mais nova para a mais antiga)
    function unseenVersions() {
        const seen = getSeen();
        let idx = CHANGELOG.versions.findIndex(v => tokenOf(v) === seen);
        if (idx === 0) return [];
        if (idx === -1) {
            // valor salvo antes de existir "rev" (ex: "V0.9.7"): essa versão é mostrada de novo
            const legacy = CHANGELOG.versions.findIndex(v => v.version === seen);
            idx = legacy === -1 ? CHANGELOG.versions.length : legacy + 1;
        }
        return CHANGELOG.versions.slice(0, idx).slice(0, 3);
    }

    function injectStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .cl-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.75); display: flex; align-items: center; justify-content: center; z-index: 3000; padding: 16px; animation: clFade .18s ease-out; }
            .cl-box { background: #1e1e24; border: 2px solid #ff4757; border-radius: 16px; padding: 20px 18px 16px; max-width: 400px; width: 100%; max-height: 85vh; max-height: 85dvh; display: flex; flex-direction: column; box-shadow: 0 10px 40px rgba(0,0,0,.6); text-align: left; }
            .cl-badge { align-self: flex-start; background: rgba(255,71,87,.18); color: #ff6b81; border: 1px solid rgba(255,71,87,.5); border-radius: 999px; padding: 2px 10px; font-size: 12px; font-weight: 800; margin-bottom: 8px; }
            .cl-title { color: #fff; font-size: 18px; font-weight: 800; margin: 0 0 12px; }
            .cl-content { overflow-y: auto; margin-bottom: 14px; }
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
        if (el) el.remove();
        setSeen();
    }

    function openChangelog(versions) {
        if (document.getElementById('changelog-overlay')) return;
        versions = versions || CHANGELOG.versions.slice(0, 3);

        const overlay = document.createElement('div');
        overlay.id = 'changelog-overlay';
        overlay.className = 'cl-overlay';
        overlay.addEventListener('click', (e) => { if (e.target === overlay) closeChangelog(); });

        const box = document.createElement('div');
        box.className = 'cl-box';

        const title = document.createElement('h3');
        title.className = 'cl-title';
        title.textContent = CHANGELOG.title;

        const content = document.createElement('div');
        content.className = 'cl-content';
        versions.forEach(v => {
            const badge = document.createElement('div');
            badge.className = 'cl-badge';
            badge.textContent = v.version;
            content.appendChild(badge);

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
            content.appendChild(list);
        });

        const btn = document.createElement('button');
        btn.className = 'cl-close';
        btn.textContent = 'Entendi';
        btn.addEventListener('click', closeChangelog);

        box.appendChild(title);
        box.appendChild(content);
        box.appendChild(btn);
        overlay.appendChild(box);
        document.body.appendChild(overlay);
    }

    window.addEventListener('DOMContentLoaded', () => {
        injectStyles();

        // Link discreto para reabrir as novidades na tela inicial
        const home = document.getElementById('screen-home');
        if (home) {
            const link = document.createElement('button');
            link.className = 'cl-open';
            link.textContent = LATEST + ' · Novidades';
            link.addEventListener('click', () => openChangelog());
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

