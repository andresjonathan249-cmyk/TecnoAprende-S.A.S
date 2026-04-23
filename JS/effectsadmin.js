import { db } from "./firebase-config.js";
import {
    collection,
    getDocs,
    deleteDoc,
    doc,
    setDoc,
    getDoc
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";


// 🔐 VERIFICAR SESIÓN
const userData = JSON.parse(sessionStorage.getItem("userData"));
if (!userData || userData.rol !== "administrador") {
    window.location.href = "login.html";
}

document.getElementById("welcomeUser").textContent =
    "Bienvenido, " + userData.nombre + " 👑";

const usuariosRef = collection(db, "usuarios");


// =====================
// CREAR USUARIO
// =====================
window.mostrarCrear = function () {
    document.getElementById("panel").innerHTML = `
        <h2>Crear Usuario</h2>
        <input type="text" id="nombre" placeholder="Nombre"><br>
        <input type="password" id="password" placeholder="Contraseña"><br>

        <select id="rol" onchange="mostrarCampos()">
            <option value="">Seleccionar Rol</option>
            <option value="administrador">Administrador</option>
            <option value="estudiante">Estudiante</option>
            <option value="profesor">Profesor</option>
        </select>

        <div id="extra"></div>
        <br>
        <button onclick="crearUsuario()">Guardar</button>
    `;
};

window.mostrarCampos = function () {
    let rol = document.getElementById("rol").value;
    let extra = document.getElementById("extra");

    if (rol === "estudiante") {
        extra.innerHTML = `
            <select id="cursos">
                <option value="6°">6°</option>
                <option value="7°">7°</option>
                <option value="8°">8°</option>
                <option value="9°">9°</option>
                <option value="10°">10°</option>
                <option value="11°">11°</option>
            </select><br>
            <input type="number" id="level" placeholder="Nivel"><br>
            <input type="number" id="xp" placeholder="XP"><br>
        `;
    } else if (rol === "profesor") {
        extra.innerHTML = `
            <input type="text" id="materia" placeholder="Materia"><br>
            <input type="text" id="grado" placeholder="Grado"><br>
        `;
    } else {
        extra.innerHTML = "";
    }
};

window.crearUsuario = async function () {
    let nombre = document.getElementById("nombre").value.trim();
    let password = document.getElementById("password").value;
    let rol = document.getElementById("rol").value;

    if (!nombre || !password || !rol) {
        alert("Complete todos los campos");
        return;
    }

    const docRef = doc(db, "usuarios", nombre);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        alert("Este usuario ya existe ⚠");
        return;
    }

    let nuevo = { nombre, password, rol };

    if (rol === "estudiante") {
        nuevo.cursos = document.getElementById("cursos")?.value || "";
        nuevo.level = Number(document.getElementById("level")?.value) || 0;
        nuevo.xp = Number(document.getElementById("xp")?.value) || 0;
    }

    if (rol === "profesor") {
        nuevo.materia = document.getElementById("materia")?.value || "";
        nuevo.grado = document.getElementById("grado")?.value || "";
    }

    await setDoc(docRef, nuevo);
    alert("Usuario creado correctamente ✅");
    mostrarLista();
};


// =====================
// LISTA DE USUARIOS (MUESTRA TODO)
// =====================
window.mostrarLista = async function () {

    let panel = document.getElementById("panel");

    panel.innerHTML = `
        <h2>Lista de Usuarios</h2>

        <div class="filtros">
            <input type="text" id="buscarNombre" placeholder="Buscar por nombre">

            <select id="filtroRol">
                <option value="">Todos los Roles</option>
                <option value="administrador">Administrador</option>
                <option value="profesor">Profesor</option>
                <option value="estudiante">Estudiante</option>
            </select>

            <select id="filtroGrado">
                <option value="">Todos los Grados</option>
                <option value="6°">6°</option>
                <option value="7°">7°</option>
                <option value="8°">8°</option>
                <option value="9°">9°</option>
                <option value="10°">10°</option>
                <option value="11°">11°</option>
            </select>

            <button onclick="limpiarFiltrosLista()">Limpiar Filtros</button>
        </div>

        <div id="listaFiltrada"></div>
        <div id="contadorRoles"></div>
    `;

    aplicarFiltrosLista();

    document.getElementById("buscarNombre").addEventListener("input", aplicarFiltrosLista);
    document.getElementById("filtroRol").addEventListener("change", aplicarFiltrosLista);
    document.getElementById("filtroGrado").addEventListener("change", aplicarFiltrosLista);
};

