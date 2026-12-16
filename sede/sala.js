// Sede Nexora · a sala em pixel art isométrica: móveis, Heitor, bichos, janelas com o clima real
// © Nexora Team · Heitor Freitas Melo
import { ROTULOS, O, iso, tela2tile, px, poly, linha, tom, caixa, paredeE, paredeD, piso, etiqueta, heitor, gato, cachorro, papagaio, peixe, lagartixa, passaro, roda, iluminar, sombra } from './pixel.js';
import { criarCamada } from './rotulos.js';

export const CW = 448, CH = 344;
const W = 14, H = 12, WH = 112;
const OX = CW / 2 - (W - H) * 8, OY = Math.round((CH - (WH + (W + H) * 8)) / 2 + WH) + 6;
const origem = () => { O.x = OX; O.y = OY; }; origem();
export const PORTA_SALA = [0, 7]; // porta na parede esquerda: sai para a Vila

// estações: footprint (x,y,w,d), tile de uso (u) e direção do boneco ao usar
export const ESTACOES = [
  { id: 'escritorio', fp: [1, 0, 3, 1], u: [2, 1], dir: 'ne', tag: [2.5, 0.5, 70] },
  { id: 'licencas', fp: [6, 0, 2, 1], u: [6, 1], dir: 'ne', tag: [7, 0.5, 86] },
  { id: 'estoque', fp: [8, 0, 3, 1], u: [9, 1], dir: 'ne', tag: [9.5, 0.5, 66] },
  { id: 'gsi', fp: [11, 1, 3, 2], u: [12, 4], dir: 'ne', tag: [12.5, 2, 44] },
  { id: 'radio', fp: [0, 1, 1, 2], u: [1, 2], dir: 'nw', tag: [0.5, 2, 66] },
  { id: 'agenda', fp: [0, 4, 1, 3], u: [1, 5], dir: 'nw', tag: [0.8, 6.2, 38] },
  { id: 'studio', fp: [0, 8, 1, 2], u: [1, 9], dir: 'nw', tag: [0.5, 9, 70] },
  { id: 'refeitorio', fp: [6, 10, 4, 1], u: [8, 9], dir: 'sw', tag: [8, 10.5, 42] },
  { id: 'arcade', fp: [13, 6, 1, 1], u: [12, 6], dir: 'se', tag: [13.5, 6.5, 50] },
  { id: 'farol', fp: [13, 10, 1, 1], u: [12, 10], dir: 'se', tag: [13.5, 10.5, 40] },
];
const DECOR = [
  { id: 'cafe', fp: [5, 0, 1, 1] }, { id: 'papagaio', fp: [4, 0, 1, 1] }, { id: 'planta1', fp: [0, 0, 1, 1] },
  { id: 'aquario', fp: [0, 11, 2, 1] }, { id: 'sofa', fp: [3, 10, 2, 1] }, { id: 'planta2', fp: [13, 11, 1, 1] },
  { id: 'tripe', fp: [3, 5, 1, 1] }, { id: 'luminaria', fp: [13, 8, 1, 1] }, { id: 'caminha', fp: [11, 7, 1, 1], livre: true },
];
const SEGREDOS = ['gato', 'cachorro', 'papagaio', 'aquario', 'cafe', 'arcade'];

