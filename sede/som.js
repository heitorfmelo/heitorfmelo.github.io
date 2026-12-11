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
// chuva de verdade: chiado macio (ruído rosa), ronco grave do aguaceiro e gotas soltas batendo, cada uma num lado
let bufRosa = null, bufMarrom = null;
function buffersChuva(c) {
  if (bufRosa) return; const n = c.sampleRate * 4;
  bufRosa = c.createBuffer(2, n, c.sampleRate); bufMarrom = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const r = bufRosa.getChannelData(ch), m = bufMarrom.getChannelData(ch); let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, ult = 0;
    for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
      r[i] = (b0 + b1 + b2 + b3 + b4 + b5 + w * 0.5362) * 0.11; ult = (ult + 0.02 * w) / 1.02; m[i] = ult * 3.2; }
    // emenda suave no fim do laço para não dar clique
    for (let i = 0; i < 2000; i++) { const k = i / 2000; r[n - 2000 + i] = r[n - 2000 + i] * (1 - k) + r[i] * k; m[n - 2000 + i] = m[n - 2000 + i] * (1 - k) + m[i] * k; }
  }
}
let chuvaNo = null;
export function chuva(intensidade = 0, abafado = false) {
  const c = garante(); if (!c) return; buffersChuva(c);
  if (!chuvaNo) {
    const saida = c.createGain(); saida.gain.value = 0; saida.connect(mestre);
    const tom = c.createBiquadFilter(); tom.type = 'lowpass'; tom.frequency.value = 6000; tom.connect(saida);
    const chiado = c.createBufferSource(); chiado.buffer = bufRosa; chiado.loop = true;
    const fc = c.createBiquadFilter(); fc.type = 'bandpass'; fc.frequency.value = 2400; fc.Q.value = 0.45;
    const gc = c.createGain(); gc.gain.value = 0.55; chiado.connect(fc); fc.connect(gc); gc.connect(tom); chiado.start();
    const ronco = c.createBufferSource(); ronco.buffer = bufMarrom; ronco.loop = true; ronco.playbackRate.value = 0.9;
    const fr = c.createBiquadFilter(); fr.type = 'lowpass'; fr.frequency.value = 420;
    const gr = c.createGain(); gr.gain.value = 0.6; ronco.connect(fr); fr.connect(gr); gr.connect(tom); ronco.start();
    // o aguaceiro vai e volta devagar
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 0.18; lfo.connect(lg); lg.connect(gc.gain); lfo.start();
    chuvaNo = { saida, tom, int: 0, gotas: null };
    chuvaNo.gotas = setInterval(() => {
      const it = chuvaNo.int; if (!it || !ligado || c.state !== 'running') return;
      const qtd = Math.round(it * 14 + Math.random() * it * 6), t0 = c.currentTime + 0.05;
      for (let i = 0; i < qtd; i++) {
        const t = t0 + Math.random() * 0.25, s = c.createBufferSource(); s.buffer = ruidoBuf(); s.playbackRate.value = 0.8 + Math.random() * 0.6;
        const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800 + Math.random() * 4200; f.Q.value = 2 + Math.random() * 5;
        const g = c.createGain(), v = 0.012 + Math.random() * 0.03, d = 0.008 + Math.random() * 0.03;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        const pn = c.createStereoPanner ? c.createStereoPanner() : null;
        s.connect(f); f.connect(g); if (pn) { pn.pan.value = Math.random() * 1.8 - 0.9; g.connect(pn); pn.connect(chuvaNo.tom); } else g.connect(chuvaNo.tom);
        s.start(t, Math.random() * 1.5, d + 0.02);
      }
    }, 250);
  }
  chuvaNo.int = ligado ? intensidade : 0;
  chuvaNo.saida.gain.setTargetAtTime(ligado ? Math.min(0.5, intensidade * 0.42) : 0, c.currentTime, 0.8);
  chuvaNo.tom.frequency.setTargetAtTime(abafado ? 1400 : 6000, c.currentTime, 0.4);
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
