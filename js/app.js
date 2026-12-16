import { FRAMES, HILL } from './muneco.js';

const SVG = 'http://www.w3.org/2000/svg';
const PARAM = 'porcentaje';
const TEMA_KEY = 'insiana.tema.v1';
const CLASICO_KEY = 'insiana.clasico.v1';

const fmt = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 });

/* ── El muñequito ──────────────────────────────────────────────── */

// Una corrida de "#" por fila se vuelve un rectángulo: cada cuadro es un solo <path>.
function framePath(rows) {
  let d = '';
  rows.forEach((row, y) => {
    for (const m of row.matchAll(/#+/g)) d += `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`;
  });
  return d;
}

const FRAME_D = Object.fromEntries(Object.entries(FRAMES).map(([n, f]) => [n, framePath(f.rows)]));

// Qué cuadro corresponde a cada porcentaje: los mismos tramos de 5 % de la versión original.
// El que celebra es solo para el 100 % exacto.
function frameFor(p) {
  if (p >= 100) return 100;
  return Math.min(95, Math.max(5, Math.ceil(p / 5) * 5));
}

// Dónde va el centro del muñequito para un porcentaje: interpolado entre los
// sitios donde estaba cada cuadro en la imagen original.
const STOPS = [[0, 9], ...Object.entries(FRAMES).map(([n, f]) => [Number(n), f.at])];

function centerX(p) {
  for (let i = 1; i < STOPS.length; i++) {
    const [p1, x1] = STOPS[i];
    if (p <= p1) {
      const [p0, x0] = STOPS[i - 1];
      return x0 + ((x1 - x0) * (p - p0)) / (p1 - p0);
    }
  }
  return STOPS[STOPS.length - 1][1];
}

function hillY(x) {
  const i = Math.min(Math.max(x - HILL.x0, 0), HILL.ys.length - 1);
  const a = Math.floor(i);
  const b = Math.min(a + 1, HILL.ys.length - 1);
  return HILL.ys[a] + (HILL.ys[b] - HILL.ys[a]) * (i - a);
}

// Modo clásico: la imagen original de la gráfica del SIA para cada tramo,
// con la misma regla de la versión de 2019 (0 % es el fondo vacío).
function classicSrc(p) {
  return `img/clasico/${p <= 0 ? 'fondo' : frameFor(p)}.jpg`;
}

/* ── Textos ────────────────────────────────────────────────────── */

function tramo(p) {
  if (p <= 0) return ['En la línea de salida', 'Salida'];
  if (p <= 25) return ['Calentando en lo plano', 'Lo plano'];
  if (p <= 50) return ['Subiendo la primera cuesta', 'La cuesta'];
  if (p <= 85) return ['Ya pasaste la mitad', 'La meseta'];
  if (p < 100) return ['Recta final… y en subida', 'La recta final'];
  return ['¡Llegaste! A reclamar el cartón', 'La cima'];
}

function parse(raw) {
  const s = raw.trim().replace(',', '.');
  if (s === '') return { error: 'Escribe un porcentaje, aunque sea 0.' };
  if (!/^-?\d+(\.\d+)?$/.test(s)) return { error: 'Eso no parece un número.' };
  const p = Number(s);
  if (p < 0) return { error: '¿Avance negativo? Ni el SIA es tan cruel.' };
  if (p > 100) return { error: 'Más de 100 %… eso ya es un doctorado.' };
  return { value: Math.round(p * 100) / 100 };
}

/* ── Dibujo ────────────────────────────────────────────────────── */

function el(name, attrs = {}, parent) {
  const node = document.createElementNS(SVG, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (parent) parent.appendChild(node);
  return node;
}

function buildHill(svg) {
  const pts = HILL.ys.map((y, i) => `${HILL.x0 + i} ${y}`);
  const line = `M${pts.join('L')}`;
  const x1 = HILL.x0 + HILL.ys.length - 1;
  const base = 226;

  const defs = el('defs', {}, svg);
  const clip = el('clipPath', { id: 'hecho' }, defs);
  const clipRect = el('rect', { x: -10, y: -10, width: 0, height: 260 }, clip);

  // Diez columnas punteadas, como en la gráfica original: una por semestre.
  for (let p = 10; p < 100; p += 10) {
    const x = centerX(p);
    el('line', { class: 'hill__grid', x1: x, x2: x, y1: 0, y2: base }, svg);
  }

  el('path', { class: 'hill__area', d: `${line}L${x1} ${base}L${HILL.x0} ${base}Z`, 'clip-path': 'url(#hecho)' }, svg);
  el('path', { class: 'hill__track', d: line }, svg);
  el('path', { class: 'hill__done', d: line, 'clip-path': 'url(#hecho)' }, svg);

  for (const p of [0, 25, 50, 75, 100]) {
    const t = el('text', { class: 'hill__label', x: centerX(p), y: base + 12, 'text-anchor': 'middle' }, svg);
    t.textContent = `${p} %`;
  }

  // La meta: un diploma enrollado con su moño, arriba a la derecha, donde
  // estaba el de la gráfica original.
  const goal = el('g', { class: 'hill__goal', transform: 'translate(310 4) scale(1.3)' }, svg);
  const roll = el('g', { transform: 'rotate(-35 12 12)' }, goal);
  el('ellipse', { cx: 4.6, cy: 12, rx: 1.1, ry: 2.2 }, roll);
  el('path', { d: 'M4.7 11.3a.5.7 0 1 1-.2 1.4' }, roll);
  el('path', { d: 'M4.6 9.8h14.2a1.1 2.2 0 0 1 0 4.4H4.6' }, roll);
  el('path', { d: 'M12 9.8v4.4' }, roll);
  el('path', { d: 'M12 14.2c-1.9.3-3.1 1.9-2 2.5s1.9-1.1 2-2.5c.1 1.4 1 3 2 2.5s-.1-2.2-2-2.5' }, roll);
  el('path', { d: 'M12 14.2l-1 4.6M12 14.2l1.4 4.4' }, roll);

  const walker = el('g', { class: 'hill__walker' }, svg);
  const hop = el('g', { class: 'hill__hop' }, walker);
  const sprite = el('path', { class: 'pixel' }, hop);

  return { clipRect, goal, walker, sprite };
}

function placeWalker(parts, p) {
  const n = frameFor(p);
  const f = FRAMES[n];
  const w = f.rows[0].length;
  const h = f.rows.length;
  const cx = centerX(p);
  const left = cx - w / 2;
  // Los pies sobre el borde de arriba del trazo (3 de grosor).
  const top = hillY(left + f.foot) - 1.5 - h;

  parts.sprite.setAttribute('d', FRAME_D[n]);
  parts.walker.setAttribute('transform', `translate(${left.toFixed(2)} ${top.toFixed(2)})`);
  // El tramo recorrido llega hasta el muñequito; al 100 % es la cuesta entera.
  const done = p <= 0 ? 0 : p >= 100 ? 400 : cx + 10;
  parts.clipRect.setAttribute('width', done);
  parts.goal.classList.toggle('is-reached', p >= 100);
}

/* ── Página ────────────────────────────────────────────────────── */

function drawMarks() {
  for (const svg of document.querySelectorAll('svg[data-frame]')) {
    el('path', { class: 'pixel', d: FRAME_D[svg.dataset.frame] }, svg);
  }
}

function initTheme() {
  const btn = document.getElementById('tema');
  const root = document.documentElement;
  const names = { system: 'sistema', light: 'claro', dark: 'oscuro' };
  const current = () => root.getAttribute('data-theme') || 'system';
  const label = () => btn.setAttribute('aria-label', `Tema: ${names[current()]}. Cambiar tema`);
  label();

  btn.addEventListener('click', () => {
    const next = { system: 'light', light: 'dark', dark: 'system' }[current()];
    try {
      if (next === 'system') localStorage.removeItem(TEMA_KEY);
      else localStorage.setItem(TEMA_KEY, next);
    } catch {
      // Modo privado: el tema vale para esta visita y ya.
    }
    if (next === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', next);
    label();
  });
}

function main() {
  drawMarks();
  initTheme();

  const svg = document.getElementById('cuesta');
  const parts = buildHill(svg);
  const form = document.getElementById('formulario');
  const input = document.getElementById('porcentaje');
  const help = document.getElementById('ayuda');
  const helpText = help.textContent;
  const share = document.getElementById('compartir');
  const out = {
    numero: document.getElementById('numero'),
    etapa: document.getElementById('etapa'),
    avance: document.getElementById('avance'),
    falta: document.getElementById('falta'),
    tramo: document.getElementById('tramo'),
  };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  const slider = document.getElementById('deslizador');
  const resultado = document.getElementById('resultado');
  const anuncio = document.getElementById('anuncio');
  const hill = svg.closest('.hill');
  const clasico = document.getElementById('clasico');
  const classicBox = document.getElementById('clasica');
  const classicImg = classicBox.querySelector('img');

  let shown = 0;
  let raf = 0;
  let preloaded = false;
  let lastSettled = 0;
  let walking = null; // el destino mientras camina; null si está quieto

  // Las 21 imágenes a la caché antes de caminar, para que el cambio de cuadro
  // sea instantáneo y no un parpadeo por cada 5 %.
  function preloadClassic() {
    if (preloaded) return;
    preloaded = true;
    for (const n of ['fondo', ...Object.keys(FRAMES)]) new Image().src = `img/clasico/${n}.jpg`;
  }

  function setClassic(on) {
    clasico.checked = on;
    // Un <svg> no tiene la propiedad `hidden` de los elementos HTML: va el atributo.
    svg.toggleAttribute('hidden', on);
    classicBox.hidden = !on;
    if (on) {
      preloadClassic();
      classicImg.src = classicSrc(shown);
      classicImg.alt = svg.getAttribute('aria-label');
    }
    try {
      if (on) localStorage.setItem(CLASICO_KEY, '1');
      else localStorage.removeItem(CLASICO_KEY);
    } catch {
      // Modo privado: vale para esta visita.
    }
  }

  clasico.addEventListener('change', () => setClassic(clasico.checked));

  function render(p) {
    shown = p;
    placeWalker(parts, p);
    if (clasico.checked) {
      const src = classicSrc(p);
      if (!classicImg.src.endsWith(src)) classicImg.src = src;
    }
    out.numero.textContent = fmt.format(Math.round(p * 100) / 100);
    // El deslizador acompaña al muñequito, también mientras camina.
    slider.value = String(p);
    slider.style.setProperty('--pct', `${p}%`);
  }

  function settle(p) {
    const [frase, nombre] = tramo(p);
    out.etapa.textContent = frase;
    out.avance.textContent = `${fmt.format(p)} %`;
    out.falta.textContent = `${fmt.format(Math.round((100 - p) * 100) / 100)} %`;
    out.tramo.textContent = nombre;
    svg.setAttribute('aria-label', `El muñequito va en el ${fmt.format(p)} % de la cuesta: ${frase.toLowerCase()}`);
    classicImg.alt = svg.getAttribute('aria-label');
    slider.setAttribute('aria-valuetext', `${fmt.format(p)} %, ${nombre.toLowerCase()}`);
    // Celebra al LLEGAR al 100 %, no cada vez que el deslizador se queda ahí.
    const llego = p >= 100 && lastSettled < 100;
    lastSettled = p;
    if (llego) {
      parts.walker.classList.remove('is-celebrating');
      void parts.walker.getBoundingClientRect();
      parts.walker.classList.add('is-celebrating');
    }
  }

  // Lo que oye un lector de pantalla: una vez, cuando el muñequito se detiene.
  // Nunca a mitad de camino ni a mitad de un arrastre, que sería una ráfaga.
  function announce(p) {
    const [frase] = tramo(p);
    const falta = fmt.format(Math.round((100 - p) * 100) / 100);
    anuncio.textContent = p >= 100 ? `100 %. ${frase}.` : `${fmt.format(p)} %. ${frase}. Te falta ${falta} %.`;
  }

  // La tarjeta deja de explicar cómo empezar en cuanto hay un primer valor.
  function markUsed() {
    resultado.classList.remove('is-empty');
  }

  function finishWalk(target) {
    cancelAnimationFrame(raf);
    walking = null;
    hill.classList.remove('is-walking');
    hill.removeAttribute('title');
    render(target);
    settle(target);
    announce(target);
  }

  // Camina hasta el porcentaje pedido pasando por los cuadros originales en
  // orden: así el ciclo de caminata de 2019 se vuelve animación. Por defecto
  // arranca de la línea de salida, que es lo que se espera al pedir el avance.
  function walkTo(target, from = 0) {
    cancelAnimationFrame(raf);
    parts.walker.classList.remove('is-celebrating');
    lastSettled = from;
    render(from);
    const dist = Math.abs(target - from);
    if (reduced.matches || dist < 0.01) {
      finishWalk(target);
      return;
    }
    walking = target;
    hill.classList.add('is-walking');
    hill.title = 'Toca para saltar al final';
    const duration = Math.min(2400, 450 + dist * 20);
    const t0 = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const step = (now) => {
      const t = Math.min(1, (now - t0) / duration);
      render(from + (target - from) * ease(t));
      if (t < 1) raf = requestAnimationFrame(step);
      else finishWalk(target);
    };
    raf = requestAnimationFrame(step);
  }

  function showError(msg) {
    input.setAttribute('aria-invalid', 'true');
    help.textContent = msg;
    help.classList.add('is-error');
  }

  function clearError() {
    input.removeAttribute('aria-invalid');
    help.textContent = helpText;
    help.classList.remove('is-error');
  }

  input.addEventListener('input', clearError);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const r = parse(input.value);
    if (r.error) {
      showError(r.error);
      input.focus();
      return;
    }
    clearError();
    markUsed();
    setUrl(r.value);
    walkTo(r.value);
  });

  // Saltarse la caminata: tocar la cuesta, o Escape, la termina de una vez.
  hill.addEventListener('pointerdown', () => {
    if (walking !== null) finishWalk(walking);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && walking !== null) finishWalk(walking);
  });

  function setUrl(p) {
    const url = new URL(window.location.href);
    url.searchParams.set(PARAM, String(p));
    history.replaceState(null, '', url);
    share.hidden = false;
  }

  // El deslizador mueve al muñequito en vivo, sin caminata: lo arrastra la mano.
  slider.addEventListener('input', () => {
    cancelAnimationFrame(raf);
    walking = null;
    hill.classList.remove('is-walking');
    hill.removeAttribute('title');
    markUsed();
    const p = Math.round(Number(slider.value) * 10) / 10;
    render(p);
    settle(p);
    input.value = fmt.format(p);
    clearError();
  });

  // La URL se escribe al soltar y no en cada píxel: Safari corta a quien llama
  // replaceState más de cien veces en medio minuto.
  slider.addEventListener('change', () => {
    setUrl(shown);
    announce(shown);
  });

  // Teclas con pasos que sirven: de a 1 %, de a 0,1 % con Shift, de a 10 % con
  // RePág/AvPág. El paso nativo (0,1) haría falta apretar mil veces.
  slider.addEventListener('keydown', (e) => {
    const steps = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 };
    let next;
    if (e.key in steps) next = shown + steps[e.key] * (e.shiftKey && Math.abs(steps[e.key]) === 1 ? 0.1 : 1);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = 100;
    else return;
    e.preventDefault();
    slider.value = String(Math.min(100, Math.max(0, Math.round(next * 10) / 10)));
    slider.dispatchEvent(new Event('input'));
    slider.dispatchEvent(new Event('change'));
  });

  share.addEventListener('click', async () => {
    const text = `Voy en el ${fmt.format(shown)} % de la carrera. ¿Y tú?`;
    const label = share.querySelector('span');
    try {
      if (navigator.share) {
        await navigator.share({ title: 'InSIAna Jones', text, url: window.location.href });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${window.location.href}`);
      label.textContent = 'Enlace copiado';
    } catch {
      label.textContent = 'No se pudo copiar';
    }
    setTimeout(() => (label.textContent = 'Compartir'), 2000);
  });

  let clasicoGuardado = false;
  try {
    clasicoGuardado = localStorage.getItem(CLASICO_KEY) === '1';
  } catch {
    // Sin localStorage arranca en el estilo nuevo.
  }
  setClassic(clasicoGuardado);

  render(0);
  settle(0);
  out.avance.textContent = '—';
  out.falta.textContent = '—';
  out.tramo.textContent = '—';

  // Un enlace compartido llega con ?porcentaje=: se camina hasta ahí al abrir.
  const desde = new URLSearchParams(window.location.search).get(PARAM);
  if (desde !== null) {
    const r = parse(desde);
    if (!r.error) {
      input.value = fmt.format(r.value);
      share.hidden = false;
      markUsed();
      setTimeout(() => walkTo(r.value), 250);
    }
  }
}

main();
