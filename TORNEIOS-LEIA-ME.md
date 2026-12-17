# Torneios do Unmatched Draft

## Como funciona

- Na página inicial, **Criar torneio** abre o formulário com nome, data e horário, formato, lista de jogadores, personagens disponíveis e senha do administrador.
- A sala recebe um código e um link. Cada jogador escolhe o próprio nome e cria uma senha de pelo menos oito caracteres no primeiro acesso. Nas próximas entradas, usa a senha cadastrada. O administrador pode redefini-la.
- Escolha personagens fixos até o fim ou novo sorteio a cada rodada. No formato 1v1 são dois personagens por jogador. Na Melhor de 3 são quatro por jogador, com etapas de salvar, banir e escolher. Não há repetição entre participantes da mesma rodada. Um novo sorteio pode repetir personagens de rodadas anteriores.
- O criador administra as chaves da primeira rodada e inicia o torneio depois que todos tenham registrado a senha e feito o sorteio. O administrador também pode participar como jogador. As folgas são definidas pelo administrador. Os vencedores avançam nas eliminatórias e sorteiam novamente quando essa opção estiver ativa.
- Cada confronto aparece dentro da sala do torneio. Os participantes iniciam o combate, escolhem seus personagens e registram o vencedor. Na Melhor de 3, vence quem ganhar dois combates. O botão **Ao vivo** mostra o andamento, placar e cronômetro.
- Cada combate finalizado gera um registro no feed e atualiza os contadores dos heróis. O ranking dos jogadores usa os registros do feed. A publicação é feita no servidor, com proteção contra duplicação em novas tentativas.
- O administrador pode cancelar um torneio. Ele sai da lista ao vivo e os combates já registrados permanecem no feed.
- Em **Corrigir torneio**, o administrador pode reorganizar confrontos de uma rodada, corrigir o vencedor ou o tempo de cada combate, inclusive após a final. Alterar o vencedor pode desfazer as rodadas posteriores. Confrontos alterados precisam ser iniciados novamente. O feed e as estatísticas são atualizados pelo servidor. O sistema pede confirmação antes de salvar.
- Também é possível reiniciar um confronto específico e reabrir um torneio cancelado por engano.
- O lápis de uma partida de torneio no feed abre o torneio para que a correção mantenha os resultados e a classificação sincronizados. Use o link ou o código original para acessar torneios finalizados.
- Na criação, escolha eliminação normal ou dupla. Na dupla, uma derrota leva o jogador ao grupo com uma derrota e a segunda o elimina. O administrador define cada rodada entre jogadores com o mesmo número de derrotas. As folgas são escolhidas pelo administrador. Na final, se o invicto perder, acontece uma segunda final. Na Melhor de 3, uma derrota para a eliminação corresponde à derrota na série.
- A senha de administrador é obrigatória para criar. Escolha a quantidade e informe os nomes dos participantes. O site não sorteia adversários. Em cada rodada, o administrador adiciona manualmente os confrontos e as folgas conforme seu chaveamento externo.
- No sistema suíço, escolha a quantidade de rodadas. Para 11 jogadores, a sugestão inicial é de 5 rodadas, com 5 duelos e 1 folga por rodada. Vitória e folga valem 1 ponto, derrota vale 0. O administrador define os pares usando a pontuação exibida. O sistema impede reencontros e prioriza pontuações próximas e folgas para quem ainda não recebeu uma. Empates na classificação permanecem empatados. Na Melhor de 3, a série vale 1 ponto. A folga não gera uma partida no feed.
- O painel **Ao vivo** mostra quem já sorteou, quem aguarda entrada ou sorteio e o estado dos confrontos. Os personagens de cada jogador permanecem privados até a revelação do combate.

## Antes de publicar

O site continua podendo ficar no GitHub Pages. O torneio exige também **Cloud Functions e Cloud Firestore** no mesmo projeto Firebase usado pelo site. A pasta `tournament-backend` contém esse servidor. O ZIP não instala nem publica o servidor automaticamente.