export function criarSala(canvas, op = {}) {
  const g = canvas.getContext('2d'); canvas.width = CW; canvas.height = CH; g.imageSmoothingEnabled = false;
  const rotular = criarCamada(canvas);
  // câmera: segue o Heitor e nunca deixa a sala fora de enquadramento
  const cam = { x: 0, y: 0, vw: CW, vh: CH, s: 1, topo: 0, base: 0, pronta: false };
  let ativa = true, antesId = null;
  function ajusta() {
    const a = op.area(); if (!a.w || !a.h) return;
    const fit = Math.min(a.w / CW, (a.h - a.topo * 0.5) / CH);
    let s = fit; if (a.w < 720) s = Math.max(fit, Math.min((a.h - a.topo) / (CH * 0.82), a.w / (CW * 0.66)));
    if (a.w < 720) s = Math.max(1, Math.round(s)); cam.s = s; cam.vw = Math.ceil(a.w / s); cam.vh = Math.ceil(a.h / s); cam.topo = a.topo / s; cam.base = (a.base || 0) / s;
    if (!ativa) return;
    canvas.width = cam.vw; canvas.height = cam.vh; canvas.style.width = (a.w < 720 ? cam.vw * s : a.w) + 'px'; canvas.style.height = (a.w < 720 ? cam.vh * s : a.h) + 'px'; g.imageSmoothingEnabled = false; cam.pronta = false;
  }
  function moveCam(dt) {
    const [hx, hy] = iso(eu.px + 0.5, eu.py + 0.5, 16);
    const util = cam.vh - cam.topo - cam.base;
    let ax = hx - cam.vw / 2, ay = hy - cam.topo - util * 0.5;
    const fx = (min, max, v, vis) => (max - min <= vis ? (min + max - vis) / 2 : Math.max(min - 6, Math.min(max - vis + 6, v)));
    ax = fx(0, CW, ax, cam.vw); ay = fx(-cam.topo, CH + cam.base, ay, cam.vh);
    if (!cam.pronta) { cam.x = ax; cam.y = ay; cam.pronta = true; } else { const k = Math.min(1, dt * 4); cam.x += (ax - cam.x) * k; cam.y += (ay - cam.y) * k; }
  }
  const bloq = Array.from({ length: W }, () => new Array(H).fill(false));
  [...ESTACOES, ...DECOR].forEach((e) => { if (e.livre) return; const [x, y, w, d] = e.fp; for (let i = x; i < x + w; i++) for (let j = y; j < y + d; j++) if (i < W && j < H) bloq[i][j] = true; });
  const livreBase = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !bloq[x][y];
  let movOc = new Set();
  const livre = (x, y) => livreBase(x, y) && !movOc.has(x * 100 + y);
  function atualizaMoveis() { const l = (op.moveis && op.moveis()) || []; movOc = new Set(l.map((m) => m.u[0] * 100 + m.u[1])); return l; }
  function caminho(de, ate) {
    const k = (x, y) => x * 100 + y, ant = new Map([[k(...de), null]]), fila = [de];
    while (fila.length) { const [x, y] = fila.shift(); if (x === ate[0] && y === ate[1]) break;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (livre(nx, ny) && !ant.has(k(nx, ny))) { ant.set(k(nx, ny), [x, y]); fila.push([nx, ny]); } } }
    if (!ant.has(k(...ate))) return null; const r = []; let c = ate; while (c) { r.unshift(c); c = ant.get(k(...c)); } return r.slice(1);
  }
  const dirDe = (dx, dy) => (dx > 0 ? 'se' : dx < 0 ? 'nw' : dy > 0 ? 'sw' : 'ne');

  // ---------- estado ----------
  const eu = { x: 7, y: 6, px: 7, py: 6, dir: 'se', rota: [], quadro: 0, tq: 0, acao: null, tAcao: 0, alvo: null, parado: 0 };
  const bicho = (x, y) => ({ x, y, px: x, py: y, rota: [], esp: false, quadro: 0, tq: 0, estado: 'anda', t: 2 + Math.random() * 3, coracao: 0 });
  const gatoS = bicho(5, 6), cao = bicho(10, 7);
  gatoS.estado = 'dorme'; gatoS.t = 6;
  const bolhas = [], coracoes = [], notas = [];
  let clima = { nuvens: 0.2, chuva: 0, trovoada: false, hora: 12 }, flash = 0, tRaio = 8;
  const chuva = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), v: 0.8 + Math.random() * 0.6 }));
  const nuvensC = Array.from({ length: 5 }, (_, i) => ({ x: Math.random(), y: 0.1 + Math.random() * 0.5, w: 10 + Math.random() * 12, v: 0.01 + Math.random() * 0.02 }));
  const passaros = Array.from({ length: 3 }, () => ({ x: Math.random(), y: 0.2 + Math.random() * 0.4, v: 0.04 + Math.random() * 0.04 }));
  let lag = { y: 3.5, z: 70, alvoY: 3.5, esp: false };
  const peixes = [{ x: 0.2, y: 0.4, v: 0.25, cor: '#ff8a3d' }, { x: 0.7, y: 0.65, v: -0.18, cor: '#ffd54a' }, { x: 0.5, y: 0.3, v: 0.12, cor: '#3fc3ff' }];
  let papQ = 0, hover = null, selecionada = null, usando = null, tUso = 0, caminhaoT = 0, ledVerde = 0, polo = 0, bandeira = 0, cafeVapor = 0;
  const caixas = { estoque: 1 };
  const hits = []; // áreas clicáveis na tela (recalculadas a cada quadro)
  let logoImg = null; { const im = new Image(); im.onload = () => { logoImg = im; }; im.src = 'img/nexora-simbolo.png'; }

  // ---------- desenho ----------
  const noite = () => (clima.hora < 6 || clima.hora >= 18.3 ? 1 : clima.hora < 6.6 ? (6.6 - clima.hora) / 0.6 : clima.hora > 17.6 ? (clima.hora - 17.6) / 0.7 : 0);
  function janela(x0, x1, z0, z1, t) {
    // moldura
    paredeD(g, x0 - 0.12, x1 + 0.12, z0 - 5, z1 + 4, '#d9d2c4');
    const pts = [iso(x0, 0, z1), iso(x1, 0, z1), iso(x1, 0, z0), iso(x0, 0, z0)];
    const bx = Math.min(...pts.map((p) => p[0])), by = Math.min(...pts.map((p) => p[1])), bw = Math.max(...pts.map((p) => p[0])) - bx, bh = Math.max(...pts.map((p) => p[1])) - by;
    g.save(); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
    const n = noite(), h = clima.hora, cinza = Math.min(1, clima.chuva * 1.2 + Math.max(0, clima.nuvens - 0.6));
    const ceuTopo = n > 0.5 ? '#0c1238' : h > 16.8 && h < 18.3 ? '#ff9a5a' : h < 7 ? '#ffb27a' : cinza > 0.5 ? '#8a96a8' : '#5db8ff';
    const ceuBase = n > 0.5 ? '#1d2660' : h > 16.8 && h < 18.3 ? '#ffd27a' : cinza > 0.5 ? '#b4bdc9' : '#a8e0ff';
    const gr = g.createLinearGradient(0, by, 0, by + bh); gr.addColorStop(0, ceuTopo); gr.addColorStop(1, ceuBase); g.fillStyle = gr; g.fillRect(bx, by, bw, bh);
    if (n > 0.5) { for (let i = 0; i < 14; i++) px(g, bx + ((i * 37) % bw), by + ((i * 23) % (bh * 0.6)), Math.sin(t * 2 + i) > 0 ? '#ffffff' : '#9fb0ff'); if (clima.nuvens < 0.7) { g.fillStyle = '#f4f1dc'; g.beginPath(); g.arc(bx + bw * 0.72, by + bh * 0.28, 4, 0, 7); g.fill(); } }
    else if (cinza < 0.6) { g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(bx + bw * 0.25, by + bh * 0.3, 4, 0, 7); g.fill(); }
    // mar e coqueiro lá fora (Aracaju)
    g.fillStyle = n > 0.5 ? '#13305a' : cinza > 0.5 ? '#5d7c94' : '#2e86c9'; g.fillRect(bx, by + bh * 0.72, bw, bh); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(bx + ((t * 6) % bw), by + bh * 0.74, 5, 1);
    g.fillStyle = n > 0.5 ? '#33402a' : '#e8d39a'; g.fillRect(bx, by + bh * 0.86, bw, bh);
    nuvensC.forEach((c) => { if (c.y > clima.nuvens + 0.15) return; const cx = bx + ((c.x * (bw + 40)) % (bw + 40)) - 20, cy = by + c.y * bh * 0.6; g.fillStyle = cinza > 0.4 ? '#7d8796' : n > 0.5 ? '#2a3360' : '#ffffff'; g.fillRect(cx, cy, c.w, 3); g.fillRect(cx + 2, cy - 2, c.w - 5, 2); g.fillRect(cx + 4, cy - 4, c.w * 0.4, 2); });
    if (n < 0.5 && clima.chuva < 0.3) passaros.forEach((b) => passaro(g, bx + ((b.x * (bw + 20)) % (bw + 20)) - 10, by + b.y * bh * 0.6, Math.sin(t * 9 + b.x * 10) > 0));
    if (clima.chuva > 0) { g.fillStyle = 'rgba(200,220,255,.75)'; chuva.slice(0, Math.round(20 + clima.chuva * 50)).forEach((c) => { g.fillRect(bx + c.x * bw, by + c.y * bh, 1, 3); }); }
    if (clima.neve) { g.fillStyle = '#f4f8ff'; g.fillRect(bx, by + bh * 0.84, bw, bh); for (let i = 0; i < 26; i++) { const fx = bx + ((i * 37 + Math.sin(t + i) * 6 + t * 4) % bw + bw) % bw, fy = by + ((i * 53 + t * 14) % bh); g.fillRect(Math.round(fx), Math.round(fy), i % 3 ? 1 : 2, i % 3 ? 1 : 2); } }
    const fe = clima.festa || {}; if (fe.ano && (n > 0.5 || fe.virada)) { for (let k = 0; k < 2; k++) { const ciclo = (t * 0.6 + k * 0.5 + bx * 0.01) % 1, sx = bx + bw * (0.25 + 0.5 * ((Math.floor(t * 0.6 + k * 0.5) * 0.37 + k * 0.3) % 1)), sy = by + bh * 0.3, r = ciclo * 10, cor = ['#ffd54a', '#ff6bd6', '#5fd3ff', '#22e58a'][(Math.floor(t * 0.6 + k * 0.5) + k) % 4]; g.fillStyle = cor; g.globalAlpha = 1 - ciclo; for (let a = 0; a < 8; a++) { const an = (a / 8) * Math.PI * 2; g.fillRect(Math.round(sx + Math.cos(an) * r), Math.round(sy + Math.sin(an) * r), 1, 1); } g.globalAlpha = 1; } }
    if (flash > 0) { g.fillStyle = `rgba(255,255,255,${flash})`; g.fillRect(bx, by, bw, bh); }
    g.restore();
    // cruzeta e peitoril
    const m = (x0 + x1) / 2; poly(g, [iso(m - 0.04, 0, z1), iso(m + 0.04, 0, z1), iso(m + 0.04, 0, z0), iso(m - 0.04, 0, z0)], '#d9d2c4');
    paredeD(g, x0, x1, (z0 + z1) / 2 - 1, (z0 + z1) / 2 + 1, '#d9d2c4');
    caixa(g, x0 - 0.15, 0, x1 - x0 + 0.3, 0.25, 3, z0 - 6, '#e9e2d3', { contorno: false });
  }
  function paredes(t) {
    // parede esquerda (x=0) e direita (y=0)
    paredeE(g, 0, H, 0, WH, '#3a3566'); paredeD(g, 0, W, 0, WH, '#463f78');
    // faixa de tijolinho e rodapé
    for (let z = 8; z < WH; z += 8) { linha(g, ...iso(0, 0, z), ...iso(0, H, z), '#332e5c'); linha(g, ...iso(0, 0, z), ...iso(W, 0, z), '#3f3970'); }
    for (let y = 0; y < H; y += 1) for (let z = 0; z < WH; z += 16) { const a = iso(0, y + ((z / 8) % 2 ? 0.5 : 0), z), b = iso(0, y + ((z / 8) % 2 ? 0.5 : 0), z + 8); linha(g, ...a, ...b, '#332e5c'); }
    for (let x = 0; x < W; x += 1) for (let z = 0; z < WH; z += 16) { const a = iso(x + ((z / 8) % 2 ? 0.5 : 0), 0, z), b = iso(x + ((z / 8) % 2 ? 0.5 : 0), 0, z + 8); linha(g, ...a, ...b, '#3f3970'); }
    paredeE(g, 0, H, 0, 6, '#241f44'); paredeD(g, 0, W, 0, 6, '#2c2652');
    paredeE(g, 0, H, WH - 4, WH, '#5c5596'); paredeD(g, 0, W, WH - 4, WH, '#6a62aa');
    // janelas com o clima real
    janela(4.5, 6.4, 46, 94, t); janela(8.6, 10.6, 62, 100, t);
    // letreiro Nexora em neon (parede esquerda)
    const n = noite();
    if (logoImg) { const [lx, ly] = iso(6.5, 0, 108); g.save(); g.translate(lx, ly); g.transform(1, 0.5, 0, 1, 0, 0); g.shadowColor = '#5aa8ff'; g.shadowBlur = 4 + n * 8; g.drawImage(logoImg, 0, 0, 34, 20); g.restore(); }
    // mural de cases (parede direita, acima da mesa)
    paredeD(g, 1.1, 3.9, 50, 84, '#b07a4a'); paredeD(g, 1.2, 3.8, 52, 82, '#d8a06a');
    [['#5fd3ff', 1.35, 70], ['#ff8a3d', 2.15, 72], ['#22c97a', 2.95, 69], ['#ffd54a', 1.55, 58], ['#ff6bd6', 2.4, 57], ['#a98cff', 3.2, 59]].forEach(([c, x, z]) => { paredeD(g, x, x + 0.55, z - 8, z, '#ffffff'); paredeD(g, x + 0.05, x + 0.5, z - 7, z - 2, c); px(g, ...iso(x + 0.27, 0, z + 1), '#e2453a'); });
    // relógio de parede
    { const [cx, cy] = iso(12.6, 0, 96); g.fillStyle = '#f4f2ff'; g.beginPath(); g.ellipse(cx, cy, 6, 7, 0, 0, 7); g.fill(); g.fillStyle = '#1b1424'; const a = (clima.hora % 12) / 12 * Math.PI * 2; linha(g, cx, cy, cx + Math.sin(a) * 3, cy - Math.cos(a) * 3, '#1b1424'); const mm = ((clima.hora * 60) % 60) / 60 * Math.PI * 2; linha(g, cx, cy, cx + Math.sin(mm) * 5, cy - Math.cos(mm) * 5, '#e2453a'); }
    // porta para a rua (parede esquerda) com tapetinho
    paredeE(g, 7.05, 7.95, 0, 58, '#1b1424'); paredeE(g, 7.15, 7.85, 0, 54, '#5a3a2a'); paredeE(g, 7.2, 7.8, 30, 50, '#ffd88a'); px(g, ...iso(0, 7.75, 26), '#ffd54a', 2, 2);
    { const [x, y] = iso(0, 7.5, 66 + Math.sin(t * 3) * 1.5); g.fillStyle = '#ffd54a'; g.fillRect(x - 2, y - 6, 4, 5); g.fillRect(x - 1, y - 1, 2, 2); }
    if (clima.festa && clima.festa.natal) { const cores = ['#ff4d6d', '#ffd54a', '#22e58a', '#5fd3ff', '#ff6bd6']; for (let k = 0; k < (W + H) * 2; k++) { const u = k / 2, [x, y] = u < W ? iso(u + 0.25, 0, WH - 10 - Math.abs(Math.sin(u * 1.6)) * 4) : iso(0, u - W + 0.25, WH - 10 - Math.abs(Math.sin(u * 1.6)) * 4); g.fillStyle = '#2f6b3a'; g.fillRect(x, y - 1, 2, 1); g.fillStyle = Math.floor(t * 2 + k) % 3 ? cores[k % 5] : '#3a3566'; g.fillRect(x, y, 2, 2); }
      const [fx, fy] = iso(9.6, 0, 100); g.font = 'bold 9px "Pixelify Sans"'; g.letterSpacing = '0.2px'; g.save(); g.translate(fx, fy); g.transform(1, 0.5, 0, 1, 0, 0); g.fillStyle = '#ff4d6d'; g.fillText(clima.festa.ano ? `FELIZ ${clima.festa.novoAno}!` : 'FELIZ NATAL!', 0, 0); g.restore(); }
    // lagartixa na parede esquerda
    const [gx, gy] = iso(0, lag.y, lag.z); lagartixa(g, gx - 4, gy, lag.esp);
  }
  function chao() {
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) { const c = (x + y) % 2 ? '#8a5e3c' : '#93663f'; piso(g, x, y, c); }
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) { const [a, b] = [iso(x, y + 0.5), iso(x + 1, y + 0.5)]; linha(g, ...a, ...b, '#7c5434'); }
    // tapete com o símbolo
    piso(g, 0, 7.1, '#c2416b', 0.9, 0.8);
    piso(g, 4.5, 4.5, '#2a2a5e', 5, 4); piso(g, 4.8, 4.8, '#3c3a84', 4.4, 3.4); piso(g, 5.2, 5.2, '#2a2a5e', 3.6, 2.6);
    piso(g, 6.4, 5.7, '#5fd3ff', 0.7, 0.7); piso(g, 7.2, 6.1, '#a98cff', 0.7, 0.7);
    // garagem: piso de concreto até a porta
    piso(g, 11, 0, '#77808e', 3, 4); for (let x = 11; x <= 14; x++) linha(g, ...iso(x, 0), ...iso(x, 4), '#6a7280');
    for (let i = 0; i < 6; i++) piso(g, 11.2 + i * 0.5, 3.6, i % 2 ? '#ffd54a' : '#1b1424', 0.5, 0.25);
    // luz do sol entrando pela janela
    const n = noite(); if (n < 0.6 && clima.chuva < 0.5) { g.fillStyle = `rgba(255,236,170,${0.16 * (1 - n) * (1 - clima.nuvens * 0.6)})`; poly(g, [iso(4.6, 0.2), iso(6.3, 0.2), iso(7.3, 3.2), iso(5.6, 3.2)], g.fillStyle); poly(g, [iso(8.7, 1.1), iso(10.5, 1.1), iso(11.2, 3.4), iso(9.4, 3.4)], g.fillStyle); }
  }

  // ---------- móveis ----------
  const M = {
    escritorio(t) {
      caixa(g, 1, 0, 3, 0.9, 26, 0, '#6b4a8a'); caixa(g, 1.1, 0.05, 2.8, 0.8, 2, 26, '#8a6cb0');
      // dois monitores com código
      [1.4, 2.6].forEach((x, i) => { caixa(g, x, 0.15, 0.9, 0.12, 18, 30, '#1b1424'); const a = iso(x + 0.08, 0.27, 46), b = iso(x + 0.82, 0.27, 46); for (let k = 0; k < 6; k++) { const y = a[1] + 2 + k * 2; const w = 3 + ((k * 7 + Math.floor(t * (usando === 'escritorio' ? 8 : 1)) + i * 3) % 9); linha(g, a[0] + 2, y + (b[1] - a[1]) * 0.1, a[0] + 2 + w, y + (b[1] - a[1]) * 0.1 + w / 2, ['#5fd3ff', '#a98cff', '#22c97a', '#ffd54a'][(k + i) % 4]); } });
      caixa(g, 2.1, 0.5, 0.8, 0.25, 1, 27, '#2b2b3a'); // teclado
      px(g, ...iso(3.6, 0.4, 30), '#e2453a', 2, 3); // caneca
      // cadeira
      caixa(g, 2.15, 1.15, 0.7, 0.7, 14, 0, '#2b2b3a'); caixa(g, 2.15, 1.15, 0.7, 0.12, 22, 14, '#3a3a52');
    },
    licencas(t) {
      caixa(g, 6.05, 0.05, 1.9, 0.9, 74, 0, '#2a2d3e');
      for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) { const p = iso(6.2 + c * 0.28, 0.95, 8 + r * 9); const on = Math.sin(t * 3 + r * 1.3 + c * 2.1) > -0.2; px(g, p[0], p[1], ledVerde > 0 ? '#22e58a' : on ? (c % 3 ? '#3fc3ff' : '#22e58a') : '#1b1d2b', 2, 1); }
      const p = iso(7.5, 0.96, 62); g.fillStyle = '#ffd54a'; g.fillRect(p[0] - 2, p[1] - 3, 4, 4); g.fillStyle = '#1b1424'; g.fillRect(p[0] - 1, p[1] - 2, 2, 2);
    },
    estoque(t) {
      const n = caixas.estoque;
      caixa(g, 8, 0.05, 3, 0.9, 2, 0, '#5a5f73', { contorno: false });
      [0, 18, 36, 54].forEach((z) => caixa(g, 8, 0.05, 3, 0.9, 2, z, '#7c8296'));
      [[8, 0.05], [10.95, 0.05], [8, 0.9], [10.95, 0.9]].forEach(([x, y]) => caixa(g, x, y, 0.06, 0.06, 56, 0, '#4a4f63', { contorno: false }));
      const cores = ['#c9925a', '#b78048', '#d9a46a'];
      let k = 0; [2, 20, 38].forEach((z, r) => { for (let i = 0; i < 4; i++, k++) { if (k / 12 > n) continue; caixa(g, 8.15 + i * 0.7, 0.2, 0.55, 0.6, 12, z, cores[(i + r) % 3]); } });
    },
    gsi(t) {
      // porta de garagem aberta (parede direita) e o caminhão
      paredeD(g, 11.2, 13.9, 0, 76, '#1b1d2b'); paredeD(g, 11.2, 13.9, 70, 80, '#9aa3ad');
      for (let z = 72; z < 80; z += 3) linha(g, ...iso(11.2, 0, z), ...iso(13.9, 0, z), '#7d8592');
      // motor ligado: a carroceria balança de leve (1 px), as rodas ficam no chão e giram quando anda
      const ligado = usando === 'gsi' || caminhaoT > 0, b = ligado && Math.sin(t * 22) > 0.2 ? 1 : 0, d = caminhaoT > 0 ? Math.sin(Math.min(1, caminhaoT) * Math.PI) * 0.3 : 0, giro = -d * 40;
      // rodas do lado esquerdo (escondido) vão antes da carroceria
      [[1.2], [3.0]].forEach(([y]) => { const p = iso(11.25, y - d, 4); g.fillStyle = '#0e0b1c'; g.fillRect(p[0] - 3, p[1] - 2, 6, 5); });
      caixa(g, 11.2, 0.8 - d, 2.6, 1.7, 30, 6 + b, '#f4f1ea'); // baú
      caixa(g, 11.2, 0.8 - d, 2.6, 1.7, 5, 30 + b, '#ffb020', { contorno: false });
      caixa(g, 11.3, 2.5 - d, 2.4, 0.9, 20, 6 + b, '#ffb020'); // cabine
      caixa(g, 11.4, 3.15 - d, 2.2, 0.25, 9, 15 + b, '#9fd8ff');
      caixa(g, 11.35, 3.38 - d, 2.3, 0.08, 4, 5 + b, '#3a3f52', { contorno: false }); // para-choque
      // rodas do lado visível, por cima da carroceria
      roda(g, 13.82, 1.2 - d, 5, giro); roda(g, 13.82, 3.0 - d, 5, giro);
      // fumaça do escapamento com o motor ligado
      if (ligado) for (let k = 0; k < 3; k++) { const f = (t * 1.6 + k / 3) % 1, p = iso(13.9, 0.75 - d - f * 0.6, 8 + f * 18); g.fillStyle = `rgba(200,200,215,${0.55 * (1 - f)})`; g.fillRect(p[0] - 1 - f * 2, p[1] - 1 - f * 2, 3 + f * 4, 3 + f * 4); }
      const f1 = iso(11.7, 3.42 - d, 10 + b), f2 = iso(13.3, 3.42 - d, 10 + b); const fc = noite() > 0.3 || usando === 'gsi' ? '#fff6c8' : '#d9d2c4'; g.fillStyle = fc; g.fillRect(f1[0] - 1, f1[1] - 1, 3, 2); g.fillRect(f2[0] - 1, f2[1] - 1, 3, 2);
      const tx = iso(12.5, 0.8 - d, 26 + b); g.font = 'bold 9px "Pixelify Sans"'; g.fillStyle = '#ffb020'; g.save(); g.translate(tx[0] - 16, tx[1] - 2); g.transform(1, 0.5, 0, 1, 0, 0); g.fillText('GSI', 0, 0); g.restore();
    },
    radio(t) {
      caixa(g, 0.05, 1.05, 0.9, 1.9, 24, 0, '#5a3a2a'); caixa(g, 0.05, 1.05, 0.9, 1.9, 2, 24, '#7a5238');
      paredeE(g, 1.3, 2.7, 60, 70, '#1b1424'); { const on = usando === 'radio' || Math.sin(t * 2) > 0; const [x, y] = iso(0, 2.6, 69); g.save(); g.translate(x, y); g.transform(1, -0.5, 0, 1, 0, 0); g.font = 'bold 8px "Pixelify Sans"'; g.fillStyle = on ? '#ff5a3d' : '#5a2a20'; g.shadowColor = '#ff5a3d'; g.shadowBlur = on ? 6 : 0; g.textBaseline = 'top'; g.fillText('ON AIR', 2, 0); g.restore(); }
      // mic com braço e mesa de som
      const b = iso(0.5, 1.6, 26); linha(g, b[0], b[1], b[0] + 6, b[1] - 14, '#9aa3ad'); linha(g, b[0] + 6, b[1] - 14, b[0] + 12, b[1] - 10, '#9aa3ad'); g.fillStyle = '#2b2b3a'; g.fillRect(b[0] + 11, b[1] - 13, 4, 6);
      for (let i = 0; i < 6; i++) { const p = iso(0.3, 2.1 + i * 0.12, 27); const h = usando === 'radio' ? 1 + Math.floor(Math.abs(Math.sin(t * 9 + i)) * 5) : 1; g.fillStyle = i > 3 ? '#ff5a3d' : '#22e58a'; g.fillRect(p[0], p[1] - h, 1, h); }
      caixa(g, 0.1, 2.7, 0.5, 0.25, 14, 26, '#2b2b3a'); // caixa de som
    },
    agenda(t) {
      // cenário com telão
      paredeE(g, 4.1, 6.9, 30, 92, '#2a2350'); paredeE(g, 4.3, 6.7, 40, 84, '#0d0a24');
      const lin = ['06:30 BOM DIA', '12:00 JORNAL', '14:00 ENTREVISTA', '16:30 COMERCIAL'];
      { const [x, y] = iso(0, 6.6, 82); g.save(); g.translate(x, y); g.transform(1, -0.5, 0, 1, 0, 0); g.font = '7px "Pixelify Sans"'; g.textBaseline = 'top'; lin.forEach((l, i) => { g.fillStyle = i === 1 ? '#ff4d6d' : '#cfc8ff'; g.fillText(l, 3, 3 + i * 9); }); g.restore(); }
      const on = Math.sin(t * 3) > -0.2 || usando === 'agenda'; paredeE(g, 4.2, 5, 94, 100, on ? '#ff2244' : '#4a1a22');
      caixa(g, 0.1, 4.3, 0.85, 2.4, 22, 0, '#5b4b9a'); caixa(g, 0.1, 4.3, 0.85, 2.4, 3, 22, '#7d6cc0');
      px(g, ...iso(0.6, 4.6, 26), '#ffffff', 2, 2);
    },
    tripe(t) {
      const b = iso(3.5, 5.5, 0), top = iso(3.5, 5.5, 26);
      linha(g, b[0] - 5, b[1], top[0], top[1], '#2b2b3a'); linha(g, b[0] + 5, b[1], top[0], top[1], '#2b2b3a'); linha(g, b[0], b[1] + 3, top[0], top[1], '#2b2b3a');
      caixa(g, 3.25, 5.3, 0.5, 0.45, 9, 26, '#2b2b3a'); const l = iso(3.25, 5.55, 31); g.fillStyle = '#3fc3ff'; g.fillRect(l[0] - 2, l[1] - 1, 2, 2);
      const r = iso(3.6, 5.3, 36); g.fillStyle = usando === 'agenda' || Math.sin(t * 4) > 0 ? '#ff2244' : '#4a1a22'; g.fillRect(r[0], r[1], 2, 2);
    },
    studio(t) {
      paredeE(g, 8.2, 9.9, 36, 86, '#cfd6e4'); paredeE(g, 8.35, 9.75, 40, 82, '#a9c8ec'); paredeE(g, 8.5, 8.8, 44, 78, 'rgba(255,255,255,.35)');
      // poste de barbeiro girando
      { const x0 = 10.25; for (let z = 40; z < 80; z++) { const s = Math.floor(z + polo * 10) % 8 < 4; const p = iso(0, x0, z); px(g, p[0], p[1], s ? '#ff2bd6' : '#ffffff', 3, 1); } paredeE(g, 10.1, 10.45, 80, 84, '#d0d4de'); paredeE(g, 10.1, 10.45, 36, 40, '#d0d4de'); }
      // cadeira de barbeiro
      caixa(g, 0.3, 8.4, 0.6, 0.6, 6, 0, '#c0c4d0'); caixa(g, 0.15, 8.15, 0.85, 0.9, 6, 12, '#7a1f5c'); caixa(g, 0.15, 8.15, 0.2, 0.9, 20, 18, '#7a1f5c'); caixa(g, 0.15, 8.1, 0.85, 0.12, 6, 18, '#5a1846'); caixa(g, 0.15, 8.95, 0.85, 0.12, 6, 18, '#5a1846');
      caixa(g, 0.1, 9.25, 0.8, 0.7, 20, 0, '#3a2d4a'); px(g, ...iso(0.5, 9.5, 22), '#ff2bd6', 3, 1); // bancada
    },
    refeitorio(t) {
      caixa(g, 6, 10.05, 4, 0.9, 26, 0, '#2f8a5c'); caixa(g, 6, 10.05, 4, 0.9, 3, 26, '#e8e6f2');
      ['#ff8a3d', '#22c97a', '#ffd54a', '#ff4d6d', '#3fc3ff'].forEach((c, i) => { const p = iso(6.4 + i * 0.75, 10.4, 30); g.fillStyle = '#ffffff'; g.fillRect(p[0] - 3, p[1] - 1, 7, 3); g.fillStyle = c; g.fillRect(p[0] - 2, p[1] - 2, 5, 2); });
      // totem do crachá com impressora
      caixa(g, 9.5, 9.2, 0.45, 0.4, 0, 0, '#1b1424', { contorno: false });
      const vap = Math.floor(t * 3) % 3; [6.8, 8.2].forEach((x, i) => px(g, ...iso(x, 10.4, 36 + ((vap + i) % 3) * 3), 'rgba(255,255,255,.6)', 1, 2));
      if (usando === 'refeitorio') { const p = iso(8.5, 9.6, 30); g.fillStyle = '#f4f1e8'; g.fillRect(p[0], p[1] - Math.min(10, tUso * 12), 5, Math.min(10, tUso * 12)); }
    },
    arcade(t) {
      caixa(g, 13.1, 6.05, 0.85, 0.9, 52, 0, '#2a1d5a'); caixa(g, 13.1, 6.05, 0.2, 0.9, 10, 30, '#8a6cff');
      const s = iso(13.12, 6.5, 46); for (let i = 0; i < 4; i++) px(g, s[0] - 6 + i * 3, s[1] - 2 + ((Math.floor(t * 4) + i) % 3), ['#22e58a', '#ffd54a', '#ff4d6d', '#3fc3ff'][i], 2, 2);
      paredeE(g, 6.1, 6.9, 54, 60, Math.sin(t * 5) > 0 ? '#ff2bd6' : '#8a6cff', 13.1);
    },
    farol(t) {
      caixa(g, 13.4, 10.4, 0.2, 0.2, 26, 0, '#6a7280', { contorno: false });
      caixa(g, 13.15, 10.2, 0.7, 0.6, 14, 26, '#25b35a');
      const p = iso(13.85, 10.25, 34); g.fillStyle = '#e2453a'; g.fillRect(p[0], p[1] - (bandeira > 0 ? 10 : 4), 2, bandeira > 0 ? 10 : 4); g.fillRect(p[0], p[1] - (bandeira > 0 ? 10 : 4), 4, 3);
      const q = iso(13.5, 10.5, 50 + Math.sin(t * 2) * 2); g.fillStyle = '#25d366'; g.fillRect(q[0] - 4, q[1] - 4, 8, 7); g.fillStyle = '#ffffff'; g.fillRect(q[0] - 2, q[1] - 2, 4, 1); g.fillRect(q[0] - 2, q[1], 3, 1);
    },
    cafe(t) {
      caixa(g, 5.05, 0.05, 0.9, 0.9, 24, 0, '#d9d2c4'); caixa(g, 5.2, 0.2, 0.5, 0.45, 16, 24, '#2b2b3a'); px(g, ...iso(5.45, 0.66, 30), '#e2453a', 1, 1);
      if (cafeVapor > 0 || Math.sin(t) > 0.6) { const p = iso(5.45, 0.55, 42); for (let i = 0; i < 3; i++) px(g, p[0] + Math.round(Math.sin(t * 3 + i) * 1), p[1] - i * 3 - ((t * 6) % 3), 'rgba(255,255,255,.7)', 1, 2); }
    },
    papagaio(t) {
      caixa(g, 4.4, 0.3, 0.2, 0.2, 40, 0, '#7a5238', { contorno: false }); caixa(g, 4.1, 0.35, 0.8, 0.1, 2, 40, '#7a5238', { contorno: false });
      const p = iso(4.5, 0.4, 41); papagaio(g, p[0] - 3, p[1] - 10, { quadro: papQ > 0 ? Math.floor(t * 10) % 2 : Math.floor(t * 1.2) % 2 });
    },
    planta1(t) { if (!(clima.festa && clima.festa.natal)) return vaso(0, 0, t);
      caixa(g, 0.3, 0.3, 0.4, 0.4, 8, 0, '#8a5a38'); const b = iso(0.5, 0.5, 8), cores = ['#ff4d6d', '#ffd54a', '#5fd3ff', '#ff6bd6'];
      [[22, 0], [17, 12], [12, 24], [7, 34]].forEach(([w, dz], i) => { poly(g, [[b[0], b[1] - dz - 20], [b[0] + w, b[1] - dz], [b[0] - w, b[1] - dz]], i % 2 ? '#2f9a3e' : '#24803a'); });
      for (let k = 0; k < 14; k++) { const yy = b[1] - 4 - k * 3.6, ww = 20 - k * 1.3, xx = b[0] + Math.sin(k * 2.3) * ww * 0.8; g.fillStyle = Math.floor(t * 3 + k) % 4 ? cores[k % 4] : '#ffffff'; g.fillRect(Math.round(xx), Math.round(yy), 2, 2); }
      g.fillStyle = '#ffd54a'; const st = [b[0], b[1] - 58]; [[0, -3], [-3, 0], [3, 0], [0, 3], [0, 0], [-1, -1], [1, 1], [1, -1], [-1, 1]].forEach(([dx, dy]) => g.fillRect(st[0] + dx, st[1] + dy, 1, 1));
      [[-12, 6, '#ff4d6d'], [9, 5, '#5fd3ff']].forEach(([dx, dy, c]) => { g.fillStyle = c; g.fillRect(b[0] + dx, b[1] + dy - 8, 7, 6); g.fillStyle = '#ffd54a'; g.fillRect(b[0] + dx + 3, b[1] + dy - 8, 1, 6); }); }, planta2(t) { vaso(13, 11, t); },
    aquario(t) {
      caixa(g, 0.05, 11.05, 1.9, 0.9, 16, 0, '#3a2d4a');
      caixa(g, 0.15, 11.15, 1.7, 0.7, 22, 16, '#2f86c9', { topo: '#7fd0ff', dir: '#2775b0' });
      const a = iso(0.15, 11.85, 16), b = iso(1.85, 11.85, 16);
      peixes.forEach((f) => { const x = a[0] + (b[0] - a[0]) * f.x, y = a[1] + (b[1] - a[1]) * f.x - 6 - f.y * 12; peixe(g, x, y, f.cor, f.v < 0); });
      bolhas.forEach((o) => px(g, a[0] + (b[0] - a[0]) * o.x, a[1] + (b[1] - a[1]) * o.x - o.z, 'rgba(255,255,255,.8)'));
      for (let i = 0; i < 5; i++) { const x = a[0] + (b[0] - a[0]) * (0.15 + i * 0.18), y = a[1] + (b[1] - a[1]) * (0.15 + i * 0.18) - 2; linha(g, x, y, x + Math.sin(t * 2 + i) * 2, y - 6, '#2fb14a'); }
    },
    sofa(t) { caixa(g, 3, 10.1, 2, 0.85, 10, 0, '#c2416b'); caixa(g, 3, 10.75, 2, 0.25, 22, 0, '#a3345a'); caixa(g, 3, 10.1, 0.25, 0.85, 16, 0, '#a3345a'); caixa(g, 4.75, 10.1, 0.25, 0.85, 16, 0, '#a3345a'); caixa(g, 3.4, 10.25, 0.5, 0.4, 6, 10, '#ffd54a'); },
    luminaria(t) { caixa(g, 13.35, 8.35, 0.3, 0.3, 3, 0, '#2b2b3a'); caixa(g, 13.47, 8.47, 0.06, 0.06, 40, 3, '#2b2b3a', { contorno: false }); caixa(g, 13.2, 8.2, 0.6, 0.6, 10, 40, '#ffe6a8', { contorno: true }); },
    caminha(t) { caixa(g, 11.1, 7.1, 0.85, 0.85, 4, 0, '#3fc3ff'); caixa(g, 11.25, 7.25, 0.55, 0.55, 2, 2, '#ffe6a8', { contorno: false }); },
  };
  function vaso(x, y, t) { caixa(g, x + 0.2, y + 0.2, 0.6, 0.6, 12, 0, '#c56f3a'); const p = iso(x + 0.5, y + 0.5, 14); const s = Math.round(Math.sin(t * 1.4 + x) * 1); [[0, -18], [-6, -12], [6, -12], [-4, -6], [4, -6], [0, -10]].forEach(([dx, dy], i) => { g.fillStyle = i % 2 ? '#2fb14a' : '#1f8a36'; g.fillRect(p[0] + dx + (dy < -10 ? s : 0) - 3, p[1] + dy, 6, 6); }); }

  // ---------- laço ----------
  let ult = performance.now(), tempo = 0, aoChegar = () => {}, aoClique = () => {}, aoSegredo = () => {}, aoFala = () => {}, aoPasso = () => {};
  // móveis do catálogo: pequenos objetos que contam a história de um sistema
  function movel(id, x, y, t) {
    const [cx, cy] = iso(x + 0.5, y + 0.5); sombra(g, cx, cy, 9, 4, 0.22);
    const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(cx + a, cy + b, w, h); };
    if (id === 'prateleira') { caixa(g, x + 0.15, y + 0.3, 0.7, 0.4, 30, 0, '#9a6a3c'); [6, 16, 26].forEach((z, k) => { for (let i = 0; i < 3; i++) { const p = iso(x + 0.3 + i * 0.2, y + 0.7, z + 2); g.fillStyle = ['#c9925a', '#22b8e6', '#ffd54a'][(i + k) % 3]; g.fillRect(p[0] - 2, p[1] - 5, 5, 5); } }); }
    if (id === 'bandeja') { caixa(g, x + 0.25, y + 0.25, 0.5, 0.5, 12, 0, '#5b6472'); R(-8, -16, 16, 3, '#9aa3ad'); R(-6, -19, 4, 3, '#ff8a3d'); R(0, -19, 5, 3, '#22c97a'); R(-2, -21, 3, 2, '#f4f1ea'); }
    if (id === 'claquete') { caixa(g, x + 0.3, y + 0.3, 0.4, 0.4, 10, 0, '#3a3f52'); R(-7, -24, 14, 10, '#1b1424'); R(-6, -23, 12, 8, '#f4f1ea'); for (let k = 0; k < 4; k++) R(-7 + k * 4, -28, 2, 4, k % 2 ? '#f4f1ea' : '#1b1424'); }
    if (id === 'radinho') { caixa(g, x + 0.3, y + 0.3, 0.4, 0.4, 8, 0, '#5a3a2a'); R(-7, -20, 14, 10, '#1b1424'); R(-6, -19, 12, 8, '#ff8a3d'); R(-5, -18, 5, 6, '#1b1424'); R(1, -18, 4, 2, '#ffd29e'); R(5, -26, 1, 7, '#9aa3ad'); if (!window.SEDE_CALMO && Math.floor(t * 2) % 2) R(8, -24, 2, 2, '#5fd3ff'); }
    if (id === 'cadeira') { R(-1, -8, 3, 8, '#9aa3ad'); R(-6, -2, 13, 2, '#5b6472'); R(-7, -16, 14, 8, '#1b1424'); R(-6, -15, 12, 6, '#c2416b'); R(-6, -26, 4, 12, '#1b1424'); R(-5, -25, 2, 10, '#c2416b'); }
    if (id === 'marmita') { caixa(g, x + 0.2, y + 0.25, 0.6, 0.5, 14, 0, '#2f86c9'); R(-6, -18, 12, 3, '#ffb020'); const l = iso(x + 0.8, y + 0.4, 10); g.save(); g.translate(l[0], l[1]); g.transform(1, -0.5, 0, 1, 0, 0); g.fillStyle = '#ffffff'; g.font = 'bold 5px "Pixelify Sans"'; g.fillText('GSI', 0, 0); g.restore(); }
    if (id === 'carimbo') { for (let k = 0; k < 6; k++) { R(-7 + (k % 2), -4 - k * 3, 14, 3, '#1b1424'); R(-6 + (k % 2), -3 - k * 3, 12, 2, k % 2 ? '#f4f1e8' : '#e4ddc8'); } R(2, -24, 6, 4, '#c2416b'); R(4, -27, 2, 3, '#5a3a2a'); }
    if (id === 'chamados') { caixa(g, x + 0.3, y + 0.3, 0.4, 0.4, 8, 0, '#3a3f52'); R(-9, -26, 18, 14, '#1b1424'); R(-8, -25, 16, 12, '#2f86c9'); R(-6, -23, 8, 2, '#ffffff'); R(-6, -19, 12, 1, '#9fd8ff'); R(-6, -17, 10, 1, '#9fd8ff'); R(4, -23, 3, 3, Math.floor(t * 2) % 2 ? '#22e58a' : '#ffd54a'); }
    if (id === 'diploma') { R(-1, -14, 2, 14, '#5a3a2a'); R(-8, -26, 16, 12, '#c9925a'); R(-7, -25, 14, 10, '#fffef6'); R(-5, -23, 10, 1, '#2f5fa8'); R(-5, -20, 8, 1, '#5b6472'); R(2, -18, 3, 3, '#e2453a'); }
    if (id === 'vara') { linha(g, cx - 4, cy, cx + 8, cy - 30, '#8a5a38'); linha(g, cx + 8, cy - 30, cx + 10, cy - 12, '#cfd3e0'); R(9, -12, 3, 2, '#ff4d6d'); caixa(g, x + 0.3, y + 0.4, 0.4, 0.3, 6, 0, '#2f86c9'); }
    if (id === 'trofeu') { R(-5, -4, 10, 4, '#5a3a2a'); R(-2, -10, 4, 6, '#d9b23a'); R(-7, -20, 14, 10, '#ffd54a'); R(-5, -18, 10, 6, '#ffef9a'); R(-9, -19, 2, 6, '#d9b23a'); R(7, -19, 2, 6, '#d9b23a'); if (!window.SEDE_CALMO) { const a = t * 3; R(Math.round(Math.cos(a) * 10), -24 + Math.round(Math.sin(a) * 3), 2, 2, '#fff3b0'); } }
    if (id === 'cartao') { caixa(g, x + 0.25, y + 0.3, 0.5, 0.4, 10, 0, '#2a2360'); R(-8, -17, 16, 7, '#1b1424'); R(-7, -16, 14, 5, '#ffd54a'); R(-5, -15, 6, 1, '#1b1424'); R(-5, -13, 4, 1, '#1b1424'); R(3, -15, 3, 3, '#1b1424'); }
  }
  function anda(ent, dt, vel) {
    if (!ent.rota.length) return false;
    const [tx, ty] = ent.rota[0]; const dx = tx - ent.px, dy = ty - ent.py, d = Math.hypot(dx, dy), p = vel * dt;
    if (dx || dy) { if (ent === eu) eu.dir = dirDe(Math.sign(Math.round(dx * 10)), Math.sign(Math.round(dy * 10))); else ent.esp = dx < 0 || dy > 0 ? (dx < 0 ? true : false) : false; }
    if (d <= p) { ent.px = tx; ent.py = ty; ent.x = tx; ent.y = ty; ent.rota.shift(); if (ent === eu) aoPasso(); return true; }
    ent.px += (dx / d) * p; ent.py += (dy / d) * p; ent.tq += dt; if (ent.tq > 0.14) { ent.tq = 0; ent.quadro = ent.quadro === 1 ? 2 : 1; } return true;
  }
  function atualiza(dt) {
    tempo += dt;
    // Heitor
    const movendo = anda(eu, dt, 4.2);
    if (!movendo) { eu.quadro = 0; eu.parado += dt; if (eu.alvo) { const a = eu.alvo; eu.alvo = null; if (a === 'porta') { eu.dir = 'nw'; op.aoPorta(); } else { const e = ESTACOES.find((s) => s.id === a); if (e) eu.dir = e.dir; aoChegar(a); } } } else eu.parado = 0;
    if (eu.tAcao > 0) { eu.tAcao -= dt; if (eu.tAcao <= 0) eu.acao = null; }
    if (usando) { tUso += dt; if (tUso > 3) usando = null; }
    if (caminhaoT > 0) caminhaoT -= dt * 0.6; if (ledVerde > 0) ledVerde -= dt; if (bandeira > 0) bandeira -= dt; if (cafeVapor > 0) cafeVapor -= dt; if (papQ > 0) papQ -= dt;
    polo += dt * (usando === 'studio' ? 3 : 0.6);
    // cachorro caramelo segue o Heitor
    cao.t -= dt;
    if (!anda(cao, dt, 4.6)) {
      cao.quadro = 0; const dist = Math.hypot(cao.x - eu.x, cao.y - eu.y);
      if (dist > 2.6 && cao.t < 0) { const viz = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]].map(([a, b]) => [eu.x + a, eu.y + b]).filter(([a, b]) => livre(a, b) && !(a === eu.x && b === eu.y)); viz.sort((p, q) => Math.hypot(p[0] - cao.x, p[1] - cao.y) - Math.hypot(q[0] - cao.x, q[1] - cao.y)); if (viz[0]) { const r = caminho([cao.x, cao.y], viz[0]); if (r) cao.rota = r; } cao.t = 0.6; cao.estado = 'anda'; }
      else if (eu.parado > 6 && cao.estado !== 'deita') { cao.estado = 'deita'; }
      if (cao.estado === 'deita' && eu.parado < 1) cao.estado = 'anda';
    } else cao.estado = 'anda';
    // gato vagueia e dorme
    gatoS.t -= dt;
    if (!anda(gatoS, dt, 2.2)) {
      gatoS.quadro = 0;
      if (gatoS.t < 0) {
        if (gatoS.estado === 'dorme' || Math.random() < 0.6) { gatoS.estado = 'anda'; let alvo; for (let i = 0; i < 20 && !alvo; i++) { const a = [(Math.random() * W) | 0, (Math.random() * H) | 0]; if (livre(...a)) alvo = a; } const r = alvo && caminho([gatoS.x, gatoS.y], alvo); if (r) gatoS.rota = r; gatoS.t = 3 + Math.random() * 4; }
        else { gatoS.estado = 'dorme'; gatoS.t = 8 + Math.random() * 8; }
      }
    }
    [cao, gatoS].forEach((b) => { if (b.coracao > 0) b.coracao -= dt; });
    // aquário, janela, lagartixa
    peixes.forEach((f) => { f.x += f.v * dt * 0.4; if (f.x > 0.92 || f.x < 0.08) f.v *= -1; f.y += Math.sin(tempo + f.v * 10) * dt * 0.05; });
    if (Math.random() < dt * 2) bolhas.push({ x: 0.2 + Math.random() * 0.6, z: 6 }); bolhas.forEach((o) => (o.z += dt * 10)); while (bolhas.length && bolhas[0].z > 22) bolhas.shift();
    nuvensC.forEach((c) => (c.x += c.v * dt)); passaros.forEach((b) => (b.x += b.v * dt));
    chuva.forEach((c) => { c.y += c.v * dt * 1.4; c.x -= dt * 0.05; if (c.y > 1) { c.y = 0; c.x = Math.random(); } });
    if (clima.trovoada) { tRaio -= dt; if (tRaio < 0) { tRaio = 6 + Math.random() * 10; flash = window.SEDE_CALMO ? 0 : 1; op.trovao && op.trovao(); } } if (flash > 0) flash = Math.max(0, flash - dt * 2.5);
    if (Math.abs(lag.y - lag.alvoY) < 0.05) { if (Math.random() < dt * 0.15) { lag.alvoY = 1 + Math.random() * 10; lag.z = 20 + Math.random() * 60; } } else { const s = Math.sign(lag.alvoY - lag.y); lag.y += s * dt * 1.2; lag.esp = s > 0; }
    notas.forEach((n) => { n.z += dt * 18; n.v -= dt; }); while (notas.length && notas[0].v < 0) notas.shift();
    if (usando === 'radio' && Math.random() < dt * 3) notas.push({ x: 1.2 + Math.random() * 0.5, y: 1.6 + Math.random(), z: 30, v: 1.4, c: ['#5fd3ff', '#ffd54a', '#ff6bd6'][(Math.random() * 3) | 0] });
  }
  function desenha() {
    const t = tempo; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, canvas.width, canvas.height); g.setTransform(1, 0, 0, 1, -Math.round(cam.x), -Math.round(cam.y));
    paredes(t); chao();
    // entidades ordenadas pela profundidade
    const ents = [];
    [...ESTACOES, ...DECOR].forEach((e) => { const [x, y, w, d] = e.fp; if (M[e.id]) ents.push({ p: x + w + y + d - 1, f: () => M[e.id](t) }); });
    if (M.tripe) {} // já incluído no DECOR
    const movs = atualizaMoveis(); movs.forEach((m) => ents.push({ p: m.u[0] + m.u[1] + 1, f: () => movel(m.id, m.u[0], m.u[1], t) }));
    ents.push({ p: eu.px + eu.py + 1.05, f: () => { const [cx, cy] = iso(eu.px + 0.5, eu.py + 0.5); heitor(g, cx, cy + 2, { dir: eu.dir, quadro: eu.quadro, acao: eu.acao || (Math.floor(t * 0.7) % 7 === 0 && Math.sin(t * 9) > 0.7 ? 'piscar' : null), t, gorro: !!(clima.festa && clima.festa.natal) }); } });
    ents.push({ p: cao.px + cao.py + 1.02, f: () => { const [cx, cy] = iso(cao.px + 0.5, cao.py + 0.5); cachorro(g, cx, cy + 1, { esp: cao.esp, quadro: cao.rota.length ? Math.floor(t * 8) % 2 : 0, deitado: cao.estado === 'deita', abana: Math.floor(t * (Math.hypot(cao.x - eu.x, cao.y - eu.y) < 3 ? 10 : 2)) % 2 }); if (cao.coracao > 0) coracao(cx, cy - 18 - (1 - cao.coracao) * 8); } });
    if (op.adotado && op.adotado()) ents.push({ p: 7 + 9 + 1, f: () => { const [cx, cy] = iso(7.5, 9.5); gato(g, cx, cy + 1, { dorme: Math.floor(t / 7) % 2 === 0, t, cores: { o: '#6b6f80', O: '#4a4f63', w: '#d9dde6', e: '#ffd54a' } }); } });
    if (antesId) { const e = ESTACOES.find((q) => q.id === antesId); if (e) { const [ux, uy] = e.u; ents.push({ p: ux + uy + 1.2, f: () => { const pilhas = [[-0.9, -0.2], [0.6, 0.3], [-0.3, 0.8], [0.9, -0.6], [0.1, -0.9], [-1.1, 0.7]]; pilhas.forEach(([dx, dy], k) => { const [cx, cy] = iso(ux + 0.5 + dx, uy + 0.5 + dy); const n = 6 + (k % 3) * 2; for (let j = 0; j < n; j++) { const o = Math.round(Math.sin(j * 1.7 + k) * 2); g.fillStyle = '#1b1424'; g.fillRect(cx - 9 + o, cy - 4 - j * 3, 18, 4); g.fillStyle = j % 2 ? '#f4f1e8' : '#e4ddc8'; g.fillRect(cx - 8 + o, cy - 3 - j * 3, 16, 2); } g.fillStyle = ['#ff4d6d', '#ffd54a', '#5fd3ff', '#ff8a3d', '#22e58a', '#ff6bd6'][k]; g.fillRect(cx - 4, cy - 9 - n * 3, 8, 7); }); for (let k = 0; k < 5; k++) { const [bx, by] = iso(ux + 0.5 + Math.sin(k * 2.4) * 1.3, uy + 0.5 + Math.cos(k * 1.9) * 1.3); g.fillStyle = '#1b1424'; g.fillRect(bx - 3, by - 3, 6, 5); g.fillStyle = '#e4ddc8'; g.fillRect(bx - 2, by - 2, 4, 3); } const fv = (t * 0.7) % 1, [vx, vy] = iso(ux + 0.5 - 1.5 + fv * 3, uy + 0.5, 30 + Math.sin(t * 5) * 8); g.fillStyle = '#f4f1e8'; g.fillRect(vx - 4, vy - 2, 8, 5);
      const [mx, my] = iso(ux + 0.5, uy + 0.5, 40); const b = Math.round(Math.sin(t * 4) * 2); g.fillStyle = '#1b1424'; g.fillRect(mx - 22, my - 12 + b, 44, 15); g.fillStyle = '#ff4d6d'; g.fillRect(mx - 21, my - 11 + b, 42, 13); g.font = 'bold 10px "Pixelify Sans"'; g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.fillText('#REF!', mx, my - 1 + b); g.textAlign = 'left'; } }); } }
    ents.push({ p: gatoS.px + gatoS.py + 1.01, f: () => { const [cx, cy] = iso(gatoS.px + 0.5, gatoS.py + 0.5); gato(g, cx, cy + 1, { esp: gatoS.esp, quadro: gatoS.rota.length ? Math.floor(t * 8) % 2 : 0, dorme: gatoS.estado === 'dorme' && !gatoS.rota.length, t }); if (gatoS.coracao > 0) coracao(cx, cy - 14 - (1 - gatoS.coracao) * 8); } });
    ents.sort((a, b) => a.p - b.p).forEach((e) => e.f());
    notas.forEach((n) => { const p = iso(n.x, n.y, n.z); g.fillStyle = n.c; g.fillRect(p[0], p[1], 2, 2); g.fillRect(p[0] + 1, p[1] - 4, 1, 4); g.fillRect(p[0] + 1, p[1] - 4, 2, 1); });
    // luz: noite e chuva
    const n = noite(), cinza = Math.min(0.5, clima.chuva * 0.5 + Math.max(0, clima.nuvens - 0.7) * 0.4);
    if (n > 0 || cinza > 0) {
      if (cinza > 0) { g.fillStyle = `rgba(14,16,52,${cinza * 0.35})`; g.fillRect(Math.round(cam.x), Math.round(cam.y), cam.vw, cam.vh); }
      if (n > 0) { const luz = (x, y, z, r, cor, forca = 1) => { const [cx, cy] = iso(x, y, z); return { x: cx, y: cy, r, cor, forca }; };
        iluminar(g, cam, n * 0.6, [luz(13.5, 8.5, 34, 70, '255,207,122'), luz(2.5, 0.8, 30, 46, '95,168,255', 0.8), luz(7, 6, 60, 110, '255,214,150', 0.75), luz(0.6, 5.5, 40, 44, '169,140,255', 0.7), luz(9.5, 0.8, 30, 40, '95,211,255', 0.6), luz(12.5, 2, 30, 46, '255,190,90', 0.6), luz(1, 11.4, 14, 40, '95,211,255', 0.7), luz(eu.px + 0.5, eu.py + 0.5, 16, 30, '200,220,255', 0.5)]); }
    }
    if (antesId) { g.fillStyle = 'rgba(60,60,70,.28)'; g.fillRect(Math.round(cam.x), Math.round(cam.y), cam.vw, cam.vh); }
    // etiquetas (viram HTML nítido)
    hits.length = 0; ROTULOS.lista = [];
    ESTACOES.forEach((e) => {
      const [x, y, z] = e.tag, [cx, cy] = iso(x, y, z), nome = op.nome(e.id), sel = selecionada === e.id || hover === e.id;
      const visto = op.visto(e.id);
      const r = etiqueta(g, (visto ? '✓ ' : '') + nome, cx, cy - 12, { cor: sel ? '#0b0820' : '#f4f2ff', fundo: sel ? op.cor(e.id) : 'rgba(14,11,34,.82)', borda: op.cor(e.id) });
      hits.push({ id: e.id, tipo: 'estacao', ...r });
      const [x0, y0, w, d] = e.fp; const a = iso(x0, y0 + d), b = iso(x0 + w, y0), top = iso(x0 + w / 2, y0 + d / 2, z);
      hits.push({ id: e.id, tipo: 'estacao', x0: a[0], x1: b[0], y0: top[1], y1: iso(x0 + w, y0 + d)[1] });
    });
    { const [cx, cy] = iso(0, 7.5, 74); const r = etiqueta(g, op.nome('porta'), cx, cy - 12, { cor: '#1b1424', fundo: '#ffd54a' }); hits.push({ id: 'porta', tipo: 'estacao', ...r }); const a = iso(0, 7, 58), b = iso(0, 8, 0); hits.push({ id: 'porta', tipo: 'estacao', x0: Math.min(a[0], b[0]) - 4, x1: Math.max(a[0], b[0]) + 4, y0: a[1], y1: b[1] }); }
    { const a = iso(1.1, 0, 84), b = iso(3.9, 0, 50); const r = etiqueta(g, op.nome('mural'), (a[0] + b[0]) / 2, a[1] - 14, { borda: '#ffd54a' }); hits.push({ id: 'mural', tipo: 'bicho', ...r }); hits.push({ id: 'mural', tipo: 'bicho', x0: a[0], x1: b[0], y0: a[1], y1: b[1] }); }
    // bichos e segredos clicáveis
    const add = (id, x, y, z, r) => { const [cx, cy] = iso(x, y, z); hits.push({ id, tipo: 'bicho', x0: cx - r, x1: cx + r, y0: cy - r * 1.6, y1: cy + 2 }); };
    atualizaMoveis().forEach((m) => add('movel:' + m.id, m.u[0] + 0.5, m.u[1] + 0.5, 0, 11));
    add('gato', gatoS.px + 0.5, gatoS.py + 0.5, 0, 8); add('cachorro', cao.px + 0.5, cao.py + 0.5, 0, 9); add('papagaio', 4.5, 0.4, 44, 8); add('aquario', 1, 11.5, 24, 14); add('cafe', 5.5, 0.5, 30, 9);
    if (hover && op.dica) { const h = hits.find((x) => x.id === hover); if (h && h.tipo === 'bicho') etiqueta(g, hover.startsWith('movel:') && op.nomeMovel ? op.nomeMovel(hover.slice(6)) : op.nome(hover), (h.x0 + h.x1) / 2, h.y0 - 14, { fundo: 'rgba(255,255,255,.92)', cor: '#1b1424' }); }
    rotular(ROTULOS.lista); ROTULOS.lista = null;
  }
  function coracao(x, y) { const m = ['.k.k.', 'krkrk', 'krrrk', '.krk.', '..k..']; for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { const c = m[j][i]; if (c !== '.') { g.fillStyle = c === 'k' ? '#5a1020' : '#ff4d6d'; g.fillRect(Math.round(x - 2 + i), Math.round(y + j), 1, 1); } } }
  function loop(t) { const dt = Math.min(0.05, (t - ult) / 1000); ult = t; if (ativa) { origem(); atualiza(dt); moveCam(dt); desenha(); } else rotular([]); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);

  // ---------- entrada ----------
  function irPara(id) {
    if (id === 'porta') { if (eu.x === PORTA_SALA[0] && eu.y === PORTA_SALA[1] && !eu.rota.length) return op.aoPorta(); const r = caminho([eu.x, eu.y], PORTA_SALA); if (r) { eu.rota = r; eu.alvo = 'porta'; } return; }
    const e = ESTACOES.find((s) => s.id === id); if (!e) return;
    selecionada = id;
    if (eu.x === e.u[0] && eu.y === e.u[1] && !eu.rota.length) { eu.dir = e.dir; aoChegar(id); return; }
    const r = caminho([eu.x, eu.y], e.u); if (r) { eu.rota = r; eu.alvo = id; }
  }
  function andarAte(tx, ty) { if (!livre(tx, ty)) return; const r = caminho([eu.x, eu.y], [tx, ty]); if (r) { eu.rota = r; eu.alvo = null; selecionada = null; } }
  function passo(dx, dy) {
    if (eu.rota.length > 1) return;
    const bx = eu.rota.length ? eu.rota[0][0] : eu.x, by = eu.rota.length ? eu.rota[0][1] : eu.y;
    eu.dir = dirDe(dx, dy); const nx = bx + dx, ny = by + dy;
    if (bx === PORTA_SALA[0] && by === PORTA_SALA[1] && dx === -1 && !eu.rota.length) { op.aoPorta(); return; }
    if (livre(nx, ny)) { eu.rota.push([nx, ny]); eu.alvo = null; const est = ESTACOES.find((s) => s.u[0] === nx && s.u[1] === ny); if (est) eu.alvo = est.id; }
  }
  function noPonto() { return ESTACOES.find((s) => s.u[0] === eu.x && s.u[1] === eu.y && !eu.rota.length); }
  function usar(id) {
    usando = id; tUso = 0; eu.acao = { escritorio: 'digitar', agenda: 'acenar', farol: 'acenar', refeitorio: 'feliz' }[id] || 'feliz'; eu.tAcao = 2.5;
    if (id === 'gsi') caminhaoT = 2; if (id === 'licencas') ledVerde = 2; if (id === 'farol') bandeira = 3; if (id === 'estoque') caixas.estoque = Math.min(1, caixas.estoque + 0.3);
  }
  function clicaBicho(id) {
    if (id.startsWith('movel:')) { op.aoMovel && op.aoMovel(id.slice(6)); return; }
    if (id === 'gato') { gatoS.coracao = 1.2; if (gatoS.estado === 'dorme') { gatoS.estado = 'anda'; gatoS.t = 0.5; } }
    if (id === 'cachorro') { cao.coracao = 1.2; cao.estado = 'anda'; }
    if (id === 'papagaio') papQ = 1.5;
    if (id === 'cafe') cafeVapor = 3;
    if (id === 'aquario') for (let i = 0; i < 12; i++) bolhas.push({ x: 0.1 + Math.random() * 0.8, z: 4 + Math.random() * 4 });
    aoSegredo(id);
  }
  function coordInterna(ev) { const r = canvas.getBoundingClientRect(); return [((ev.clientX - r.left) / r.width) * cam.vw + Math.round(cam.x), ((ev.clientY - r.top) / r.height) * cam.vh + Math.round(cam.y)]; }
  function acha(x, y) { for (let i = hits.length - 1; i >= 0; i--) { const h = hits[i]; if (h.tipo === 'bicho' && x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1) return h; } for (const h of hits) if (h.tipo === 'estacao' && x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1) return h; return null; }
  canvas.addEventListener('pointermove', (ev) => { if (!ativa) return; origem(); const [x, y] = coordInterna(ev); const h = acha(x, y); hover = h ? h.id : null; canvas.style.cursor = h ? 'pointer' : 'default'; });
  canvas.addEventListener('pointerleave', () => { hover = null; });
  canvas.addEventListener('click', (ev) => {
    if (!ativa) return; origem(); op.gesto && op.gesto();
    const [x, y] = coordInterna(ev); const h = acha(x, y);
    if (h && h.id === 'porta') { if (eu.x === PORTA_SALA[0] && eu.y === PORTA_SALA[1] && !eu.rota.length) op.aoPorta(); else { const r = caminho([eu.x, eu.y], PORTA_SALA); if (r) { eu.rota = r; eu.alvo = 'porta'; } else if (eu.x === PORTA_SALA[0] && eu.y === PORTA_SALA[1]) op.aoPorta(); } return; }
    if (h && h.id === 'mural') { op.aoMural && op.aoMural(); return; }
    if (h && h.id.startsWith('movel:')) { op.aoMovel && op.aoMovel(h.id.slice(6)); return; }
    if (h && h.tipo === 'bicho') { clicaBicho(h.id); return; }
    if (h && h.tipo === 'estacao') { if (noPonto() && noPonto().id === h.id) aoClique(h.id, true); else { irPara(h.id); aoClique(h.id, false); } return; }
    const [tx, ty] = tela2tile(x, y); andarAte(Math.floor(tx), Math.floor(ty));
  });

  return {
    ajusta, irPara, passo, usar, noPonto, clicaBicho, eu,
    antes(id) { antesId = id; },
    ativar(b, de) { ativa = b; if (b) { origem(); if (de) { eu.x = eu.px = de[0]; eu.y = eu.py = de[1]; eu.dir = de[2] || 'se'; eu.rota.length = 0; eu.alvo = null; } cam.pronta = false; ajusta(); } },
    get ativa() { return ativa; },
    quaseParado: () => !eu.rota.length || (eu.rota.length === 1 && Math.hypot(eu.rota[0][0] - eu.px, eu.rota[0][1] - eu.py) < 0.35),
    parar() { if (eu.rota.length > 1) eu.rota.length = 1; },
    naPorta: () => eu.x === PORTA_SALA[0] && eu.y === PORTA_SALA[1] && !eu.rota.length,
    setClima(c) { clima = { ...clima, ...c }; },
    set aoChegar(f) { aoChegar = f; }, set aoClique(f) { aoClique = f; }, set aoSegredo(f) { aoSegredo = f; }, set aoPasso(f) { aoPasso = f; },
    posTela(id) { const e = ESTACOES.find((s) => s.id === id) || { tag: { gato: [gatoS.px + 0.5, gatoS.py + 0.5, 18], cachorro: [cao.px + 0.5, cao.py + 0.5, 20], papagaio: [4.5, 0.4, 54], aquario: [1, 11.5, 40], cafe: [5.5, 0.5, 44] }[id] || [7, 6, 30] }; const [x, y, z] = e.tag; return iso(x, y, z); },
    noite, SEGREDOS, posEu: () => { origem(); return iso(eu.px + 0.5, eu.py + 0.5, 14); },
    bichoPerto() {
      const ex = eu.px + 0.5, ey = eu.py + 0.5, d = (x, y) => Math.hypot(ex - x, ey - y);
      const l = [['gato', gatoS.px + 0.5, gatoS.py + 0.5], ['cachorro', cao.px + 0.5, cao.py + 0.5], ['papagaio', 4.5, 0.5], ['cafe', 5.5, 0.5], ['aquario', 1, 11.5]].concat(atualizaMoveis().map((m) => ['movel:' + m.id, m.u[0] + 0.5, m.u[1] + 0.5])).map(([id, x, y]) => [id, d(x, y)]).filter(([, v]) => v < 1.7).sort((a, b) => a[1] - b[1]);
      return l.length ? l[0][0] : null;
    },
    mover(dx, dy) { passo(dx, dy); },
    parado: () => !eu.rota.length,
  };
}
