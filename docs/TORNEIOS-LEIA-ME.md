
# Torneios no Firebase

Os torneios usam Firebase Authentication e Realtime Database. Não é necessário manter um servidor próprio. A configuração inicial abaixo é necessária antes de criar o primeiro torneio.

## Configuração inicial

1. Abra o Console Firebase do projeto usado em assets/js/firebase-config.js.
2. Em Authentication → Sign-in method, ative **E-mail/senha**.
3. Em Authentication → Users, adicione a conta que será administradora. Escolha uma senha forte e copie o UID dessa conta.
4. Em Realtime Database → Dados, crie o caminho tournamentAdminsV2/UID, substituindo UID pelo identificador copiado. O valor deve ser o booleano true.
5. Em Realtime Database → Regras, copie e guarde as regras atuais. Abra tournament-setup.html pelo site publicado, cole as regras e confira a lista de pastas antigas. Acrescente as que existirem no seu banco e estiverem faltando.
6. Clique em Gerar regras, copie o resultado para o editor do Firebase e revise antes de publicar. Preserve a cópia anterior. Se a página apontar regras conflitantes, revise-as no Console antes de continuar.

O arquivo firebase/firebase-tournament-rules.fragment.json contém somente as regras novas. Publicá-lo sozinho substituiria as regras antigas do site. A página de configuração mescla as regras e mantém o texto preenchido no navegador.

Para atualizar um torneio já configurado, repita os passos 5 e 6 com as regras atuais. A página reconhece a instalação anterior e atualiza a área de torneios quando as demais regras de torneio correspondem ao modelo. Regras personalizadas exigem revisão manual.

Se as regras antigas permitiam leitura ou escrita na raiz, a página transfere essas permissões às pastas antigas informadas. Verifique a lista completa de pastas usadas pelo site. Isso mantém o funcionamento anterior e permite que as áreas privadas do torneio tenham regras próprias. As permissões antigas continuam com o mesmo nível de acesso.

Depois de publicar as regras, confira o site e faça um torneio pequeno com duas contas em dispositivos diferentes. Verifique também as salas normais, o feed e os comentários. Se o site usar regras específicas para heroStats ou posts, elas precisam permitir as operações que o site já realizava. O painel do torneio avisa quando a publicação de resultados estiver pendente.

## Uso

Abra Torneio → Criar torneio e entre com o e-mail e a senha da conta administradora autorizada. A senha do administrador do torneio é validada pelo Firebase Authentication. A senha antiga do site está no código público e não é uma proteção segura para os dados privados do torneio.

Escolha os participantes, a data, os personagens disponíveis e o formato. No 1v1 com quatro personagens, cada jogador escolhe um. Se ativar o banimento, cada jogador salva um personagem e bane um personagem do adversário. No Melhor de 3 com banimento, cada jogador salva e escolhe um segundo personagem. Um herói que venceu um combate não pode ser usado novamente na mesma série.

Antes das semifinais, os quatro participantes escolhem um herói que já jogaram, em ordem de pontos e, depois, de menos confrontos perdidos. Persistindo o empate, a ordem é sorteada por moeda. Um herói escolhido sai das opções dos demais. Quem não tiver heróis anteriores disponíveis segue sem pré-escolha. Depois, os heróis restantes são sorteados sem repetição até cada semifinalista ter quatro. São necessários pelo menos 16 heróis disponíveis para as semifinais.

O painel do administrador oferece **Baixar histórico JSON**, com os sorteios registrados, os heróis efetivamente jogados e as escolhas e desempates das semifinais. Ao fim, o pódio mostra campeão, vice e terceiro lugar.

Sem disputa específica de terceiro lugar, a posição segue a rodada de eliminação. No suíço sem finais, vale a pontuação. Empates restantes usam derrotas e moeda, com o sorteio registrado no histórico.

O administrador define os confrontos manualmente, inicia o torneio e acompanha os códigos internos dos confrontos. Os participantes entram pelo código do torneio, escolhem seu nome e cadastram uma senha na primeira vez. Quem cadastrar primeiro fica associado àquele nome. Compartilhe o código apenas com o grupo e oriente cada pessoa a cadastrar seu nome. O administrador pode redefinir o acesso de um jogador.

O sorteio é preparado com aleatoriedade do navegador e salvo no banco em áreas privadas de cada participante. Cada jogador revela seus próprios personagens uma vez. Os personagens não se repetem na rodada. É preciso haver personagens suficientes para todos os participantes e o tamanho escolhido. Com personagens fixos, o sorteio inicial permanece até o fim.