O Firebase exige o plano Blaze para publicar Cloud Functions. Podem ocorrer cobranças conforme o uso. Configure alertas de orçamento e confira o painel do projeto. Consulte [a configuração oficial](https://firebase.google.com/docs/functions/get-started) e [o guia de segredos](https://firebase.google.com/docs/functions/config-env).

**Atenção à senha do site.** A versão atual guarda a senha de administrador no JavaScript público. Qualquer visitante pode descobri-la. O servidor dos torneios aceita a mesma senha porque esse foi o comportamento solicitado, portanto essa senha não oferece proteção forte enquanto continuar pública. Para proteger a administração, migre também as verificações antigas para o servidor e troque a senha. Nunca coloque os segredos do servidor no GitHub.

## Configuração no Windows

1. No Console Firebase, abra o projeto `unmatched-draft`. Confira se ele é o projeto indicado em `firebase-config.js`. Ative o plano Blaze e crie um banco **Cloud Firestore** em modo de produção, se ainda não existir. O código usa a região `us-central1`. Se o Firestore já existir, confira a compatibilidade da localização com os gatilhos de funções.
2. Instale o Node.js 22 e o Firebase CLI. Abra o PowerShell na pasta `tournament-backend` e execute os comandos abaixo.

```powershell
npm install -g firebase-tools
firebase login
npm --prefix .\functions install
npm --prefix .\functions test
```

3. Cadastre os dois segredos. No primeiro, informe a senha de administrador usada no site. No segundo, informe uma sequência aleatória de pelo menos 24 caracteres. Para gerar uma sequência, execute `node -e "process.stdout.write(require('node:crypto').randomBytes(48).toString('base64url'))"` e copie o resultado para a solicitação do Firebase. Guarde esse segredo em local privado e mantenha-o estável para que as senhas dos jogadores continuem funcionando.

```powershell
firebase functions:secrets:set TOURNAMENT_ADMIN_PASSWORD --project unmatched-draft
firebase functions:secrets:set TOURNAMENT_PASSWORD_PEPPER --project unmatched-draft
```

4. Confira as regras do **Cloud Firestore**. Os caminhos `tournamentPrivate`, `tournamentSessions`, `tournamentOutbox` e `tournamentRateLimits` devem estar inacessíveis diretamente aos clientes. As funções usam o Admin SDK. Em um Firestore novo, as regras de produção bloqueiam o acesso direto. O arquivo `firestore.rules.example` é um exemplo que bloqueia todo o banco. Se o Firestore já atende outros recursos, preserve as regras existentes e verifique se nenhuma regra ampla permite acesso a esses caminhos. Não publique o exemplo sobre regras existentes sem revisá-las.
5. Publique as funções a partir de `tournament-backend`.

```powershell
firebase deploy --only functions:tournaments --project unmatched-draft
```

6. Envie os arquivos do site para o GitHub Pages, incluindo `tournaments.js`, `tournaments.css`, as alterações em `index.html` e o restante da versão. A pasta `tournament-backend` pode ficar no repositório para manutenção. O botão de torneio chama a função no projeto indicado por `firebase-config.js`.
7. Crie um torneio de teste com duas contas em navegadores diferentes. Confira o retorno à sala, o sorteio, o placar e a publicação no feed. O botão **Reenviar resultados pendentes** permite ao administrador tentar novamente uma publicação que falhou.

Se aparecer erro de permissão no servidor, confira as permissões da conta de serviço das funções para ler e gravar no Firestore e no Realtime Database. O endereço padrão do Realtime Database é `https://unmatched-draft-default-rtdb.firebaseio.com`. Se o projeto usar outro endereço, configure `TOURNAMENT_RTDB_URL` no ambiente das funções antes de publicar.

## Observações

- A data é informativa. O administrador inicia o torneio manualmente.
- A primeira rodada exige dois personagens diferentes por jogador em 1v1 ou quatro na Melhor de 3. Com os 63 personagens atuais, o limite é de 31 ou 15 jogadores, respectivamente, antes de excluir personagens.
- Ao criar o torneio, guarde a chave privada exibida. Para entrar como administrador em outro dispositivo, informe a senha do site e essa chave. Enquanto houver uma sessão de administrador ativa, é possível gerar uma nova chave e invalidar a anterior.
- Os confrontos são salas internas do torneio, compartilhadas na mesma página. Eles não criam códigos independentes de sala.
- O primeiro acesso a um nome permite criar sua senha. Combine previamente quem fará cada cadastro para evitar que alguém reserve o nome de outra pessoa. O administrador pode redefinir uma senha cadastrada.
- As sessões expiram após sete dias. O jogador pode entrar novamente com a senha. Os dados do torneio permanecem no servidor.
- As funções foram verificadas com testes locais do motor e da API simulada. A publicação e a integração com o Firebase real ainda precisam ser validadas no projeto.
