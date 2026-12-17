# Configurar os torneios gratuitos

O site continua no GitHub Pages e usa o Firebase. O servidor dos torneios roda no plano Free do Supabase. O código do servidor fica em `servidor/`. Nenhum segredo deve ser salvo no GitHub.

Esta alteração está em uma proposta de atualização. Configure e teste o servidor antes de mesclar a proposta na branch principal.

## 1. Supabase

1. Crie um projeto no plano Free em https://supabase.com/dashboard.
2. No **SQL Editor**, execute o conteúdo de `servidor/schema.sql`.
3. Em **Edge Functions > Deploy a new function > Via Editor**, crie a função `torneio`. Cole todo o conteúdo de `servidor/index.ts` e publique.
4. Nos detalhes da função, desative **Verify JWT**. A própria função verifica as sessões e senhas dos torneios.

## 2. Firebase

1. No projeto Firebase do site, habilite **Authentication > Sign-in method > Email/Password** se necessário.
2. Em **Authentication > Users**, crie uma conta exclusiva de publicação. Guarde o UID, o e-mail e a senha em local seguro.
3. Guarde uma cópia das regras atuais de **Realtime Database > Rules**. A conta precisa ler e gravar `heroStats` e as publicações `posts/tournament_...`.
4. O arquivo `servidor/mesclar-regras-firebase.cjs` pode acrescentar as permissões sem substituir as regras existentes. Com Node.js instalado, salve as regras atuais como `regras-atuais.json` e execute, substituindo UID pelo identificador da conta.

   ```powershell
   node servidor/mesclar-regras-firebase.cjs regras-atuais.json UID regras-mescladas.json
   ```

5. Revise o arquivo gerado antes de colá-lo em **Realtime Database > Rules**. Regras de validação existentes precisam aceitar os campos do torneio. Uma regra ampla na raiz continua valendo para os filhos. Se precisar de ajuda para mesclar, compartilhe as regras atuais sem senhas.

## 3. Segredos do Supabase

Em **Edge Functions > Secrets**, cadastre os nomes abaixo. Guarde os valores privados apenas no painel.

| Nome | Valor |
| --- | --- |
| `TOURNAMENT_ADMIN_PASSWORD` | Senha privada de 12 a 128 caracteres para administrar torneios |
| `TOURNAMENT_PASSWORD_PEPPER` | Sequência aleatória de pelo menos 32 caracteres |
| `FIREBASE_WEB_API_KEY` | Campo `apiKey` de `firebase-config.js` |
| `FIREBASE_DATABASE_URL` | Campo `databaseURL` de `firebase-config.js` |
| `FIREBASE_PUBLISH_EMAIL` | E-mail da conta Firebase criada para publicar |
| `FIREBASE_PUBLISH_PASSWORD` | Senha dessa conta Firebase |

Use um gerador de senhas para os dois primeiros valores. A senha administrativa antiga do site está visível no JavaScript e não serve como segredo do servidor. Alterar o pepper invalida as senhas de jogadores existentes. O Supabase fornece as credenciais do próprio banco automaticamente.

## 4. Conectar e testar

1. Copie a URL pública da função `torneio` e preencha `window.TOURNAMENT_API_URL` em `tournament-config.js` nesta proposta.
2. Abra a URL da função no navegador. Ela deve mostrar `database: true`, `secretsConfigured: true` e `ok: true`.
3. Mescle a proposta na branch principal depois da configuração. Crie um torneio de teste com dois jogadores e confira cadastro, sorteio, combate e publicação no feed.
4. Se houver publicação pendente, confira os segredos e as regras Firebase. Em **Acesso admin**, use **Reenviar resultados pendentes**.

## Uso

Há eliminação normal, dupla e sistema suíço. O administrador escolhe confrontos, folgas e correções. Os jogadores entram com nome e senha, e os sorteios são exclusivos por rodada. No Melhor de 3, cada combate gera um registro. O primeiro cadastro de cada nome define sua senha. O administrador pode redefinir o acesso.

O plano Free tem cotas e pode pausar projetos inativos. O Firebase Spark também tem limites. Os testes locais usam serviços simulados. A integração real depende da configuração acima.
