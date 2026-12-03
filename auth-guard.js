import { auth } from "./firebase-init.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

// Oculta a página enquanto o Firebase confirma a sessão, evitando mostrar o catálogo sem login.
document.documentElement.style.visibility = "hidden";

onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.replace("login.html");
    return;
  }

  window.usuarioLogado = user;
  document.documentElement.style.visibility = "visible";
  document.dispatchEvent(new CustomEvent("dembe:autenticado", { detail: { user } }));
}, (error) => {
  console.error("Falha ao verificar autenticação:", error);
  window.location.replace("login.html");
});

window.sairDaConta = async () => {
  try {
    await signOut(auth);
    window.location.replace("login.html");
  } catch (error) {
    console.error("Não foi possível sair:", error);
    alert("Não foi possível encerrar a sessão. Tente novamente.");
  }
};
