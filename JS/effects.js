// ===============================
// PARTICULAS
// ===============================
if (typeof particlesJS !== "undefined") {
particlesJS.load('particles-js', 'js/particles.json', function () {
console.log('particles.js cargado');
});
}


// ===============================
// MATRIX EFFECT
// ===============================
const canvas = document.getElementById('matrixCanvas');

if(canvas){

const ctx = canvas.getContext('2d');

function resizeMatrix(){
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
}

resizeMatrix();
window.addEventListener("resize", resizeMatrix);

const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const fontSize = 16;
let columns = canvas.width / fontSize;
let drops = Array(Math.floor(columns)).fill(1);

function drawMatrix(){

ctx.fillStyle = 'rgba(0,0,0,0.05)';
ctx.fillRect(0,0,canvas.width,canvas.height);

ctx.fillStyle = '#0F0';
ctx.font = fontSize + 'px monospace';

for(let i=0;i<drops.length;i++){

const text = letters[Math.floor(Math.random()*letters.length)];
ctx.fillText(text,i*fontSize,drops[i]*fontSize);

if(drops[i]*fontSize > canvas.height && Math.random()>0.975){
drops[i]=0;
}

drops[i]++;

}

requestAnimationFrame(drawMatrix);

}

drawMatrix();

}


// ===============================
// FONDO IA
// ===============================
const aiCanvas = document.getElementById("aiCanvas");

if(aiCanvas){

const aiCtx = aiCanvas.getContext("2d");

function resizeAI(){
aiCanvas.width = window.innerWidth;
aiCanvas.height = window.innerHeight;
}

resizeAI();
window.addEventListener("resize", resizeAI);

let nodes=[];

for(let i=0;i<80;i++){

nodes.push({
x:Math.random()*aiCanvas.width,
y:Math.random()*aiCanvas.height,
vx:(Math.random()-0.5)*0.5,
vy:(Math.random()-0.5)*0.5
});

}

function animateAI(){

aiCtx.clearRect(0,0,aiCanvas.width,aiCanvas.height);

nodes.forEach(n=>{

n.x+=n.vx;
n.y+=n.vy;

if(n.x<0||n.x>aiCanvas.width) n.vx*=-1;
if(n.y<0||n.y>aiCanvas.height) n.vy*=-1;

aiCtx.beginPath();
aiCtx.arc(n.x,n.y,2,0,Math.PI*2);
aiCtx.fillStyle="rgba(0,255,200,0.8)";
aiCtx.fill();

nodes.forEach(n2=>{

let dx=n.x-n2.x;
let dy=n.y-n2.y;
let dist=Math.sqrt(dx*dx+dy*dy);

if(dist<120){

aiCtx.beginPath();
aiCtx.moveTo(n.x,n.y);
aiCtx.lineTo(n2.x,n2.y);

aiCtx.strokeStyle="rgba(0,255,200,0.1)";
aiCtx.stroke();

}

});

});

requestAnimationFrame(animateAI);

}

animateAI();

}


// ===============================
// BOTONES MISION Y VISION
// ===============================
document.addEventListener("DOMContentLoaded",()=>{

const cards=document.querySelectorAll(".infoCard");
const contents=document.querySelectorAll(".infoContent");

cards.forEach(card=>{

card.addEventListener("click",()=>{

card.style.transform="scale(0.95)";

setTimeout(()=>{
card.style.transform="";
},150);

const targetId=card.dataset.target;
const target=document.getElementById(targetId);

contents.forEach(content=>{

if(content!==target){
content.classList.add("hidden");
}

});

target.classList.toggle("hidden");

});

});

});


// ===============================
// CURSOR ENERGIA FUTURISTA
// ===============================
const cursor=document.createElement("div");

cursor.style.position="fixed";
cursor.style.width="15px";
cursor.style.height="15px";
cursor.style.borderRadius="50%";
cursor.style.background="rgba(0,255,200,0.8)";
cursor.style.boxShadow="0 0 10px rgba(0,255,200,0.9),0 0 25px rgba(0,255,200,0.6)";
cursor.style.pointerEvents="none";
cursor.style.zIndex="9999";
cursor.style.transform="translate(-50%,-50%)";

