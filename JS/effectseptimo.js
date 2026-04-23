import { db } from "./firebase-config.js";

import { 
  collection, 
  query, 
  where, 
  doc, 
  getDoc, 
  updateDoc,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

let user;
let userRef;
let xp = 0;
let level = 1;
let currentSubject = "";
let posicionAnterior = null;

// 🗂 MAPA: nombre visible → ID en Firestore
const materiaMap = {
  "Matemáticas": "matematicas",
  "Inglés": "ingles4",
  "Lengua": "lengua",
  "Ciencias": "ciencias"
};

// 🔔 NOTIFICACIONES
let panelNoti;
let listaNoti;
let logoNotif;
let totalAnterior = 0;

// 🧭 NAVEGACIÓN PROGRESIVA
let nivelActual = "subjects"; // "subjects" → "periods" → "contentArea"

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
      const rawText = btn.childNodes[0].textContent.trim();
      const cleanName = rawText.replace(/[^\p{L}\p{N}\s]/gu, "").trim();
      openSubject(cleanName);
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
  logoNotif.classList.remove("notif");
}


// 🔔 TIEMPO REAL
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
          name:  data.nombre,
          level: data.level || 1,
          xp:    data.xp    || 0
        });
      }
    });
 
    rankingArray.sort((a,b)=>{
      if(b.level === a.level) return b.xp - a.xp;
      return b.level - a.level;
    });
 
    const cursoTexto = convertirCursoTexto(cursoActual);
 
    // ── posición actual del usuario ──
    const miPosicion = rankingArray.findIndex(p => p.name === user.nombre);
 
    // ── efecto campeón si subió a #1 ──
    if(miPosicion === 0 && posicionAnterior !== 0 && posicionAnterior !== null){
      efectoCampeon();
    }
    posicionAnterior = miPosicion;
 
    // ── helpers ──
    function ini(name){
      return (name || "?").split(" ").map(w => w[0]).join("").toUpperCase().slice(0,2);
    }
 
    // ── PODIO (top 3) ──
    const top = rankingArray.slice(0, 3);
    const p1  = top[0] || null;
    const p2  = top[1] || null;
    const p3  = top[2] || null;
 
    const podiumHTML = `
      <div class="rk-podium-area">
        ${p2 ? `
        <div class="rk-pod rk-pod-2">
          <div class="rk-pod-top">
            <div class="rk-avatar rk-av-2">${ini(p2.name)}</div>
            <div class="rk-pod-name">${p2.name}</div>
            <div class="rk-pod-xp">Nv.${p2.level} · ${p2.xp}xp</div>
          </div>
          <div class="rk-block rk-block-2">2</div>
        </div>` : ""}
        ${p1 ? `
        <div class="rk-pod rk-pod-1">
          <div class="rk-pod-top">
            <div class="rk-crown">👑</div>
            <div class="rk-avatar rk-av-1">${ini(p1.name)}</div>
            <div class="rk-pod-name">${p1.name}</div>
            <div class="rk-pod-xp">Nv.${p1.level} · ${p1.xp}xp</div>
          </div>
          <div class="rk-block rk-block-1">1</div>
        </div>` : ""}
        ${p3 ? `
        <div class="rk-pod rk-pod-3">
          <div class="rk-pod-top">
            <div class="rk-avatar rk-av-3">${ini(p3.name)}</div>
            <div class="rk-pod-name">${p3.name}</div>
            <div class="rk-pod-xp">Nv.${p3.level} · ${p3.xp}xp</div>
          </div>
          <div class="rk-block rk-block-3">3</div>
        </div>` : ""}
      </div>
    `;
 
    // ── LISTA (4 en adelante) ──
    const restHTML = rankingArray.slice(3).map((player, i) => {
      const idx    = i + 4;
      const esYo   = player.name === user.nombre;
      return `
        <div class="rk-row ${esYo ? "rk-row-yo" : ""}">
          <div class="rk-rank">#${idx}</div>
          <div class="rk-av rk-av-n">${ini(player.name)}</div>
          <div class="rk-nm">${player.name}</div>
          <div class="rk-lv">Nv.${player.level}</div>
          <div class="rk-xp">${player.xp}xp</div>
        </div>`;
    }).join("");
 
    document.getElementById("rankingArea").innerHTML = `
      <div class="rk-tag">RANKING EN VIVO</div>
      <h2 class="rk-title">🏆 Ranking <span>${cursoTexto}</span></h2>
      ${podiumHTML}
      ${rankingArray.length > 3 ? `<div class="rk-divider"></div><div class="rk-list">${restHTML}</div>` : ""}
    `;
 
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

  nivelActual = "periods"; // 🧭 registrar nivel

  const periodContainer = document.getElementById("periods");
  periodContainer.innerHTML = "";

  const descripciones = [
    "El verbo to be es fundamental en inglés y se usa para expresar identidad y estado. En esta prueba se evaluará su uso básico en presente.",
    "Was y were son formas pasadas del verbo to be. En esta prueba se evaluará su uso básico para hablar en pasado.",
    "There was y there were se usan para expresar existencia en pasado. En esta prueba se evaluará su uso básico.",
    "Repaso y consolidación de lo aprendido Los verbos regulares en inglés forman el pasado agregando -ed. En esta prueba se evaluará su uso básico.",
    "Actividades de refuerzo y evaluacióEsta evaluación final mide los conocimientos sobre el verbo to be, was/were, there was/there were y los verbos regulares, evaluando su uso correcto en diferentes contextos.",
    "Este juego final permite reforzar los conocimientos sobre el verbo to be, was/were, there was/there were y los verbos regulares de forma dinámica y divertida.",
    "Ejercicios de nivel superior.",
    "Proyecto integrador y trabajo práctico.",
    "Evaluación final y cierre del período."
  ];

  const badges = [
    "intro","práctica","avanza","aprende",
    "evaluación","Juega","superior","proyecto","final"
  ];

  const colores = [
    "c-cyan","c-pink","c-green",
    "c-cyan","c-pink","c-green",
    "c-cyan","c-pink","c-green"
  ];

  for(let i = 1; i <= 6; i++){
    const wrap = document.createElement("div");
    wrap.className = `btn-wrap-clase ${colores[i-1]}`;

    wrap.innerHTML = `
      <div class="button card-clase clases-entrada" onclick="openPeriod(${i})">
        <span class="clase-num">CLASE · ${String(i).padStart(2,"0")}</span>
        <span class="clase-titulo">🎮 ${subject} — Clase ${i}</span>
        <span class="clase-flecha">›</span>
      </div>
      <div class="clase-popup">
        <div class="popup-num">${String(i).padStart(2,"0")}</div>
        <p class="popup-title">${subject} — Clase ${i}</p>
        <p class="popup-desc">${descripciones[i-1]}</p>
        <span class="popup-badge">${badges[i-1]}</span>
      </div>
    `;

    periodContainer.appendChild(wrap);
  }
}


