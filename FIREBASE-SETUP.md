# DEMBEFLIX — autenticação Firebase

## Configuração já incluída
O arquivo `firebase-config.js` foi mantido com os dados do aplicativo Web que já estavam no projeto original (projeto `dembeflix`). Não substitua esses valores se eles forem os mesmos exibidos em Configurações do projeto > Seus apps > Aplicativo da Web.

## Conferir no Firebase (não precisa recriar o projeto)
1. Abra **Authentication > Sign-in method** e habilite **E-mail/senha**.
2. Em **Authentication > Settings > Authorized domains**, confirme que o domínio publicado no Vercel está na lista (por exemplo, `seu-projeto.vercel.app`).
3. O cadastro cria a conta no Firebase Authentication. O perfil básico também tenta ser salvo em `usuarios/{uid}` no Firestore. Se a regra existente não permitir essa gravação, a autenticação continua funcionando normalmente.
4. Não altere as regras do Firestore que você já publicou só para instalar estes arquivos. Se aparecer erro de permissão no perfil, confira se a regra permite ao usuário autenticado criar somente o próprio documento `usuarios/{uid}`.

## Como funciona
- `index.html`: envia visitantes sem sessão para `login.html`; usuários autenticados vão para `catalogo.html`.
- `login.html` / `login.js`: cadastro, login e recuperação de senha pelo Firebase Authentication.
- `auth-guard.js`: protege o catálogo e o player contra acesso sem sessão.
- `firebase-config.js`: configuração do aplicativo Web Firebase.

## Publicação no Vercel
1. Faça backup do repositório atual.
2. Extraia o ZIP e substitua os arquivos do projeto pelos arquivos desta pasta, mantendo todos na mesma raiz do projeto.
3. Confirme que `firebase-config.js` contém a configuração do seu app Web.
4. Envie as alterações ao GitHub (commit e push) ou faça novo deploy no Vercel.
5. Abra o domínio publicado em uma janela anônima para testar o cadastro e o bloqueio do catálogo.

## Observação importante de segurança
A proteção das páginas no navegador controla a navegação normal, mas não torna privados vídeos públicos incorporados do YouTube nem arquivos hospedados em links públicos. Para conteúdo de vídeo realmente restrito, o próprio serviço de hospedagem dos vídeos também precisa validar a autorização. Não coloque senhas ou chaves privadas no JavaScript do site.
