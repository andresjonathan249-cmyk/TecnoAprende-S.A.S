const canvas = document.getElementById("bg");
const ctx = canvas.getContext("2d");

function resize(){
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

// 🖱️ mouse
let mouse = {x:innerWidth/2,y:innerHeight/2};
window.addEventListener("mousemove", e=>{
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

// 🌈 color dinámico
let hue = 0;

// ✨ partículas
let particles=[];
for(let i=0;i<200;i++){
  particles.push({
    x:Math.random()*canvas.width,
    y:Math.random()*canvas.height,
    vx:(Math.random()-0.5)*2,
    vy:(Math.random()-0.5)*2
  });
}

// 💥 efectos
let bursts=[];
let waves=[];

window.addEventListener("click", e=>{
  // explosión
  for(let i=0;i<60;i++){
    bursts.push({
      x:e.clientX,
      y:e.clientY,
      vx:(Math.random()-0.5)*6,
      vy:(Math.random()-0.5)*6,
      life:80
    });
  }

  // onda
  waves.push({
    x:e.clientX,
    y:e.clientY,
    r:0,
    a:0.5
  });
});

// 🚀 LOOP
function animate(){

  ctx.fillStyle="rgba(0,0,0,0.15)";
  ctx.fillRect(0,0,canvas.width,canvas.height);

  hue+=0.5;

  // ✨ partículas
  particles.forEach(p=>{
    let dx = mouse.x - p.x;
    let dy = mouse.y - p.y;
    let dist = Math.sqrt(dx*dx + dy*dy);

    if(dist < 150){
      p.vx += dx * 0.0005;
      p.vy += dy * 0.0005;
    }

    p.x += p.vx;
    p.y += p.vy;

    if(p.x<0||p.x>canvas.width) p.vx*=-1;
    if(p.y<0||p.y>canvas.height) p.vy*=-1;

    ctx.beginPath();
    ctx.arc(p.x,p.y,2,0,Math.PI*2);
    ctx.fillStyle=`hsl(${hue},100%,60%)`;
    ctx.fill();
  });

  // 🔗 conexiones
  for(let i=0;i<particles.length;i++){
    for(let j=i+1;j<particles.length;j++){
      let dx = particles[i].x - particles[j].x;
      let dy = particles[i].y - particles[j].y;
      let d = Math.sqrt(dx*dx + dy*dy);

      if(d < 100){
        ctx.strokeStyle=`hsla(${hue},100%,70%,0.1)`;
        ctx.beginPath();
        ctx.moveTo(particles[i].x,particles[i].y);
        ctx.lineTo(particles[j].x,particles[j].y);
        ctx.stroke();
      }
    }
  }

  // 💥 bursts
  bursts.forEach((b,i)=>{
    b.x+=b.vx;
    b.y+=b.vy;
    b.life--;

    ctx.beginPath();
    ctx.arc(b.x,b.y,2,0,Math.PI*2);
    ctx.fillStyle=`hsla(${hue},100%,70%,${b.life/80})`;
    ctx.fill();

    if(b.life<=0) bursts.splice(i,1);
  });

  // 🌊 ondas
  waves.forEach((w,i)=>{
    w.r+=3;
    w.a-=0.01;

    ctx.beginPath();
    ctx.arc(w.x,w.y,w.r,0,Math.PI*2);
    ctx.strokeStyle=`hsla(${hue},100%,70%,${w.a})`;
    ctx.stroke();

    if(w.a<=0) waves.splice(i,1);
  });

  // 💡 glow mouse
  let g = ctx.createRadialGradient(mouse.x,mouse.y,0,mouse.x,mouse.y,300);
  g.addColorStop(0,`hsla(${hue},100%,60%,0.3)`);
  g.addColorStop(1,"transparent");

  ctx.fillStyle=g;
  ctx.fillRect(0,0,canvas.width,canvas.height);

  requestAnimationFrame(animate);
}

animate();