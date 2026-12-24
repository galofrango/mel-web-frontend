// PRUEBA (no aprobada): panel para ajustar la galería «apilada» por tramo de
// ancho. Solo se descarga con `?galeria=apilada&ajustes` (index.astro lo
// inyecta); la portada normal no lo pide nunca. `?ajustes=0` lo quita.
//
// Cambia en vivo las variables CSS de `#gallery-grid.apilada` (la tabla de
// tramos está en index.astro, «Ronda 4»: los nombres tienen que coincidir),
// guarda lo tocado en este navegador por tramo y copia un resumen para
// pegárselo a Claude, que lo pasa a la tabla. Los valores del panel pisan los
// del CSS con estilo en línea sobre la rejilla, solo en el tramo en el que
// se tocaron.
(() => {
  const TRAMOS = [
    { id: 1, nombre: 'Móvil', desde: 0, hasta: 639, info: '2 columnas, margen de página 24' },
    { id: 2, nombre: 'Móvil grande', desde: 640, hasta: 767, info: '2 columnas, margen 48' },
    { id: 3, nombre: 'Tablet', desde: 768, hasta: 1023, info: '3 columnas, margen 48' },
    { id: 4, nombre: 'Portátil', desde: 1024, hasta: 1239, info: '3 columnas, margen 108' },
    { id: 5, nombre: 'Escritorio', desde: 1240, hasta: 1440, info: '4 columnas, margen 108' },
    { id: 6, nombre: 'Pantalla grande', desde: 1441, hasta: Infinity, info: '4 columnas, ancho fijo' },
  ];
  // mide: cambia el ancho o el alto de las tarjetas, hay que volver a medir.
  // casilla: 1/0 en vez de deslizador. si: solo cuenta con esas casillas
  // marcadas. raton: el grupo solo se usa con hover, desde 1024 px (el mismo
  // ancho que la regla del CSS y el script de index.astro), y es COMÚN a
  // todos los tramos con hover: se guarda una vez, en `raton`, no por tramo.
  const CON_RATON = 1024;
  const GRUPOS = [
    { nombre: 'En reposo', params: [
      { v: '--hueco-x', e: 'Hueco entre columnas', min: 0, max: 48, paso: 1, u: 'px', mide: true },
      { v: '--hueco-y', e: 'Hueco vertical', min: 0, max: 48, paso: 1, u: '', mide: true },
      { v: '--margen', e: 'Aire a los lados', min: 0, max: 48, paso: 1, u: 'px', mide: true },
      { v: '--arriba', e: 'Aire arriba', min: 0, max: 80, paso: 1, u: 'px' },
      { v: '--giro', e: 'Giro máximo (grados)', min: 0, max: 12, paso: 0.1, u: 'deg' },
      { v: '--desp', e: 'Desplazamiento máximo', min: 0, max: 24, paso: 0.5, u: 'px' },
      { v: '--e', e: 'Aumento', min: 1, max: 1.3, paso: 0.01, u: '' },
    ] },
    { nombre: 'Al pasar el ratón', raton: true, params: [
      { v: '--vel', e: 'Duración del movimiento (s)', min: 0.1, max: 1.5, paso: 0.05, u: '' },
      { v: '--crece', e: 'Crece (px de alto) · solo este tramo', min: 0, max: 160, paso: 5, u: '', tramo: true },
      { v: '--crece-max', e: 'Aumento máximo · solo este tramo', min: 1, max: 1.5, paso: 0.01, u: '', tramo: true },
      { v: '--pastilla', e: 'Desvanecer la pastilla al salir (s)', min: 0, max: 1, paso: 0.05, u: '' },
    ] },
    // La pinta un lienzo en index.astro (`sombraApilada`); vale para la
    // natural y la geométrica, así se comparan marcando y desmarcando.
    { nombre: 'Sombra', raton: true, params: [
      { v: '--sombra', e: 'Intensidad', min: 0, max: 1, paso: 0.02, u: '' },
      { v: '--sombra-color', e: 'Color', colores: ['tinted', 'le'].flatMap((f) => [400, 500, 600, 700, 800, 900, 950].map((n) => `var(--mel-primitive-${f}-${n})`)) },
      { v: '--sombra-geo', e: 'Geométrica (borde seco, sin difuminar)', casilla: true },
      { v: '--sombra-mult', e: 'Multiplicar con lo de debajo (si no, solo transparencia)', casilla: true },
      { v: '--sombra-alto', e: 'Altura: px por cada 10 % que crece', min: 0, max: 40, paso: 1, u: '' },
      { v: '--sombra-luz', e: 'Luz: grados desde la vertical (0 = sombra justo debajo)', min: 0, max: 75, paso: 1, u: '' },
      { v: '--sombra-dir', e: 'Hacia dónde cae (0 abajo, 90 izq., −90 der.)', min: -180, max: 180, paso: 5, u: '' },
      { v: '--sombra-incl', e: 'Cuánto cuenta la inclinación (1 = la real)', min: 0, max: 3, paso: 0.1, u: '' },
      { v: '--sombra-tam', e: 'Tamaño: % por cada 10 px de altura (+ crece, − encoge al subir)', min: -10, max: 10, paso: 0.5, u: '' },
      { v: '--sombra-difu', e: 'Difuminado (solo la natural; crece con la altura)', min: 0, max: 2, paso: 0.05, u: '' },
      { v: '--sombra-trama', e: 'Trama de líneas (la del mapa 3D)', casilla: true },
      { v: '--trama-tam', e: 'Separación de las líneas (px)', min: 2, max: 20, paso: 0.5, u: '', si: ['--sombra-trama'] },
      { v: '--trama-ang', e: 'Ángulo de las líneas (grados)', min: -90, max: 90, paso: 1, u: '', si: ['--sombra-trama'] },
    ] },
    { nombre: 'Los de alrededor', raton: true, params: [
      { v: '--apartar', e: 'Apartar a los de alrededor', casilla: true },
      { v: '--fuerza', e: 'Cantidad (1 = lo justo para no tocarse)', min: 0, max: 1.5, paso: 0.05, u: '', si: ['--apartar'] },
      { v: '--holgura', e: 'Aire mínimo con el del ratón (px)', min: 0, max: 48, paso: 1, u: '', si: ['--apartar'] },
      { v: '--encoge', e: 'Tamaño mientras se apartan', min: 0.7, max: 1, paso: 0.01, u: '', si: ['--apartar'] },
      { v: '--ladeo', e: 'Giro mientras se apartan (grados)', min: 0, max: 8, paso: 0.1, u: '', si: ['--apartar'] },
      { v: '--retardo', e: 'Retardo al moverse (ms; los de lejos, hasta el doble)', min: 0, max: 400, paso: 10, u: '', si: ['--apartar'] },
      { v: '--con-segunda', e: 'Mover también la segunda fila (en cadena)', casilla: true, si: ['--apartar'] },
      { v: '--alcance', e: 'Alcance de la segunda fila (px)', min: 0, max: 300, paso: 10, u: '', si: ['--apartar', '--con-segunda'] },
      { v: '--segunda', e: 'Empujón de la segunda fila (px)', min: 0, max: 48, paso: 1, u: '', si: ['--apartar', '--con-segunda'] },
    ] },
  ];
  GRUPOS.forEach((g) => g.params.forEach((p) => { p.raton = !!g.raton; }));
  const PARAMS = GRUPOS.flatMap((g) => g.params);
  const RATON = 'raton';
  // Dónde se guarda cada ajuste: los del ratón, en común (salvo los marcados
  // `tramo`, que son del ratón pero van por tramo); el resto, por tramo.
  const sitio = (p, t) => (p.raton && !p.tramo ? RATON : String(t.id));
  const CLAVE = 'mel-ajustes-apilada';

  // { "3": { "--giro": { valor: "3deg", antes: "3.9deg" } } }
  // Los del ratón se guardaban por tramo hasta el 23/12: se pasan a lo común
  // (el tramo más ancho manda, que es donde se afinaban).
  const leerGuardado = () => {
    let todo;
    try { todo = JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { return {}; }
    let movido = false;
    Object.keys(todo).filter((k) => k !== RATON).sort().forEach((k) => {
      Object.keys(todo[k]).forEach((v) => {
        const p = PARAMS.find((q) => q.v === v);
        if (!p?.raton || p.tramo) return;
        (todo[RATON] ||= {})[v] = todo[k][v];
        delete todo[k][v];
        movido = true;
      });
      if (!Object.keys(todo[k]).length) delete todo[k];
    });
    if (movido) localStorage.setItem(CLAVE, JSON.stringify(todo));
    return todo;
  };
  const guardar = (g) => localStorage.setItem(CLAVE, JSON.stringify(g));
  const tramoActual = () => { const w = window.innerWidth; return TRAMOS.find((t) => w >= t.desde && w <= t.hasta); };
  const rejilla = () => document.querySelector('#gallery-grid.apilada');
  const redondear = (x) => Math.round(x * 1000) / 1000;

  const CSS = `
    #mel-ajustes { position: fixed; right: 12px; bottom: 12px; z-index: 9999; width: 320px; max-height: 75vh;
      display: flex; flex-direction: column; background: #fff; color: #222; border: 1px solid #ccc;
      box-shadow: 0 8px 24px rgb(0 0 0 / .2); font: 13px/1.35 var(--font-sans, system-ui), system-ui; }
    #mel-ajustes * { box-sizing: border-box; }
    #mel-ajustes .cab { display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-bottom: 1px solid #ddd; background: #f4f1f2; }
    #mel-ajustes .cab b { flex: 1; }
    #mel-ajustes .cuerpo { overflow-y: auto; padding: 4px 10px 10px; }
    #mel-ajustes.plegado .cuerpo, #mel-ajustes.plegado .pie { display: none; }
    #mel-ajustes h4 { margin: 12px 0 4px; font-size: 12px; text-transform: uppercase; letter-spacing: .06em; color: #7a5560; }
    #mel-ajustes .fila { margin: 6px 0; }
    #mel-ajustes .fila div { display: flex; justify-content: space-between; gap: 8px; }
    #mel-ajustes .fila.tocado span:first-child { font-weight: 700; }
    #mel-ajustes .fila.tocado span:last-child { color: #8a1a2b; font-weight: 700; }
    #mel-ajustes input[type=range] { width: 100%; margin: 2px 0 0; accent-color: #4a1018; }
    #mel-ajustes button { font: inherit; padding: 6px 10px; border: 1px solid #4a1018; background: #fff; color: #4a1018; cursor: pointer; }
    #mel-ajustes button.lleno { background: #4a1018; color: #fff; }
    #mel-ajustes .pie { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 10px; border-top: 1px solid #ddd; }
    #mel-ajustes textarea { width: 100%; height: 120px; margin-top: 6px; font: 11px/1.3 ui-monospace, monospace; }
    #mel-ajustes .nota { color: #666; font-size: 12px; }
    #mel-ajustes fieldset { border: 0; margin: 0; padding: 0; min-width: 0; }
    #mel-ajustes fieldset:disabled, #mel-ajustes .fila.apagada { opacity: .4; }
    #mel-ajustes .fila.casilla div { justify-content: flex-start; align-items: center; }
    #mel-ajustes .fila.casilla input { margin: 0 6px 0 0; accent-color: #4a1018; }
    #mel-ajustes .fila .muestras { display: grid; grid-template-columns: repeat(7, 1fr); gap: 3px; margin-top: 4px; }
    #mel-ajustes .muestras button { height: 22px; padding: 0; border: 2px solid transparent; outline: 1px solid #ccc; }
    #mel-ajustes .muestras button.elegido { border-color: #fff; outline: 2px solid #222; }
    @media (max-width: 640px) { #mel-ajustes { left: 8px; right: 8px; bottom: 8px; width: auto; max-height: 55vh; } }
  `;

  let panel = null;

  // Quita lo del panel de la rejilla, pone lo guardado para el tramo en el que
  // se está y vuelve a medir las tarjetas.
  function aplicar() {
    const r = rejilla();
    if (!r) return;
    PARAMS.forEach((p) => r.style.removeProperty(p.v));
    const t = tramoActual();
    const todo = leerGuardado();
    [todo[t.id], todo[RATON]].forEach((g) => Object.entries(g || {}).forEach(([v, x]) => r.style.setProperty(v, x.valor)));
    window.__melMedirApilada?.();
    pintar();
  }

  function valorCSS(v) {
    const r = rejilla();
    return r ? getComputedStyle(r).getPropertyValue(v).trim() : '';
  }

  function pintar() {
    if (!panel) return;
    const t = tramoActual();
    const todo = leerGuardado();
    panel.querySelector('.tramo').textContent = `Tramo ${t.id} · ${t.nombre} (${t.hasta === Infinity ? `desde ${t.desde}` : `${t.desde}–${t.hasta}`} px)`;
    const raton = t.desde >= CON_RATON;
    panel.querySelector('.info').textContent = `${t.info}. Ancho ahora: ${window.innerWidth} px.` +
      (raton ? '' : ` Por debajo de ${CON_RATON} px no hay hover: aquí solo cuenta el reposo.`);
    panel.querySelectorAll('fieldset[data-raton]').forEach((f) => { f.disabled = !raton; });
    PARAMS.forEach((p) => {
      const fila = panel.querySelector(`[data-v="${p.v}"]`);
      const x = parseFloat(valorCSS(p.v));
      const input = fila.querySelector('input');
      if (p.colores) {
        // Se compara ya resuelto: la rejilla da el hsla, no el nombre.
        const raiz = getComputedStyle(document.documentElement), ahora = valorCSS(p.v);
        let nombre = '—';
        fila.querySelectorAll('button').forEach((b) => {
          const si = raiz.getPropertyValue(b.dataset.c.slice(4, -1)).trim() === ahora;
          b.classList.toggle('elegido', si);
          if (si) nombre = b.title;
        });
        fila.querySelector('span:last-child').textContent = nombre;
        fila.classList.toggle('tocado', !!(todo[sitio(p, t)] || {})[p.v]);
        return;
      }
      if (p.casilla) input.checked = x > 0;
      else {
        input.value = isNaN(x) ? p.min : x;
        fila.querySelector('span:last-child').textContent = isNaN(x) ? '—' : `${redondear(x)}${p.u === 'deg' ? '°' : p.u}`;
      }
      const apagada = (p.si || []).some((v) => !(parseFloat(valorCSS(v)) > 0));
      fila.classList.toggle('apagada', apagada);
      input.disabled = apagada;
      fila.classList.toggle('tocado', !!(todo[sitio(p, t)] || {})[p.v]);
    });
  }

  function cambiar(p, numero) {
    const r = rejilla();
    if (!r) return;
    const t = tramoActual();
    const todo = leerGuardado();
    const g = todo[sitio(p, t)] || (todo[sitio(p, t)] = {});
    const valor = p.colores ? numero : `${numero}${p.u || ''}`;
    if (!g[p.v]) g[p.v] = { antes: p.colores ? (p.inicial || valorCSS(p.v)) : valorCSS(p.v) };
    g[p.v].valor = valor;
    // Si vuelve a su valor de partida, deja de contar como tocado.
    if (p.colores ? g[p.v].antes === valor : parseFloat(g[p.v].antes) === numero) delete g[p.v];
    if (!Object.keys(g).length) delete todo[sitio(p, t)];
    guardar(todo);
    r.style.setProperty(p.v, valor);
    if (p.mide) window.__melMedirApilada?.();
    pintar();
  }

  function resumen() {
    const todo = leerGuardado();
    // Los tramos en orden y lo común al final.
    const ids = Object.keys(todo).sort((a, b) => (a === RATON) - (b === RATON) || a.localeCompare(b));
    if (!ids.length) return 'Galería apilada: sin cambios.';
    const lineas = ['Galería apilada, ajustes:'];
    ids.forEach((id) => {
      const t = TRAMOS.find((x) => String(x.id) === id);
      lineas.push('', t ? `Tramo ${t.id} · ${t.nombre} (${t.hasta === Infinity ? `desde ${t.desde}` : `${t.desde}–${t.hasta}`} px)`
        : `Ratón y los de alrededor (común a todos los tramos desde ${CON_RATON} px)`);
      Object.entries(todo[id]).forEach(([v, x]) => {
        const p = PARAMS.find((q) => q.v === v);
        lineas.push(`  ${v}: ${x.valor}   (${p ? p.e.toLowerCase() : v}; antes ${x.antes})`);
      });
    });
    return lineas.join('\n');
  }

  async function copiar() {
    const texto = resumen();
    const aviso = panel.querySelector('.aviso');
    let area = panel.querySelector('textarea');
    if (!area) { area = document.createElement('textarea'); panel.querySelector('.cuerpo').appendChild(area); }
    area.value = texto;
    try {
      // Solo funciona en https o en localhost; en el iPhone, por la wifi, no.
      await navigator.clipboard.writeText(texto);
      aviso.textContent = 'Copiado. Pégamelo en el chat.';
      return;
    } catch {}
    area.focus();
    area.select();
    area.setSelectionRange(0, texto.length);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch {}
    aviso.textContent = ok ? 'Copiado. Pégamelo en el chat.' : 'Mantén el dedo sobre el texto y copia.';
    area.scrollIntoView({ block: 'nearest' });
  }

  function montar() {
    if (!rejilla()) return;
    if (!document.getElementById('mel-ajustes-css')) {
      const st = document.createElement('style');
      st.id = 'mel-ajustes-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    document.getElementById('mel-ajustes')?.remove();
    panel = document.createElement('div');
    panel.id = 'mel-ajustes';
    if (sessionStorage.getItem('mel-ajustes-plegado')) panel.classList.add('plegado');
    panel.innerHTML = `
      <div class="cab"><b class="tramo"></b><button type="button" class="plegar">${panel.classList.contains('plegado') ? 'Abrir' : 'Plegar'}</button></div>
      <div class="cuerpo">
        <p class="info nota"></p>
        ${GRUPOS.map((gr) => `<fieldset${gr.raton ? ' data-raton' : ''}><h4>${gr.nombre}${gr.raton ? ' · común' : ''}</h4>` + gr.params.map((p) => p.colores ? `
          <div class="fila" data-v="${p.v}">
            <div><span>${p.e}</span><span></span></div>
            <div class="muestras">${p.colores.map((c) => `<button type="button" data-c="${c}" title="${c.includes('-le-') ? 'Original' : 'Tinted'} ${c.slice(-4, -1)}" style="background:${c}"></button>`).join('')}</div>
          </div>` : p.casilla ? `
          <label class="fila casilla" data-v="${p.v}">
            <div><input type="checkbox"><span>${p.e}</span></div>
          </label>` : `
          <label class="fila" data-v="${p.v}">
            <div><span>${p.e}</span><span></span></div>
            <input type="range" min="${p.min}" max="${p.max}" step="${p.paso}">
          </label>`).join('') + '</fieldset>').join('')}
        <p class="nota">«En reposo» vale solo para este tramo: cambia el ancho de la ventana (o gira el móvil) para pasar a otro. Lo marcado «común» vale para todos los tramos desde ${CON_RATON} px. Se guarda en este navegador.</p>
        <p class="aviso nota"></p>
      </div>
      <div class="pie">
        <button type="button" class="lleno copiar">Copiar valores</button>
        <button type="button" class="tramo-0">Restablecer tramo</button>
        <button type="button" class="raton-0">Restablecer común</button>
        <button type="button" class="todo-0">Restablecer todo</button>
      </div>`;
    document.body.appendChild(panel);
    PARAMS.forEach((p) => {
      if (p.colores) {
        // El de partida, por su nombre (para el resumen), antes de tocar nada.
        const raiz = getComputedStyle(document.documentElement), ahora = valorCSS(p.v);
        p.inicial = p.colores.find((c) => raiz.getPropertyValue(c.slice(4, -1)).trim() === ahora);
        panel.querySelectorAll(`[data-v="${p.v}"] button`).forEach((b) => b.addEventListener('click', () => cambiar(p, b.dataset.c)));
        return;
      }
      panel.querySelector(`[data-v="${p.v}"] input`).addEventListener('input', (ev) => cambiar(p, p.casilla ? (ev.target.checked ? 1 : 0) : parseFloat(ev.target.value)));
    });
    panel.querySelector('.plegar').addEventListener('click', (ev) => {
      const plegado = panel.classList.toggle('plegado');
      ev.target.textContent = plegado ? 'Abrir' : 'Plegar';
      if (plegado) sessionStorage.setItem('mel-ajustes-plegado', '1'); else sessionStorage.removeItem('mel-ajustes-plegado');
    });
    panel.querySelector('.copiar').addEventListener('click', copiar);
    panel.querySelector('.tramo-0').addEventListener('click', () => {
      const todo = leerGuardado();
      delete todo[tramoActual().id];
      guardar(todo);
      aplicar();
    });
    panel.querySelector('.raton-0').addEventListener('click', () => {
      const todo = leerGuardado();
      delete todo[RATON];
      guardar(todo);
      aplicar();
    });
    panel.querySelector('.todo-0').addEventListener('click', () => {
      if (!confirm('¿Borrar los ajustes de todos los tramos?')) return;
      localStorage.removeItem(CLAVE);
      aplicar();
    });
    aplicar();
  }

  // Un solo oyente para toda la visita: al cambiar de tramo, sus valores.
  let ultimo = tramoActual().id;
  window.addEventListener('resize', () => {
    const t = tramoActual().id;
    if (t !== ultimo) { ultimo = t; aplicar(); } else pintar();
  });

  window.__melAjustes = { montar };
  montar();
})();
