// Sede Nexora · controle único: teclado e controle na tela (cruz + A + B), com foco em camadas
// © Nexora Team · Heitor Freitas Melo
const pilha = []; // camadas que recebem os comandos (a do topo manda)
const segura = new Set();
const vibra = (ms = 8) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

export function focar(alvo) { pilha.push(alvo); return () => { const i = pilha.indexOf(alvo); if (i >= 0) pilha.splice(i, 1); }; }
const topo = () => pilha[pilha.length - 1];
function envia(tipo, v) { const t = topo(); if (t && t[tipo]) t[tipo](v); }
export const segurando = (d) => segura.has(d);

const TECLAS = { ArrowUp: 'cima', KeyW: 'cima', ArrowDown: 'baixo', KeyS: 'baixo', ArrowLeft: 'esq', KeyA: 'esq', ArrowRight: 'dir', KeyD: 'dir' };
const BOT_A = ['KeyZ', 'KeyE', 'Enter', 'Space', 'NumpadEnter'], BOT_B = ['KeyX', 'Escape', 'Backspace', 'KeyQ'];
addEventListener('keydown', (e) => {
  if (/INPUT|TEXTAREA/.test(e.target.tagName)) return;
  const d = TECLAS[e.code];
  if (d) { e.preventDefault(); if (!segura.has(d)) { segura.add(d); envia('dir', d); } return; }
  if (BOT_A.includes(e.code) && !e.repeat) { e.preventDefault(); envia('a'); }
  if (BOT_B.includes(e.code) && !e.repeat) { e.preventDefault(); envia('b'); }
});
addEventListener('keyup', (e) => { const d = TECLAS[e.code]; if (d) { segura.delete(d); envia('solta', d); } });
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
