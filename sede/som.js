// Sede Nexora · sons gerados na hora (Web Audio), sem nenhum arquivo de áudio
// © Nexora Team · Heitor Freitas Melo
let ctx = null, mestre = null, ligado = true;
const loops = {};

function garante() {
  if (ctx) return ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    mestre = ctx.createGain(); mestre.gain.value = ligado ? 0.55 : 0; mestre.connect(ctx.destination);
  } catch (e) { ctx = null; }
  return ctx;
}
export function acorda() { const c = garante(); if (c && c.state === 'suspended') c.resume(); }
export function setLigado(v) { ligado = v; if (mestre) mestre.gain.setTargetAtTime(v ? 0.55 : 0, ctx.currentTime, 0.05); }
export const estaLigado = () => ligado;

function nota(freq, ini, dur, { tipo = 'sine', vol = 0.18, ataque = 0.01, destino, desliza } = {}) {
  const c = garante(); if (!c || !ligado) return;
  const t = c.currentTime + ini, o = c.createOscillator(), g = c.createGain();
  o.type = tipo; o.frequency.setValueAtTime(freq, t);
  if (desliza) o.frequency.exponentialRampToValueAtTime(desliza, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(destino || mestre); o.start(t); o.stop(t + dur + 0.05);
}
let bufRuido = null;
function ruidoBuf() {
  const c = garante(); if (!c) return null;
  if (!bufRuido) { const n = c.sampleRate * 2; bufRuido = c.createBuffer(1, n, c.sampleRate); const d = bufRuido.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
  return bufRuido;
}
function ruido(ini, dur, vol = 0.05, freq = 1800, q = 1.2) {
  const c = garante(); if (!c || !ligado) return;
  const s = c.createBufferSource(); s.buffer = ruidoBuf();
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  const g = c.createGain(); const t = c.currentTime + ini;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(mestre); s.start(t); s.stop(t + dur + 0.05);
}

export const som = {
  passo: () => ruido(0, 0.05, 0.03, 700 + Math.random() * 300),
  passoAgua: () => ruido(0, 0.09, 0.05, 2200 + Math.random() * 500),
  pulo: () => nota(320, 0, 0.18, { tipo: 'triangle', vol: 0.1, desliza: 620 }),
  aterrissa: () => ruido(0, 0.12, 0.06, 300),
  clique: () => nota(1320, 0, 0.06, { tipo: 'triangle', vol: 0.08 }),
  abre: () => { nota(660, 0, 0.18, { tipo: 'triangle', vol: 0.12 }); nota(990, 0.07, 0.26, { tipo: 'triangle', vol: 0.1 }); },
  chip: () => { nota(988, 0, 0.12, { tipo: 'square', vol: 0.05 }); nota(1319, 0.08, 0.3, { tipo: 'square', vol: 0.05 }); },
  ok: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.06, 0.2, { tipo: 'triangle', vol: 0.1 })),
  acerto: () => { nota(880, 0, 0.1, { tipo: 'triangle', vol: 0.1 }); nota(1175, 0.06, 0.14, { tipo: 'triangle', vol: 0.09 }); },
  erro: () => { nota(200, 0, 0.18, { tipo: 'square', vol: 0.05 }); nota(150, 0.1, 0.22, { tipo: 'square', vol: 0.05 }); },
  aviso: () => { nota(880, 0, 0.1, { vol: 0.12 }); nota(880, 0.16, 0.1, { vol: 0.12 }); },
  tique: () => nota(1800, 0, 0.03, { tipo: 'square', vol: 0.03 }),
  imprime: () => { for (let i = 0; i < 7; i++) ruido(i * 0.08, 0.06, 0.05, 2600); },
  foto: () => { ruido(0, 0.08, 0.08, 4000); nota(2400, 0.02, 0.06, { vol: 0.05 }); },
  buzina: () => { nota(392, 0, 0.25, { tipo: 'sawtooth', vol: 0.05 }); nota(494, 0, 0.25, { tipo: 'sawtooth', vol: 0.04 }); },
  conquista: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => nota(f, i * 0.11, 0.35, { tipo: i % 2 ? 'square' : 'triangle', vol: 0.06 })),
  whoosh: () => ruido(0, 0.35, 0.05, 500, 0.7),
  trovao: () => { const c = garante(); if (!c || !ligado) return; for (let i = 0; i < 6; i++) ruido(i * 0.12 + Math.random() * 0.1, 1.4, 0.16 - i * 0.02, 90 + Math.random() * 60, 0.6); },
  fogos: () => { ruido(0, 0.5, 0.05, 1200, 0.5); setTimeout(() => ruido(0, 0.6, 0.12, 300, 0.4), 600); },
};

// laços contínuos: chuva, mar, motor, estática do rádio
function laco(nome, criar) {
  const c = garante(); if (!c) return null;
  if (!loops[nome]) { const g = c.createGain(); g.gain.value = 0; g.connect(mestre); loops[nome] = { g, extra: criar(c, g) }; }
  return loops[nome];
}
export function ambiente(nome, vol, ajuste) {
  const l = laco(nome, (c, g) => {
    if (nome === 'motor') {
      const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 55;
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 400;
      o.connect(f); f.connect(g); o.start(); return { o, f };
    }
    const s = c.createBufferSource(); s.buffer = ruidoBuf(); s.loop = true;
    const f = c.createBiquadFilter();
    if (nome === 'chuva') { f.type = 'highpass'; f.frequency.value = 900; }
    else if (nome === 'mar') { f.type = 'lowpass'; f.frequency.value = 500; }
    else { f.type = 'bandpass'; f.frequency.value = 3000; f.Q.value = 0.5; }
    s.connect(f); f.connect(g); s.start(); return { s, f };
  });
  if (!l) return;
  l.g.gain.setTargetAtTime(ligado ? vol : 0, ctx.currentTime, 0.3);
  if (ajuste && l.extra.o) l.extra.o.frequency.setTargetAtTime(ajuste, ctx.currentTime, 0.1);
}

// música da rádio: arpejo pentatônico gerado
let musica = null;
export function radio(tocar, estacao = 0, vol = 0.5) {
  const c = garante(); if (!c) return;
  if (musica && (!tocar || musica.est !== estacao)) { clearInterval(musica.id); musica.g.gain.setTargetAtTime(0, c.currentTime, 0.15); musica = null; }
  if (!tocar) return;
  if (musica) { musica.g.gain.setTargetAtTime(vol, c.currentTime, 0.1); return; }
  const g = c.createGain(); g.gain.value = 0; g.connect(mestre); g.gain.setTargetAtTime(vol, c.currentTime, 0.3);
  const escalas = [[262, 294, 330, 392, 440], [220, 247, 294, 330, 370], [196, 220, 262, 294, 330], [247, 277, 330, 370, 415], [294, 330, 370, 440, 494]];
  const esc = escalas[estacao % escalas.length]; let p = 0;
  const tq = () => {
    const base = esc[[0, 2, 4, 2, 1, 3, 4, 3][p % 8]] * (p % 16 < 8 ? 1 : 1.122);
    nota(base * 2, 0, 0.3, { tipo: 'triangle', vol: 0.06, destino: g });
    if (p % 4 === 0) nota(esc[0] / 2, 0, 0.8, { vol: 0.09, destino: g });
    p++;
  };
  tq(); musica = { id: setInterval(tq, 180), g, est: estacao };
}
