# Unmatched Draft

[Utilizar o site](https://jeonatai.github.io/unmatched-draft/).

## Estrutura do repositório

- `assets/js/`: lógica do site, catálogo, sorteio, partidas e torneios.
- `assets/css/`: estilos e layout responsivo.
- `maps/`: imagens dos mapas (endereços preservados).
- `firebase/`: regras, configuração de testes e ferramentas de mesclagem.
- `tests/`: testes unitários e de integração.
- `docs/`: documentação do projeto.
- Páginas HTML e arquivos de verificação/busca ficam na raiz para manter os links públicos existentes.

## Sorteio

As salas comuns e o Sorteio Rápido sorteiam com aleatoriedade criptográfica entre os heróis livres das caixas escolhidas. O histórico em `rooms/_heroDrawRotation` só ajusta as chances (peso de 1 a 8 em relação à média): todos podem sair, e quem saiu menos tem chance maior.

Cada sala aberta reserva apenas o que ainda pode usar (`roomReservations` em `hero-draw.js`): banidos são liberados na hora e as sobras do draft na escolha final de cada jogador. Se faltarem heróis, o convidado aguarda e entra sozinho quando houver livres. O Sorteio Rápido só reserva heróis quando salvo. Os torneios possuem pools próprios, privados.

## Testes e configuração

Execute `node --test tests/*.test.js tests/series-results.test.cjs tests/site-enhancements.test.cjs tests/saved-rooms.test.cjs tests/tournament-{core,match,swiss,rhythm,ui,rules}.test.cjs`.

Para configurar e publicar o recurso de torneios, consulte [docs/TORNEIOS-LEIA-ME.md](docs/TORNEIOS-LEIA-ME.md). Para o Ao Vivo: [docs/SALAS-AO-VIVO.md](docs/SALAS-AO-VIVO.md).