document.body.appendChild(cursor);

document.addEventListener("mousemove",(e)=>{

cursor.style.left=e.clientX+"px";
cursor.style.top=e.clientY+"px";

});
// ===============================
// TEXT TYPE EFFECT
// ===============================

const texts = [
"TecnoAprende",
"Aprende",
"Juega",
"Integra",
"Tecnología",
"Sube de nivel",
"Gana XP",
"Se el mejor"
];

let textIndex = 0;
let charIndex = 0;
let deleting = false;

const typingElement = document.getElementById("typingTitle");

function typeEffect(){

const currentText = texts[textIndex];

if(!deleting){

typingElement.textContent = currentText.substring(0,charIndex+1);
charIndex++;

if(charIndex === currentText.length){
deleting = true;
setTimeout(typeEffect,1500);
return;
}

}else{

typingElement.textContent = currentText.substring(0,charIndex-1);
charIndex--;

if(charIndex === 0){
deleting = false;
textIndex = (textIndex + 1) % texts.length;
}

}

setTimeout(typeEffect,deleting ? 50 : 75);

}

typeEffect();


// ===============================
// FOOTER AUTORES ANIMADOS
// ===============================

const nombres = [
{texto:"Nory Valeria Gonzalez Bohada", clase:"verde"},
{texto:"Jonathan Andres Valcarcel Pinzón", clase:"cian"},
{texto:"Maria Camila Vega Higera", clase:"morado"},
{texto:"Maria Kamila Pita Gomez", clase:"amarillo"}
];

let indexNombre = 0;
let indexLetra = 0;
let escribiendo = false;

function escribirNombres(){

const contenedor = document.getElementById("typing");
if(!contenedor) return;

if(indexNombre < nombres.length){

if(indexLetra < nombres[indexNombre].texto.length){

contenedor.innerHTML += nombres[indexNombre].texto.charAt(indexLetra);
indexLetra++;

setTimeout(escribirNombres,40);

}else{

contenedor.innerHTML =
contenedor.innerHTML.replace(
nombres[indexNombre].texto,
`<span class="${nombres[indexNombre].clase}">${nombres[indexNombre].texto}</span>`
);

contenedor.innerHTML += " - ";

indexNombre++;
indexLetra = 0;

setTimeout(escribirNombres,200);

}

}else{

escribiendo = false;

}

}

function iniciarAnimacion(){

const contenedor = document.getElementById("typing");

if(!contenedor) return;
if(escribiendo) return;

contenedor.innerHTML = "";

indexNombre = 0;
indexLetra = 0;
escribiendo = true;

escribirNombres();

}


// ===============================
// DETECTOR DE SCROLL FOOTER
// ===============================

const footer = document.querySelector(".footer-matrix");

if(footer){

const observer = new IntersectionObserver((entries)=>{

entries.forEach(entry=>{

if(entry.isIntersecting){

// cada vez que llegas al footer
iniciarAnimacion();

}

});

},{threshold:0.7}); // se activa cuando el footer está bien visible

observer.observe(footer);

}


