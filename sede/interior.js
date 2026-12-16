// Sede Nexora · interiores da Vila (Padaria Pão de Bit e Faculdade): salinhas para entrar, conversar e jogar
// © Nexora Team · Heitor Freitas Melo
import { ROTULOS, O, iso, tela2tile, poly, tom, caixa, paredeE, paredeD, piso, etiqueta, heitor, pessoa } from './pixel.js';
import { criarCamada } from './rotulos.js';

export const INTERIORES = {
  padaria: {
    W: 8, H: 6, WH: 70, chao: ['#c98d5a', '#bd8250'], paredeE: '#f2d7b0', paredeD: '#efcfa3', faixa: '#c2416b',
    placa: ['PÃO DE BIT', 'PÃO DE BIT'], sub: ['pão quentinho e Wi-Fi', 'warm bread and Wi-Fi'],
    porta: [4, 5], estacao: { id: 'jogo:padaria', u: [3, 2], dir: 'ne', nome: ['🥖 Balcão · jogar', '🥖 Counter · play'] },
    moveis: [{ fp: [1, 1, 5, 1], h: 20, cor: '#9a6a3c', tipo: 'balcao' }, { fp: [0, 0, 1, 3], h: 44, cor: '#7a4e2e', tipo: 'prateleira' }, { fp: [6, 3, 1, 1], h: 14, cor: '#5a3a2a', tipo: 'mesa' }],
    npcs: [
      { id: 'padeiro', casa: [3, 0], raio: 0, pal: { C: '#f4f4f8', c: '#cfd3e0', S: '#d9a479', s: '#b98457', R: '#f4f4f8', H: '#3f2618', J: '#5b6472', j: '#434b57' }, cab: 'bone', barba: true, jaleco: true },
      { id: 'freguesa', casa: [6, 2], raio: 0, pal: { C: '#22c97a', c: '#1a9a5e', S: '#f2c9a0', H: '#a06a3c', h: '#83552f', J: '#2a2140', j: '#1b1424' }, cab: 'longo', saia: true, extra: 'coco' },
    ],
  },
  faculdade: {
    W: 9, H: 7, WH: 78, chao: ['#8fa3b8', '#8398ad'], paredeE: '#dfe6ee', paredeD: '#d3dce6', faixa: '#2f5fa8',
    placa: ['SISTEMAS DE INFORMAÇÃO', 'INFORMATION SYSTEMS'], sub: ['sala 2025', 'room 2025'],
    porta: [4, 6], estacao: { id: 'jogo:faculdade', u: [4, 2], dir: 'ne', nome: ['🎓 Quadro · jogar', '🎓 Board · play'] },
    mural: [0, 3],
    moveis: [{ fp: [3, 0, 3, 0.2], h: 40, cor: '#1f5c3f', tipo: 'quadro', z: 22 }, { fp: [2, 3, 1, 0.8], h: 12, cor: '#c9925a', tipo: 'carteira' }, { fp: [4, 3, 1, 0.8], h: 12, cor: '#c9925a', tipo: 'carteira' }, { fp: [6, 3, 1, 0.8], h: 12, cor: '#c9925a', tipo: 'carteira' }, { fp: [2, 5, 1, 0.8], h: 12, cor: '#c9925a', tipo: 'carteira' }, { fp: [6, 5, 1, 0.8], h: 12, cor: '#c9925a', tipo: 'carteira' }],
    npcs: [
      { id: 'professora', casa: [6, 1], raio: 1, pal: { C: '#a46cff', c: '#7f4fd6', S: '#a8724a', s: '#8a5a38', H: '#1b1424', h: '#2b2b3a', J: '#2a2140', j: '#1b1424' }, cab: 'coque', oculos: true, extra: 'prancheta' },
      { id: 'calouro', casa: [7, 4], raio: 0, pal: { C: '#ff8a3d', c: '#d96a26', S: '#f2c9a0', H: '#d9a46a', h: '#a06a3c', J: '#4b6aa8', j: '#3a548a' }, cab: 'curto', extra: 'laptop' },
    ],
  },
  tv: {
    W: 8, H: 6, WH: 74, chao: ['#2a2d3e', '#262939'], paredeE: '#1f3a6e', paredeD: '#24457f', faixa: '#ff4d6d',
    placa: ['TV DA ORLA', 'BEACH TV'], sub: ['● no ar', '● on air'],
    porta: [4, 5], estacao: { id: 'jogo:agenda', u: [5, 3], dir: 'ne', nome: ['🎬 Escala · jogar', '🎬 Crew · play'] },
    moveis: [{ fp: [2, 1, 4, 1], h: 16, cor: '#c9925a', tipo: 'bancada' }, { fp: [3, 4, 1, 1], h: 22, cor: '#2b2b3a', tipo: 'camera' }, { fp: [7, 0, 1, 2], h: 40, cor: '#3a3f52', tipo: 'rack' }],
    npcs: [
      { id: 'apresentadora', casa: [4, 0], raio: 0, pal: { C: '#c2416b', c: '#9a2f53', S: '#d9a479', s: '#b98457', H: '#1b1424', h: '#2b2b3a', J: '#2a2140', j: '#1b1424' }, cab: 'longo' },
      { id: 'cinegrafista', casa: [1, 4], raio: 1, pal: { C: '#2a2d3e', c: '#1b1d2b', S: '#a8724a', s: '#8a5a38', R: '#2a2d3e', H: '#1b1424', J: '#4b6aa8', j: '#3a548a' }, cab: 'bone', barba: true },
    ],
  },
  barbearia: {
    W: 8, H: 6, WH: 72, chao: ['#2b2b3a', '#f4f1ea'], paredeE: '#2a2140', paredeD: '#33284f', faixa: '#ff6bd6',
    placa: ['BARBER & TATTOO', 'BARBER & TATTOO'], sub: ['agenda pelo celular', 'booking by phone'],
    porta: [4, 5], estacao: { id: 'jogo:studio', u: [5, 2], dir: 'ne', nome: ['💈 Agenda · jogar', '💈 Bookings · play'] },
    moveis: [{ fp: [1, 0, 1, 1], h: 16, cor: '#c2416b', tipo: 'cadeira' }, { fp: [3, 0, 1, 1], h: 16, cor: '#c2416b', tipo: 'cadeira' }, { fp: [5, 0, 2, 1], h: 18, cor: '#3a3f52', tipo: 'maca' }, { fp: [0, 3, 1, 2], h: 14, cor: '#9a6a3c', tipo: 'sofa' }, { fp: [7, 3, 1, 1], h: 24, cor: '#1b1424', tipo: 'tablet' }],
    npcs: [
      { id: 'barbeiro', casa: [2, 1], raio: 1, pal: { C: '#1b1424', c: '#0e0b1c', S: '#a8724a', s: '#8a5a38', H: '#1b1424', h: '#2b2b3a', J: '#2a2d3e', j: '#1b1d2b' }, cab: 'curto', barba: true },
      { id: 'tatuadora', casa: [6, 2], raio: 0, pal: { C: '#ff2bd6', c: '#c21fa6', S: '#f2c9a0', H: '#5fd3ff', h: '#2f86c9', J: '#2a2140', j: '#1b1424' }, cab: 'longo', oculos: true },
    ],
  },
  mercado: {
    W: 8, H: 6, WH: 66, chao: ['#e9e2d3', '#d9cfba'], paredeE: '#f2e8cf', paredeD: '#eadfc2', faixa: '#22a05e',
    placa: ['MERCADINHO DA ORLA', 'BEACH MARKET'], sub: ['tem de tudo (às vezes)', 'has everything (sometimes)'],
    porta: [4, 5], estacao: { id: 'jogo:estoque', u: [5, 3], dir: 'ne', nome: ['📦 Estoque · jogar', '📦 Stock · play'] },
    moveis: [{ fp: [1, 0, 3, 1], h: 34, cor: '#9a6a3c', tipo: 'gondola' }, { fp: [5, 0, 2, 1], h: 34, cor: '#9a6a3c', tipo: 'gondola' }, { fp: [1, 2, 3, 1], h: 22, cor: '#2f8a5c', tipo: 'gondola' }, { fp: [6, 3, 2, 1], h: 18, cor: '#5b6472', tipo: 'caixa' }],
    npcs: [
      { id: 'dono', casa: [7, 4], raio: 0, pal: { C: '#22a05e', c: '#1a7a46', S: '#d9a479', s: '#b98457', H: '#3f2618', h: '#2b1a10', J: '#2f3e5e', j: '#24304a' }, cab: 'careca', barba: true },
      { id: 'repositor', casa: [2, 4], raio: 1, pal: { C: '#ffb020', c: '#d98e10', S: '#7a4e2e', s: '#5e3a22', R: '#22a05e', H: '#1b1424', J: '#4b6aa8', j: '#3a548a' }, cab: 'bone', extra: 'prancheta' },
    ],
  },
  radio: {
    W: 7, H: 6, WH: 70, chao: ['#3a3566', '#332f5c'], paredeE: '#c2416b', paredeD: '#a8385d', faixa: '#ffd54a',
    placa: ['MARÉ FM 98,7', 'MARÉ FM 98.7'], sub: ['● no ar 24h', '● on air 24h'],
    porta: [3, 5], estacao: { id: 'jogo:radio', u: [3, 2], dir: 'ne', nome: ['🎙️ Mesa de som · jogar', '🎙️ Mixer · play'] },
    moveis: [{ fp: [2, 0, 3, 1], h: 18, cor: '#2b2b3a', tipo: 'mesasom' }, { fp: [0, 2, 1, 2], h: 40, cor: '#1b1424', tipo: 'rack' }, { fp: [6, 0, 1, 2], h: 30, cor: '#1b1424', tipo: 'caixasom' }],
    npcs: [
      { id: 'locutor', casa: [5, 1], raio: 0, pal: { C: '#ffd54a', c: '#d9b23a', S: '#a8724a', s: '#8a5a38', H: '#1b1424', h: '#2b2b3a', J: '#2a2140', j: '#1b1424' }, cab: 'curto', oculos: true },
      { id: 'ouvinte', casa: [5, 4], raio: 1, pal: { C: '#5fd3ff', c: '#2f86c9', S: '#f2c9a0', H: '#a06a3c', h: '#83552f', J: '#2f3e5e', j: '#24304a' }, cab: 'coque', saia: true },
    ],
  },
  canteiro: {
    W: 9, H: 7, WH: 46, chao: ['#a07850', '#966f48'], paredeE: '#ff8a3d', paredeD: '#ffffff', faixa: '#ff8a3d',
    placa: ['CANTEIRO DE OBRAS', 'CONSTRUCTION SITE'], sub: ['refeição GSI chega às 11h', 'GSI meals arrive at 11 am'],
    porta: [4, 6], estacao: { id: 'jogo:gsi', u: [3, 2], dir: 'ne', nome: ['🚚 Entregas · jogar', '🚚 Deliveries · play'] },
    moveis: [{ fp: [2, 1, 3, 1], h: 14, cor: '#9a6a3c', tipo: 'marmitas' }, { fp: [6, 0, 3, 2], h: 30, cor: '#4b6aa8', tipo: 'container' }, { fp: [0, 4, 1, 2], h: 12, cor: '#cfc8b8', tipo: 'cimento' }],
    npcs: [
      { id: 'mestre', casa: [6, 3], raio: 1, pal: { C: '#ffb020', c: '#d98e10', S: '#a8724a', s: '#8a5a38', R: '#ffd54a', H: '#1b1424', J: '#2f3e5e', j: '#24304a' }, cab: 'bone', barba: true, extra: 'prancheta' },
      { id: 'pedreiro', casa: [2, 4], raio: 1, pal: { C: '#5b6472', c: '#434b57', S: '#7a4e2e', s: '#5e3a22', R: '#ffd54a', H: '#1b1424', J: '#4b6aa8', j: '#3a548a' }, cab: 'bone' },
    ],
  },
};

