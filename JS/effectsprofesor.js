import { db } from "./firebase-config.js";

import { 
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  getDocs,
  query,
  where,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

let cursoProfesor = "";

// 🔐 INICIO
window.addEventListener("load", async ()=>{

  const user = JSON.parse(sessionStorage.getItem("userData"));

  if(!user){
    window.location.href = "login.html";
    return;
  }

  try{

    const userRef = doc(db, "usuarios", user.nombre);
    const snap = await getDoc(userRef);

    if(!snap.exists()){
      window.location.href = "login.html";
      return;
    }

    const data = snap.data();

    if(data.rol !== "profesor"){
      window.location.href = "login.html";
      return;
    }

    document.getElementById("infoDocente").innerText =
      "👨‍🏫 " + data.nombre + " | Grado " + data.grado;

    cursoProfesor = data.cursos || data.grado;

    if(!cursoProfesor.includes("°")){
      cursoProfesor += "°";
    }

    const inputCurso = document.getElementById("curso");
    inputCurso.value = cursoProfesor;
    inputCurso.disabled = true;

    mostrar("crear");
    activarPanelAnuncios();

  }catch(error){
    console.error(error);
    window.location.href = "login.html";
  }

});


// 🔐 LOGOUT
window.logout = function(){
  sessionStorage.clear();
  window.location.href = "login.html";
};


// 🔄 NAVEGACIÓN
window.mostrar = function(id){

  document.querySelectorAll(".section").forEach(sec=>{
    sec.style.display = "none";
  });

  document.getElementById(id).style.display = "block";

  if(id === "verMisiones"){
    cargarMisiones();
  }

  if(id === "ranking"){
    cargarRanking();
  }

  if(id === "anuncios"){
    activarPanelAnuncios();
  }

};


// 🔥 CREAR CLASE
window.crearMision = async function(){

  const clase = document.getElementById("periodo").value;

  const tema1 = document.getElementById("tema1").value.trim();
  const link1 = document.getElementById("link1").value.trim();

  const tema2 = document.getElementById("tema2").value.trim();
  const link2 = document.getElementById("link2").value.trim();

  const tema3 = document.getElementById("tema3").value.trim();
  const link3 = document.getElementById("link3").value.trim();

  const tema4 = document.getElementById("tema4").value.trim();
  const link4 = document.getElementById("link4").value.trim();

  if(!clase){
    alert("⚠️ Selecciona la clase");
    return;
  }

  let temas = [];
  if(tema1 && link1) temas.push({ titulo: tema1, xp: 20, link: link1 });
  if(tema2 && link2) temas.push({ titulo: tema2, xp: 30, link: link2 });
  if(tema3 && link3) temas.push({ titulo: tema3, xp: 50, link: link3 });
  if(tema4 && link4) temas.push({ titulo: tema4, xp: 70, link: link4 });

  if(temas.length === 0){
    alert("⚠️ Agrega al menos un tema con su link");
    return;
  }

  try{

    const ref = doc(
      db,
      "cursos",
      cursoProfesor,
      "Clases",
      "clase" + clase,
      "Materias",
      "ingles4"
    );

    await setDoc(ref, { temas }, { merge: true });

    // 🔔 Notificación automática
    await setDoc(doc(db, "notificaciones", Date.now().toString()), {
      curso: cursoProfesor,
      mensaje: "📚 Nueva clase de Inglés: Clase " + clase + " — " + temas[0].titulo,
      fecha: new Date().toISOString()
    });

    alert("✅ Clase guardada correctamente");
    mostrar("verMisiones");

  }catch(e){
    console.error(e);
    alert("❌ Error al guardar");
  }

};


// 🔥 VER CLASES — recorre clase1 hasta clase9
async function cargarMisiones(){

  const lista = document.getElementById("listaMisiones");
  lista.innerHTML = "Cargando...";

  try{

    let html = "";

    for(let i = 1; i <= 9; i++){

      const materiaRef = doc(
        db,
        "cursos",
        cursoProfesor,
        "Clases",
        "clase" + i,
        "Materias",
        "ingles4"
      );

      const snap = await getDoc(materiaRef);

      if(!snap.exists()) continue;

      const temas = snap.data().temas || [];
      const xpValues = [20, 30, 50];
      const emojis = ["📘", "📗", "📙"];

      let temasHTML = temas.map((t, index) => `
        <div class="topicCard">
          <a href="${t.link}" target="_blank" rel="noopener noreferrer" class="topicLink">
            ${emojis[index] ?? "📖"} ${t.titulo} (+${xpValues[index] ?? 50} XP)
          </a>
        </div>
      `).join("");

      html += `
        <div class="card">
          <h3>📚 Inglés — Clase ${i}</h3>
          ${temasHTML || "<p>Sin temas</p>"}
          <button onclick="eliminarMision(${i})">🗑 Eliminar Clase ${i}</button>
        </div>
      `;
    }

    lista.innerHTML = html || "⚠️ No hay clases creadas aún";

  }catch(e){
    console.error(e);
    lista.innerHTML = "❌ Error al cargar";
  }

}


// 🗑 ELIMINAR CLASE
window.eliminarMision = async function(claseNum){

  if(!confirm(`¿Eliminar Clase ${claseNum} de Inglés?`)) return;

  try{
    await deleteDoc(doc(db, "cursos", cursoProfesor, "Clases", "clase" + claseNum, "Materias", "ingles4"));
    alert("🗑 Clase " + claseNum + " eliminada");
    cargarMisiones();
  }catch(e){
    console.error(e);
    alert("❌ Error al eliminar");
  }

};


// 🔔 ENVIAR ANUNCIO
window.enviarAnuncio = async function(){

  const texto = document.getElementById("mensaje").value.trim();

  if(!texto){
    alert("⚠️ Escribe un anuncio");
    return;
  }

  try{

    await setDoc(doc(db, "notificaciones", Date.now().toString()),{
      curso: cursoProfesor.trim(),
      mensaje: texto,
      tipo: "anuncio",
      fecha: Date.now()
    });

    document.getElementById("mensaje").value = "";
    alert("📢 Anuncio enviado");

  }catch(e){
    console.error(e);
    alert("❌ Error al enviar");
  }

};


// 🔔 PANEL ANUNCIOS — ver, editar, eliminar
function activarPanelAnuncios(){

  const contenedor = document.getElementById("listaAnuncios");
  if(!contenedor) return;

  const q = query(
    collection(db, "notificaciones"),
    where("curso", "==", cursoProfesor)
  );

  onSnapshot(q, (snapshot)=>{

    let html = "";

    snapshot.forEach(docu=>{
      const d = docu.data();

      html += `
        <div class="card">
          <p>${d.mensaje}</p>
          <button onclick="editarAnuncio('${docu.id}','${d.mensaje}')">✏️ Editar</button>
          <button onclick="eliminarAnuncio('${docu.id}')">🗑 Eliminar</button>
        </div>
      `;
    });

    contenedor.innerHTML = html || "Sin anuncios";

  });

}


// ✏️ EDITAR ANUNCIO
window.editarAnuncio = async function(id, mensajeActual){

  const nuevo = prompt("Editar anuncio:", mensajeActual);
  if(!nuevo) return;

  try{
    await updateDoc(doc(db, "notificaciones", id),{
      mensaje: nuevo
    });
    alert("✏️ Actualizado");
  }catch(e){
    console.error(e);
    alert("❌ Error al editar");
  }

};


// 🗑 ELIMINAR ANUNCIO
window.eliminarAnuncio = async function(id){

  if(!confirm("¿Eliminar anuncio?")) return;

  try{
    await deleteDoc(doc(db, "notificaciones", id));
    alert("🗑 Eliminado");
  }catch(e){
    console.error(e);
    alert("❌ Error al eliminar");
  }

};


// 🔥 RANKING
function cargarRanking(){

  const q = query(
    collection(db, "usuarios"),
    where("cursos", "==", cursoProfesor)
  );

  onSnapshot(q, (snapshot)=>{

    let ranking = [];

    snapshot.forEach(docu=>{
      const d = docu.data();
      ranking.push({
        nombre: d.nombre,
        level: d.level || 1,
        xp: d.xp || 0
      });
    });

    ranking.sort((a,b)=>{
      if(b.level === a.level){
        return b.xp - a.xp;
      }
      return b.level - a.level;
    });

    let html = "";

    ranking.forEach((p,i)=>{
      let icono = "👤";
      if(i===0) icono = "👑";
      else if(i===1) icono = "🥈";
      else if(i===2) icono = "🥉";

      html += `
        <div class="card">
          #${i+1} ${icono} ${p.nombre}<br>
          Nivel ${p.level} | XP ${p.xp}
        </div>
      `;
    });

    document.getElementById("rankingLista").innerHTML = html;

  });

}