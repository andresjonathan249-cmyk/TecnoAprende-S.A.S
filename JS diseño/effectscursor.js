export default class BlobCursor {

constructor(){

this.canvas=document.createElement("canvas");
this.ctx=this.canvas.getContext("2d");

this.canvas.style.position="fixed";
this.canvas.style.top="0";
this.canvas.style.left="0";
this.canvas.style.width="100%";
this.canvas.style.height="100%";
this.canvas.style.pointerEvents="none";
this.canvas.style.zIndex="9999";

document.body.appendChild(this.canvas);

this.mouse={x:window.innerWidth/2,y:window.innerHeight/2};

this.trail=[];
this.particles=[];

/* blobs del cursor */

for(let i=0;i<15;i++){

this.trail.push({
x:this.mouse.x,
y:this.mouse.y,
size:45-i*2
});

}

/* mover mouse */

window.addEventListener("mousemove",(e)=>{

this.mouse.x=e.clientX;
this.mouse.y=e.clientY;

});

/* explosión al click */

window.addEventListener("click",()=>{

for(let i=0;i<25;i++){

this.particles.push({
x:this.mouse.x,
y:this.mouse.y,
vx:(Math.random()-0.5)*6,
vy:(Math.random()-0.5)*6,
life:60
});

}

});

this.resize();

window.addEventListener("resize",()=>this.resize());

this.animate();

}

/* tamaño canvas */

resize(){

this.canvas.width=window.innerWidth;
this.canvas.height=window.innerHeight;

}

/* animación principal */

animate(){

this.ctx.clearRect(0,0,this.canvas.width,this.canvas.height);

/* trail liquido */

this.trail.forEach((b,i)=>{

b.x+=(this.mouse.x-b.x)*(0.22-i*0.01);
b.y+=(this.mouse.y-b.y)*(0.22-i*0.01);

this.ctx.beginPath();

this.ctx.arc(b.x,b.y,b.size,0,Math.PI*2);

let gradient=this.ctx.createRadialGradient(
b.x,b.y,5,
b.x,b.y,b.size
);

gradient.addColorStop(0,"rgba(0,255,255,0.35)");
gradient.addColorStop(1,"rgba(0,150,255,0.02)");

this.ctx.fillStyle=gradient;

this.ctx.shadowColor="rgba(0,255,255,0.8)";
this.ctx.shadowBlur=45;

this.ctx.fill();

});

/* partículas click */

this.particles.forEach((p,index)=>{

p.x+=p.vx;
p.y+=p.vy;

p.life--;

this.ctx.beginPath();

this.ctx.arc(p.x,p.y,2,0,Math.PI*2);

this.ctx.fillStyle="rgba(0,255,255,0.7)";

this.ctx.fill();

if(p.life<=0){

this.particles.splice(index,1);

}

});

requestAnimationFrame(()=>this.animate());

}

}