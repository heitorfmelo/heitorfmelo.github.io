// Sede Nexora · controle único: teclado e controle na tela (cruz + A + B), com foco em camadas
// © Nexora Team · Heitor Freitas Melo
const pilha = []; // camadas que recebem os comandos (a do topo manda)
const segura = new Set();
const vibra = (ms = 8) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

export function focar(alvo) { pilha.push(alvo); return () => { const i = pilha.indexOf(alvo); if (i >= 0) pilha.splice(i, 1); }; }
const topo = () => pilha[pilha.length - 1];
function envia(tipo, v) { const t = topo(); if (t && t[tipo]) t[tipo](v); }
export const segurando = (d) => segura.has(d);
// analógico: ângulo atual na tela (radianos, y para baixo) ou null quando solto
let joy = null;
export const joyAng = () => joy;

const TECLAS = { ArrowUp: 'cima', KeyW: 'cima', ArrowDown: 'baixo', KeyS: 'baixo', ArrowLeft: 'esq', KeyA: 'esq', ArrowRight: 'dir', KeyD: 'dir' };
const BOT_A = ['KeyZ', 'KeyE', 'Enter', 'Space', 'NumpadEnter'], BOT_B = ['KeyX', 'Escape', 'Backspace', 'KeyQ'];
addEventListener('keydown', (e) => {
  if (/INPUT|TEXTAREA/.test(e.target.tagName)) return;
  const d = TECLAS[e.code];
  if (d) { e.preventDefault(); if (!segura.has(d)) { segura.add(d); envia('dir', d); } return; }
  if (BOT_A.includes(e.code) && !e.repeat) { e.preventDefault(); envia('a'); }
  if (BOT_B.includes(e.code) && !e.repeat) { e.preventDefault(); envia('b'); }
});
addEventListener('keyup', (e) => { const d = TECLAS[e.code]; if (d) { segura.delete(d); envia('solta', d); if (![...segura].length) envia('largou'); } });
addEventListener('blur', () => segura.clear());

// controle na tela: liga botões com data-pad="cima|baixo|esq|dir|a|b"
export function ligarPad(raiz) {
  raiz.querySelectorAll('[data-pad]').forEach((b) => {
    const k = b.dataset.pad;
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault(); b.classList.add('ap'); vibra();
      try { b.setPointerCapture(e.pointerId); } catch (x) {}
      if (k === 'a' || k === 'b') envia(k); else { segura.add(k); envia('dir', k); }
    });
    const solta = () => { b.classList.remove('ap'); if (k !== 'a' && k !== 'b' && segura.has(k)) { segura.delete(k); envia('solta', k); } };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => b.addEventListener(ev, solta));
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  });
}

// analógico flutuante: encosta em qualquer ponto da área e arrasta; solta e para na hora
export function ligarJoy(area) {
  const base = area.querySelector('.joy-base'), bola = area.querySelector('.joy-bola');
  let id = null, cx = 0, cy = 0, dAtual = null;
  const R = 46, MORTO = 12;
  const quatro = (a) => { const g = (a * 180) / Math.PI; return g > -135 && g <= -45 ? 'cima' : g > -45 && g <= 45 ? 'dir' : g > 45 && g <= 135 ? 'baixo' : 'esq'; };
  function mostra(x, y) { const r = area.getBoundingClientRect(); base.style.left = x - r.left + 'px'; base.style.top = y - r.top + 'px'; area.classList.add('ativo'); }
  function move(x, y) {
    let dx = x - cx, dy = y - cy; const d = Math.hypot(dx, dy); if (d > R) { dx = (dx / d) * R; dy = (dy / d) * R; }
    bola.style.transform = `translate(${dx}px,${dy}px)`;
    if (d < MORTO) { joy = null; if (dAtual) { segura.delete(dAtual); envia('solta', dAtual); dAtual = null; } return; }
    joy = Math.atan2(dy, dx); const nd = quatro(joy);
    if (nd !== dAtual) { if (dAtual) { segura.delete(dAtual); envia('solta', dAtual); } dAtual = nd; segura.add(nd); vibra(6); envia('dir', nd); }
  }
  function fim() { id = null; joy = null; bola.style.transform = ''; area.classList.remove('ativo'); if (dAtual) { segura.delete(dAtual); envia('solta', dAtual); dAtual = null; } envia('largou'); }
  area.addEventListener('pointerdown', (e) => { if (id !== null) return; e.preventDefault(); id = e.pointerId; cx = e.clientX; cy = e.clientY; try { area.setPointerCapture(id); } catch (x) {} mostra(cx, cy); bola.style.transform = ''; });
  area.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e.clientX, e.clientY); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => area.addEventListener(ev, (e) => { if (e.pointerId === id) fim(); }));
  area.addEventListener('contextmenu', (e) => e.preventDefault());
}