const mensajes = [

{texto:"La vida no es la que uno vivió, sino la que uno recuerda.",autor:"Gabriel García Márquez"},
{texto:"Estudia un poco cada día, el cerebro aprende mejor con constancia.",autor:"Consejo de estudio"},
{texto:"El secreto para salir adelante es empezar.",autor:"Mark Twain"},
{texto:"Haz resúmenes después de cada tema, ayudan a fijar el conocimiento.",autor:"Consejo de estudio"},
{texto:"La imaginación es más importante que el conocimiento.",autor:"Albert Einstein"},
{texto:"Estudiar en intervalos de 25 minutos mejora la concentración.",autor:"Consejo de estudio"},
{texto:"La educación es el arma más poderosa para cambiar el mundo.",autor:"Nelson Mandela"},
{texto:"Explica lo que aprendiste a otra persona.",autor:"Consejo de estudio"},
{texto:"El éxito es la suma de pequeños esfuerzos repetidos cada día.",autor:"Robert Collier"},
{texto:"Apaga distracciones como el celular cuando estudies.",autor:"Consejo de estudio"},
{texto:"La disciplina tarde o temprano vencerá a la inteligencia.",autor:"Proverbio"},
{texto:"Dormir bien mejora la memoria.",autor:"Consejo de estudio"},
{texto:"El conocimiento habla, pero la sabiduría escucha.",autor:"Jimi Hendrix"},
{texto:"Usa mapas mentales para organizar ideas.",autor:"Consejo de estudio"},
{texto:"La curiosidad es la base de todo aprendizaje.",autor:"Leonardo da Vinci"},
{texto:"Practica con ejercicios para reforzar lo aprendido.",autor:"Consejo de estudio"},
{texto:"Nunca consideres el estudio como una obligación.",autor:"Albert Einstein"},
{texto:"Repasar antes de dormir ayuda a recordar.",autor:"Consejo de estudio"},
{texto:"El aprendizaje nunca agota la mente.",autor:"Leonardo da Vinci"},
{texto:"Divide los temas grandes en partes pequeñas.",autor:"Consejo de estudio"},
{texto:"La educación no cambia el mundo, cambia a las personas.",autor:"Paulo Freire"},
{texto:"Haz pausas cortas para mantener tu mente fresca.",autor:"Consejo de estudio"},
{texto:"Un buen maestro puede crear esperanza.",autor:"Brad Henry"},
{texto:"Organiza un horario de estudio.",autor:"Consejo de estudio"},
{texto:"El conocimiento es poder.",autor:"Francis Bacon"}

];

let indice = 0;
let letra = 0;

const frase = document.getElementById("frase");
const autor = document.getElementById("autor");
const caja = document.querySelector(".frase-box");

function escribir(){

const texto = mensajes[indice].texto;

if(letra < texto.length){

frase.textContent += texto.charAt(letra);
letra++;

setTimeout(escribir,40);

}else{

autor.textContent = "— " + mensajes[indice].autor;

setTimeout(cambiarFrase,10000);

}

}

function cambiarFrase(){

caja.style.opacity = "0";

setTimeout(()=>{

frase.textContent="";
autor.textContent="";
letra = 0;

indice++;

if(indice >= mensajes.length){
indice = 0;
}

caja.style.opacity="1";

escribir();

},600);

}

document.addEventListener("DOMContentLoaded",()=>{

frase.textContent="";
autor.textContent="";
escribir();

});


// ===============================
// PARTICULAS MATRIX EN FRASES
// ===============================

const canvasFrases = document.getElementById("matrixParticles");

if(canvasFrases){

const ctxFrases = canvasFrases.getContext("2d");

function resizeCanvas(){
canvasFrases.width = canvasFrases.parentElement.offsetWidth;
canvasFrases.height = canvasFrases.parentElement.offsetHeight;
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

let particles = [];

for(let i=0;i<40;i++){
particles.push({
x:Math.random()*canvasFrases.width,
y:Math.random()*canvasFrases.height,
vx:(Math.random()-0.5)*0.6,
vy:(Math.random()-0.5)*0.6
});
}

function drawParticles(){

ctxFrases.clearRect(0,0,canvasFrases.width,canvasFrases.height);

particles.forEach(p=>{

p.x+=p.vx;
p.y+=p.vy;

if(p.x<0||p.x>canvasFrases.width) p.vx*=-1;
if(p.y<0||p.y>canvasFrases.height) p.vy*=-1;

ctxFrases.beginPath();
ctxFrases.arc(p.x,p.y,2,0,Math.PI*2);
ctxFrases.fillStyle="rgba(0,255,200,0.8)";
ctxFrases.fill();

});

requestAnimationFrame(drawParticles);

}

drawParticles();

}