const canvas = document.getElementById("bg");
const ctx = canvas.getContext("2d");

function resize(){
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

// 🖱️ cámara
let cam = {x:0,y:0};
window.addEventListener("mousemove", e=>{
  cam.x = (e.clientX - window.innerWidth/2) * 0.02;
  cam.y = (e.clientY - window.innerHeight/2) * 0.02;
});

// 🌌 partículas profundidad
let stars=[];
for(let i=0;i<300;i++){
  stars.push({
    x:Math.random()*canvas.width,
    y:Math.random()*canvas.height,
    z:Math.random()*canvas.width
  });
}

// 🌫️ niebla
let fog=[];
for(let i=0;i<20;i++){
  fog.push({
    x:Math.random()*canvas.width,
    y:Math.random()*canvas.height,
    r:Math.random()*200+100
  });
}

// 💡 luces
let lights=[];
for(let i=0;i<10;i++){
  lights.push({
    x:Math.random()*canvas.width,
    y:Math.random()*canvas.height,
    r:Math.random()*150+100
  });
}

// 🚀 animación
function animate(){

  ctx.fillStyle="rgba(0,0,0,0.3)";
  ctx.fillRect(0,0,canvas.width,canvas.height);

  // fondo cyberpunk
  let g=ctx.createLinearGradient(0,0,0,canvas.height);
  g.addColorStop(0,"#ff00c8");
  g.addColorStop(1,"black");

  ctx.fillStyle=g;
  ctx.fillRect(0,0,canvas.width,canvas.height);

  // estrellas 3D fake
  stars.forEach(s=>{
    s.z -= 2;
    if(s.z <= 0) s.z = canvas.width;

    let k = 200 / s.z;
    let x = (s.x - canvas.width/2) * k + canvas.width/2 + cam.x;
    let y = (s.y - canvas.height/2) * k + canvas.height/2 + cam.y;

    let size = (1 - s.z/canvas.width)*3;

    ctx.beginPath();
    ctx.arc(x,y,size,0,Math.PI*2);
    ctx.fillStyle="white";
    ctx.fill();
  });

  // niebla
  fog.forEach(f=>{
    let grad=ctx.createRadialGradient(
      f.x+cam.x,f.y+cam.y,0,
      f.x+cam.x,f.y+cam.y,f.r
    );

    grad.addColorStop(0,"rgba(255,0,200,0.1)");
    grad.addColorStop(1,"transparent");

    ctx.fillStyle=grad;
    ctx.fillRect(0,0,canvas.width,canvas.height);
  });

  // luces
  lights.forEach(l=>{
    let grad=ctx.createRadialGradient(
      l.x+cam.x,l.y+cam.y,0,
      l.x+cam.x,l.y+cam.y,l.r
    );

    grad.addColorStop(0,"rgba(0,255,255,0.3)");
    grad.addColorStop(1,"transparent");

    ctx.fillStyle=grad;
    ctx.fillRect(0,0,canvas.width,canvas.height);
  });

  // ondas energía
  for(let i=0;i<5;i++){
    ctx.beginPath();
    ctx.arc(
      canvas.width/2 + cam.x,
      canvas.height/2 + cam.y,
      200 + Math.sin(Date.now()*0.002+i)*20,
      0,Math.PI*2
    );
    ctx.strokeStyle="rgba(0,255,255,0.1)";
    ctx.stroke();
  }

  requestAnimationFrame(animate);
}

animate();