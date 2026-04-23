(function inyectarStickers() {
 
  const stickers = [
 
    // 1. ARAÑA CROMADA
  {
    css: 'top:48%;left:1%;--r:-5deg;animation-duration:4.5s;animation-delay:-1s;width:90px;',
    html: `<div class="sticker-arana">
             <img src="img/Araña.png" style="width:100%;">
           </div>`
  },

  // 2. ESTRELLA PUNK CROMADA
  {
    css: 'top:7%;right:3%;--r:10deg;animation-duration:3.2s;animation-delay:-0.5s;width:75px;',
    html: `<div class="sticker-estrella">
             <img src="img/Estrella.png" style="width:100%;">
           </div>`
  },
 
    // 3. SOL CON PICOS CROMADO — izquierda arriba
    {
      css: 'top:5%;left:2%;--r:-6deg;animation-duration:5s;animation-delay:-3s;width:80px;',
     html: `<div class="sticker-sol">
              <img src="img/Solecito.png" style="width:100%;">
              </div>`
    },
 
    // 4. BOLA DE DISCO — derecha centro
    {
      css: 'top:42%;right:2%;--r:0deg;animation-duration:4.8s;animation-delay:-2s;width:68px;',
      html: `<div class="sticker-disco">
              <img src="img/Bola disco.png" style="width:100%;">
              </div>`
    },
 
    // 5. pin — derecha abajo
    {
      css: 'bottom:20%;right:4%;--r:-6deg;animation-duration:4.2s;animation-delay:-2s;width:65px;',
      html: `<div class="sticker-pin">
              <img src="img/pin.png" style="width:100%;">
              </div>`
    },
 
    // 6. ESpiral — izquierda abajo
    {
      css: 'bottom:15%;left:4%;--r:8deg;animation-duration:5s;animation-delay:-3.5s;width:65px;',
     html: `<div class="sticker-Espiral">
              <img src="img/Espiral.png" style="width:100%;">
              </div>`
    },
 
    // 7. Saturno — arriba centro-derecha
    {
      css: 'top:20%;right:10%;--r:20deg;animation-duration:3.8s;animation-delay:-1.2s;width:55px;',
      html: `<div class="sticker-Saturno">
              <img src="img/Saturno.png" style="width:100%;">
              </div>`
    },
 
    // 8. Resorte — abajo centro
    {
      css: 'bottom:28%;left:30%;--r:-12deg;animation-duration:3.5s;animation-delay:-0.8s;width:52px;',
      html: `<div class="sticker-Resorte">
              <img src="img/Resorte.png" style="width:100%;">
              </div>`
    },

    // 9. Audifonos — abajo centro
    {
      css: 'bottom:42%;left:50%;--r:-12deg;animation-duration:3.5s;animation-delay:-0.8s;width:52px;',
      html: `<div class="sticker-audifonos">
              <img src="img/audifonos.png" style="width:100%;">
              </div>`
    }
 
  ];
 
 // Insertar cada sticker en el body
  stickers.forEach(s => {
    const div = document.createElement('div');
    div.className = 'sticker';
    
    // Agregamos estilos base para que floten y no estorben al hacer clic
    div.style.cssText = `position: absolute; pointer-events: none; z-index: 100; ${s.css}`;
    div.innerHTML = s.html;
    
    document.body.appendChild(div);
  });
})();