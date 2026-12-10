// Sede Nexora · sons gerados na hora (Web Audio), sem nenhum arquivo de áudio
// © Nexora Team · Heitor Freitas Melo
let ctx = null, mestre = null, ligado = true;
let musica = null;

function garante() {
  if (ctx) return ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    mestre = ctx.createGain(); mestre.gain.value = ligado ? 0.5 : 0; mestre.connect(ctx.destination);
  } catch (e) { ctx = null; }
  return ctx;
}
export function acorda() { const c = garante(); if (c && c.state === 'suspended') c.resume(); }
export function setLigado(v) {
  ligado = v;
  if (mestre) mestre.gain.setTargetAtTime(v ? 0.5 : 0, ctx.currentTime, 0.05);
}
export const estaLigado = () => ligado;

function nota(freq, ini, dur, { tipo = 'sine', vol = 0.18, ataque = 0.01, destino } = {}) {
  const c = garante(); if (!c || !ligado) return;
  const t = c.currentTime + ini;
  const o = c.createOscillator(), g = c.createGain();
  o.type = tipo; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(destino || mestre); o.start(t); o.stop(t + dur + 0.05);
}
function ruido(ini, dur, vol = 0.05, freq = 1800) {
  const c = garante(); if (!c || !ligado) return;
  const n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = c.createBufferSource(); s.buffer = b;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2;
  const g = c.createGain(); g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(mestre); s.start(c.currentTime + ini);
}

export const som = {
  passo: () => ruido(0, 0.06, 0.035, 900 + Math.random() * 300),
  clique: () => nota(1320, 0, 0.06, { tipo: 'triangle', vol: 0.08 }),
  abre: () => { nota(660, 0, 0.18, { tipo: 'triangle', vol: 0.12 }); nota(990, 0.07, 0.26, { tipo: 'triangle', vol: 0.1 }); },
  ok: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.07, 0.22, { tipo: 'triangle', vol: 0.11 })),
  erro: () => { nota(180, 0, 0.22, { tipo: 'square', vol: 0.06 }); nota(150, 0.12, 0.25, { tipo: 'square', vol: 0.06 }); },
  aviso: () => { nota(880, 0, 0.12, { tipo: 'sine', vol: 0.12 }); nota(880, 0.18, 0.12, { tipo: 'sine', vol: 0.12 }); },
  imprime: () => { for (let i = 0; i < 9; i++) ruido(i * 0.09, 0.07, 0.05, 2600); },
  conquista: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => nota(f, i * 0.11, 0.35, { tipo: i % 2 ? 'square' : 'triangle', vol: 0.07 })),
  whoosh: () => ruido(0, 0.35, 0.05, 500),
};

// música de demonstração do app de rádio: arpejo pentatônico gerado
export function radio(tocar, estacao = 0) {
  const c = garante();
  if (musica) { clearInterval(musica.id); musica.g.gain.setTargetAtTime(0, c.currentTime, 0.2); musica = null; }
  if (!tocar || !c) return;
  const g = c.createGain(); g.gain.value = 0.0; g.connect(mestre); g.gain.setTargetAtTime(0.55, c.currentTime, 0.4);
  const escalas = [[262, 294, 330, 392, 440], [220, 247, 294, 330, 370], [196, 220, 262, 294, 330]];
  const esc = escalas[estacao % 3]; let passo = 0;
  const tique = () => {
    const base = esc[[0, 2, 4, 2, 1, 3, 4, 3][passo % 8]] * (passo % 16 < 8 ? 1 : 1.122);
    nota(base * 2, 0, 0.32, { tipo: 'triangle', vol: 0.06, destino: g });
    if (passo % 4 === 0) nota(esc[0] / 2, 0, 0.9, { tipo: 'sine', vol: 0.09, destino: g });
    if (passo % 2 === 1) ruido(0, 0.03, 0.012, 6000);
    passo++;
  };
  tique(); musica = { id: setInterval(tique, 190), g };
}
