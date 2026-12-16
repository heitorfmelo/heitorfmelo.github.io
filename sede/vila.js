// Sede Nexora · a Vila Nexora: orla de Aracaju aberta, com gente, mato alto e bugs selvagens
// © Nexora Team · Heitor Freitas Melo
import { ROTULOS, O, iso, tela2tile, px, poly, linha, tom, caixa, piso, etiqueta, heitor, pessoa, passaro, caranguejo, roda, gato, iluminar, sombra } from './pixel.js';
import { criarCamada } from './rotulos.js';

const W = 24, H = 31;
const VW = (W + H) * 16 + 32, VH = (W + H) * 8 + 130;
const OX = H * 16 + 16, OY = 104;
const origem = () => { O.x = OX; O.y = OY; };

// ---------- mapa ----------
const MATO = (x, y) => (x >= 1 && x <= 5 && y >= 10 && y <= 14) || (x >= 7 && x <= 10 && y >= 15 && y <= 18);
const tipo = (x, y) => (x >= 20 ? 'mar' : x >= 16 ? 'areia' : x >= 14 ? 'calcada' : x >= 12 ? 'rua' : MATO(x, y) ? 'mato' : y === 2 && x >= 6 ? 'trilha' : 'grama');
export const PREDIOS_V = [
  { id: 'sede', fp: [1, 0, 5, 5], h: 78, cor: '#463f78', nome: ['Sede Nexora', 'Nexora HQ'] },
  { id: 'padaria', fp: [8, 0, 3, 3], h: 48, cor: '#c56f3a', nome: ['Padaria Pão de Bit', 'Pão de Bit Bakery'] },
  { id: 'unit', fp: [0, 16, 4, 3], h: 58, cor: '#2f5fa8', nome: ['Faculdade', 'College'] },
  { id: 'tv', fp: [8, 21, 4, 3], h: 62, cor: '#1f3a6e', nome: ['TV da Orla', 'Beach TV'] },
  { id: 'canteiro', fp: [1, 21, 5, 4], h: 14, cor: '#ff8a3d', nome: ['Canteiro de obras · GSI', 'Construction site · GSI'] },
  { id: 'barbearia', fp: [1, 27, 4, 3], h: 50, cor: '#2a2140', nome: ['Barbearia & Tattoo', 'Barber & Tattoo'] },
  { id: 'mercado', fp: [7, 27, 4, 3], h: 46, cor: '#2f8a5c', nome: ['Mercadinho da Orla', 'Beach Market'] },
  { id: 'radio', fp: [16, 27, 3, 3], h: 54, cor: '#c2416b', nome: ['Rádio Maré FM', 'Maré FM Radio'] },
];
const COQUEIROS = [[17, 1], [18, 5], [16, 11], [18, 14], [17, 18], [0, 7], [11, 9], [16, 22], [18, 24], [7, 23], [6, 29], [0, 26], [19, 30]];
const ARVORE_NATAL = [7, 6];
// portas dos prédios que dá pra entrar: o tile de fora e o passo que entra
export const PORTAS_V = { padaria: { fora: [9, 3], d: [0, -1] }, faculdade: { fora: [4, 17], d: [-1, 0] }, tv: { fora: [12, 22], d: [-1, 0] }, canteiro: { fora: [3, 25], d: [0, -1] }, barbearia: { fora: [5, 28], d: [-1, 0] }, mercado: { fora: [11, 28], d: [-1, 0] }, radio: { fora: [19, 28], d: [-1, 0] } };
// píer na orla: dá pra andar sobre o mar e pescar na ponta
export const PIER = [[20, 20], [21, 20], [22, 20]];
export const GATO_RUA = [6, 7];
const FIXOS = [[7, 4, 1, 1, 'totem'], [12, 14, 2, 3, 'caminhao'], [17, 8, 2, 1, 'quiosque'], [15, 4, 1, 1, 'banco'], [15, 16, 1, 1, 'banco'], [14, 10, 1, 1, 'placaOrla'], [6, 9, 1, 1, 'placaMato'], [14, 1, 1, 1, 'poste'], [14, 7, 1, 1, 'poste'], [14, 13, 1, 1, 'poste'], [14, 19, 1, 1, 'poste'], [14, 24, 1, 1, 'poste'], [14, 29, 1, 1, 'poste'], [6, 26, 1, 1, 'poste']];
export const PORTA = [6, 2]; // pisar aqui olhando para a sede (nw) entra

// moradores: cada um com uma sátira do dia a dia das empresas
export const NPCS = [
  { id: 'prof', casa: [8, 9], raio: 0, pal: { C: '#f4f4f8', c: '#cfd3e0', H: '#d9d2c4', h: '#b9b0a0', l: '#e9e2d3', L: '#f4f1e8', J: '#5b6472', j: '#434b57' }, cab: 'curto', oculos: true, barba: true, extra: 'prancheta', jaleco: true },
  { id: 'chefe', casa: [10, 5], raio: 1, pal: { C: '#2a2d3e', c: '#1b1d2b', S: '#e8b48a', s: '#c99468', H: '#1b1424', h: '#2b2b3a', J: '#2a2d3e', j: '#1b1d2b' }, cab: 'curto', extra: 'gravata' },
  { id: 'planilha', casa: [3, 7], raio: 1, pal: { C: '#2f8a5c', c: '#226a46', S: '#f2c9a0', H: '#7a4e2e', h: '#5e3a22', J: '#4b6aa8', j: '#3a548a' }, cab: 'careca', oculos: true, extra: 'laptop' },
  { id: 'vale', casa: [9, 12], raio: 1, pal: { C: '#ff8a3d', c: '#d96a26', S: '#a8724a', s: '#8a5a38', H: '#1b1424', h: '#3f2618', J: '#5b6472', j: '#434b57' }, cab: 'coque', extra: 'papel', saia: true },
  { id: 'motorista', casa: [13, 12], raio: 1, pal: { C: '#ffb020', c: '#d98e10', S: '#d9a479', s: '#b98457', R: '#ffb020', H: '#3f2618', J: '#2f3e5e', j: '#24304a' }, cab: 'bone', barba: true },
  { id: 'estagiario', casa: [15, 13], raio: 2, pal: { C: '#a46cff', c: '#7f4fd6', S: '#f2c9a0', H: '#d9a46a', h: '#a06a3c', J: '#2f3e5e', j: '#24304a' }, cab: 'curto', extra: 'laptop' },
  { id: 'salao', casa: [11, 1], raio: 1, pal: { C: '#ff2bd6', c: '#c21fa6', S: '#7a4e2e', s: '#5e3a22', H: '#1b1424', h: '#2b2b3a', J: '#2a2140', j: '#1b1424' }, cab: 'longo', saia: true },
  { id: 'coco', casa: [17, 10], raio: 0, pal: { C: '#22c97a', c: '#1a9a5e', S: '#a8724a', s: '#8a5a38', R: '#f4f4f8', H: '#1b1424', J: '#f4f1e8', j: '#d9d2c4' }, cab: 'bone', extra: 'coco' },
  { id: 'memorando', casa: [5, 8], raio: 1, pal: { C: '#f4f1e8', c: '#d9d2c4', S: '#d9a479', s: '#b98457', H: '#d9d2c4', h: '#b9b0a0', J: '#5b6472', j: '#434b57' }, cab: 'coque', oculos: true, extra: 'papel', saia: true },
  { id: 'chamado', casa: [11, 17], raio: 1, pal: { C: '#2f86c9', c: '#246aa0', S: '#7a4e2e', s: '#5e3a22', H: '#1b1424', h: '#2b2b3a', J: '#2a2d3e', j: '#1b1d2b' }, cab: 'curto', extra: 'laptop' },
  { id: 'pescador', casa: [19, 21], raio: 0, pal: { C: '#2f86c9', c: '#246aa0', S: '#a8724a', s: '#8a5a38', R: '#f4f1e8', H: '#d9d2c4', h: '#b9b0a0', J: '#c9925a', j: '#a8784a' }, cab: 'bone', barba: true },
  { id: 'veterana', casa: [4, 15], raio: 1, pal: { C: '#2f5fa8', c: '#244a84', S: '#f2c9a0', H: '#a06a3c', h: '#83552f', J: '#2f3e5e', j: '#24304a' }, cab: 'longo', oculos: true },
];

