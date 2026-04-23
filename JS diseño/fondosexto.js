const canvas = document.getElementById("bg");
const ctx = canvas.getContext("2d");

/* ================= RESIZE ================= */
function resize(){
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

/* ================= MOUSE ================= */
let mouse = {
  x: window.innerWidth/2,
  y: window.innerHeight/2
};

window.addEventListener("mousemove", e=>{
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

/* ================= ESTRELLAS ================= */
let stars=[];
for(let i=0;i<300;i++){
  stars.push({
    x:Math.random()*canvas.width,
    y:Math.random()*canvas.height,
    z:Math.random()*canvas.width
  });
}

/* ================= TEXTO ================= */
let text="SEXTO";
let textParticles=[];

function createText(){

  let off=document.createElement("canvas");
  let c=off.getContext("2d");

  off.width=600;
  off.height=200;

  c.fillStyle="white";
  c.font="bold 120px Arial";
  c.fillText(text,50,150);

  let data=c.getImageData(0,0,600,200).data;

  for(let y=0;y<200;y+=4){
    for(let x=0;x<600;x+=4){
      let i=(y*600+x)*4;

      if(data[i+3]>150){
        textParticles.push({
          x:Math.random()*canvas.width,
          y:Math.random()*canvas.height,
          tx:x+canvas.width/2-300,
          ty:y+canvas.height/2-100
        });
      }
    }
  }
}
createText();

/* ================= EXPLOSIONES ================= */
let bursts=[];

window.addEventListener("click", e=>{
  for(let i=0;i<80;i++){
    bursts.push({
      x:e.clientX,
      y:e.clientY,
      vx:(Math.random()-0.5)*8,
      vy:(Math.random()-0.5)*8,
      life:80
    });
  }
});

/* ================= COLOR ================= */
let hue=0;

/* ================= LOOP ================= */
function animate(){

  ctx.fillStyle="rgba(0,0,0,0.2)";
  ctx.fillRect(0,0,canvas.width,canvas.height);

  hue+=0.5;

  /* 🌌 estrellas */
  stars.forEach(s=>{
    s.z-=2;
    if(s.z<=0) s.z=canvas.width;

    let k=200/s.z;
    let x=(s.x-canvas.width/2)*k + canvas.width/2;
    let y=(s.y-canvas.height/2)*k + canvas.height/2;

    ctx.beginPath();
    ctx.arc(x,y,2,0,Math.PI*2);
    ctx.fillStyle="white";
    ctx.fill();
  });

  /* 🎯 texto */
  textParticles.forEach(p=>{

    let dx=p.tx-p.x;
    let dy=p.ty-p.y;

    let mx=p.x-mouse.x;
    let my=p.y-mouse.y;
    let dist=Math.sqrt(mx*mx+my*my);

    if(dist<100){
      p.x+=mx*0.2;
      p.y+=my*0.2;
    }

    p.x+=dx*0.05;
    p.y+=dy*0.05;

    ctx.beginPath();
    ctx.arc(p.x,p.y,2,0,Math.PI*2);
    ctx.fillStyle=`hsl(${hue},100%,60%)`;
    ctx.fill();
  });

  /* 💥 explosiones */
  bursts.forEach((b,i)=>{
    b.x+=b.vx;
    b.y+=b.vy;
    b.life--;

    ctx.beginPath();
    ctx.arc(b.x,b.y,2,0,Math.PI*2);
    ctx.fillStyle=`hsla(${hue},100%,60%,${b.life/80})`;
    ctx.fill();

    if(b.life<=0) bursts.splice(i,1);
  });

  /* 💡 glow */
  let g=ctx.createRadialGradient(mouse.x,mouse.y,0,mouse.x,mouse.y,200);
  g.addColorStop(0,`hsla(${hue},100%,60%,0.3)`);
  g.addColorStop(1,"transparent");

  ctx.fillStyle=g;
  ctx.fillRect(0,0,canvas.width,canvas.height);

  requestAnimationFrame(animate);
}

animate();