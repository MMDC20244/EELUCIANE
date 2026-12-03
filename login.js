import { auth, db } from "./firebase-init.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  onAuthStateChanged,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const formLogin = document.getElementById("formLogin");
const formCadastro = document.getElementById("formCadastro");
const mensagem = document.getElementById("mensagemAuth");
const botaoEntrar = document.getElementById("botaoEntrar");
const botaoCadastro = document.getElementById("botaoCadastro");
const botaoEsqueciSenha = document.getElementById("botaoEsqueciSenha");

function mostrarMensagem(texto, tipo = "sucesso") {
  mensagem.textContent = texto;
  mensagem.classList.toggle("erro", tipo === "erro");
  mensagem.classList.toggle("sucesso", tipo !== "erro");
}

function alternarFormulario(tipo) {
  const loginAtivo = tipo === "login";
  formLogin.classList.toggle("formEscondido", !loginAtivo);
  formCadastro.classList.toggle("formEscondido", loginAtivo);
  botaoEntrar.classList.toggle("opcaoAtiva", loginAtivo);
  botaoCadastro.classList.toggle("opcaoAtiva", !loginAtivo);
  botaoEntrar.setAttribute("aria-selected", String(loginAtivo));
  botaoCadastro.setAttribute("aria-selected", String(!loginAtivo));
  mostrarMensagem("");
}

botaoEntrar.addEventListener("click", () => alternarFormulario("login"));
botaoCadastro.addEventListener("click", () => alternarFormulario("cadastro"));

// Se já existe uma sessão válida, não é necessário pedir login novamente.
onAuthStateChanged(auth, (user) => {
  if (user) window.location.replace("catalogo.html");
});

formLogin.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = document.getElementById("loginEmail").value.trim();
  const senha = document.getElementById("loginSenha").value;
  const botao = formLogin.querySelector('button[type="submit"]');

  if (!email || !senha) return mostrarMensagem("Informe seu e-mail e sua senha.", "erro");
  botao.disabled = true;
  botao.textContent = "Entrando...";
  mostrarMensagem("Validando seu acesso...");

  try {
    await signInWithEmailAndPassword(auth, email, senha);
    window.location.replace("catalogo.html");
  } catch (error) {
    mostrarMensagem(mensagemFirebase(error), "erro");
  } finally {
    botao.disabled = false;
    botao.textContent = "Entrar";
  }
});

formCadastro.addEventListener("submit", async (event) => {
  event.preventDefault();
  const nome = document.getElementById("cadNome").value.trim();
  const email = document.getElementById("cadEmail").value.trim();
  const senha = document.getElementById("cadSenha").value;
  const confirma = document.getElementById("cadConfirmaSenha").value;
  const botao = formCadastro.querySelector('button[type="submit"]');

  if (!nome || !email || !senha || !confirma) return mostrarMensagem("Preencha todos os campos.", "erro");
  if (senha.length < 6) return mostrarMensagem("A senha precisa ter pelo menos 6 caracteres.", "erro");
  if (senha !== confirma) return mostrarMensagem("As senhas não coincidem.", "erro");

  botao.disabled = true;
  botao.textContent = "Criando sua conta...";
  mostrarMensagem("Criando sua conta com segurança...");

  try {
    const credencial = await createUserWithEmailAndPassword(auth, email, senha);
    await updateProfile(credencial.user, { displayName: nome });

    // O cadastro no Authentication é o que autentica a pessoa.
    // O documento do Firestore guarda somente os dados básicos do perfil.
    try {
      await setDoc(doc(db, "usuarios", credencial.user.uid), {
        uid: credencial.user.uid,
        nome,
        email,
        status: "ativo",
        criadoEm: serverTimestamp()
      });
    } catch (firestoreError) {
      // Não bloqueia o acesso se as regras da coleção usuarios não permitirem perfil.
      // A conta já foi criada com sucesso no Firebase Authentication.
      console.warn("Conta criada no Authentication; perfil Firestore não gravado:", firestoreError);
    }

    mostrarMensagem("Conta criada! Abrindo o catálogo...");
    window.location.replace("catalogo.html");
  } catch (error) {
    mostrarMensagem(mensagemFirebase(error), "erro");
  } finally {
    botao.disabled = false;
    botao.textContent = "Criar conta e acessar";
  }
});

botaoEsqueciSenha.addEventListener("click", async () => {
  const email = document.getElementById("loginEmail").value.trim();
  if (!email) {
    mostrarMensagem("Digite seu e-mail no campo acima para receber o link de redefinição.", "erro");
    document.getElementById("loginEmail").focus();
    return;
  }
  try {
    await sendPasswordResetEmail(auth, email);
    mostrarMensagem("Se esse e-mail estiver cadastrado, você receberá uma mensagem para redefinir a senha.");
  } catch (error) {
    mostrarMensagem(mensagemFirebase(error), "erro");
  }
});

function mensagemFirebase(error) {
  const mensagens = {
    "auth/email-already-in-use": "Este e-mail já possui cadastro. Use a opção Entrar.",
    "auth/invalid-email": "Digite um endereço de e-mail válido.",
    "auth/weak-password": "A senha precisa ter pelo menos 6 caracteres.",
    "auth/invalid-credential": "E-mail ou senha incorretos.",
    "auth/user-disabled": "Esta conta foi desativada. Entre em contato com o responsável.",
    "auth/too-many-requests": "Muitas tentativas. Aguarde alguns minutos e tente novamente.",
    "auth/operation-not-allowed": "Ative o método E-mail/senha em Firebase > Authentication > Sign-in method.",
    "auth/unauthorized-domain": "Adicione o domínio do site em Firebase > Authentication > Settings > Authorized domains.",
    "auth/network-request-failed": "Falha de conexão. Verifique sua internet e tente novamente.",
    "auth/missing-password": "Informe uma senha."
  };
  return mensagens[error?.code] || `Não foi possível concluir. Código: ${error?.code || "erro desconhecido"}. Confira o Console do navegador (F12).`;
}
