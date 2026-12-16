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

// ---------- trilha 8-bit: músicas originais geradas na hora, uma para cada lugar e hora do dia ----------
const NT = (n) => 440 * Math.pow(2, (n - 69) / 12); // número MIDI → Hz
const TRILHAS = {
  // [bpm, acordes (raiz MIDI + intervalos), padrão do arpejo, onda da melodia, percussão, escala da melodia]
  sede: { bpm: 84, ac: [[53, [0, 4, 7, 11]], [52, [0, 3, 7, 10]], [50, [0, 3, 7, 10]], [48, [0, 4, 7, 11]]], arp: [0, 1, 2, 3, 2, 1, 2, 3], onda: 'triangle', perc: 'lofi', esc: [0, 2, 4, 7, 9], mel: 0.5 },
  vila: { bpm: 100, ac: [[48, [0, 4, 7, 9]], [45, [0, 4, 7, 10]], [50, [0, 3, 7, 10]], [43, [0, 4, 7, 10]]], arp: [0, 2, 1, 3, 2, 0, 3, 1], onda: 'square', perc: 'bossa', esc: [0, 2, 4, 7, 9], mel: 0.7 },
  noite: { bpm: 70, ac: [[45, [0, 3, 7, 10]], [41, [0, 4, 7, 11]], [48, [0, 4, 7, 9]], [43, [0, 4, 7, 10]]], arp: [0, 2, 3, 2], onda: 'sine', perc: null, esc: [0, 3, 5, 7, 10], mel: 0.35 },
  natal: { bpm: 96, ac: [[43, [0, 4, 7, 11]], [48, [0, 4, 7, 9]], [45, [0, 3, 7, 10]], [50, [0, 4, 7, 10]]], arp: [0, 1, 2, 3, 2, 1, 0, 2], onda: 'triangle', perc: 'sino', esc: [0, 2, 4, 7, 9, 12], mel: 0.8 },
  saojoao: { bpm: 112, ac: [[50, [0, 4, 7, 10]], [48, [0, 4, 7, 10]], [50, [0, 4, 7, 10]], [45, [0, 4, 7, 10]]], arp: [0, 2, 1, 2], onda: 'square', perc: 'forro', esc: [0, 2, 4, 5, 7, 9, 10], mel: 0.85 },
  carnaval: { bpm: 124, ac: [[48, [0, 4, 7, 10]], [53, [0, 4, 7, 9]], [50, [0, 3, 7, 10]], [43, [0, 4, 7, 10]]], arp: [0, 1, 2, 1], onda: 'square', perc: 'samba', esc: [0, 2, 4, 7, 9], mel: 0.9 },
  loja: { bpm: 92, ac: [[48, [0, 4, 7, 11]], [45, [0, 3, 7, 10]], [41, [0, 4, 7, 11]], [43, [0, 4, 7, 10]]], arp: [0, 2, 1, 3], onda: 'triangle', perc: 'lofi', esc: [0, 2, 4, 7, 9], mel: 0.55 },
};
let trilhaAt = null, trilhaVol = 0.22, trilhaOn = true;
export function setTrilha(v) { trilhaOn = v; if (trilhaAt && ctx) trilhaAt.g.gain.setTargetAtTime(v ? trilhaVol : 0, ctx.currentTime, 0.4); }
export const trilhaLigada = () => trilhaOn;
export function trilha(nome) {
  const c = garante(); if (!c) return;
  if (trilhaAt && trilhaAt.nome === nome) return;
  if (trilhaAt) { const v = trilhaAt; clearInterval(v.id); v.g.gain.setTargetAtTime(0, c.currentTime, 0.5); setTimeout(() => { try { v.g.disconnect(); } catch (e) {} }, 2500); trilhaAt = null; }
  const T = TRILHAS[nome]; if (!T) return;
  const g = c.createGain(); g.gain.value = 0; g.connect(mestre); g.gain.setTargetAtTime(trilhaOn ? trilhaVol : 0, c.currentTime, 1.2);
  const passo = 60 / T.bpm / 2; let prox = c.currentTime + 0.1, k = 0, semente = 7;
  const rnd = () => { semente = (semente * 9301 + 49297) % 233280; return semente / 233280; };
  const toque = (f, t, dur, tipo, vol) => { const o = c.createOscillator(), a = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(vol, t + 0.012); a.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(a); a.connect(g); o.start(t); o.stop(t + dur + 0.05); };
  const batida = (t, freq, dur, vol, q = 1) => { const s = c.createBufferSource(); s.buffer = ruidoBuf(); const f = c.createBiquadFilter(); f.type = freq > 2000 ? 'highpass' : 'lowpass'; f.frequency.value = freq; f.Q.value = q; const a = c.createGain(); a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(a); a.connect(g); s.start(t); s.stop(t + dur + 0.02); };
  const bumbo = (t, vol = 0.5) => { const o = c.createOscillator(), a = c.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12); a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(0.0001, t + 0.18); o.connect(a); a.connect(g); o.start(t); o.stop(t + 0.2); };
  let frase = [];
  const agenda = () => {
    while (prox < c.currentTime + 0.25) {
      const compasso = Math.floor(k / 8), [raiz, iv] = T.ac[compasso % T.ac.length], s = k % 8;
      // arpejo (fundo) e baixo
      toque(NT(raiz + 12 + iv[T.arp[s % T.arp.length] % iv.length]), prox, passo * 1.6, 'triangle', 0.05);
      if (s === 0 || (T.perc === 'bossa' && s === 3) || (T.perc === 'forro' && (s === 3 || s === 4)) || s === 4) toque(NT(raiz - 12 + (s === 4 && T.perc !== 'forro' ? 7 : 0)), prox, passo * 1.8, 'sine', 0.13);
      // melodia: frase de 2 compassos, repetida com variação
      if (s === 0 && compasso % 2 === 0) { frase = Array.from({ length: 16 }, (_, i) => (rnd() < T.mel * (i % 2 ? 0.55 : 1) ? T.esc[Math.floor(rnd() * T.esc.length)] : null)); }
      const n = frase[(compasso % 2) * 8 + s]; if (n !== null && n !== undefined) toque(NT(raiz + 24 + n + (compasso % 4 === 3 && s > 5 ? 2 : 0)), prox, passo * 0.9, T.onda, T.onda === 'square' ? 0.028 : 0.05);
      // percussão
      if (T.perc === 'lofi') { if (s === 0 || s === 5) bumbo(prox, 0.32); if (s === 2 || s === 6) batida(prox, 1800, 0.09, 0.05); if (s % 2) batida(prox, 7000, 0.03, 0.025); }
      if (T.perc === 'bossa') { if (s === 0 || s === 3 || s === 4 || s === 7) batida(prox, 5000, 0.04, 0.03, 2); if (s === 0 || s === 4) bumbo(prox, 0.25); }
      if (T.perc === 'forro') { if (s === 0 || s === 3) bumbo(prox, 0.5); if (s === 4) batida(prox, 900, 0.12, 0.09); batida(prox, 8000, s % 2 ? 0.03 : 0.07, s % 2 ? 0.02 : 0.045, 3); }
      if (T.perc === 'samba') { if (s === 0 || s === 4) bumbo(prox, 0.55); if (s === 3 || s === 7) bumbo(prox, 0.3); if ([1, 2, 5, 6].includes(s)) batida(prox, 6500, 0.04, 0.05, 2); }
      if (T.perc === 'sino' && s === 0) { toque(NT(raiz + 36), prox, 1.2, 'sine', 0.035); toque(NT(raiz + 43), prox + 0.01, 1.2, 'sine', 0.02); }
      prox += passo; k++;
    }
  };
  agenda(); trilhaAt = { nome, g, id: setInterval(agenda, 90) };
}
