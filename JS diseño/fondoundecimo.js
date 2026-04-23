const canvas = document.getElementById("bg");
const ctx = canvas.getContext("2d");

function resize(){
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

let mouse = {x: canvas.width/2, y: canvas.height/2};

window.addEventListener("mousemove", e=>{
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

// ⚡ partículas
let particles = [];
for(let i=0;i<150;i++){
  particles.push({
    x: Math.random()*canvas.width,
    y: Math.random()*canvas.height,
    vx:(Math.random()-0.5)*2,
    vy:(Math.random()-0.5)*2
  });
}

// 🔲 GRID
function drawGrid(){
  ctx.strokeStyle="rgba(0,255,150,0.05)";
  for(let x=0;x<canvas.width;x+=40){
    ctx.beginPath();
    ctx.moveTo(x,0);
    ctx.lineTo(x,canvas.height);
    ctx.stroke();
  }
  for(let y=0;y<canvas.height;y+=40){
    ctx.beginPath();
    ctx.moveTo(0,y);
    ctx.lineTo(canvas.width,y);
    ctx.stroke();
  }
}

// 🟢 ANILLOS
let angle = 0;
function drawRing(){
  ctx.beginPath();
  ctx.arc(mouse.x, mouse.y, 200 + Math.sin(angle)*20, 0, Math.PI*2);
  ctx.strokeStyle="rgba(0,255,150,0.3)";
  ctx.lineWidth=4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(mouse.x, mouse.y, 260 + Math.cos(angle)*20, 0, Math.PI*2);
  ctx.strokeStyle="rgba(0,255,150,0.15)";
  ctx.lineWidth=2;
  ctx.stroke();

  angle += 0.05;
}

// ✨ partículas
function drawParticles(){
  particles.forEach(p=>{
    let dx = mouse.x - p.x;
    let dy = mouse.y - p.y;
    let dist = Math.sqrt(dx*dx + dy*dy);

    if(dist < 120){
      p.vx += dx * 0.001;
      p.vy += dy * 0.001;
    }

    p.x += p.vx;
    p.y += p.vy;

    if(p.x<0||p.x>canvas.width) p.vx*=-1;
    if(p.y<0||p.y>canvas.height) p.vy*=-1;

    ctx.beginPath();
    ctx.arc(p.x,p.y,2,0,Math.PI*2);
    ctx.fillStyle="#00ffcc";
    ctx.fill();
  });
}

// 💡 glow
function glow(){
  let g = ctx.createRadialGradient(mouse.x,mouse.y,0,mouse.x,mouse.y,300);
  g.addColorStop(0,"rgba(0,255,150,0.25)");
  g.addColorStop(1,"transparent");

  ctx.fillStyle=g;
  ctx.fillRect(0,0,canvas.width,canvas.height);
}

// 🚀 loop
function animate(){
  ctx.fillStyle="rgba(5,5,20,0.4)";
  ctx.fillRect(0,0,canvas.width,canvas.height);

  drawGrid();
  drawParticles();
  drawRing();
  glow();

  requestAnimationFrame(animate);
}

animate();