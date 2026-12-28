# Salas ao vivo

O botão Ao vivo na página inicial abre a lista de salas ainda não encerradas. O cronômetro da série soma o tempo dos combates concluídos ao do combate atual. Escolhas secretas só aparecem depois que os heróis são revelados.

Clientes desta versão registram a presença do jogador em `roomPresence`, removida ao sair ou quando o Firebase detecta a desconexão. O painel mostra o estado ao lado de cada nome. Para salas ou conexões de versões anteriores, o estado pode aparecer como sem confirmação. O acesso de leitura e escrita desse caminho precisa ser permitido pelas regras do Realtime Database.

Esta versão não apaga salas automaticamente por idade. A data e a hora de criação no painel seguem o fuso do dispositivo que está consultando. Clientes antigos ainda podem executar a limpeza antiga até serem atualizados.

A lixeira solicita a senha de administrador já usada pelo site em cada exclusão e remove somente a sala selecionada. O feed permanece intacto.

## Segurança

A validação da senha segue o mecanismo existente no navegador. A senha está no JavaScript público e essa validação não impede chamadas diretas ao Firebase. Para impedir exclusões por pessoas sem autorização, é necessário configurar autenticação no servidor e regras do Realtime Database que restrinjam a exclusão de salas. Ao alterar as regras, revise também os fluxos de fechamento e limpeza de salas do site.