// 🔥 CLASES — lee temas desde Firestore
async function openPeriod(claseNum){

  document.getElementById("periods").classList.add("hidden");
  document.getElementById("contentArea").classList.remove("hidden");

  nivelActual = "contentArea"; // 🧭 registrar nivel

  const contentArea = document.getElementById("contentArea");
  contentArea.innerHTML = `
    <h2>🎯 ${currentSubject} - Clase ${claseNum}</h2>
    <p>Cargando temas...</p>
  `;

  const materiaId = materiaMap[currentSubject];

  if(!materiaId){
    contentArea.innerHTML = `
      <h2>🎯 ${currentSubject} - Clase ${claseNum}</h2>
      <p>⚠️ Esta materia no tiene contenido disponible aún.</p>
    `;
    return;
  }

  try {

    const materiaRef = doc(
      db,
      "cursos",
      user.cursos.trim(),
      "Clases",
      "clase" + claseNum,
      "Materias",
      materiaId
    );

    const [snapMateria, snapUser] = await Promise.all([
      getDoc(materiaRef),
      getDoc(userRef)
    ]);

    if(!snapMateria.exists() || !snapMateria.data().temas || snapMateria.data().temas.length === 0){
      contentArea.innerHTML = `
        <h2>🎯 ${currentSubject} - Clase ${claseNum}</h2>
        <p>⚠️ No hay temas disponibles en esta clase aún.</p>
      `;
      return;
    }

    const temas = snapMateria.data().temas;
    const xpValues = [20, 30, 50];
    const emojis = ["📘", "📗", "📙"];

    // 🔑 Links ya visitados del usuario (guardados en Firestore)
    const linksVisitados = snapUser.data().linksVisitados || {};

    let html = `<h2>🎯 ${currentSubject} - Clase ${claseNum}</h2>`;

    temas.forEach((tema, index) => {
      const xpAmount = xpValues[index] ?? 50;
      const emoji = emojis[index] ?? "📖";

      // 🔑 Clave basada en link + título → si el profe cambia cualquiera de los dos, vuelve a dar XP
      const linkKey = btoa(encodeURIComponent(tema.link + tema.titulo)).replace(/[^a-zA-Z0-9]/g, "").slice(0, 40);
      const yaVisitado = !!linksVisitados[linkKey];
      const xpLabel = yaVisitado ? "✅ ya visitado" : `+${xpAmount} XP`;

      html += `
        <div class="topicCard">
          <a href="${tema.link}" 
             target="_blank" 
             rel="noopener noreferrer"
             onclick="registrarVisita('${linkKey}', ${xpAmount})"
             class="topicLink ${yaVisitado ? "topic-visitado" : ""}">
            ${emoji} ${tema.titulo} (${xpLabel})
          </a>
        </div>
      `;
    });

    contentArea.innerHTML = html;

  } catch(e) {
    console.error(e);
    contentArea.innerHTML = `
      <h2>🎯 ${currentSubject} - Clase ${claseNum}</h2>
      <p>❌ Error al cargar los temas.</p>
    `;
  }
}


