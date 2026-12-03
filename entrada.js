import { auth } from "./firebase-init.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

onAuthStateChanged(auth, (user) => {
  window.location.replace(user ? "catalogo.html" : "login.html");
}, (error) => {
  console.error("Não foi possível verificar a sessão:", error);
  window.location.replace("login.html");
});
