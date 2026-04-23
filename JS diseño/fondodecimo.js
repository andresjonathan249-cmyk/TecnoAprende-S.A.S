const canvas = document.getElementById("bg");
const ctx = canvas.getContext("2d");

function resize(){
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

// 🖱️ mouse directo
let mouse = {x:innerWidth/2, y:innerHeight/2};

window.addEventListener("mousemove", e=>{
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

// 💜 humo
let smoke=[];
for(let i=0;i<80;i++){
  smoke.push({
    x:Math.random()*canvas.width,
    y:Math.random()*canvas.height,
    r:Math.random()*60+20,
    vx:(Math.random()-0.5)*0.3,
    vy:(Math.random()-0.5)*0.3,
    a:Math.random()*0.4
  });
}

// 💥 partículas
let particles=[];

// 🌊 ondas
let waves=[];

window.addEventListener("click", e=>{
  for(let i=0;i<50;i++){
    particles.push({
      x:e.clientX,
      y:e.clientY,
      vx:(Math.random()-0.5)*5,
      vy:(Math.random()-0.5)*5,
      life:80
    });
  }

  waves.push({
    x:e.clientX,
    y:e.clientY,
    r:0,
    a:0.5
  });
});

// 🌀 trail
let trail=[];
window.addEventListener("mousemove", e=>{
  trail.push({x:e.clientX,y:e.clientY});
  if(trail.length>20) trail.shift();
});

// 🚀 LOOP
function animate(){

  ctx.fillStyle="rgba(5,5,20,0.2)";
  ctx.fillRect(0,0,canvas.width,canvas.height);

  // 💜 humo
  smoke.forEach(s=>{
    let g=ctx.createRadialGradient(s.x,s.y,0,s.x,s.y,s.r);
    g.addColorStop(0,"rgba(168,85,247,"+s.a+")");
    g.addColorStop(1,"transparent");

    ctx.fillStyle=g;
    ctx.beginPath();
    ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
    ctx.fill();

    s.x+=s.vx;
    s.y+=s.vy;
  });

  // 🖱️ trail
  ctx.beginPath();
  trail.forEach(p=>{
    ctx.lineTo(p.x,p.y);
  });
  ctx.strokeStyle="rgba(168,85,247,0.4)";
  ctx.lineWidth=3;
  ctx.stroke();

  // 💡 glow
  let glow=ctx.createRadialGradient(mouse.x,mouse.y,0,mouse.x,mouse.y,200);
  glow.addColorStop(0,"rgba(168,85,247,0.25)");
  glow.addColorStop(1,"transparent");
  ctx.fillStyle=glow;
  ctx.fillRect(0,0,canvas.width,canvas.height);

  // 💥 partículas
  particles.forEach((p,i)=>{
    p.x+=p.vx;
    p.y+=p.vy;
    p.life--;

    ctx.beginPath();
    ctx.arc(p.x,p.y,2,0,Math.PI*2);
    ctx.fillStyle="rgba(168,85,247,"+(p.life/80)+")";
    ctx.fill();

    if(p.life<=0) particles.splice(i,1);
  });

  // 🌊 ondas
  waves.forEach((w,i)=>{
    w.r+=3;
    w.a-=0.01;

    ctx.beginPath();
    ctx.arc(w.x,w.y,w.r,0,Math.PI*2);
    ctx.strokeStyle="rgba(168,85,247,"+w.a+")";
    ctx.lineWidth=2;
    ctx.stroke();

    if(w.a<=0) waves.splice(i,1);
  });

  requestAnimationFrame(animate);
}

animate();