export function criarInterior(canvas, op = {}) {
  const g = canvas.getContext('2d'), rotular = criarCamada(canvas);
  let ativa = false, cfg = null, id = null, tempo = 0, OX = 0, OY = 0, VW = 0, VH = 0, hover = null;
  const cam = { x: 0, y: 0, vw: 300, vh: 300, topo: 0, base: 0, pronta: false };
  const origem = () => { O.x = OX; O.y = OY; };
  let bloq = [], npcs = [];
  const eu = { x: 0, y: 0, px: 0, py: 0, dir: 'ne', rota: [], quadro: 0, tq: 0, alvo: null };
  const hits = [];
  function monta(nome) {
    id = nome; cfg = INTERIORES[nome]; const { W, H, WH } = cfg;
    VW = (W + H) * 16 + 40; VH = (W + H) * 8 + WH + 60; OX = H * 16 + 20; OY = WH + 30;
    bloq = Array.from({ length: W }, () => new Array(H).fill(false));
    cfg.moveis.forEach((m) => { const [x, y, w, d] = m.fp; for (let i = Math.floor(x); i < Math.ceil(x + w); i++) for (let j = Math.floor(y); j < Math.ceil(y + d); j++) if (i < W && j < H) bloq[i][j] = true; });
    npcs = cfg.npcs.map((n) => ({ ...n, x: n.casa[0], y: n.casa[1], px: n.casa[0], py: n.casa[1], rota: [], dir: 'se', quadro: 0, tq: 0, t: 3, fala: 0 }));
  }
  function ajusta() {
    const a = op.area(); if (!a.w || !a.h || !cfg) return;
    let s = Math.min(a.w / VW, (a.h - a.topo) / VH) * 0.98; s = a.w < 720 ? Math.max(2, Math.round(s)) : Math.max(1.5, s);
    cam.vw = Math.ceil(a.w / s); cam.vh = Math.ceil(a.h / s); cam.topo = a.topo / s; cam.base = (a.base || 0) / s; cam.pronta = false;
    if (ativa) { canvas.width = cam.vw; canvas.height = cam.vh; canvas.style.width = (a.w < 720 ? cam.vw * s : a.w) + 'px'; canvas.style.height = (a.w < 720 ? cam.vh * s : a.h) + 'px'; g.imageSmoothingEnabled = false; }
  }
  function moveCam(dt) {
    const [hx, hy] = iso(eu.px + 0.5, eu.py + 0.5, 16), util = cam.vh - cam.topo - cam.base;
    const fx = (min, max, v, vis) => (max - min <= vis ? (min + max - vis) / 2 : Math.max(min, Math.min(max - vis, v)));
    const ax = fx(0, VW, hx - cam.vw / 2, cam.vw), ay = fx(-cam.topo, VH + cam.base, hy - cam.topo - util * 0.5, cam.vh);
    if (!cam.pronta) { cam.x = ax; cam.y = ay; cam.pronta = true; } else { const k = Math.min(1, dt * 5); cam.x += (ax - cam.x) * k; cam.y += (ay - cam.y) * k; }
  }
  const livre = (x, y, quem) => cfg && x >= 0 && y >= 0 && x < cfg.W && y < cfg.H && !bloq[x][y] && !npcs.some((n) => n !== quem && n.x === x && n.y === y) && !(quem && eu.x === x && eu.y === y);
  function caminho(de, ate) {
    const k = (x, y) => x * 100 + y, ant = new Map([[k(...de), null]]), fila = [de];
    while (fila.length) { const [x, y] = fila.shift(); if (x === ate[0] && y === ate[1]) break; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (livre(nx, ny) && !ant.has(k(nx, ny))) { ant.set(k(nx, ny), [x, y]); fila.push([nx, ny]); } } }
    if (!ant.has(k(...ate))) return null; const r = []; let c = ate; while (c) { r.unshift(c); c = ant.get(k(...c)); } return r.slice(1);
  }
  const dirDe = (dx, dy) => (dx > 0 ? 'se' : dx < 0 ? 'nw' : dy > 0 ? 'sw' : 'ne');
  function anda(e, dt, vel) {
    if (!e.rota.length) return false; const [tx, ty] = e.rota[0], dx = tx - e.px, dy = ty - e.py, d = Math.hypot(dx, dy), p = vel * dt;
    if (dx || dy) e.dir = dirDe(Math.sign(Math.round(dx * 10)), Math.sign(Math.round(dy * 10)));
    if (d <= p) { e.px = e.x = tx; e.py = e.y = ty; e.rota.shift(); return true; }
    e.px += (dx / d) * p; e.py += (dy / d) * p; e.tq += dt; if (e.tq > 0.14) { e.tq = 0; e.quadro = e.quadro === 1 ? 2 : 1; } return true;
  }
  function atualiza(dt) {
    tempo += dt;
    if (!anda(eu, dt, 4.2)) { eu.quadro = 0; if (eu.alvo) { const a = eu.alvo; eu.alvo = null; executa(a); } }
    npcs.forEach((n) => { if (n.fala > 0) { n.fala -= dt; n.quadro = 0; return; } if (!anda(n, dt, 1.6)) { n.quadro = 0; n.t -= dt; if (n.t < 0 && n.raio) { n.t = 3 + Math.random() * 4; const o = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [n.x + a, n.y + b]).filter(([a, b]) => Math.abs(a - n.casa[0]) <= n.raio && Math.abs(b - n.casa[1]) <= n.raio && livre(a, b, n)); if (o.length) n.rota.push(o[(Math.random() * o.length) | 0]); } } });
  }
  function movel(m, t) {
    const [x, y, w, d] = m.fp, z = m.z || 0;
    if (m.tipo === 'quadro') { paredeD(g, x, x + w, z, z + m.h, '#5a3a2a'); paredeD(g, x + 0.08, x + w - 0.08, z + 3, z + m.h - 3, m.cor); const l = iso(x + 0.25, 0, z + m.h - 9); g.save(); g.translate(l[0], l[1]); g.transform(1, 0.5, 0, 1, 0, 0); g.fillStyle = '#e9f5ee'; g.font = '7px "Pixelify Sans"'; g.fillText('1. entender', 0, 0); g.fillText('2. desenhar', 0, 9); g.fillText('3. testar ✓', 0, 18); g.restore(); return; }
    caixa(g, x, y, w, d, m.h, z, m.cor);
    if (m.tipo === 'balcao') { caixa(g, x + 0.1, y + 0.05, w - 0.2, d - 0.3, 10, m.h, 'rgba(190,230,255,.55)', { contorno: false }); for (let i = 0; i < 8; i++) { const p = iso(x + 0.5 + i * 0.6, y + 0.35, m.h + 4); g.fillStyle = i % 3 ? '#e0a25a' : '#f7d6e0'; g.fillRect(p[0] - 3, p[1] - 2, 6, 3); } }
    if (m.tipo === 'prateleira') for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) { const p = iso(x + 1, y + 0.4 + k * 0.9, 10 + j * 12); g.fillStyle = '#e0a25a'; g.fillRect(p[0] - 4, p[1] - 3, 8, 3); }
    if (m.tipo === 'bancada') { const p = iso(x + w / 2, y + 1, m.h - 6); g.fillStyle = '#1f3a6e'; g.fillRect(p[0] - 14, p[1] - 3, 28, 6); g.fillStyle = '#ffffff'; g.font = '5px "Pixelify Sans"'; g.fillText('JORNAL', p[0] - 10, p[1] + 2); }
    if (m.tipo === 'camera') { const p = iso(x + 0.5, y + 0.5, m.h); g.fillStyle = '#1b1424'; g.fillRect(p[0] - 7, p[1] - 6, 12, 8); g.fillStyle = '#5fd3ff'; g.fillRect(p[0] - 9, p[1] - 4, 3, 4); g.fillStyle = Math.floor(tempo * 2) % 2 ? '#ff4d6d' : '#5a1f2b'; g.fillRect(p[0] + 3, p[1] - 6, 2, 2); }
    if (m.tipo === 'marmitas') for (let k = 0; k < 6; k++) { const p = iso(x + 0.4 + k * 0.45, y + 0.5, m.h + 2); g.fillStyle = '#d9dde6'; g.fillRect(p[0] - 3, p[1] - 2, 7, 3); g.fillStyle = '#ffb020'; g.fillRect(p[0] - 3, p[1] - 3, 7, 1); }
    if (m.tipo === 'container') { const p = iso(x + w, y + 0.5, m.h - 10); g.save(); g.translate(p[0], p[1]); g.transform(1, -0.5, 0, 1, 0, 0); g.fillStyle = '#ffb020'; g.font = 'bold 7px "Pixelify Sans"'; g.fillText('GSI', 2, 0); g.restore(); }
    if (m.tipo === 'cadeira') { const p = iso(x + 0.5, y + 0.5, m.h); g.fillStyle = '#1b1424'; g.fillRect(p[0] - 6, p[1] - 14, 12, 12); g.fillStyle = '#c2416b'; g.fillRect(p[0] - 5, p[1] - 13, 10, 10); const e = iso(x + 0.5, y, 40); g.fillStyle = '#9fd8ff'; g.fillRect(e[0] - 7, e[1] - 10, 14, 12); g.fillStyle = '#ffffff'; g.fillRect(e[0] - 5, e[1] - 8, 2, 5); }
    if (m.tipo === 'maca') { caixa(g, x + 0.05, y + 0.1, w - 0.1, d - 0.2, 4, m.h, '#f4f1ea', { contorno: false }); const p = iso(x + w - 0.3, y + 0.5, m.h + 14); g.fillStyle = '#2b2b3a'; g.fillRect(p[0] - 1, p[1], 2, 14); g.fillStyle = '#ffd88a'; g.fillRect(p[0] - 4, p[1] - 3, 8, 4); }
    if (m.tipo === 'sofa') caixa(g, x + 0.05, y + 0.05, 0.3, d - 0.1, 12, m.h, tom(m.cor, -0.2), { contorno: false });
    if (m.tipo === 'tablet') { const p = iso(x + 0.5, y + 0.5, m.h + 2); g.fillStyle = '#1b1424'; g.fillRect(p[0] - 6, p[1] - 9, 12, 9); g.fillStyle = Math.floor(tempo) % 2 ? '#22e58a' : '#5fd3ff'; g.fillRect(p[0] - 5, p[1] - 8, 10, 7); g.fillStyle = '#ffffff'; g.fillRect(p[0] - 4, p[1] - 6, 6, 1); g.fillRect(p[0] - 4, p[1] - 4, 4, 1); }
    if (m.tipo === 'gondola') for (let j = 0; j < Math.floor(m.h / 11); j++) for (let k = 0; k < w * 3; k++) { const p = iso(x + 0.2 + k * 0.33, y + d, 6 + j * 11); g.fillStyle = ['#ff4d6d', '#ffd54a', '#5fd3ff', '#22c97a', '#ff8a3d', '#f4f1ea'][(k + j * 2 + x) % 6]; g.fillRect(p[0] - 2, p[1] - 6, 4, 6); }
    if (m.tipo === 'caixa') { const p = iso(x + 0.6, y + 0.5, m.h); g.fillStyle = '#1b1424'; g.fillRect(p[0] - 5, p[1] - 10, 10, 8); g.fillStyle = '#22e58a'; g.fillRect(p[0] - 4, p[1] - 9, 8, 3); g.fillStyle = '#ff4d6d'; g.fillRect(p[0] + 4, p[1] - 3, 2, 2); }
    if (m.tipo === 'mesasom') { for (let k = 0; k < 9; k++) { const p = iso(x + 0.3 + k * 0.3, y + 0.5, m.h + 1); g.fillStyle = '#1b1424'; g.fillRect(p[0], p[1] - 4, 1, 4); g.fillStyle = ['#ff4d6d', '#ffd54a', '#22e58a'][k % 3]; g.fillRect(p[0] - 1, p[1] - 2 - Math.round((Math.sin(tempo * 3 + k) + 1) * 1.5), 3, 1); } const mi = iso(x + 1.5, y + 0.4, m.h + 4); g.fillStyle = '#2b2b3a'; g.fillRect(mi[0], mi[1] - 14, 1, 14); g.fillStyle = '#9aa3ad'; g.fillRect(mi[0] - 2, mi[1] - 19, 5, 6); }
    if (m.tipo === 'rack') for (let k = 0; k < 6; k++) { const p = iso(x + 1, y + 0.4 + (k % 2) * 0.9, 6 + Math.floor(k / 2) * 11); g.fillStyle = Math.floor(tempo * 3 + k) % 3 ? '#22e58a' : '#1b1424'; g.fillRect(p[0] - 1, p[1] - 3, 2, 2); }
    if (m.tipo === 'caixasom') { const p = iso(x + 1, y + 1, m.h * 0.5); g.fillStyle = '#3a3f52'; g.beginPath(); g.arc(p[0] - 2, p[1] - 4, 4 + (window.SEDE_CALMO ? 0 : Math.round(Math.sin(tempo * 12))), 0, 7); g.fill(); }
    if (m.tipo === 'mesa') { const p = iso(x + 0.5, y + 0.5, m.h + 2); g.fillStyle = '#f4f1ea'; g.fillRect(p[0] - 3, p[1] - 4, 6, 5); }
  }
  function desenha() {
    const t = tempo, { W, H, WH } = cfg; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
    g.fillStyle = '#100c26'; g.fillRect(0, 0, canvas.width, canvas.height); g.setTransform(1, 0, 0, 1, -Math.round(cam.x), -Math.round(cam.y));
    // paredes
    paredeE(g, 0, H, 0, WH, cfg.paredeE); paredeD(g, 0, W, 0, WH, cfg.paredeD);
    paredeE(g, 0, H, 0, 12, tom(cfg.paredeE, -0.25)); paredeD(g, 0, W, 0, 12, tom(cfg.paredeD, -0.25));
    paredeE(g, 0, H, WH - 8, WH, cfg.faixa); paredeD(g, 0, W, WH - 8, WH, cfg.faixa);
    // janela na parede esquerda
    paredeE(g, 1.3, 2.9, 30, 58, '#1b1424'); paredeE(g, 1.4, 2.8, 32, 56, op.noite && op.noite() > 0.5 ? '#1b2a5c' : '#9fd8ff');
    // letreiro
    { const l = iso(0.4, 0, WH - 22); g.save(); g.translate(l[0], l[1]); g.transform(1, 0.5, 0, 1, 0, 0); g.font = 'bold 10px "Pixelify Sans"'; g.letterSpacing = '0.2px'; g.fillStyle = cfg.faixa; g.fillText(cfg.placa[op.lang() === 'en' ? 1 : 0], 0, 0); g.font = '7px "Pixelify Sans"'; g.fillStyle = tom(cfg.faixa, -0.2); g.fillText(cfg.sub[op.lang() === 'en' ? 1 : 0], 0, 11); g.restore(); }
    if (id === 'tv' || id === 'radio') { const p = iso(id === 'radio' ? 4.4 : 5.6, 0, WH - 30); g.fillStyle = Math.floor(t * 2) % 2 ? '#ff4d6d' : '#7a1f2b'; g.fillRect(p[0], p[1] - 5, 26, 9); g.fillStyle = '#ffffff'; g.font = 'bold 6px "Pixelify Sans"'; g.fillText('NO AR', p[0] + 4, p[1] + 2); }
    if (cfg.mural) { const [mx, my] = cfg.mural; paredeE(g, my, my + 1.6, 26, 54, '#c9925a'); for (let k = 0; k < 6; k++) { const p = iso(0, my + 0.2 + (k % 3) * 0.45, 46 - Math.floor(k / 3) * 12); g.fillStyle = ['#fffef6', '#9fd8ff', '#ffd54a'][k % 3]; g.fillRect(p[0] - 3, p[1] - 4, 6, 7); } }
    // chão
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) piso(g, x, y, (x + y) % 2 ? cfg.chao[0] : cfg.chao[1]);
    const [px0, py0] = cfg.porta; piso(g, px0 + 0.1, py0 + 0.1, '#c2416b', 0.8, 0.8);
    const ents = [];
    cfg.moveis.forEach((m) => ents.push({ p: m.tipo === 'quadro' ? -1 : m.fp[0] + m.fp[2] + m.fp[1] + m.fp[3] - 1, f: () => movel(m, t) }));
    ents.push({ p: eu.px + eu.py + 1.05, f: () => { const [cx, cy] = iso(eu.px + 0.5, eu.py + 0.5); heitor(g, cx, cy + 2, { dir: eu.dir, quadro: eu.quadro, t, gorro: !!(op.festa && op.festa().natal) }); } });
    npcs.forEach((n) => ents.push({ p: n.px + n.py + 1.04, f: () => { const [cx, cy] = iso(n.px + 0.5, n.py + 0.5); pessoa(g, cx, cy + 2, { dir: n.dir, quadro: n.quadro, t, pal: n.pal, cab: n.cab, oculos: n.oculos, barba: n.barba, extra: n.extra, saia: n.saia, jaleco: n.jaleco }); } }));
    ents.sort((a, b) => a.p - b.p).forEach((e) => e.f());
    const n = op.noite ? op.noite() : 0; if (n > 0) { g.fillStyle = `rgba(14,16,52,${n * 0.25})`; g.fillRect(Math.round(cam.x), Math.round(cam.y), cam.vw, cam.vh); }
    // etiquetas e áreas de clique
    hits.length = 0; ROTULOS.lista = [];
    npcs.forEach((nn) => { const [cx, cy] = iso(nn.px + 0.5, nn.py + 0.5); if (Math.hypot(nn.px - eu.px, nn.py - eu.py) < 3.5) etiqueta(g, op.nomeNpc(nn.id), cx, cy - 46, { fundo: 'rgba(255,254,246,.95)', cor: '#1b1424' }); hits.push({ id: 'npc:' + nn.id, x0: cx - 9, x1: cx + 9, y0: cy - 32, y1: cy + 2 }); });
    { const [u, v] = cfg.estacao.u, [cx, cy] = iso(u + 0.5, v - 0.5, 34); const r = etiqueta(g, cfg.estacao.nome[op.lang() === 'en' ? 1 : 0], cx, cy - 16, { cor: '#1b1424', fundo: '#ffd54a' }); hits.push({ id: 'estacao', ...r }); }
    { const [cx, cy] = iso(px0 + 0.5, py0 + 0.9, 0); const r = etiqueta(g, op.lang() === 'en' ? '🚪 Exit' : '🚪 Sair', cx, cy + 4, { cor: '#ffffff', fundo: '#c2416b' }); hits.push({ id: 'saida', ...r }); hits.push({ id: 'saida', x0: cx - 16, x1: cx + 16, y0: cy - 14, y1: cy + 4 }); }
    if (cfg.mural) { const [mx, my] = cfg.mural, [cx, cy] = iso(0, my + 0.8, 60); const r = etiqueta(g, op.lang() === 'en' ? '📜 Class of 2025' : '📜 Turma 2025', cx, cy - 12, { borda: '#ffd54a' }); hits.push({ id: 'mural', ...r }); }
    rotular(ROTULOS.lista); ROTULOS.lista = null;
  }
  let ult = performance.now();
  function loop(t) { const dt = Math.min(0.05, (t - ult) / 1000); ult = t; if (ativa && cfg) { origem(); atualiza(dt); moveCam(dt); desenha(); } else rotular([]); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
  // interação
  const pertoDe = (x, y) => Math.abs(eu.x - x) + Math.abs(eu.y - y) <= 1;
  function executa(a) {
    if (a === 'saida') return op.aoSair && op.aoSair(id);
    if (a === 'estacao') { eu.dir = cfg.estacao.dir; return op.aoEstacao && op.aoEstacao(cfg.estacao.id.slice(5)); }
    if (a === 'mural') return op.aoMural && op.aoMural();
    if (a.startsWith('npc:')) { const n = npcs.find((q) => 'npc:' + q.id === a); if (n && pertoDe(n.x, n.y)) { eu.dir = dirDe(n.x - eu.x, n.y - eu.y); n.dir = dirDe(eu.x - n.x, eu.y - n.y); n.fala = 9999; op.aoNpc && op.aoNpc(n.id, () => { n.fala = 1.5; }); } }
  }
  function irAte(a) {
    let dest;
    if (a === 'saida') dest = cfg.porta; else if (a === 'estacao') dest = cfg.estacao.u; else if (a === 'mural') dest = [cfg.mural[0] + 1, cfg.mural[1] + 1];
    else { const n = npcs.find((q) => 'npc:' + q.id === a); if (!n) return; if (pertoDe(n.x, n.y) && !eu.rota.length) return executa(a); dest = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [n.x + dx, n.y + dy]).filter(([x, y]) => livre(x, y)).sort((p, q) => Math.hypot(p[0] - eu.x, p[1] - eu.y) - Math.hypot(q[0] - eu.x, q[1] - eu.y))[0]; }
    if (!dest) return; if (dest[0] === eu.x && dest[1] === eu.y && !eu.rota.length) return executa(a);
    const r = caminho([eu.x, eu.y], dest); if (r) { eu.rota = r; eu.alvo = a; }
  }
  function coord(ev) { const r = canvas.getBoundingClientRect(); return [((ev.clientX - r.left) / r.width) * cam.vw + Math.round(cam.x), ((ev.clientY - r.top) / r.height) * cam.vh + Math.round(cam.y)]; }
  const acha = (x, y) => hits.find((h) => x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1);
  canvas.addEventListener('pointermove', (ev) => { if (!ativa) return; origem(); const h = acha(...coord(ev)); hover = h ? h.id : null; canvas.style.cursor = h ? 'pointer' : 'default'; });
  canvas.addEventListener('click', (ev) => {
    if (!ativa) return; origem(); op.gesto && op.gesto(); const [x, y] = coord(ev), h = acha(x, y); if (h) return irAte(h.id);
    const [tx, ty] = tela2tile(x, y).map(Math.floor); if (livre(tx, ty)) { const r = caminho([eu.x, eu.y], [tx, ty]); if (r) { eu.rota = r; eu.alvo = null; } }
  });
  return {
    ajusta, eu,
    ativar(b, nome) { if (b && nome) { monta(nome); const [px, py] = cfg.porta; eu.x = eu.px = px; eu.y = eu.py = py; eu.dir = 'ne'; eu.rota.length = 0; eu.alvo = null; } ativa = b; if (b) { origem(); cam.pronta = false; ajusta(); } },
    get ativa() { return ativa; }, get nome() { return id; },
    mover(dx, dy) {
      if (eu.rota.length > 1) return; const bx = eu.rota.length ? eu.rota[0][0] : eu.x, by = eu.rota.length ? eu.rota[0][1] : eu.y; eu.dir = dirDe(dx, dy); eu.alvo = null;
      if (!eu.rota.length && bx === cfg.porta[0] && by === cfg.porta[1] && dy === 1) return op.aoSair && op.aoSair(id);
      if (livre(bx + dx, by + dy)) eu.rota.push([bx + dx, by + dy]);
    },
    quaseParado: () => !eu.rota.length || (eu.rota.length === 1 && Math.hypot(eu.rota[0][0] - eu.px, eu.rota[0][1] - eu.py) < 0.35),
    parar() { if (eu.rota.length > 1) eu.rota.length = 1; },
    interagir() {
      const DEL = { se: [1, 0], nw: [-1, 0], sw: [0, 1], ne: [0, -1] }[eu.dir], fx = eu.x + DEL[0], fy = eu.y + DEL[1];
      const n = npcs.find((q) => q.x === fx && q.y === fy) || npcs.find((q) => pertoDe(q.x, q.y)); if (n) { executa('npc:' + n.id); return true; }
      if (eu.x === cfg.estacao.u[0] && eu.y === cfg.estacao.u[1]) { executa('estacao'); return true; }
      if (cfg.mural && eu.x === cfg.mural[0] + 1 && Math.abs(eu.y - cfg.mural[1] - 1) <= 1) { executa('mural'); return true; }
      if (eu.x === cfg.porta[0] && eu.y === cfg.porta[1]) { executa('saida'); return true; }
      return false;
    },
    setClima() {}, posEu: () => { origem(); return iso(eu.px + 0.5, eu.py + 0.5, 14); },
  };
}
