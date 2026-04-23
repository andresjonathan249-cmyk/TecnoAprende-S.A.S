import { db } from "./firebase-config.js";

import { 
  collection, 
  query, 
  where, 
  doc, 
  getDoc, 
  updateDoc,
  onSnapshot,
  orderBy
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

let user;
let userRef;
let xp = 0;
let level = 1;
let currentSubject = "";
let posicionAnterior = null;

// 🔔 NOTIFICACIONES
let panelNoti;
let listaNoti;
let logoNotif;
let totalAnterior = 0;

// 🚀 INICIO
window.addEventListener("load", async ()=>{

  user = JSON.parse(sessionStorage.getItem("userData"));

  if(!user){
    window.location.href = "login.html";
    return;
  }

  document.getElementById("welcomeUser").textContent =
  "Bienvenido " + user.nombre + " 🚀";

  userRef = doc(db, "usuarios", user.nombre);

  const snap = await getDoc(userRef);

  if(snap.exists()){
    const data = snap.data();
    xp = data.xp || 0;
    level = data.level || 1;
  }

  updateXP(false);
  activarRankingTiempoReal();

  // 🔥 BOTONES MATERIAS
  const subjectButtons = document.querySelectorAll("#subjects .button");

  subjectButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      openSubject(btn.textContent.trim());
    });
  });

  // 🔔 ELEMENTOS HTML
  panelNoti = document.getElementById("panelNotificaciones");
  listaNoti = document.getElementById("listaNotificaciones");
  logoNotif = document.getElementById("btnNotificaciones");

  if(logoNotif){
    logoNotif.addEventListener("click", toggleNotificaciones);
  }

  activarNotificaciones();

});


// 🔔 ABRIR / CERRAR PANEL
function toggleNotificaciones(){
  panelNoti.classList.toggle("hidden");

  // quitar punto rojo al abrir
  logoNotif.classList.remove("notif");
}


// 🔔 TIEMPO REAL (🔥 CORREGIDO)
function activarNotificaciones(){

  const cursoActual = (user.cursos || "").trim();

  const q = query(
    collection(db, "notificaciones"),
    where("curso", "==", cursoActual)
  );

  onSnapshot(q, (snapshot)=>{

    let html = "";
    let totalActual = snapshot.size;

    snapshot.forEach(docu=>{
      const d = docu.data();

      html += `
        <div class="notiCard">
          📢 ${d.mensaje}
        </div>
      `;
    });

    listaNoti.innerHTML = html || "Sin notificaciones";

    if(totalActual > 0){
      logoNotif.classList.add("notif");
    }

    if(totalActual > totalAnterior){
      mostrarNotificacion("📢 Nuevo anuncio");
    }

    totalAnterior = totalActual;

  });

}


// 🔥 GUARDAR XP
async function saveData(){
  await updateDoc(userRef, {
    xp: xp,
    level: level
  });
}


// 🔥 SISTEMA XP
function updateXP(showAlert = true){

  let required = level * 100;
  let percent = (xp / required) * 100;

  if(percent >= 100){
    level++;
    xp = 0;

    if(showAlert){
      alert("🔥 SUBISTE A NIVEL " + level);
    }
  }

  document.getElementById("xpBar").style.width = percent + "%";
  document.getElementById("levelText").innerText =
  "Nivel " + level + " | XP: " + xp + " / " + required;

  saveData();
}


// 🔥 RANKING
function activarRankingTiempoReal(){

  const cursoActual = user.cursos;

  const q = query(
    collection(db, "usuarios"),
    where("cursos", "==", cursoActual)
  );

  onSnapshot(q, (snapshot)=>{

    let rankingArray = [];

    snapshot.forEach((documento)=>{
      const data = documento.data();

      if(data.nombre){
        rankingArray.push({
          name: data.nombre,
          level: data.level || 1,
          xp: data.xp || 0
        });
      }
    });

    rankingArray.sort((a,b)=>{
      if(b.level === a.level){
        return b.xp - a.xp;
      }
      return b.level - a.level;
    });

    const cursoTexto = convertirCursoTexto(cursoActual);

    let html = `<h2>🏆 Ranking ${cursoTexto}</h2>`;

    rankingArray.forEach((player,index)=>{

      let icono = "👤";
      if(index === 0) icono = "👑";
      else if(index === 1) icono = "🥈";
      else if(index === 2) icono = "🥉";

      html+=`
      <div class="rankCard ${index===0 ? "topOne" : ""}">
        #${index+1} ${icono} ${player.name}<br>
        Nivel ${player.level} | XP ${player.xp}
      </div>`;
    });

    document.getElementById("rankingArea").innerHTML = html;

  });

}


