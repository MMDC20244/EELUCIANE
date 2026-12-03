import { auth, db } from "./firebase-init.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  doc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const formLogin = document.getElementById("formLogin");
const formCadastro = document.getElementById("formCadastro");
const mensagem = document.getElementById("mensagemAuth");
const botaoEntrar = document.getElementById("botaoEntrar");
const botaoCadastro = document.getElementById("botaoCadastro");

function mostrarMensagem(texto, erro = false) {
  mensagem.textContent = texto;
  mensagem.style.color = erro ? "#ff7777" : "#7ee2a8";
}

function alternarFormulario(tipo) {
  const mostrarLogin = tipo === "login";
  formLogin.classList.toggle("formEscondido", !mostrarLogin);
  formCadastro.classList.toggle("formEscondido", mostrarLogin);
  botaoEntrar.classList.toggle("opcaoAtiva", mostrarLogin);
  botaoCadastro.classList.toggle("opcaoAtiva", !mostrarLogin);
  botaoEntrar.setAttribute("aria-selected", String(mostrarLogin));
  botaoCadastro.setAttribute("aria-selected", String(!mostrarLogin));
  mostrarMensagem("");
}

botaoEntrar.addEventListener("click", () => alternarFormulario("login"));
botaoCadastro.addEventListener("click", () => alternarFormulario("cadastro"));

// Se já estiver autenticado, não precisa passar novamente pela tela de acesso.
onAuthStateChanged(auth, (user) => {
  if (user) window.location.replace("catalogo.html");
});

formLogin.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = document.getElementById("loginEmail").value.trim();
  const senha = document.getElementById("loginSenha").value;
  const submit = formLogin.querySelector('button[type="submit"]');

  if (!email || !senha) return mostrarMensagem("Informe seu e-mail e sua senha.", true);
  submit.disabled = true;
  submit.textContent = "Entrando...";
  try {
    await signInWithEmailAndPassword(auth, email, senha);
    window.location.replace("catalogo.html");
  } catch (error) {
    mostrarMensagem(mensagemFirebase(error), true);
    submit.disabled = false;
    submit.textContent = "Entrar";
    console.error("Erro no login:", error);
  }
});

formCadastro.addEventListener("submit", async (event) => {
  event.preventDefault();
  const nome = document.getElementById("cadNome").value.trim();
  const email = document.getElementById("cadEmail").value.trim();
  const senha = document.getElementById("cadSenha").value;
  const confirma = document.getElementById("cadConfirmaSenha").value;
  const submit = formCadastro.querySelector('button[type="submit"]');

  if (!nome || !email || !senha || !confirma) {
    return mostrarMensagem("Preencha todos os campos para criar sua conta.", true);
  }
  if (senha.length < 6) return mostrarMensagem("A senha precisa ter pelo menos 6 caracteres.", true);
  if (senha !== confirma) return mostrarMensagem("As senhas não coincidem.", true);

  submit.disabled = true;
  submit.textContent = "Criando conta...";
  mostrarMensagem("Criando sua conta...");

  try {
    const credencial = await createUserWithEmailAndPassword(auth, email, senha);
    await updateProfile(credencial.user, { displayName: nome });

    await setDoc(doc(db, "usuarios", credencial.user.uid), {
      uid: credencial.user.uid,
      nome,
      email,
      status: "ativo",
      criadoEm: serverTimestamp()
    });

    mostrarMensagem("Conta criada com sucesso! Abrindo o catálogo...");
    window.location.replace("catalogo.html");
  } catch (error) {
    console.error("Erro no cadastro:", error);
    // Se a conta Auth foi criada, mas o perfil falhou, não deixa a pessoa sem orientação.
    if (error.code === "permission-denied" && auth.currentUser) {
      mostrarMensagem("Sua conta foi criada, mas não foi possível salvar o perfil. Confira as regras do Firestore e entre novamente.", true);
    } else {
      mostrarMensagem(mensagemFirebase(error), true);
    }
    submit.disabled = false;
    submit.textContent = "Criar minha conta";
  }
});

function mensagemFirebase(error) {
  const code = error?.code || "";
  const mensagens = {
    "auth/email-already-in-use": "Este e-mail já possui cadastro. Use a opção Entrar.",
    "auth/invalid-email": "Digite um endereço de e-mail válido.",
    "auth/weak-password": "A senha precisa ter pelo menos 6 caracteres.",
    "auth/invalid-credential": "E-mail ou senha incorretos.",
    "auth/user-disabled": "Esta conta foi desativada.",
    "auth/too-many-requests": "Muitas tentativas. Aguarde alguns minutos e tente novamente.",
    "auth/operation-not-allowed": "Ative o método E-mail/senha em Firebase Authentication.",
    "auth/unauthorized-domain": "Autorize o domínio do site em Firebase Authentication > Configurações.",
    "auth/network-request-failed": "Falha de conexão. Verifique sua internet e tente novamente.",
    "permission-denied": "O Firestore recusou salvar o perfil. Confira as regras da coleção usuarios."
  };
  return mensagens[code] || `Não foi possível concluir. Código: ${code || "erro desconhecido"}.`;
}