Na dupla eliminação, o administrador organiza as rodadas com base nas derrotas. No suíço, cada vitória e cada folga valem um ponto. A folga não conta como derrota e os confrontos da fase suíça não se repetem. O padrão é seis rodadas quando há participantes suficientes. Com quatro ou mais jogadores, os quatro melhores avançam às semifinais e os vencedores disputam a final. O administrador decide empates na última vaga e define manualmente os pares. Use Iniciar todos os confrontos depois que os participantes sortearem. O painel Ao Vivo mostra as lutas da rodada e a classificação. O botão Sincronizar painel ao vivo reconstrói o histórico de torneios anteriores.

Em qualquer sistema, escolha iniciar os confrontos juntos ou um por vez. O administrador pode mudar o ritmo quando não houver confrontos em andamento. O limite de personagens excluídos é calculado pela quantidade de jogadores e de personagens por jogador.

No simulador, escolha um nome, retire personagens e defina os pares. Revele os personagens, inicie os confrontos no ritmo escolhido e registre os vencedores. As escolhas e resultados de NPCs ficam apenas no navegador.

Em partidas comuns, use Salvar partida para escolher um código de seis letras ou números. O cronômetro é pausado. Para retomar, os jogadores entram em Entrar em sala com o código escolhido. O código anterior deixa de funcionar. Códigos em uso não podem ser reservados.

O painel permite corrigir confrontos e resultados. Alterar um confronto reinicia aquele confronto e remove rodadas posteriores. Alterar um vencedor pode invalidar combates e rodadas posteriores. Confira o aviso antes de confirmar. Cada combate concluído gera um registro 1v1 no feed. Use Reenviar resultados ao feed se uma publicação ficar pendente.

Ao vivo mostra os torneios abertos, quem já sorteou e a situação dos confrontos. O botão Testar com NPCs exige acesso de administrador e roda uma simulação local, sem criar partidas reais ou alterar o feed.

## Observações

As senhas dos participantes ficam no Firebase Authentication. O banco de dados armazena identificadores de conta e configurações do torneio. Não coloque senhas em arquivos JSON, no repositório ou nos dados do torneio.

A conta de cada participante usa um identificador interno do torneio. Não há recuperação por e-mail para essas contas. O administrador pode redefinir o acesso pelo painel.

O plano gratuito do Firebase tem limites de uso. Confira as cotas do projeto no Console. Esta implementação não usa Cloud Functions.

Os resultados são informados pelos próprios jogadores. Para um grupo de confiança, o administrador pode corrigir erros pelo painel. O site estático não oferece arbitragem independente.

## Alternativa local para as regras

Com Node.js instalado, salve as regras atuais em regras-atuais.json e execute:

    node firebase/merge-tournament-rules.cjs regras-atuais.json regras-unificadas.json --legacy-open=rooms,roomPresence,posts,heroStats,heroStatsBackup,migrations,nameClaims,cafePicks,teamPicks,playerRankingHidden

Ajuste a lista às pastas reais do banco e publique o conteúdo do arquivo gerado em Realtime Database → Regras após revisar. O comando não se conecta ao Firebase.

### Liberação de caixas novas

Battle of Legends volume 3 e Lee vs Ali estão oficialmente disponíveis desde 29/12/2026, inclusive quando a leitura do Firebase não está habilitada. Os mapas do volume 3 comportam 2–4 jogadores; os de Lee vs Ali comportam 2. Os nomes em português conservam a numeração e as chaves de estatísticas antigas.

Para lançamentos futuros, em Ferramentas → **Liberar caixas**, o administrador informa a senha do site e, se ainda não estiver autenticado, entra com sua conta Firebase de administrador de torneios. A disponibilidade é compartilhada entre todos os aparelhos em `catalogReleasesV1`. Nessa pasta, visitantes só leem; administradores autorizados podem criar um registro de liberação uma única vez, sem alterar ou apagar liberações já publicadas. A senha legada do site é apenas uma barreira de interface: a proteção real de escrita é o Firebase Authentication e as regras do banco.

Para habilitar a função em instalações existentes, faça backup das regras atuais do Realtime Database e use a página `tournament-setup.html` para mesclá-las com o fragmento atualizado. Publique as regras unificadas pelo Console Firebase. Não inclua `catalogReleasesV1` entre as pastas legadas de escrita pública.

As novas caixas começam indisponíveis por padrão. Ao liberar uma caixa, confirme o tamanho de cada mapa. Mapas sem tamanho confirmado entram apenas no sorteio geral, não nos sorteios que exigem mapas grandes. As novas partidas guardam a lista de heróis e as caixas para o sorteio de mapas; as listas de torneios e salas já existentes não são reescritas.
