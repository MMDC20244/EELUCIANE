import { auth } from "./firebase-init.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

// Impede que o conteúdo protegido apareça antes da confirmação da sessão.
document.documentElement.style.visibility = "hidden";
let verificacaoConcluida = false;

onAuthStateChanged(auth, (user) => {
  verificacaoConcluida = true;
  if (!user) {
    window.location.replace("login.html");
    return;
  }
  window.usuarioLogado = user;
  document.documentElement.style.visibility = "visible";
  document.dispatchEvent(new CustomEvent("dembe:autenticado", { detail: { user } }));
});

window.sairDaConta = async () => {
  try {
    await signOut(auth);
    window.location.replace("login.html");
  } catch (error) {
    console.error("Não foi possível encerrar a sessão:", error);
    alert("Não foi possível sair agora. Tente novamente.");
  }
};

// Evita deixar uma página invisível caso a inicialização do Firebase falhe.
window.addEventListener("error", () => {
  if (!verificacaoConcluida) document.documentElement.style.visibility = "visible";
}, { once: true });