window.aplicarFiltrosLista = async function () {

    const nombreFiltro = document.getElementById("buscarNombre").value.toLowerCase().trim();
    const rolFiltro = document.getElementById("filtroRol").value;
    const gradoFiltro = document.getElementById("filtroGrado").value;

    const contenedor = document.getElementById("listaFiltrada");
    const contadorBox = document.getElementById("contadorRoles");
    contenedor.innerHTML = "";

    const snapshot = await getDocs(usuariosRef);

    let admins = 0, profesores = 0, estudiantes = 0;

    snapshot.forEach((docu) => {

        let data = docu.data();

        if (data.rol === "administrador") admins++;
        if (data.rol === "profesor") profesores++;
        if (data.rol === "estudiante") estudiantes++;

        let cumpleNombre = !nombreFiltro || docu.id.toLowerCase().includes(nombreFiltro);
        let cumpleRol = !rolFiltro || data.rol === rolFiltro;
        let cumpleGrado =
            !gradoFiltro ||
            data.cursos === gradoFiltro ||
            data.grado === gradoFiltro;

        if (cumpleNombre && cumpleRol && cumpleGrado) {

            let infoCompleta = "";

            for (let campo in data) {
                infoCompleta += `<p><strong>${campo}:</strong> ${data[campo]}</p>`;
            }

            contenedor.innerHTML += `
                <div class="usuario-card">
                    <p><strong>ID:</strong> ${docu.id}</p>
                    ${infoCompleta}
                </div>
            `;
        }
    });

    contadorBox.innerHTML = `
        👑 Administradores: ${admins} |
        👨‍🏫 Profesores: ${profesores} |
        👨‍🎓 Estudiantes: ${estudiantes}
    `;
};

window.limpiarFiltrosLista = function () {
    document.getElementById("buscarNombre").value = "";
    document.getElementById("filtroRol").value = "";
    document.getElementById("filtroGrado").value = "";
    aplicarFiltrosLista();
};


// =====================
// ELIMINAR USUARIO
// =====================
// =====================
// ELIMINAR USUARIO (CON FILTROS PRO)
// =====================
window.mostrarEliminar = async function () {

    let panel = document.getElementById("panel");

    panel.innerHTML = `
        <h2>Eliminar Usuario</h2>

        <div class="filtros">
            <input type="text" id="buscarEliminar" placeholder="Buscar por nombre">

            <select id="filtroRolEliminar">
                <option value="">Todos los Roles</option>
                <option value="administrador">Administrador</option>
                <option value="profesor">Profesor</option>
                <option value="estudiante">Estudiante</option>
            </select>

            <select id="filtroGradoEliminar">
                <option value="">Todos los Grados</option>
                <option value="6°">6°</option>
                <option value="7°">7°</option>
                <option value="8°">8°</option>
                <option value="9°">9°</option>
                <option value="10°">10°</option>
                <option value="11°">11°</option>
            </select>

            <button onclick="limpiarFiltrosEliminar()">Limpiar Filtros</button>
        </div>

        <div id="listaEliminar"></div>
    `;

    aplicarFiltrosEliminar();

    document.getElementById("buscarEliminar").addEventListener("input", aplicarFiltrosEliminar);
    document.getElementById("filtroRolEliminar").addEventListener("change", aplicarFiltrosEliminar);
    document.getElementById("filtroGradoEliminar").addEventListener("change", aplicarFiltrosEliminar);
};


window.aplicarFiltrosEliminar = async function () {

    const nombreFiltro = document.getElementById("buscarEliminar").value.toLowerCase().trim();
    const rolFiltro = document.getElementById("filtroRolEliminar").value;
    const gradoFiltro = document.getElementById("filtroGradoEliminar").value;

    const contenedor = document.getElementById("listaEliminar");
    contenedor.innerHTML = "";

    const snapshot = await getDocs(usuariosRef);

    snapshot.forEach((docu) => {

        let data = docu.data();
        let esActual = docu.id === userData.nombre;

        let cumpleNombre = !nombreFiltro || docu.id.toLowerCase().includes(nombreFiltro);
        let cumpleRol = !rolFiltro || data.rol === rolFiltro;
        let cumpleGrado =
            !gradoFiltro ||
            data.cursos === gradoFiltro ||
            data.grado === gradoFiltro;

        if (cumpleNombre && cumpleRol && cumpleGrado) {

            let infoCompleta = "";

            for (let campo in data) {
                infoCompleta += `<p><strong>${campo}:</strong> ${data[campo]}</p>`;
            }

            contenedor.innerHTML += `
                <div class="usuario-card">
                    <p><strong>ID:</strong> ${docu.id}</p>
                    ${infoCompleta}
                    ${
                        esActual
                            ? "<button disabled style='background:gray;'>No puedes eliminarte</button>"
                            : `<button onclick="eliminarUsuario('${docu.id}')">Eliminar</button>`
                    }
                </div>
            `;
        }
    });
};


window.limpiarFiltrosEliminar = function () {
    document.getElementById("buscarEliminar").value = "";
    document.getElementById("filtroRolEliminar").value = "";
    document.getElementById("filtroGradoEliminar").value = "";
    aplicarFiltrosEliminar();
};


window.eliminarUsuario = async function (id) {

    if (id === userData.nombre) {
        alert("⚠ No puedes eliminar tu propio usuario");
        return;
    }

    if (!confirm("¿Seguro que quieres eliminar este usuario?")) {
        return;
    }

    await deleteDoc(doc(db, "usuarios", id));
    alert("Usuario eliminado correctamente ✅");
    mostrarEliminar();
};


// =====================
// CERRAR SESIÓN
// =====================
window.cerrarSesion = function () {
    sessionStorage.removeItem("userData");
    window.location.href = "login.html";
};


// =====================
// EVENTOS
// =====================
document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("btnCrear")?.addEventListener("click", mostrarCrear);
    document.getElementById("btnEliminar")?.addEventListener("click", mostrarEliminar);
    document.getElementById("btnLista")?.addEventListener("click", mostrarLista);
});