// rotina do dia: onde cada morador fica de manhã, à tarde e à noite (null = foi pra casa)
const ROTINA = {
  chefe: { manha: [10, 5], tarde: [15, 6], noite: [16, 9], madrugada: null },
  planilha: { manha: [3, 7], tarde: [10, 3], noite: null, madrugada: null },
  vale: { manha: [9, 12], tarde: [15, 12], noite: [16, 13], madrugada: null },
  estagiario: { manha: [8, 3], tarde: [15, 13], noite: [15, 7], madrugada: [15, 7] },
  salao: { manha: [11, 1], tarde: [11, 1], noite: [16, 8], madrugada: null },
  veterana: { manha: [4, 15], tarde: [4, 15], noite: [15, 15], madrugada: null },
  memorando: { manha: [5, 8], tarde: [10, 7], noite: null, madrugada: null },
  chamado: { manha: [11, 17], tarde: [15, 17], noite: [15, 18], madrugada: null },
  motorista: { manha: [13, 12], tarde: [13, 12], noite: [13, 19], madrugada: null },
  pescador: { manha: [19, 21], tarde: [19, 21], noite: [19, 21], madrugada: [19, 21] },
};
const periodo = (h) => (h >= 5 && h < 11.5 ? 'manha' : h >= 11.5 && h < 17.5 ? 'tarde' : h >= 17.5 && h < 23.5 ? 'noite' : 'madrugada');
export function criarVila(canvas, op = {}) {
  const g = canvas.getContext('2d');
  let ativa = false;
  const rotular = criarCamada(canvas);
  const camada = document.createElement('div'); camada.className = 'baloes'; canvas.parentElement.appendChild(camada);
  const elBal = new Map();
  function posBaloes() {
    const k = canvas.clientWidth / canvas.width, vivos = new Set();
    if (ativa) npcs.forEach((n) => { if (!n.bolha) return; vivos.add(n.id); let el = elBal.get(n.id); if (!el) { el = document.createElement('div'); el.className = 'vbalao'; camada.appendChild(el); elBal.set(n.id, el); } if (el.dataset.t !== n.bolha.txt) { el.textContent = n.bolha.txt; el.dataset.t = n.bolha.txt; }
      const [cx, cy] = iso(n.px + 0.5, n.py + 0.5); el.style.transform = `translate(${Math.round((cx - Math.round(cam.x)) * k)}px,${Math.round((cy - 38 - Math.round(cam.y)) * k)}px) translate(-50%,-100%)`; el.classList.toggle('some', n.bolha.t < 0.35); });
    elBal.forEach((el, id) => { if (!vivos.has(id)) { el.remove(); elBal.delete(id); } });
  }
  const cam = { x: 0, y: 0, vw: 448, vh: 344, topo: 0, base: 0, pronta: false, ox: 0, oy: 0 };
  function ajusta() {
    const a = op.area(); if (!a.w || !a.h) return;
    const s = a.w < 720 ? Math.max(1.6, Math.min(3, a.w / 200)) : Math.max(1.6, Math.min(2.6, a.h / 300));
    const si = a.w < 720 ? Math.max(2, Math.round(s)) : s; cam.vw = Math.ceil(a.w / si); cam.vh = Math.ceil(a.h / si); cam.topo = a.topo / si; cam.base = (a.base || 0) / si; cam.pronta = false;
    if (ativa) { canvas.width = cam.vw; canvas.height = cam.vh; canvas.style.width = (a.w < 720 ? cam.vw * si : a.w) + 'px'; canvas.style.height = (a.w < 720 ? cam.vh * si : a.h) + 'px'; g.imageSmoothingEnabled = false; }
  }
  function moveCam(dt) {
    const [hx, hy] = iso(eu.px + 0.5, eu.py + 0.5, 16);
    const util = cam.vh - cam.topo - cam.base;
    let ax = hx - cam.vw / 2, ay = hy - cam.topo - util * 0.5;
    const fx = (min, max, v, vis) => (max - min <= vis ? (min + max - vis) / 2 : Math.max(min, Math.min(max - vis, v)));
    if (eu.rota.length) { const [dx, dy] = DELTA[eu.dir] || [0, 0]; cam.ox += ((dx - dy) * 14 - cam.ox) * Math.min(1, dt * 2); cam.oy += ((dx + dy) * 7 - cam.oy) * Math.min(1, dt * 2); } else { cam.ox *= 1 - Math.min(1, dt * 1.5); cam.oy *= 1 - Math.min(1, dt * 1.5); }
    ax = fx(0, VW, ax + cam.ox, cam.vw); ay = fx(-cam.topo, VH + cam.base, ay + cam.oy, cam.vh);
    if (!cam.pronta) { cam.x = ax; cam.y = ay; cam.pronta = true; } else { const k = 1 - Math.exp(-dt * 4.2); cam.x += (ax - cam.x) * k; cam.y += (ay - cam.y) * k; }
  }

  // ---------- ocupação ----------
  const bloq = Array.from({ length: W }, () => new Array(H).fill(false));
  const marca = (x, y, w, d) => { for (let i = x; i < x + w; i++) for (let j = y; j < y + d; j++) if (i >= 0 && j >= 0 && i < W && j < H) bloq[i][j] = true; };
  PREDIOS_V.forEach((p) => marca(...p.fp)); COQUEIROS.forEach(([x, y]) => marca(x, y, 1, 1)); FIXOS.forEach(([x, y, w, d]) => marca(x, y, w, d));
  for (let x = 20; x < W; x++) marca(x, 0, 1, H);
  PIER.forEach(([x, y]) => { bloq[x][y] = false; });
  marca(ARVORE_NATAL[0], ARVORE_NATAL[1], 1, 1);
  const gatoRua = { x: GATO_RUA[0], y: GATO_RUA[1], ativo: !(op.adotado && op.adotado()) }; if (gatoRua.ativo) marca(gatoRua.x, gatoRua.y, 1, 1);
  let perAtual = null; const ladra = { t: 30 + Math.random() * 20, fase: null, x: 0, y: 0, volta: 0 };
  const npcs = NPCS.map((n) => ({ ...n, x: n.casa[0], y: n.casa[1], px: n.casa[0], py: n.casa[1], rota: [], dir: 'se', quadro: 0, tq: 0, t: 2 + Math.random() * 4, fala: 0, tb: 1 + Math.random() * 4, bolha: null }));
  const ocupado = (x, y, exceto) => npcs.some((n) => !n.oculto && n !== exceto && ((n.x === x && n.y === y) || (n.rota[0] && n.rota[0][0] === x && n.rota[0][1] === y)));
  const livre = (x, y, quem) => x >= 0 && y >= 0 && x < W && y < H && !bloq[x][y] && !ocupado(x, y, quem) && !(quem && quem !== eu && ((eu.x === x && eu.y === y) || (eu.rota[0] && eu.rota[0][0] === x && eu.rota[0][1] === y)));
  function caminho(de, ate) {
    const k = (x, y) => x * 100 + y, ant = new Map([[k(...de), null]]), fila = [de];
    while (fila.length) { const [x, y] = fila.shift(); if (x === ate[0] && y === ate[1]) break;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if ((livre(nx, ny) || (nx === ate[0] && ny === ate[1] && !bloq[nx]?.[ny])) && !ant.has(k(nx, ny))) { ant.set(k(nx, ny), [x, y]); fila.push([nx, ny]); } } }
    if (!ant.has(k(...ate))) return null; const r = []; let c = ate; while (c) { r.unshift(c); c = ant.get(k(...c)); } return r.slice(1);
  }
  const dirDe = (dx, dy) => (dx > 0 ? 'se' : dx < 0 ? 'nw' : dy > 0 ? 'sw' : 'ne');
  const DELTA = { se: [1, 0], nw: [-1, 0], sw: [0, 1], ne: [0, -1] };

  // ---------- estado ----------
  const eu = { x: PORTA[0], y: PORTA[1], px: PORTA[0], py: PORTA[1], dir: 'se', rota: [], quadro: 0, tq: 0, alvo: null, parado: 0 };
  let clima = { nuvens: 0.2, chuva: 0, trovoada: false, hora: 12 }, tempo = 0, flash = 0, tRaio = 8, balanco = null, hover = null;
  const gaivotas = Array.from({ length: 4 }, (_, i) => ({ x: Math.random() * VW, y: 30 + Math.random() * 140, v: 14 + Math.random() * 10, f: i }));
  const caranguejos = [{ x: 17.5, y: 3, v: 0.4, enterra: 0 }, { x: 18.2, y: 16, v: -0.3, enterra: 0 }, { x: 17.2, y: 23, v: 0.35, enterra: 0 }];
  const chuva = Array.from({ length: 140 }, () => ({ x: Math.random(), y: Math.random(), v: 0.9 + Math.random() * 0.6 }));
  let jangada = 0; const pegadas = [];
  const flocos = Array.from({ length: 160 }, () => ({ x: Math.random(), y: Math.random(), v: 0.25 + Math.random() * 0.35, f: Math.random() * 6 }));
  const fogos = []; let tFogo = 1;
  const festa = () => clima.festa || {};
  const noite = () => (clima.hora < 6 || clima.hora >= 18.3 ? 1 : clima.hora < 6.6 ? (6.6 - clima.hora) / 0.6 : clima.hora > 17.6 ? (clima.hora - 17.6) / 0.7 : 0);
  const hits = [];

  // ---------- chão ----------
  const COR = { grama: ['#4caf50', '#47a64b'], mato: ['#2f8f3e', '#2b863a'], trilha: ['#c9b48a', '#bfa97e'], rua: ['#4a4f5e', '#474c5a'], calcada: ['#e9e2d3', '#d9cfba'], areia: ['#f0d9a0', '#ead196'] };
  function chao(t) {
    // mar que continua além do mapa
    const n = noite(), cinza = Math.min(1, clima.chuva + Math.max(0, clima.nuvens - 0.6));
    const marC = n > 0.5 ? ['#123a66', '#0f335c'] : cinza > 0.5 ? ['#4f7590', '#4a6f88'] : ['#2b8fd1', '#2785c4'];
    for (let x = 20; x < W + 8; x++) for (let y = -6; y < H + 6; y++) piso(g, x, y, (x + y) % 2 ? marC[0] : marC[1]);
    for (let i = 0; i < 26; i++) { const x = 20.5 + ((i * 7.3) % 10), y = -4 + ((i * 5.1 + t * 0.4) % (H + 8)); const p = iso(x, y); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(p[0], p[1], 4 + (i % 3), 1); }
    for (let x = 0; x < 20; x++) for (let y = 0; y < H; y++) { const tp = tipo(x, y), c = COR[tp]; piso(g, x, y, (x + y) % 2 ? c[0] : c[1]); }
    // brilho do sol (ou da lua) no mar
    { const lua = n > 0.5; for (let i = 0; i < 46; i++) { const x = 20.6 + ((i * 3.7) % 7.5), y = -5 + ((i * 7.9) % (H + 10)); const a = Math.sin(t * (1.5 + (i % 5) * 0.4) + i * 2.1); if (a < 0.35) continue; const p = iso(x, y); g.fillStyle = lua ? `rgba(220,230,255,${(a - 0.35) * 0.7})` : `rgba(255,250,210,${(a - 0.35) * 0.9})`; g.fillRect(p[0], p[1], 2 + (i % 3), 1); } }
    // píer de madeira
    PIER.forEach(([x, y]) => { piso(g, x, y + 0.08, '#8a5a38', 1, 0.84, 3); for (let k = 0; k < 4; k++) { const a = iso(x + k * 0.25 + 0.02, y + 0.1, 3), b = iso(x + k * 0.25 + 0.02, y + 0.9, 3); linha(g, ...a, ...b, '#6a4428'); } [[0.1, 0.12], [0.1, 0.88], [0.9, 0.12], [0.9, 0.88]].forEach(([u, v]) => { const q = iso(x + u, y + v, 3); g.fillStyle = '#4a2e1a'; g.fillRect(q[0] - 1, q[1], 2, 7); }); });
    // pegadas na areia que o mar e o vento apagam
    pegadas.forEach((pg) => { const a = 1 - (tempo - pg.t) / 9; if (a <= 0) return; const [dx, dy] = DELTA[pg.dir] || [0, 0]; const p = iso(pg.x + 0.5 - dy * 0.12, pg.y + 0.5 + dx * 0.12), q = iso(pg.x + 0.5 + dy * 0.12, pg.y + 0.5 - dx * 0.12); g.fillStyle = `rgba(150,110,60,${a * 0.45})`; g.fillRect(p[0] - 1, p[1], 3, 1); g.fillRect(q[0] - 1, q[1] + 1, 3, 1); });
    // espuma da beira-mar
    for (let y = 0; y < H; y += 0.5) { const o = Math.sin(t * 1.6 + y * 1.3) * 0.18; const a = iso(19.8 + o, y), b = iso(19.8 + o, y + 0.5); linha(g, ...a, ...b, '#ffffff'); }
    // faixas da rua e desenho do calçadão
    for (let y = 0; y < H; y++) { if (y % 2 === 0) piso(g, 12.93, y + 0.2, '#ffd54a', 0.14, 0.6); }
    for (let x = 14; x < 16; x++) for (let y = 0; y < H; y++) { const p = iso(x + 0.5, y + 0.5); g.fillStyle = '#b9ad94'; g.fillRect(p[0] - 3, p[1], 6, 1); }
    if (clima.neve) for (let x = 0; x < 20; x++) for (let y = 0; y < H; y++) { if (tipo(x, y) === 'rua') continue; piso(g, x, y, (x * 7 + y * 3) % 5 ? 'rgba(244,248,255,.62)' : 'rgba(244,248,255,.78)'); }
    if (clima.nuvens > 0.45 && !clima.neve) { g.fillStyle = `rgba(20,24,60,${0.1 + clima.nuvens * 0.08})`; for (let k = 0; k < 4; k++) { const cx = ((k * 260 + t * 9) % (VW + 300)) - 150, cy = 120 + k * 70; g.beginPath(); g.ellipse(cx, cy, 90, 34, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(cx + 50, cy - 10, 60, 26, 0, 0, 7); g.fill(); } }
  }
  // ---------- objetos ----------
  function predio(p, t) {
    const [x, y, w, d] = p.fp, n = noite();
    if (p.id === 'canteiro') { piso(g, x, y, '#a07850', w, d); for (let k = 0; k < 6; k++) { const q = iso(x + 0.5 + (k * 1.7) % w, y + 0.6 + (k * 1.3) % d); g.fillStyle = '#8a6440'; g.fillRect(q[0] - 3, q[1] - 1, 6, 2); } for (let i = 0; i <= w * 2; i++) { const q = iso(x + i / 2, y + d, 0); g.fillStyle = i % 2 ? '#ffffff' : '#ff8a3d'; g.fillRect(q[0] - 1, q[1] - 16, 3, 16); }
      const gr = iso(x + 1, y + 1, 0); g.fillStyle = '#ffd54a'; g.fillRect(gr[0] - 1, gr[1] - 70, 3, 70); g.fillRect(gr[0] - 1, gr[1] - 70, 44, 3); linha(g, gr[0] + 34, gr[1] - 67, gr[0] + 34, gr[1] - 40, '#1b1424'); g.fillStyle = '#9aa3ad'; g.fillRect(gr[0] + 30, gr[1] - 40, 8, 5);
      caixa(g, x + 3, y + 0.3, 1.8, 1, 26, 0, '#4b6aa8'); const s2 = iso(x + 4.8, y + 0.6, 20); g.save(); g.translate(s2[0], s2[1]); g.transform(1, -0.5, 0, 1, 0, 0); g.fillStyle = '#ffb020'; g.font = 'bold 7px "Pixelify Sans"'; g.fillText('GSI', 1, 0); g.restore();
      poly(g, [iso(2.6, y + d, 22), iso(3.4, y + d, 22), iso(3.4, y + d, 0), iso(2.6, y + d, 0)], '#3a3f52'); return; }
    caixa(g, x, y, w, d, p.h, 0, p.cor);
    if (p.id !== 'canteiro') caixa(g, x - 0.1, y - 0.1, w + 0.2, d + 0.2, 6, p.h, tom(p.cor, -0.35));
    // janelas (frente x+ e lateral y+)
    const luz = n > 0.4 ? '#ffd88a' : '#9fd8ff';
    for (let j = y + 0.5; j < y + d - 0.4; j += 1.2) for (let z = 18; z < p.h - 14; z += 22) { const a = iso(x + w, j, z + 12), b = iso(x + w, j + 0.7, z + 12), c = iso(x + w, j + 0.7, z), e = iso(x + w, j, z); poly(g, [a, b, c, e], luz); }
    for (let i = x + 0.4; i < x + w - 0.4; i += 1.2) for (let z = 18; z < p.h - 14; z += 22) { const a = iso(i, y + d, z + 12), b = iso(i + 0.7, y + d, z + 12), c = iso(i + 0.7, y + d, z), e = iso(i, y + d, z); poly(g, [a, b, c, e], tom(luz, -0.15)); }
    if (clima.neve && p.id !== 'canteiro') { caixa(g, x - 0.1, y - 0.1, w + 0.2, d + 0.2, 3, p.h + 6, '#f4f8ff', { contorno: false }); }
    if (festa().natal) { const cores = ['#ff4d6d', '#ffd54a', '#22e58a', '#5fd3ff']; for (let k = 0; k <= (w + d) * 3; k++) { const u = k / 3, q = u < d ? iso(x + w + 0.05, y + u, p.h - 2) : iso(x + w - (u - d), y + d + 0.05, p.h - 2); g.fillStyle = Math.floor(tempo * 2 + k) % 3 ? cores[k % 4] : '#3a3566'; g.fillRect(q[0], q[1] + (k % 2), 2, 2); } }
    if (p.id === 'sede') {
      // porta de vidro com a marca
      const a = iso(x + w, PORTA[1], 30), b = iso(x + w, PORTA[1] + 1, 30), c = iso(x + w, PORTA[1] + 1, 0), e = iso(x + w, PORTA[1], 0); poly(g, [a, b, c, e], '#1b1424');
      const a2 = iso(x + w, PORTA[1] + 0.1, 27), b2 = iso(x + w, PORTA[1] + 0.9, 27), c2 = iso(x + w, PORTA[1] + 0.9, 0), e2 = iso(x + w, PORTA[1] + 0.1, 0); poly(g, [a2, b2, c2, e2], n > 0.4 ? '#ffd88a' : '#5fd3ff');
      const s = iso(x + w, PORTA[1] + 0.5, 40 + Math.sin(t * 3) * 1.5); g.fillStyle = '#ffd54a'; g.fillRect(s[0] - 2, s[1] - 6, 4, 5); g.fillRect(s[0] - 1, s[1] - 1, 2, 2);
      // letreiro neon no topo
      const l = iso(x + w, y + 0.6, p.h - 6); g.save(); g.translate(l[0], l[1]); g.transform(1, -0.5, 0, 1, 0, 0); g.font = 'bold 10px "Pixelify Sans"'; g.textBaseline = 'top'; g.fillStyle = n > 0.3 ? '#5fd3ff' : '#cfe6ff'; g.shadowColor = '#5fd3ff'; g.shadowBlur = n > 0.3 ? 6 : 0; g.fillText(festa().natal && Math.floor(t / 4) % 2 ? (festa().ano ? `FELIZ ${festa().novoAno}` : 'FELIZ NATAL') : 'NEXORA', 2, -12); g.restore();
    }
    if (p.id === 'tv') { const a = iso(x + 2, y + 1.5, p.h); linha(g, a[0], a[1], a[0], a[1] - 26, '#9aa3ad'); linha(g, a[0] - 6, a[1] - 18, a[0] + 6, a[1] - 18, '#9aa3ad'); g.fillStyle = Math.floor(tempo * 2) % 2 ? '#ff4d6d' : '#7a1f2b'; g.fillRect(a[0] - 1, a[1] - 29, 3, 3);
      const l = iso(x + w, y + d - 0.3, p.h - 12); g.save(); g.translate(l[0], l[1]); g.transform(1, -0.5, 0, 1, 0, 0); g.fillStyle = '#ff4d6d'; g.fillRect(0, -1, 30, 10); g.fillStyle = '#ffffff'; g.font = 'bold 7px "Pixelify Sans"'; g.fillText('● NO AR', 2, 7); g.restore();
      poly(g, [iso(x + w, 22.15, 30), iso(x + w, 22.85, 30), iso(x + w, 22.85, 0), iso(x + w, 22.15, 0)], '#1b1424'); poly(g, [iso(x + w, 22.22, 27), iso(x + w, 22.78, 27), iso(x + w, 22.78, 0), iso(x + w, 22.22, 0)], '#9fd8ff'); }
    if (p.id === 'padaria') { poly(g, [iso(9.15, y + d, 30), iso(9.95, y + d, 30), iso(9.95, y + d, 0), iso(9.15, y + d, 0)], '#1b1424'); poly(g, [iso(9.22, y + d, 27), iso(9.88, y + d, 27), iso(9.88, y + d, 0), iso(9.22, y + d, 0)], '#ffd88a'); }
    if (p.id === 'faculdade' || p.id === 'unit') { poly(g, [iso(x + w, 17.1, 34), iso(x + w, 17.9, 34), iso(x + w, 17.9, 0), iso(x + w, 17.1, 0)], '#1b1424'); poly(g, [iso(x + w, 17.17, 31), iso(x + w, 17.83, 31), iso(x + w, 17.83, 0), iso(x + w, 17.17, 0)], '#9fd8ff'); }
    if (p.id === 'padaria') { for (let i = 0; i < 6; i++) poly(g, [iso(x + w, y + i * 0.5, 34), iso(x + w, y + i * 0.5 + 0.5, 34), iso(x + w + 0.5, y + i * 0.5 + 0.5, 26), iso(x + w + 0.5, y + i * 0.5, 26)], i % 2 ? '#ffffff' : '#e2453a'); }
    const portaX = (fy) => { poly(g, [iso(x + w, fy + 0.1, 32), iso(x + w, fy + 0.9, 32), iso(x + w, fy + 0.9, 0), iso(x + w, fy + 0.1, 0)], '#1b1424'); poly(g, [iso(x + w, fy + 0.17, 29), iso(x + w, fy + 0.83, 29), iso(x + w, fy + 0.83, 0), iso(x + w, fy + 0.17, 0)], n > 0.4 ? '#ffd88a' : '#9fd8ff'); };
    const placaX = (txt, fy, z, fundo, cor) => { const l = iso(x + w, fy, z); g.save(); g.translate(l[0], l[1]); g.transform(1, -0.5, 0, 1, 0, 0); g.font = 'bold 7px "Pixelify Sans"'; const tw = Math.ceil(g.measureText(txt).width) + 6; g.fillStyle = fundo; g.fillRect(0, -1, tw, 10); g.fillStyle = cor; g.fillText(txt, 3, 7); g.restore(); };
    if (p.id === 'barbearia') { portaX(28); placaX('BARBER & TATTOO', y + d - 0.1, p.h - 14, '#1b1424', '#ff6bd6');
      const pl = iso(x + w + 0.12, y + 2.1, 0); g.fillStyle = '#e9e2d3'; g.fillRect(pl[0] - 2, pl[1] - 30, 5, 26); for (let k = 0; k < 7; k++) { const o = Math.floor(t * 8 + k) % 7; g.fillStyle = k % 3 === 0 ? '#e2453a' : k % 3 === 1 ? '#ffffff' : '#2f5fa8'; g.fillRect(pl[0] - 2, pl[1] - 29 + ((o * 4) % 26), 5, 2); } g.fillStyle = '#9aa3ad'; g.fillRect(pl[0] - 3, pl[1] - 32, 7, 2); g.fillRect(pl[0] - 3, pl[1] - 4, 7, 2); }
    if (p.id === 'mercado') { portaX(28); for (let i = 0; i < 6; i++) poly(g, [iso(x + w, y + i * 0.5, 30), iso(x + w, y + i * 0.5 + 0.5, 30), iso(x + w + 0.5, y + i * 0.5 + 0.5, 23), iso(x + w + 0.5, y + i * 0.5, 23)], i % 2 ? '#ffffff' : '#22a05e'); placaX(festa().black ? 'BLACK FRIDAY' : 'MERCADINHO', y + d - 0.1, p.h - 8, festa().black ? '#0b0820' : '#ffd54a', festa().black ? '#ffd54a' : '#1b1424');
      for (let k = 0; k < 3; k++) { const c = iso(x + w + 0.3, y + 1.3 + k * 0.5, 0); g.fillStyle = '#9a6a3c'; g.fillRect(c[0] - 4, c[1] - 6, 8, 6); g.fillStyle = ['#ff4d6d', '#ffb020', '#22c97a'][k]; g.fillRect(c[0] - 3, c[1] - 8, 6, 3); } }
    if (p.id === 'radio') { portaX(28); placaX('MARÉ FM 98,7', y + d - 0.1, p.h - 12, '#fffef6', '#c2416b'); const a = iso(x + 1.5, y + 1.5, p.h); linha(g, a[0], a[1], a[0], a[1] - 34, '#9aa3ad'); for (let k = 0; k < 4; k++) linha(g, a[0] - 5 + k, a[1] - 8 - k * 7, a[0] + 5 - k, a[1] - 8 - k * 7, '#9aa3ad'); g.fillStyle = Math.floor(tempo * 2) % 2 ? '#ff4d6d' : '#7a1f2b'; g.fillRect(a[0] - 1, a[1] - 37, 3, 3);
      if (!window.SEDE_CALMO) for (let k = 1; k <= 3; k++) { const r = ((tempo * 12 + k * 8) % 24); g.strokeStyle = `rgba(255,107,214,${1 - r / 24})`; g.beginPath(); g.arc(a[0], a[1] - 36, r, -2.6, -0.5); g.stroke(); } }
    if (festa().black && (p.id === 'padaria')) placaX('BLACK FRIDAY', y + d - 0.1, p.h - 4, '#0b0820', '#ffd54a');
    if (festa().carnaval && p.id !== 'canteiro') { const cs = ['#ff4d6d', '#ffd54a', '#22e58a', '#5fd3ff', '#ff6bd6']; for (let k = 0; k <= (w + d) * 4; k++) { const u = k / 4, q = u < d ? iso(x + w + 0.05, y + u, p.h - 4 + Math.sin(k * 1.3) * 3) : iso(x + w - (u - d), y + d + 0.05, p.h - 4 + Math.sin(k * 1.3) * 3); g.fillStyle = cs[k % 5]; g.fillRect(q[0], q[1], 2, 1); } }
    if (p.id === 'unit') { const l = iso(x + 0.5, y + d, p.h - 8); g.save(); g.translate(l[0], l[1]); g.transform(1, 0.5, 0, 1, 0, 0); g.font = 'bold 9px "Pixelify Sans"'; g.textBaseline = 'top'; g.fillStyle = '#ffffff'; g.fillText('FACULDADE', 0, -10); g.restore(); }
  }
  function coqueiro(x, y, t) {
    const b = iso(x + 0.5, y + 0.5); const bal = Math.sin(t * 1.2 + x) * 2;
    for (let i = 0; i < 46; i++) { const k = i / 46; g.fillStyle = i % 6 < 3 ? '#9a6a3c' : '#83552f'; g.fillRect(Math.round(b[0] + Math.sin(k * 1.6) * 6 + bal * k) - 2, b[1] - i, 4, 1); }
    const topo = [b[0] + 6 + bal, b[1] - 46];
    [[-16, 4], [16, 5], [-12, -6], [13, -6], [0, -9], [-6, 8], [7, 9]].forEach(([dx, dy]) => { linha(g, topo[0], topo[1], topo[0] + dx, topo[1] + dy, '#2f9a3e'); linha(g, topo[0], topo[1] + 1, topo[0] + dx, topo[1] + dy + 1, '#24803a'); linha(g, topo[0] + dx * 0.5, topo[1] + dy * 0.5 - 1, topo[0] + dx, topo[1] + dy, '#4fd16a'); });
    g.fillStyle = '#6a4a28'; g.fillRect(topo[0] - 3, topo[1], 3, 3); g.fillRect(topo[0] + 1, topo[1] + 1, 3, 3);
  }
  function fixo(tp, x, y, w, d, t) {
    const n = noite();
    if (tp === 'caminhao') { [0.5, 2.5].forEach((b) => { const p = iso(x + 0.15, y + b, 4); g.fillStyle = '#0e0b1c'; g.fillRect(p[0] - 3, p[1] - 2, 6, 5); }); caixa(g, x + 0.1, y + 0.1, 1.8, 1.9, 34, 4, '#f4f1ea'); caixa(g, x + 0.1, y + 0.1, 1.8, 1.9, 5, 32, '#ffb020', { contorno: false }); caixa(g, x + 0.2, y + 2, 1.6, 0.9, 22, 4, '#ffb020'); caixa(g, x + 0.3, y + 2.7, 1.4, 0.22, 9, 14, '#9fd8ff');
      roda(g, x + 1.92, y + 0.6, 5); roda(g, x + 1.92, y + 2.5, 5);
      const l = iso(x + 2, y + 0.4, 28); g.save(); g.translate(l[0], l[1]); g.transform(1, -0.5, 0, 1, 0, 0); g.font = 'bold 9px "Pixelify Sans"'; g.fillStyle = '#ffb020'; g.fillText('GSI', 2, 0); g.restore(); }
    if (tp === 'quiosque') { caixa(g, x + 0.1, y + 0.1, 1.8, 0.8, 18, 0, '#c9925a'); caixa(g, x + 0.1, y + 0.1, 1.8, 0.8, 2, 18, '#e8d39a'); const c = iso(x + 1, y + 0.5, 20); for (let k = 0; k < 4; k++) { g.fillStyle = '#3d9b4a'; g.fillRect(c[0] - 12 + k * 7, c[1] - 4, 5, 5); }
      const m = iso(x + 1, y + 0.5, 0); linha(g, m[0], m[1], m[0], m[1] - 52, '#9aa3ad'); const top = [m[0], m[1] - 52]; for (let k = -18; k <= 18; k++) { g.fillStyle = Math.floor((k + 18) / 6) % 2 ? '#ffffff' : '#ff4d6d'; g.fillRect(top[0] + k, top[1] + Math.abs(k) * 0.35, 1, 3); } }
    if (tp === 'totem') { caixa(g, x + 0.3, y + 0.35, 0.4, 0.3, 30, 0, '#2a2360'); caixa(g, x + 0.22, y + 0.3, 0.56, 0.12, 22, 26, '#1b1640'); const a = iso(x + 0.78, y + 0.33, 46), b = iso(x + 0.78, y + 0.4, 30); g.fillStyle = Math.floor(tempo * 2) % 2 ? '#5fd3ff' : '#22e58a'; g.fillRect(Math.min(a[0], b[0]) - 4, a[1] - 2, 8, 12); g.fillStyle = '#ffffff'; g.fillRect(Math.min(a[0], b[0]) - 2, a[1] + 1, 4, 1); g.fillRect(Math.min(a[0], b[0]) - 2, a[1] + 4, 3, 1); }
    if (tp === 'banco') { caixa(g, x + 0.1, y + 0.2, 0.8, 0.6, 3, 8, '#a06a3c'); caixa(g, x + 0.15, y + 0.25, 0.1, 0.5, 8, 0, '#4a4f63', { contorno: false }); caixa(g, x + 0.75, y + 0.25, 0.1, 0.5, 8, 0, '#4a4f63', { contorno: false }); }
    if (tp === 'poste') { const b = iso(x + 0.5, y + 0.5); g.fillStyle = '#2b2b3a'; g.fillRect(b[0] - 1, b[1] - 50, 2, 50); g.fillRect(b[0] - 1, b[1] - 50, 8, 2); g.fillStyle = n > 0.3 ? '#fff3b0' : '#d9d2c4'; g.fillRect(b[0] + 5, b[1] - 48, 4, 3); }
    if (tp === 'placaOrla' || tp === 'placaMato') { const b = iso(x + 0.5, y + 0.5); g.fillStyle = '#5a3a2a'; g.fillRect(b[0] - 1, b[1] - 20, 2, 20); g.fillStyle = tp === 'placaMato' ? '#ffd54a' : '#2f86c9'; g.fillRect(b[0] - 11, b[1] - 30, 22, 12); g.fillStyle = '#1b1424'; g.fillRect(b[0] - 11, b[1] - 19, 22, 1); }
  }
  function arvoreNatal(t) {
    const [x, y] = ARVORE_NATAL, b = iso(x + 0.5, y + 0.5), cores = ['#ff4d6d', '#ffd54a', '#5fd3ff', '#ff6bd6', '#ffffff'];
    caixa(g, x + 0.35, y + 0.35, 0.3, 0.3, 8, 0, '#8a5a38');
    [[26, 8], [21, 22], [16, 36], [10, 48]].forEach(([w, dz], i) => poly(g, [[b[0], b[1] - dz - 22], [b[0] + w, b[1] - dz], [b[0] - w, b[1] - dz]], i % 2 ? '#2f9a3e' : '#24803a'));
    if (clima.neve) [[26, 8], [21, 22], [16, 36], [10, 48]].forEach(([w, dz]) => { g.fillStyle = '#f4f8ff'; g.fillRect(b[0] - w + 3, b[1] - dz - 2, w * 2 - 6, 2); });
    for (let k = 0; k < 20; k++) { const yy = b[1] - 10 - k * 3.2, ww = 24 - k * 1.1, xx = b[0] + Math.sin(k * 2.1) * ww * 0.8; g.fillStyle = Math.floor(t * 3 + k) % 4 ? cores[k % 5] : '#1b1424'; g.fillRect(Math.round(xx), Math.round(yy), 2, 2); }
    const st = [b[0], b[1] - 72]; g.fillStyle = '#ffd54a'; [[0, -4], [-4, 0], [4, 0], [0, 4], [0, 0], [-1, -1], [1, 1], [1, -1], [-1, 1], [0, -2], [0, 2], [-2, 0], [2, 0]].forEach(([dx, dy]) => g.fillRect(st[0] + dx, st[1] + dy, 1, 1));
    [[-18, 4, '#ff4d6d'], [12, 6, '#5fd3ff'], [-4, 10, '#ffd54a']].forEach(([dx, dy, c]) => { g.fillStyle = '#1b1424'; g.fillRect(b[0] + dx - 1, b[1] + dy - 9, 10, 8); g.fillStyle = c; g.fillRect(b[0] + dx, b[1] + dy - 8, 8, 6); g.fillStyle = '#fffef6'; g.fillRect(b[0] + dx + 3, b[1] + dy - 8, 2, 6); });
  }
  function fogueira(t) {
    const [x, y] = ARVORE_NATAL, b = iso(x + 0.5, y + 0.5);
    for (let k = 0; k < 6; k++) { const an = k * 1.05; g.fillStyle = k % 2 ? '#6a4428' : '#4a2e1a'; g.fillRect(Math.round(b[0] + Math.cos(an) * 10) - 8, Math.round(b[1] + Math.sin(an) * 4) - 2, 16, 4); }
    const ch = window.SEDE_CALMO ? 0 : 1; [['#ff4d1f', 22, 30], ['#ffb020', 15, 21], ['#fff3b0', 7, 11]].forEach(([c, w, h], i) => { for (let k = -w / 2; k < w / 2; k += 2) { const hh = h * (1 - Math.abs(k) / w) + Math.sin(t * 9 + k + i) * 3 * ch; g.fillStyle = c; g.fillRect(Math.round(b[0] + k), Math.round(b[1] - 3 - hh), 2, Math.max(1, Math.round(hh))); } });
    if (ch) for (let k = 0; k < 4; k++) { const z = ((t * 20 + k * 11) % 40); g.fillStyle = `rgba(255,190,90,${1 - z / 40})`; g.fillRect(Math.round(b[0] + Math.sin(t + k * 3) * 6), Math.round(b[1] - 20 - z), 1, 1); }
  }
  function luzes(t) {
    const L = [], tr = (t * 7) % 1;
    FIXOS.forEach(([x, y, w, d, tp]) => { if (tp === 'poste') { const [cx, cy] = iso(x + 0.7, y + 0.5, 12); L.push({ x: cx + 6, y: cy, r: 62, cor: '255,214,140' }); } if (tp === 'quiosque') { const [cx, cy] = iso(x + 1, y + 0.5, 14); L.push({ x: cx, y: cy, r: 44, cor: '255,190,110', forca: 0.8 }); } if (tp === 'totem') { const [cx, cy] = iso(x + 0.5, y + 0.5, 30); L.push({ x: cx, y: cy, r: 30, cor: '95,211,255', forca: 0.7 }); } });
    PREDIOS_V.forEach((p) => { if (p.id === 'canteiro') return; const [x, y, w, d] = p.fp; for (let j = y + 0.8; j < y + d; j += 1.4) { const [cx, cy] = iso(x + w + 0.4, j, 10); L.push({ x: cx, y: cy, r: 30, cor: '255,210,130', forca: 0.55 }); } for (let i = x + 0.8; i < x + w; i += 1.6) { const [cx, cy] = iso(i, y + d + 0.4, 10); L.push({ x: cx, y: cy, r: 28, cor: '255,210,130', forca: 0.45 }); } });
    { const [cx, cy] = iso(PORTA[0] - 0.2, PORTA[1] + 0.5, 12); L.push({ x: cx, y: cy, r: 46, cor: '95,211,255', forca: 0.9 }); }
    if (festa().saoJoao) { const [cx, cy] = iso(ARVORE_NATAL[0] + 0.5, ARVORE_NATAL[1] + 0.5, 10); L.push({ x: cx, y: cy, r: 120 + Math.sin(t * 9) * 5, cor: '255,150,60', forca: 1 }); }
    if (festa().natal) { const [cx, cy] = iso(ARVORE_NATAL[0] + 0.5, ARVORE_NATAL[1] + 0.5, 30); L.push({ x: cx, y: cy, r: 50, cor: '255,230,150', forca: 0.7 }); }
    { const [cx, cy] = iso(eu.px + 0.5, eu.py + 0.5, 14); L.push({ x: cx, y: cy, r: 34, cor: '200,220,255', forca: 0.55 }); }
    { const p = iso(22.5, -4 + jangada * (H + 8), 6); L.push({ x: p[0], y: p[1], r: 22, cor: '255,200,120', forca: 0.6 }); }
    { const [cx, cy] = iso(22.5, 20.5, 14); L.push({ x: cx, y: cy, r: 30, cor: '255,200,120', forca: 0.6 }); }
    return L;
  }
  function bandeirinhas(t) {
    const cs = ['#ff4d6d', '#ffd54a', '#22e58a', '#5fd3ff', '#ff8a3d', '#a46cff'];
    const fio = (a, b, z) => { const n = 18; for (let k = 0; k < n; k++) { const u = k / n, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, zz = z - Math.sin(u * Math.PI) * 10, p = iso(x, y, zz), sw = Math.round(Math.sin(t * 3 + k) * 1); g.fillStyle = '#2b2b3a'; g.fillRect(p[0], p[1], 3, 1); g.fillStyle = cs[k % 6]; g.fillRect(p[0], p[1] + 1, 3, 2); g.fillRect(p[0] + 1 + sw, p[1] + 3, 1, 1); } };
    [[1, 4], [7, 13], [13, 19], [19, 24], [24, 29]].forEach(([a, b]) => fio([14.6, a + 0.5], [14.6, b + 0.5], 48));
    fio([6, 2.5], [11, 2.5], 40); fio([6, 5.5], [11, 9.5], 40);
  }
  function tufo(x, y, t) {
    const perto = Math.abs(eu.px - x) < 0.8 && Math.abs(eu.py - y) < 0.8 && eu.rota.length, b = iso(x + 0.5, y + 0.75);
    for (let i = 0; i < 6; i++) { const ox = -10 + i * 4, sw = Math.round(Math.sin(t * 2 + x + y + i) * 1 + (perto ? Math.sin(t * 30 + i) * 2 : 0)); const h = 8 + ((i * 3 + x) % 4); linha(g, b[0] + ox, b[1] - (i % 2) * 2, b[0] + ox + sw, b[1] - h - (i % 2) * 2, i % 2 ? '#1f7a30' : '#3fb24e'); }
    if (balanco && balanco.x === x && balanco.y === y) { for (let i = 0; i < 3; i++) { const p = [b[0] - 6 + i * 6, b[1] - 16 - Math.abs(Math.sin(t * 14 + i)) * 4]; g.fillStyle = '#ffd54a'; g.fillRect(p[0], p[1], 2, 2); } }
  }
  function balao(txt, cx, cy) {
    g.font = '7px "Pixelify Sans"'; g.letterSpacing = '0.2px';
    const linhas = []; let l = ''; txt.split(' ').forEach((w) => { if ((l + ' ' + w).trim().length > 24) { linhas.push(l.trim()); l = w; } else l += ' ' + w; }); if (l.trim()) linhas.push(l.trim());
    const w = Math.ceil(Math.max(...linhas.map((x) => g.measureText(x).width))) + 10, h = linhas.length * 9 + 6, x = Math.round(cx - w / 2), y = Math.round(cy - h);
    g.fillStyle = '#1b1424'; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = '#fffef6'; g.fillRect(x, y, w, h);
    g.fillStyle = '#1b1424'; g.fillRect(cx - 2, y + h + 1, 5, 1); g.fillRect(cx - 1, y + h + 2, 3, 1); g.fillRect(cx, y + h + 3, 1, 1); g.fillStyle = '#fffef6'; g.fillRect(cx - 1, y + h, 3, 1); g.fillRect(cx, y + h + 1, 1, 1);
    g.fillStyle = '#1b1424'; g.textBaseline = 'top'; g.textAlign = 'left'; linhas.forEach((t, i) => g.fillText(t, x + 5, y + 4 + i * 9));
  }
  function etiquetaPessoa(n, cx, cy) {
    if (n.bolha) return;
    const d = Math.hypot(n.px - eu.px, n.py - eu.py);
    if (d < 3.2) { const r = etiqueta(g, op.nomeNpc(n.id), cx, cy - 44, { fundo: 'rgba(255,254,246,.95)', cor: '#1b1424' }); }
    if (!op.falou(n.id)) { const b = Math.round(Math.sin(tempo * 6) * 1.5); g.fillStyle = '#1b1424'; g.fillRect(cx - 4, cy - 58 + b, 9, 11); g.fillStyle = '#ffd54a'; g.fillRect(cx - 3, cy - 57 + b, 7, 9); g.fillStyle = '#1b1424'; g.fillRect(cx - 1, cy - 56 + b, 2, 5); g.fillRect(cx - 1, cy - 50 + b, 2, 1); }
  }

  // ---------- movimento ----------
  function anda(ent, dt, vel) {
    if (!ent.rota.length) return false;
    const [tx, ty] = ent.rota[0]; const dx = tx - ent.px, dy = ty - ent.py, d = Math.hypot(dx, dy), p = vel * dt;
    if (dx || dy) ent.dir = dirDe(Math.sign(Math.round(dx * 10)), Math.sign(Math.round(dy * 10)));
    if (d <= p) { ent.px = tx; ent.py = ty; ent.x = tx; ent.y = ty; ent.rota.shift(); if (ent === eu) chegouTile(); return true; }
    ent.px += (dx / d) * p; ent.py += (dy / d) * p; ent.tq += dt; if (ent.tq > 0.14) { ent.tq = 0; ent.quadro = ent.quadro === 1 ? 2 : 1; } return true;
  }
  let semEncontro = 3;
  function chegouTile() {
    op.aoPasso && op.aoPasso();
    if (tipo(eu.x, eu.y) === 'areia') { pegadas.push({ x: eu.x, y: eu.y, t: tempo, dir: eu.dir }); if (pegadas.length > 40) pegadas.shift(); }
    const rr = op.raro && op.raro(); if (rr && rr.x === eu.x && rr.y === eu.y) { eu.rota.length = 0; eu.alvo = null; op.aoRaro && op.aoRaro(); }
    if (tipo(eu.x, eu.y) === 'mato') { balanco = { x: eu.x, y: eu.y }; setTimeout(() => { balanco = null; }, 350); semEncontro--; if (semEncontro <= 0 && Math.random() < 0.16) { semEncontro = 4; eu.rota.length = 0; eu.alvo = null; op.aoEncontro && op.aoEncontro(); } }
  }
  function atualiza(dt) {
    tempo += dt;
    const movendo = anda(eu, dt, 4.4);
    if (!movendo) { eu.quadro = 0; eu.parado += dt; if (eu.alvo) { const a = eu.alvo; eu.alvo = null; executa(a); } } else eu.parado = 0;
    npcs.forEach((n) => {
      if (n.oculto) return;
      if (n.bolha) { n.bolha.t -= dt; if (n.bolha.t <= 0) n.bolha = null; }
      n.tb -= dt; if (n.tb <= 0 && n.fala <= 0 && op.balao && Math.hypot(n.px - eu.px, n.py - eu.py) < 2.8) { n.tb = 11 + Math.random() * 9; const txt = op.balao(n.id); if (txt) { n.bolha = { txt, t: 3.6 }; op.aoBalao && op.aoBalao(); } }
      if (n.fala > 0) { n.fala -= dt; n.quadro = 0; return; }
      if (!anda(n, dt, 1.8)) { n.quadro = 0; n.t -= dt; if (n.t < 0 && n.raio) { n.t = 2 + Math.random() * 4; const opc = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [n.x + a, n.y + b]).filter(([a, b]) => Math.abs(a - n.casa[0]) <= n.raio && Math.abs(b - n.casa[1]) <= n.raio && livre(a, b, n)); if (opc.length) n.rota.push(opc[(Math.random() * opc.length) | 0]); } }
    });
    gaivotas.forEach((b) => { b.x += b.v * dt; if (b.x > VW + 20) { b.x = -20; b.y = 30 + Math.random() * 140; } });
    caranguejos.forEach((c) => {
      if (c.enterra > 0) { c.enterra -= dt; return; }
      const d = Math.hypot(eu.px - c.x, eu.py - c.y);
      if (d < 2.2) { const s = Math.sign(c.y - eu.py) || 1; c.y += s * 3.2 * dt; c.fuga = (c.fuga || 0) + dt; if (c.fuga > 0.8) { c.enterra = 3.5; c.fuga = 0; } }
      else { c.fuga = 0; c.y += c.v * dt; if (Math.random() < dt * 0.2) c.v *= -1; }
      if (c.y < 1) { c.y = 1; c.v = Math.abs(c.v); } if (c.y > 25.5) { c.y = 25.5; c.v = -Math.abs(c.v); }
    });
    // rotina: no começo de cada período os moradores mudam de lugar
    const per = periodo(clima.hora); if (per !== perAtual) { const primeira = perAtual === null; perAtual = per; npcs.forEach((n) => { const r = ROTINA[n.id]; if (!r) return; const alvo = r[per]; if (!alvo) { n.oculto = true; n.rota.length = 0; return; } const vinha = n.oculto; n.oculto = false; n.casa = alvo; if (primeira || vinha || Math.hypot(n.x - eu.x, n.y - eu.y) > 6) { n.x = n.px = alvo[0]; n.y = n.py = alvo[1]; n.rota.length = 0; } else { const c = caminho([n.x, n.y], alvo); if (c) n.rota = c; } }); }
    // a gaivota que rouba o vale da Dona Vale
    const dv = npcs.find((n) => n.id === 'vale');
    if (dv && !dv.oculto) {
      if (!ladra.fase) { ladra.t -= dt; if (ladra.t < 0 && dv.extra === 'papel') { ladra.fase = 'vem'; const [cx, cy] = iso(dv.px + 0.5, dv.py + 0.5); ladra.x = cx + 200; ladra.y = cy - 120; } }
      else { const [cx, cy] = iso(dv.px + 0.5, dv.py + 0.5);
        if (ladra.fase === 'vem') { const dx = cx + 6 - ladra.x, dy = cy - 26 - ladra.y, d = Math.hypot(dx, dy); if (d < 4) { ladra.fase = 'vai'; dv.extra = null; dv.bolha = { txt: op.lang() === 'en' ? 'Hey! My voucher!! Come back here!' : 'Ei! Meu vale!! Volta aqui!', t: 3.4 }; ladra.volta = 25; } else { ladra.x += (dx / d) * 120 * dt; ladra.y += (dy / d) * 120 * dt; } }
        else if (ladra.fase === 'vai') { ladra.x -= 110 * dt; ladra.y -= 60 * dt; ladra.volta -= dt; if (ladra.volta < 0) { dv.extra = 'papel'; ladra.fase = null; ladra.t = 50 + Math.random() * 30; } } }
    }
    chuva.forEach((c) => { c.y += c.v * dt * 1.3; c.x -= dt * 0.06; if (c.y > 1) { c.y = 0; c.x = Math.random(); } });
    jangada = (jangada + dt * 0.03) % 1;
    if (clima.neve) flocos.forEach((f) => { f.y += f.v * dt * 0.35; f.x += Math.sin(tempo + f.f) * dt * 0.01; if (f.y > 1) { f.y = 0; f.x = Math.random(); } });
    if (festa().ano && !window.SEDE_CALMO && (noite() > 0.5 || festa().virada)) { tFogo -= dt; if (tFogo < 0) { tFogo = 0.9 + Math.random() * 1.4; const sx = cam.x + cam.vw * (0.15 + Math.random() * 0.7), sy = cam.y + cam.topo + 20 + Math.random() * cam.vh * 0.3, c = ['#ffd54a', '#ff6bd6', '#5fd3ff', '#22e58a', '#ff8a3d'][(Math.random() * 5) | 0]; fogos.push({ x: sx, y: sy, c, v: 1.4, sobe: 0.6, p: [] }); } }
    fogos.forEach((fw) => { if (fw.sobe > 0) { fw.sobe -= dt; if (fw.sobe <= 0) { for (let a = 0; a < 26; a++) { const an = (a / 26) * Math.PI * 2, sp = 34 + Math.random() * 18; fw.p.push({ x: fw.x, y: fw.y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp }); } op.fogos && op.fogos(); } } else { fw.v -= dt * 0.8; fw.p.forEach((q) => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 22 * dt; }); } });
    for (let i = fogos.length - 1; i >= 0; i--) if (fogos[i].v <= 0) fogos.splice(i, 1);
    if (clima.trovoada) { tRaio -= dt; if (tRaio < 0) { tRaio = 6 + Math.random() * 10; flash = window.SEDE_CALMO ? 0 : 1; op.trovao && op.trovao(); } } if (flash > 0) flash = Math.max(0, flash - dt * 2.5);
  }
  function desenha() {
    const t = tempo; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
    const n = noite(); g.fillStyle = n > 0.5 ? '#0b0f2e' : '#1a1640'; g.fillRect(0, 0, canvas.width, canvas.height);
    g.setTransform(1, 0, 0, 1, -Math.round(cam.x), -Math.round(cam.y));
    chao(t);
    // jangada no mar
    { const p = iso(22.5, -4 + jangada * (H + 8)); g.fillStyle = '#9a6a3c'; g.fillRect(p[0] - 7, p[1], 14, 3); g.fillStyle = '#f4f1ea'; poly(g, [[p[0], p[1] - 20], [p[0], p[1] - 1], [p[0] + 10, p[1] - 3]], '#f4f1ea'); linha(g, p[0], p[1] - 20, p[0], p[1], '#5a3a2a'); }
    caranguejos.forEach((c) => { const p = iso(c.x, c.y); if (c.enterra > 0) { g.fillStyle = '#d9b56a'; g.fillRect(p[0] - 4, p[1], 8, 2); if (Math.sin(t * 3) > -0.6) { g.fillStyle = '#1b1424'; g.fillRect(p[0] - 2, p[1] - 2, 1, 2); g.fillRect(p[0] + 1, p[1] - 2, 1, 2); } } else caranguejo(g, p[0] - 4, p[1] - 4, Math.floor(t * (c.fuga ? 14 : 6)) % 2); });
    const ents = [];
    PREDIOS_V.forEach((p) => { const [x, y, w, d] = p.fp; ents.push({ p: x + y + Math.min(w, d) - 0.5, f: () => predio(p, t) }); });
    COQUEIROS.forEach(([x, y]) => ents.push({ p: x + y + 1, f: () => coqueiro(x, y, t) }));
    FIXOS.forEach(([x, y, w, d, tp]) => ents.push({ p: x + w + y + d - 1, f: () => fixo(tp, x, y, w, d, t) }));
    for (let x = 0; x < 12; x++) for (let y = 0; y < H; y++) if (MATO(x, y)) ents.push({ p: x + y + 1.1, f: () => tufo(x, y, t) });
    if (festa().natal) ents.push({ p: ARVORE_NATAL[0] + ARVORE_NATAL[1] + 1, f: () => arvoreNatal(t) });
    else if (festa().saoJoao) ents.push({ p: ARVORE_NATAL[0] + ARVORE_NATAL[1] + 1, f: () => fogueira(t) });
    { const rr = op.raro && op.raro(); if (rr) ents.push({ p: rr.x + rr.y + 1.02, f: () => { const [cx, cy] = iso(rr.x + 0.5, rr.y + 0.5); const b = Math.round(Math.sin(t * 3) * 2); sombra(g, cx, cy, 5, 2, 0.25); for (let k = 0; k < 5; k++) { const an = t * 2 + k * 1.26, r = 9 + Math.sin(t * 4 + k) * 2; g.fillStyle = k % 2 ? '#fff3b0' : '#ffd54a'; g.fillRect(Math.round(cx + Math.cos(an) * r), Math.round(cy - 10 + Math.sin(an) * r * 0.5 + b), 2, 2); } g.fillStyle = '#1b1424'; g.fillRect(cx - 4, cy - 12 + b, 9, 8); g.fillStyle = '#ffd54a'; g.fillRect(cx - 3, cy - 11 + b, 7, 6); g.fillStyle = '#1b1424'; g.fillRect(cx - 2, cy - 10 + b, 1, 1); g.fillRect(cx + 2, cy - 10 + b, 1, 1); } }); }
    if (gatoRua.ativo) ents.push({ p: gatoRua.x + gatoRua.y + 1, f: () => { const [cx, cy] = iso(gatoRua.x + 0.5, gatoRua.y + 0.5); gato(g, cx, cy + 1, { dorme: Math.floor(t / 6) % 3 === 0, quadro: 0, t, cores: { o: '#6b6f80', O: '#4a4f63', w: '#d9dde6', e: '#ffd54a' } }); } });
    ents.push({ p: eu.px + eu.py + 1.05, f: () => { const [cx, cy] = iso(eu.px + 0.5, eu.py + 0.5); heitor(g, cx, cy + 2, { dir: eu.dir, quadro: eu.quadro, t, gorro: !!festa().natal }); } });
    ents.push({ p: 22 + 20 + 1, f: () => { const [cx, cy] = iso(22.85, 20.5, 3); g.fillStyle = '#4a2e1a'; g.fillRect(cx - 1, cy - 22, 2, 22); g.fillStyle = '#1b1424'; g.fillRect(cx - 3, cy - 28, 6, 7); g.fillStyle = noite() > 0.3 ? '#ffd88a' : '#d9d2c4'; g.fillRect(cx - 2, cy - 27, 4, 5); } });
    const marcaEu = () => { const [cx, cy] = iso(eu.px + 0.5, eu.py + 0.5); const b = Math.round(Math.sin(t * 5) * 1.5); g.fillStyle = '#0b0820'; g.fillRect(cx - 4, cy - 41 + b, 9, 2); g.fillRect(cx - 3, cy - 39 + b, 7, 2); g.fillRect(cx - 2, cy - 37 + b, 5, 2); g.fillRect(cx - 1, cy - 35 + b, 3, 2); g.fillStyle = '#5fd3ff'; g.fillRect(cx - 3, cy - 41 + b, 7, 1); g.fillRect(cx - 2, cy - 39 + b, 5, 1); g.fillRect(cx - 1, cy - 37 + b, 3, 1); };
    npcs.filter((nn) => !nn.oculto).forEach((nn) => ents.push({ p: nn.px + nn.py + 1.04, f: () => { const [cx, cy] = iso(nn.px + 0.5, nn.py + 0.5); pessoa(g, cx, cy + 2, { dir: nn.dir, quadro: nn.quadro, t, gorro: !!festa().natal && ['chefe', 'vale', 'estagiario', 'coco', 'veterana'].includes(nn.id), pal: nn.pal, cab: nn.cab, oculos: nn.oculos, barba: nn.barba, extra: nn.extra, saia: nn.saia, jaleco: nn.jaleco }); } }));
    ents.sort((a, b) => a.p - b.p).forEach((e) => e.f());
    gaivotas.forEach((b) => passaro(g, b.x, b.y, Math.sin(t * 8 + b.f) > 0));
    if (ladra.fase) { passaro(g, Math.round(ladra.x), Math.round(ladra.y), Math.sin(t * 14) > 0); if (ladra.fase === 'vai') { g.fillStyle = '#1b1424'; g.fillRect(Math.round(ladra.x) + 1, Math.round(ladra.y) + 3, 6, 5); g.fillStyle = '#f4f1e8'; g.fillRect(Math.round(ladra.x) + 2, Math.round(ladra.y) + 4, 4, 3); } }
    marcaEu();
    if (festa().saoJoao) bandeirinhas(t);
    if (festa().carnaval && !window.SEDE_CALMO) { const cs = ['#ff4d6d', '#ffd54a', '#22e58a', '#5fd3ff', '#ff6bd6']; flocos.forEach((f, i) => { const x = cam.x + ((f.x * cam.vw + Math.sin(t * 2 + f.f) * 8) % cam.vw + cam.vw) % cam.vw, y = cam.y + ((f.y + t * 0.05 * f.v) % 1) * cam.vh; g.fillStyle = cs[i % 5]; g.fillRect(Math.round(x), Math.round(y), 2, Math.sin(t * 6 + i) > 0 ? 2 : 1); }); }
    // chuva e noite
    const cinza = Math.min(0.5, clima.chuva * 0.5 + Math.max(0, clima.nuvens - 0.7) * 0.4);
    if (clima.neve) { g.fillStyle = '#ffffff'; flocos.forEach((f) => { const x = cam.x + ((f.x * cam.vw + Math.sin(t * 1.3 + f.f) * 6) % cam.vw + cam.vw) % cam.vw, y = cam.y + f.y * cam.vh; const s = f.v > 0.45 ? 2 : 1; g.fillRect(Math.round(x), Math.round(y), s, s); }); }
    fogos.forEach((fw) => { fw.p.forEach((q) => { g.fillStyle = fw.c; g.globalAlpha = Math.max(0, fw.v); g.fillRect(Math.round(q.x), Math.round(q.y), 2, 2); }); g.globalAlpha = 1; if (fw.sobe > 0) { g.fillStyle = '#fff3b0'; g.fillRect(Math.round(fw.x), Math.round(fw.y + fw.sobe * 60), 1, 4); } });
    if (clima.chuva > 0) { g.fillStyle = 'rgba(200,220,255,.55)'; chuva.slice(0, Math.round(40 + clima.chuva * 100)).forEach((c) => g.fillRect(Math.round(cam.x + c.x * cam.vw), Math.round(cam.y + c.y * cam.vh), 1, 4)); }
    if (cinza > 0) { g.fillStyle = `rgba(14,16,52,${cinza * 0.35})`; g.fillRect(Math.round(cam.x), Math.round(cam.y), cam.vw, cam.vh); }
    if (n > 0) iluminar(g, cam, n * 0.62, luzes(t));
    if (flash > 0) { g.fillStyle = `rgba(255,255,255,${flash * 0.6})`; g.fillRect(Math.round(cam.x), Math.round(cam.y), cam.vw, cam.vh); }
    // etiquetas (viram HTML nítido)
    hits.length = 0; ROTULOS.lista = [];
    PREDIOS_V.forEach((p) => { const [x, y, w, d] = p.fp; const [cx, cy] = iso(x + w / 2, y + d / 2, p.h + 10); const r = etiqueta(g, op.lang() === 'en' ? p.nome[1] : p.nome[0], cx, cy - 16, { borda: p.id === 'sede' ? '#5fd3ff' : '#ffd54a' }); if (p.id === 'sede') hits.push({ id: 'porta', ...r }); });
    npcs.filter((nn) => !nn.oculto).forEach((nn) => { const [cx, cy] = iso(nn.px + 0.5, nn.py + 0.5); etiquetaPessoa(nn, cx, cy); hits.push({ id: 'npc:' + nn.id, x0: cx - 9, x1: cx + 9, y0: cy - 32, y1: cy + 2 }); });
    { const [cx, cy] = iso(6.5, 9.5); hits.push({ id: 'placa:mato', x0: cx - 12, x1: cx + 12, y0: cy - 32, y1: cy }); const [ox, oy] = iso(14.5, 10.5); hits.push({ id: 'placa:orla', x0: ox - 12, x1: ox + 12, y0: oy - 32, y1: oy }); }
    { const [cx, cy] = iso(PORTA[0] - 0.5, PORTA[1] + 0.5, 0); hits.push({ id: 'porta', x0: cx - 10, x1: cx + 10, y0: cy - 40, y1: cy }); }
    { const [mx, my] = iso(6.5, 9.5); etiqueta(g, '! BUG', mx, my - 31, { cor: '#1b1424', fundo: '#ffd54a' }); const [ox, oy] = iso(14.5, 10.5); etiqueta(g, 'ORLA', ox, oy - 31, { cor: '#ffffff', fundo: '#2f86c9' }); }
    Object.entries(PORTAS_V).forEach(([nome, pt]) => { const [fx, fy] = pt.fora, [cx, cy] = iso(fx + 0.5 + pt.d[0] * 0.5, fy + 0.5 + pt.d[1] * 0.5, 36); const perto = Math.hypot(eu.px - fx, eu.py - fy) < 3.5; const r = perto ? etiqueta(g, op.lang() === 'en' ? '🚪 Enter' : '🚪 Entrar', cx, cy - 8, { cor: '#1b1424', fundo: '#ffd54a' }) : { x0: cx - 14, x1: cx + 14, y0: cy - 8, y1: cy + 4 }; hits.push({ id: 'entrar:' + nome, ...r }); hits.push({ id: 'entrar:' + nome, x0: cx - 10, x1: cx + 10, y0: cy, y1: cy + 36 }); });
    { const [cx, cy] = iso(7.5, 4.5, 50); const perto = Math.hypot(eu.px - 7, eu.py - 4) < 4; const r = perto ? etiqueta(g, op.lang() === 'en' ? '🧪 Demos' : '🧪 Demonstrações', cx, cy - 12, { cor: '#0b0820', fundo: '#5fd3ff' }) : { x0: cx - 8, x1: cx + 8, y0: cy - 4, y1: cy + 4 }; hits.push({ id: 'totem', ...r }); hits.push({ id: 'totem', x0: cx - 8, x1: cx + 8, y0: cy, y1: cy + 46 }); }
    { const [cx, cy] = iso(22.5, 20.5, 34); const perto = Math.hypot(eu.px - 22, eu.py - 20) < 4.5; const r = perto ? etiqueta(g, op.lang() === 'en' ? '🎣 Fish' : '🎣 Pescar', cx, cy - 6, { cor: '#1b1424', fundo: '#5fd3ff' }) : { x0: cx - 10, x1: cx + 10, y0: cy - 6, y1: cy + 6 }; hits.push({ id: 'pesca', ...r }); hits.push({ id: 'pesca', x0: cx - 12, x1: cx + 12, y0: cy, y1: cy + 36 }); }
    if (gatoRua.ativo) { const [cx, cy] = iso(gatoRua.x + 0.5, gatoRua.y + 0.5); if (Math.hypot(eu.px - gatoRua.x, eu.py - gatoRua.y) < 2.5) etiqueta(g, op.lang() === 'en' ? '🐈 Stray cat' : '🐈 Gatinho de rua', cx, cy - 26, { fundo: 'rgba(255,254,246,.95)', cor: '#1b1424' }); hits.push({ id: 'gato', x0: cx - 10, x1: cx + 10, y0: cy - 16, y1: cy + 2 }); }
    rotular(ROTULOS.lista); ROTULOS.lista = null;
  }
  let ult = performance.now();
  function loop(t) { const dt = Math.min(0.05, (t - ult) / 1000); ult = t; if (ativa) { origem(); atualiza(dt); moveCam(dt); desenha(); } else rotular([]); posBaloes(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);

  // ---------- interação ----------
  function executa(alvo) {
    if (alvo === 'porta') { eu.dir = 'nw'; op.aoPorta && op.aoPorta(); return; }
    if (alvo.startsWith('npc:')) { const n = npcs.find((x) => 'npc:' + x.id === alvo); if (n && Math.abs(n.x - eu.x) + Math.abs(n.y - eu.y) === 1) conversa(n); return; }
    if (alvo.startsWith('placa:')) { op.aoPlaca && op.aoPlaca(alvo.slice(6)); }
    if (alvo.startsWith('entrar:')) { op.aoEntrar && op.aoEntrar(alvo.slice(7)); }
    if (alvo === 'totem') { op.aoTotem && op.aoTotem(); }
    if (alvo === 'gato' && gatoRua.ativo) { op.aoGato && op.aoGato(); }
    if (alvo === 'pesca') { eu.dir = 'se'; op.aoPesca && op.aoPesca(); }
  }
  function conversa(n) { eu.dir = dirDe(n.x - eu.x, n.y - eu.y); n.dir = dirDe(eu.x - n.x, eu.y - n.y); n.fala = 9999; n.rota.length = 0; op.aoNpc && op.aoNpc(n.id, () => { n.fala = 1.5; }); }
  function vizinhoLivre(x, y) { const l = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).filter(([a, b]) => livre(a, b)).sort((p, q) => Math.hypot(p[0] - eu.x, p[1] - eu.y) - Math.hypot(q[0] - eu.x, q[1] - eu.y)); return l[0]; }
  function irAte(id) {
    let destino;
    if (id === 'porta') destino = PORTA;
    else if (id.startsWith('npc:')) { const n = npcs.find((x) => 'npc:' + x.id === id); if (!n) return; if (Math.abs(n.x - eu.x) + Math.abs(n.y - eu.y) === 1 && !eu.rota.length) return conversa(n); destino = vizinhoLivre(n.x, n.y); }
    else if (id.startsWith('entrar:')) destino = PORTAS_V[id.slice(7)].fora;
    else if (id === 'totem') destino = [8, 4];
    else if (id === 'gato') destino = [gatoRua.x + 1, gatoRua.y];
    else if (id === 'pesca') destino = [22, 20];
    else if (id === 'placa:mato') destino = [6, 10]; else if (id === 'placa:orla') destino = [15, 10];
    if (!destino) return;
    if (destino[0] === eu.x && destino[1] === eu.y && !eu.rota.length) return executa(id);
    const r = caminho([eu.x, eu.y], destino); if (r) { eu.rota = r; eu.alvo = id; }
  }
  function passo(dx, dy) {
    if (eu.rota.length > 1) return;
    const bx = eu.rota.length ? eu.rota[0][0] : eu.x, by = eu.rota.length ? eu.rota[0][1] : eu.y;
    eu.dir = dirDe(dx, dy); const nx = bx + dx, ny = by + dy; eu.alvo = null;
    if (bx === PORTA[0] && by === PORTA[1] && dx === -1 && dy === 0 && !eu.rota.length) { op.aoPorta && op.aoPorta(); return; }
    if (!eu.rota.length) for (const [nome, pt] of Object.entries(PORTAS_V)) if (bx === pt.fora[0] && by === pt.fora[1] && dx === pt.d[0] && dy === pt.d[1]) { op.aoEntrar && op.aoEntrar(nome); return; }
    if (livre(nx, ny)) eu.rota.push([nx, ny]);
  }
  function aFrente() {
    const [dx, dy] = DELTA[eu.dir], fx = eu.x + dx, fy = eu.y + dy;
    const n = npcs.find((x) => !x.oculto && x.x === fx && x.y === fy) || npcs.find((x) => !x.oculto && Math.abs(x.x - eu.x) + Math.abs(x.y - eu.y) === 1);
    if (n) return 'npc:' + n.id;
    if (eu.x === PORTA[0] && eu.y === PORTA[1]) return 'porta';
    for (const [nome, pt] of Object.entries(PORTAS_V)) if (eu.x === pt.fora[0] && eu.y === pt.fora[1]) return 'entrar:' + nome;
    if (Math.abs(eu.x - 7) + Math.abs(eu.y - 4) === 1) return 'totem';
    if (gatoRua.ativo && Math.abs(eu.x - gatoRua.x) + Math.abs(eu.y - gatoRua.y) === 1) return 'gato';
    if (eu.x === 22 && eu.y === 20) return 'pesca';
    if (Math.abs(eu.x - 6) + Math.abs(eu.y - 9) === 1) return 'placa:mato';
    if (Math.abs(eu.x - 14) + Math.abs(eu.y - 10) === 1) return 'placa:orla';
    return null;
  }
  function coordInterna(ev) { const r = canvas.getBoundingClientRect(); return [((ev.clientX - r.left) / r.width) * cam.vw + Math.round(cam.x), ((ev.clientY - r.top) / r.height) * cam.vh + Math.round(cam.y)]; }
  const acha = (x, y) => hits.find((h) => x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1);
  canvas.addEventListener('pointermove', (ev) => { if (!ativa) return; origem(); const [x, y] = coordInterna(ev); const h = acha(x, y); hover = h ? h.id : null; canvas.style.cursor = h ? 'pointer' : 'default'; });
  canvas.addEventListener('click', (ev) => {
    if (!ativa) return; origem(); op.gesto && op.gesto();
    const [x, y] = coordInterna(ev); const h = acha(x, y);
    if (h) return irAte(h.id);
    const [tx, ty] = tela2tile(x, y).map(Math.floor); if (tx >= 0 && ty >= 0 && tx < W && ty < H && livre(tx, ty)) { const r = caminho([eu.x, eu.y], [tx, ty]); if (r) { eu.rota = r; eu.alvo = null; } }
  });

  return {
    ajusta, eu, noite, mover: passo, W, H,
    podeTer: (x, y) => x >= 0 && y >= 0 && x < W && y < H && !bloq[x][y] && ['grama', 'areia', 'mato', 'trilha'].includes(tipo(x, y)) && !Object.values(PORTAS_V).some((pt) => pt.fora[0] === x && pt.fora[1] === y) && !(x === PORTA[0] && y === PORTA[1]),
    ativar(b, de) { ativa = b; if (b) { origem(); if (de) { eu.x = eu.px = de[0]; eu.y = eu.py = de[1]; eu.dir = de[2] || 'se'; eu.rota.length = 0; eu.alvo = null; } cam.pronta = false; ajusta(); } },
    get ativa() { return ativa; },
    quaseParado: () => !eu.rota.length || (eu.rota.length === 1 && Math.hypot(eu.rota[0][0] - eu.px, eu.rota[0][1] - eu.py) < 0.35),
    parar() { if (eu.rota.length > 1) eu.rota.length = 1; eu.alvo = null; },
    interagir() { const a = aFrente(); if (a) { executa(a); return true; } return false; },
    setClima(c) { clima = { ...clima, ...c }; },
    posEu: () => { origem(); return iso(eu.px + 0.5, eu.py + 0.5, 14); },
    noMato: () => tipo(eu.x, eu.y) === 'mato',
    adotar() { gatoRua.ativo = false; bloq[gatoRua.x][gatoRua.y] = false; },
  };
}
