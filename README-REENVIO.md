# Reenvio do DEMBEFLIX

1. Faça uma cópia de segurança do projeto atual no GitHub.
2. Extraia `DEMBEFLIX-corrigido-login.zip`.
3. Entre na pasta `EELUCIANE-main` e substitua os arquivos correspondentes no repositório, preservando a pasta raiz e os arquivos de catálogo.
4. Confira `firebase-config.js`: o `projectId` deve ser `dembeflix` e os demais campos devem corresponder ao app Web cadastrado no Firebase.
5. No Firebase Authentication, habilite E-mail/senha e autorize o domínio do Vercel.
6. Faça commit/push para disparar a publicação.
7. Teste em janela anônima: `index.html` deve abrir o login; cadastro deve criar a conta; após login, o catálogo deve abrir; ao sair, o acesso deve voltar ao login.

Não é necessário substituir as regras do Firestore se as regras que você já publicou permitem que cada usuário crie/leia apenas o próprio documento `usuarios/{uid}`. A autenticação principal é feita pelo Firebase Authentication.