// 🔥 CURSO TEXTO
function convertirCursoTexto(curso){
  switch(curso){
    case "6°": return "Sexto";
    case "7°": return "Séptimo";
    case "8°": return "Octavo";
    case "9°": return "Noveno";
    case "10°": return "Décimo";
    case "11°": return "Undécimo";
    default: return curso;
  }
}


// 🔥 MATERIAS
function openSubject(subject){

  currentSubject = subject;

  document.getElementById("subjects").classList.add("hidden");
  document.getElementById("periods").classList.remove("hidden");
  document.getElementById("backBtn").classList.remove("hidden");

  let periodContainer = document.getElementById("periods");
  periodContainer.innerHTML = "";

  for(let i = 1; i <= 4; i++){
    periodContainer.innerHTML += `
      <div class="button" onclick="openPeriod(${i})">
        🔥 ${subject} - Periodo ${i}
      </div>
    `;
  }
}


// 🔥 PERIODOS
function openPeriod(period){

  document.getElementById("periods").classList.add("hidden");
  document.getElementById("contentArea").classList.remove("hidden");

  document.getElementById("contentArea").innerHTML = `
    <h2>🎯 ${currentSubject} - Periodo ${period}</h2>
    <div class="topicCard" onclick="addXP(20)">📘 Tema 1 (+20 XP)</div>
    <div class="topicCard" onclick="addXP(30)">📗 Tema 2 (+30 XP)</div>
    <div class="topicCard" onclick="addXP(50)">📙 Tema 3 (+50 XP)</div>
  `;
}


// 🔙 VOLVER
function goBack(){
  document.getElementById("subjects").classList.remove("hidden");
  document.getElementById("periods").classList.add("hidden");
  document.getElementById("contentArea").classList.add("hidden");
  document.getElementById("backBtn").classList.add("hidden");
}


// 🔥 SUMAR XP
function addXP(amount){
  xp += amount;
  updateXP();
}


// 🔔 NOTIFICACIÓN VISUAL
function mostrarNotificacion(texto){

  const notif = document.createElement("div");
  notif.className = "notificacion";
  notif.innerText = texto;

  document.body.appendChild(notif);

  setTimeout(()=>{
    notif.remove();
  }, 3500);
}


// 👑 EFECTO CAMPEÓN
function efectoCampeon(){

  const effect = document.createElement("div");
  effect.className = "championEffect";

  document.body.appendChild(effect);

  mostrarNotificacion("👑 ¡ERES EL NÚMERO 1!");

  setTimeout(()=>{
    effect.remove();
  }, 3000);
}


// 🌌 LOGO SCROLL
window.addEventListener("scroll", () => {
  const logo = document.querySelector(".logoEmpresa");

  if(window.scrollY > 100){
    logo.classList.add("logoSmall");
  } else {
    logo.classList.remove("logoSmall");
  }
});

window.addEventListener("scroll", () => {
  const logo = document.querySelector(".logoEmpresa");

  if(window.scrollY > 120){
    logo.classList.add("logoCorner");
  } else {
    logo.classList.remove("logoCorner");
  }
});


// 🔝 VOLVER ARRIBA
function volverInicio(){
  window.scrollTo({ top:0, behavior:"smooth" });
}


// 🔓 EXPORT GLOBAL
window.addXP = addXP;
window.openPeriod = openPeriod;
window.goBack = goBack;

// Botón de cerrar sesión
const btnLogout = document.getElementById("btnLogout");

if(btnLogout){
  btnLogout.addEventListener("click", () => {
    // Limpiar sesión opcional
    sessionStorage.removeItem("userData"); // borra datos de sesión
    // Redirigir al login
    window.location.href = "login.html"; // cambia por tu ruta real
  });
}