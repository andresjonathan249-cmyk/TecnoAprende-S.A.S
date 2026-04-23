(function(){

  // ── CURSORES (PNG) ──
  const CURSORES = [
    { id:'0', label:'DEFAULT',   icon:'🖱️', src:null,                    ox:0, oy:0 },
    { id:'1', label:'FLECHA',    src:'img/cursor-flecha.png',             ox:0, oy:0 },
    { id:'2', label:'FLECHA 3D', src:'img/cursor-flecha3d.png',           ox:0, oy:0 },
    { id:'3', label:'LÁPIZ',     src:'img/cursor-lapiz.png',              ox:0, oy:40 },
    { id:'4', label:'AVIÓN',     src:'img/cursor-avion.png',              ox:0, oy:0 }
  ];

  // ── ESTADO ──
  let panelAbierto = false;
  let cursorActual = localStorage.getItem('cursorChoice_septimo') || '0';

  // ════════════════════════════════════════════
  // CREAR MENÚ
  // ════════════════════════════════════════════
  function crearMenu(){

    // TAB lateral
    const tab = document.createElement('div');
    tab.id = 'menu-cursor-tab';
    tab.innerHTML = `
      <div class="tab-icon">🖱️</div>
      <div class="tab-dot"></div>
      <div class="tab-label">CURSOR</div>
    `;
    tab.addEventListener('click', togglePanel);
    document.body.appendChild(tab);

    // PANEL
    const panel = document.createElement('div');
    panel.id = 'menu-cursor-panel';

    let opcionesHTML = `<div class="cursor-panel-title">ELIGE TU CURSOR</div>`;

    CURSORES.forEach(c => {

      const preview = c.src
        ? `<img class="opt-img" src="${c.src}" alt="${c.label}" onerror="this.style.opacity='0.3'">`
        : `<div class="opt-icon">${c.icon}</div>`;

      opcionesHTML += `
        <div class="cursor-opt ${c.id === cursorActual ? 'activo' : ''}" data-id="${c.id}">
          ${preview}
          <span class="opt-label">${c.label}</span>
        </div>
      `;
    });

    panel.innerHTML = opcionesHTML;
    document.body.appendChild(panel);

    // Eventos click opciones
    panel.querySelectorAll('.cursor-opt').forEach(opt=>{
      opt.addEventListener('click', ()=> elegirCursor(opt.dataset.id));
    });

    // Cerrar al hacer clic fuera
    document.addEventListener('click', e=>{
      if(!panel.contains(e.target) && !tab.contains(e.target)){
        cerrarPanel();
      }
    });
  }

  // ════════════════════════════════════════════
  // PANEL
  // ════════════════════════════════════════════
  function togglePanel(){
    panelAbierto = !panelAbierto;
    const panel = document.getElementById('menu-cursor-panel');
    if(panel) panel.classList.toggle('abierto', panelAbierto);
  }

  function cerrarPanel(){
    panelAbierto = false;
    const panel = document.getElementById('menu-cursor-panel');
    if(panel) panel.classList.remove('abierto');
  }

  // ════════════════════════════════════════════
  // ELEGIR CURSOR
  // ════════════════════════════════════════════
  function elegirCursor(id){

    cursorActual = id;
    localStorage.setItem('cursorChoice_septimo', id);

    document.querySelectorAll('.cursor-opt').forEach(o=>{
      o.classList.toggle('activo', o.dataset.id === id);
    });

    aplicarCursor();
    setTimeout(cerrarPanel, 200);
  }

  // ════════════════════════════════════════════
  // APLICAR CURSOR (SOLO PNG)
  // ════════════════════════════════════════════
  function aplicarCursor(){

    const cfg = CURSORES.find(c => c.id === cursorActual);

    // Cursor normal
    if(!cfg || cfg.id === '0'){
      document.body.style.cursor = '';
      return;
    }

    const test = new Image();

    test.onload = ()=>{
      document.body.style.cursor = `url('${cfg.src}') ${cfg.ox} ${cfg.oy}, auto`;
    };

    test.onerror = ()=>{
      console.warn("No se pudo cargar:", cfg.src);
      document.body.style.cursor = 'auto';
    };

    test.src = cfg.src;
  }

  // ════════════════════════════════════════════
  // INIT
  // ════════════════════════════════════════════
  function init(){
    crearMenu();
    aplicarCursor();
  }

  init();

})();