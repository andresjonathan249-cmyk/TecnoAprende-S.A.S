import { db } from "./firebase-config.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// 🔥 REDIRECCIÓN SEGÚN ROL Y CURSO
function redirigirSegunUsuario(data) {
  sessionStorage.setItem("userData", JSON.stringify(data));

  if(data.rol === "administrador") {
    window.location.href = "admin.html";

  } else if(data.rol === "profesor") {
    window.location.href = "profesor.html";

  } else if(data.rol === "estudiante") {
    switch(data.cursos) {
      case "6°":  window.location.href = "sexto.html";    break;
      case "7°":  window.location.href = "septimo.html";  break;
      case "8°":  window.location.href = "octavo.html";   break;
      case "9°":  window.location.href = "noveno.html";   break;
      case "10°": window.location.href = "decimo.html";   break;
      case "11°": window.location.href = "undecimo.html"; break;
      default:
        document.getElementById("loginError").textContent = "⚠️ Curso no definido";
    }
  } else {
    document.getElementById("loginError").textContent = "⚠️ Rol no definido";
  }
}


// 🔐 LOGIN
window.addEventListener("load", () => {

  // ✅ Limpia sesión anterior para que SIEMPRE muestre el login
  sessionStorage.removeItem("userData");

  const loginBtn      = document.getElementById("btnLogin");
  const emailInput    = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const loginError    = document.getElementById("loginError");

  if(!loginBtn) return;

  loginBtn.addEventListener("click", async () => {

    loginError.textContent = "";

    const email    = String(emailInput.value).trim();
    const password = String(passwordInput.value).trim();

    if(!email || !password){
      loginError.textContent = "⚠️ Completa todos los campos";
      return;
    }

    // ✅ Feedback visual
    loginBtn.textContent = "Cargando...";
    loginBtn.disabled = true;

    try{

      const docRef  = doc(db, "usuarios", email);
      const docSnap = await getDoc(docRef);

      if(docSnap.exists()){
        const data = docSnap.data();

        if(data.password === password){
          // ✅ Login correcto — guarda y redirige
          redirigirSegunUsuario(data);

        } else {
          loginError.textContent = "❌ Contraseña incorrecta";
          loginBtn.textContent = "Entrar";
          loginBtn.disabled = false;
        }

      } else {
        loginError.textContent = "❌ Usuario no encontrado";
        loginBtn.textContent = "Entrar";
        loginBtn.disabled = false;
      }

    } catch(err){
      console.error(err);
      loginError.textContent = "❌ Error al conectar con la base de datos";
      loginBtn.textContent = "Entrar";
      loginBtn.disabled = false;
    }

  });

});