// 🔙 VOLVER PROGRESIVO
function goBack(){

  if(nivelActual === "contentArea"){
    // Temas → Clases
    document.getElementById("contentArea").classList.add("hidden");
    document.getElementById("periods").classList.remove("hidden");
    nivelActual = "periods";

  } else if(nivelActual === "periods"){
    // Clases → Principal
    document.getElementById("periods").classList.add("hidden");
    document.getElementById("subjects").classList.remove("hidden");
    document.getElementById("backBtn").classList.add("hidden");
    nivelActual = "subjects";
  }
}


// 🔥 SUMAR XP (uso general)
function addXP(amount){
  xp += amount;
  updateXP();
}


// 🔥 REGISTRAR VISITA A LINK — XP solo la primera vez
async function registrarVisita(linkKey, xpAmount){

  const userSnap = await getDoc(userRef);
  const linksVisitados = userSnap.data().linksVisitados || {};

  // Si ya fue visitado, no hacer nada (el link igual se abre porque el onclick no cancela el href)
  if(linksVisitados[linkKey]) return;

  // Primera vez: marcar como visitado en Firestore
  linksVisitados[linkKey] = true;
  await updateDoc(userRef, { linksVisitados });

  // Dar XP
  xp += xpAmount;
  updateXP();

  // Actualizar visualmente el botón sin recargar la vista
  const anchors = document.querySelectorAll(`a[onclick*="${linkKey}"]`);
  anchors.forEach(a => {
    a.classList.add("topic-visitado");
    a.innerHTML = a.innerHTML.replace(/\(\+\d+ XP\)/, "(✅ ya visitado)");
  });
}


// 🔔 NOTIFICACIÓN VISUAL
function mostrarNotificacion(texto){
  const notif = document.createElement("div");
  notif.className = "notificacion";
  notif.innerText = texto;
  document.body.appendChild(notif);
  setTimeout(()=>{ notif.remove(); }, 3500);
}


// 👑 EFECTO CAMPEÓN
function efectoCampeon(){
  const effect = document.createElement("div");
  effect.className = "championEffect";
  document.body.appendChild(effect);
  mostrarNotificacion("👑 ¡ERES EL NÚMERO 1!");
  setTimeout(()=>{ effect.remove(); }, 3000);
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
window.registrarVisita = registrarVisita;
window.openPeriod = openPeriod;
window.goBack = goBack;


// 🔓 CERRAR SESIÓN
const btnLogout = document.getElementById("btnLogout");

if(btnLogout){
  btnLogout.addEventListener("click", () => {
    sessionStorage.removeItem("userData");
    window.location.href = "login.html";
  });
}