// Sede Nexora · utilitários de pixel art isométrica (desenho nítido, sem suavização)
// © Nexora Team · Heitor Freitas Melo
export const TW = 32, TH = 16;
export const O = { x: 0, y: 0 }; // origem da sala na tela interna

export const iso = (x, y, z = 0) => [Math.round(O.x + (x - y) * (TW / 2)), Math.round(O.y + (x + y) * (TH / 2) - z)];
export function tela2tile(sx, sy) { const a = (sx - O.x) / (TW / 2), b = (sy - O.y) / (TH / 2); return [(a + b) / 2, (b - a) / 2]; }

export function px(g, x, y, c, w = 1, h = 1) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }

// preenchimento de polígono convexo por linhas (bordas nítidas)
export function poly(g, pts, cor) {
  g.fillStyle = cor;
  let y0 = Infinity, y1 = -Infinity; pts.forEach(([, y]) => { y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
  for (let y = Math.ceil(y0); y < Math.ceil(y1); y++) {
    const yc = y + 0.5; let xa = Infinity, xb = -Infinity;
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
      if ((yc >= Math.min(ay, by)) && (yc < Math.max(ay, by))) { const x = ax + ((yc - ay) / (by - ay)) * (bx - ax); xa = Math.min(xa, x); xb = Math.max(xb, x); }
    }
    if (xb > xa) g.fillRect(Math.round(xa), y, Math.round(xb) - Math.round(xa), 1);
  }
}
export function linha(g, x0, y0, x1, y1, cor) {
  g.fillStyle = cor; x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
  for (let i = 0; i < 2000; i++) { g.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
}

// clareia / escurece uma cor hex
export function tom(hex, f) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
  if (f > 0) { r += (255 - r) * f; gg += (255 - gg) * f; b += (255 - b) * f; } else { r *= 1 + f; gg *= 1 + f; b *= 1 + f; }
  return '#' + [r, gg, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}

// caixa isométrica: base de (x,y) a (x+w,y+d) em tiles, altura h px a partir de z
export function caixa(g, x, y, w, d, h, z, cor, { topo, esq, dir, contorno = true } = {}) {
  const t = topo || tom(cor, 0.18), l = esq || cor, r = dir || tom(cor, -0.22);
  const A = iso(x, y, z + h), B = iso(x + w, y, z + h), Cc = iso(x + w, y + d, z + h), D = iso(x, y + d, z + h);
  const B0 = iso(x + w, y, z), C0 = iso(x + w, y + d, z), D0 = iso(x, y + d, z);
  if (h > 0) { poly(g, [D, Cc, C0, D0], l); poly(g, [Cc, B, B0, C0], r); }
  poly(g, [A, B, Cc, D], t);
  if (contorno) {
    const k = tom(cor, -0.55);
    linha(g, A[0], A[1], B[0], B[1], k); linha(g, B[0], B[1], Cc[0], Cc[1], k); linha(g, Cc[0], Cc[1], D[0], D[1], k); linha(g, D[0], D[1], A[0], A[1], k);
    if (h > 0) { linha(g, D[0], D[1], D0[0], D0[1], k); linha(g, B[0], B[1], B0[0], B0[1], k); linha(g, Cc[0], Cc[1], C0[0], C0[1], k); linha(g, D0[0], D0[1], C0[0], C0[1], k); linha(g, C0[0], C0[1], B0[0], B0[1], k); }
    linha(g, D[0], D[1], Cc[0], Cc[1], tom(t, 0.25));
  }
  return { x0: D0[0], x1: B0[0], y0: A[1], y1: C0[1] };
}
// retângulo pintado na parede esquerda (plano x=0) ou direita (plano y=0)
export function paredeE(g, y0, y1, z0, z1, cor, x = 0) { poly(g, [iso(x, y0, z1), iso(x, y1, z1), iso(x, y1, z0), iso(x, y0, z0)], cor); }
export function paredeD(g, x0, x1, z0, z1, cor, y = 0) { poly(g, [iso(x0, y, z1), iso(x1, y, z1), iso(x1, y, z0), iso(x0, y, z0)], cor); }
// piso: losango de um tile
export function piso(g, x, y, cor, w = 1, d = 1, z = 0) { poly(g, [iso(x, y, z), iso(x + w, y, z), iso(x + w, y + d, z), iso(x, y + d, z)], cor); }

// desenha um mapa de pixels (linhas de texto + paleta), opcionalmente espelhado
export function mapa(g, x, y, linhas, pal, esp = false) {
  const w = Math.max(...linhas.map((l) => l.length));
  for (let j = 0; j < linhas.length; j++) for (let i = 0; i < w; i++) { const ch = linhas[j][i]; if (!ch || ch === '.' || ch === ' ' || !pal[ch]) continue; g.fillStyle = pal[ch]; g.fillRect(Math.round(x + (esp ? w - 1 - i : i)), Math.round(y + j), 1, 1); }
}

// etiqueta em fonte pixel
// quando ROTULOS.lista existe, a etiqueta vira texto HTML nítido por cima do canvas (só mede aqui)
export const ROTULOS = { lista: null };
export function etiqueta(g, txt, cx, y, { cor = '#f4f2ff', fundo = 'rgba(14,11,34,.86)', borda = null, fonte = '8px Pixelify Sans' } = {}) {
  g.font = fonte; g.letterSpacing = '0.2px'; const w = Math.ceil(g.measureText(txt).width) + 8, x = Math.round(cx - w / 2);
  if (ROTULOS.lista) { const m = g.getTransform(); ROTULOS.lista.push({ txt, x: cx + m.e, y: y + m.f, cor, fundo, borda }); return { x0: x, x1: x + w, y0: y, y1: y + 11 }; }
  g.fillStyle = fundo; g.fillRect(x, y, w, 11); if (borda) { g.fillStyle = borda; g.fillRect(x, y + 10, w, 1); }
  g.fillStyle = cor; g.textBaseline = 'top'; g.fillText(txt, x + 4, y + 2);
  return { x0: x, x1: x + w, y0: y, y1: y + 11 };
}

// ---------- o Heitor em pixel art (16x28), 4 direções por espelhamento, 3 quadros de caminhada ----------
const PAL = {
  k: '#1b1424', H: '#3f2618', h: '#5e3a22', l: '#83552f', L: '#a06a3c',
  S: '#f2c9a0', s: '#d9a479', G: '#e2b862', w: '#cfe6ff', e: '#1b1424', m: '#5e3a22',
  C: '#5b6472', c: '#434b57', b: '#e9e9ef', J: '#2f3e5e', j: '#24304a', T: '#f4f4f8', t: '#b9bccb', n: '#3fc3ff',
};
// partes desenhadas com retângulos para permitir animação
// visual escolhido no guarda-roupa (só para o Heitor)
export const VISUAL = { camisa: null, chapeu: null };
const CABELOS = {
  curto: { f: ['..kkkkkkkk..', '.kHHhHHhHHk.', 'kHHhHHHhHHHk', 'kHk......kHk'], c: ['..kkkkkkkk..', '.kHHhHHhHHk.', 'kHHhHHHhHHHk', 'kHHHhHHHhHHk', 'kHhHHHhHHHHk', 'kHHHHhHHHHHk', '.kHHHHHHHHk.', '..kkkkkkkk..'] },
  longo: { f: ['..kkkkkkkk..', '.kHHhHHhHHk.', 'kHHhHHHhHHHk', 'kHk......kHk', 'kHk......kHk', 'kHk......kHk', 'kHk......kHk', 'kHk......kHk', 'kHk......kHk', '.k........k.'], c: ['..kkkkkkkk..', '.kHHhHHhHHk.', 'kHHhHHHhHHHk', 'kHHHhHHHhHHk', 'kHhHHHhHHHHk', 'kHHHHhHHHHHk', 'kHHhHHHhHHHk', 'kHHHHHHHHHHk', 'kHHhHHHhHHHk', 'kHHHHHHHHHHk', '.kHHHHHHHHk.', '..kkkkkkkk..'] },
  careca: { f: ['...kkkkkk...', '..k......k..'], c: ['...kkkkkk...', '..kSSSSSSk..'] },
  bone: { f: ['..kkkkkkkk..', '.kRRRRRRRRk.', 'kRRRRRRRRRRk', 'kkkkkkkkkkkkkk', 'kHk......kHk'], c: ['..kkkkkkkk..', '.kRRRRRRRRk.', 'kRRRRRRRRRRk', 'kRRRRRRRRRRk', 'kHHHHHHHHHHk', 'kHHHHHHHHHHk', '.kHHHHHHHHk.', '..kkkkkkkk..'] },
  coque: { f: ['....kkkk....', '...kHHHHk...', '..kkkkkkkk..', '.kHHhHHhHHk.', 'kHHhHHHhHHHk', 'kHk......kHk'], c: ['....kkkk....', '...kHHHHk...', '..kkkkkkkk..', '.kHHhHHhHHk.', 'kHHhHHHhHHHk', 'kHHHhHHHhHHk', 'kHhHHHhHHHHk', 'kHHHHhHHHHHk', '.kHHHHHHHHk.', '..kkkkkkkk..'] },
};
// gente da vila: mesmo corpo do Heitor com outras cores, cabelos e acessórios
export function pessoa(g, cx, by, op = {}) { heitor(g, cx, by, { ...op, outro: true }); }
export function heitor(g, cx, by, { dir = 'se', quadro = 0, acao = null, t = 0, outro = false, pal = {}, cab: cabTipo = 'curto', oculos = false, barba = false, extra = null, saia = false, jaleco = false, gorro = false } = {}) {
  const P = outro ? { ...PAL, G: '#1b1424', ...pal } : VISUAL.camisa ? { ...PAL, C: VISUAL.camisa[0], c: VISUAL.camisa[1] } : PAL;
  const chap = !outro && VISUAL.chapeu ? (VISUAL.chapeu === 'nenhum' ? null : VISUAL.chapeu) : gorro ? 'gorro' : null; gorro = chap === 'gorro';
  const frente = dir === 'se' || dir === 'sw', esp = dir === 'sw' || dir === 'nw';
  const x0 = Math.round(cx - 8), y0 = Math.round(by - 28);
  const R = (x, y, c, w = 1, h = 1) => { g.fillStyle = P[c] || c; g.fillRect(x0 + (esp ? 16 - x - w : x), y0 + y, w, h); };
  const passo = quadro === 1 ? 1 : quadro === 2 ? -1 : 0;
  const pula = acao === 'pular' ? -Math.round(Math.abs(Math.sin(t * 9)) * 4) : 0;
  const yo = pula + (quadro ? 0 : 0);
  const Y = (y) => y + yo;
  // sombra
  g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x0 + 3, y0 + 27, 10, 2); g.fillRect(x0 + 2, y0 + 28, 12, 1);
  // pernas e tênis
  const luz = (c, f) => tom(P[c] && P[c][0] === '#' ? P[c] : '#888888', f);
  const pe = (x, d) => { const pl = saia ? 'S' : 'J', ps = saia ? 's' : 'j';
    R(x, Y(20 + Math.min(0, d)), 'k', 4, 6 + Math.max(0, d)); R(x + 1, Y(20), pl, 2, 5 + d); R(x + (frente ? 2 : 1), Y(20), ps, 1, 5 + d);
    if (!saia) { R(x + 1, Y(21), luz('J', 0.18), 1, 2); R(x + 1, Y(23 + d), luz('J', -0.15), 2, 1); }
    R(x, Y(25 + d), 'T', 4, 2); R(x, Y(26 + d), 't', 4, 1); R(x + 1, Y(25 + d), luz('T', -0.12), 2, 1); };
  pe(4, passo > 0 ? 1 : 0); pe(8, passo < 0 ? 1 : 0);
  // tronco (camisa cinza de botão)
  if (saia) { R(3, Y(19), 'k', 10, 5); R(4, Y(19), 'J', 8, 4); R(4, Y(19), luz('J', 0.15), 2, 4); R(10, Y(19), 'j', 2, 4); }
  R(3, Y(12), 'k', 10, 9); R(4, Y(12), 'C', 8, 8); R(10, Y(13), 'c', 2, 7); R(4, Y(19), 'c', 8, 1);
  R(4, Y(13), luz('C', 0.22), 1, 5); R(5, Y(12), luz('C', 0.12), 5, 1); // luz no ombro e na lateral
  if (!saia && !jaleco) { R(4, Y(19), '#2b2033', 8, 1); if (frente) R(7, Y(19), '#c9a24a', 2, 1); } // cinto com fivela
  if (jaleco) { R(3, Y(19), 'k', 10, 5); R(4, Y(19), 'C', 8, 4); R(10, Y(19), 'c', 2, 4); R(4, Y(20), luz('C', 0.2), 1, 3); if (frente) { R(7, Y(13), 'c', 1, 10); R(5, Y(15), '#3fc3ff', 1, 2); } }
  if (frente) { R(7, Y(12), 'c', 2, 2); R(6, Y(12), 'C', 1, 1); R(8, Y(14), 'b'); R(8, Y(16), 'b'); R(8, Y(18), 'b'); R(5, Y(14), 'n'); }
  // braços (balançam ao andar)
  const ba = acao === 'acenar' ? null : passo;
  const braco = (x, d) => { R(x, Y(12 + d), 'k', 3, 8); R(x + 1, Y(13 + d), 'C', 1, 5); R(x + 1, Y(17 + d), 'c', 1, 1); R(x + 1, Y(18 + d), 'S', 1, 2); R(x + 1, Y(19 + d), 's', 1, 1); };
  braco(1, ba === null ? 0 : -ba); if (acao === 'acenar') { const s = Math.sin(t * 14) > 0 ? 0 : 1; R(12 + s, Y(5), 'k', 3, 8); R(13 + s, Y(6), 'S', 1, 2); R(13 + s, Y(8), 'C', 1, 4); } else braco(12, ba);
  if (acao === 'digitar') { R(12, Y(17), 'S', 2, 1); R(2, Y(17), 'S', 2, 1); }
  // pescoço e cabeça
  R(6, Y(11), 'k', 4, 2); R(7, Y(11), 's', 2, 1);
  R(3, Y(3), 'k', 10, 9); R(4, Y(3), 'S', 8, 8); R(4, Y(9), 's', 8, 1); R(11, Y(4), 's', 1, 5); R(4, Y(4), luz('S', 0.15), 1, 4);
  if (frente && outro) { R(5, Y(8), luz('S', -0.08).replace(/^#/, '#'), 1, 1); R(10, Y(8), luz('S', -0.08), 1, 1); }
  if (frente) {
    // orelhas
    R(3, Y(6), 'S'); R(12, Y(6), 's');
    // óculos redondos dourados e olhos
    if (!outro || oculos) { R(4, Y(5), 'G', 3, 1); R(4, Y(7), 'G', 3, 1); R(4, Y(6), 'G'); R(6, Y(6), 'G'); R(9, Y(5), 'G', 3, 1); R(9, Y(7), 'G', 3, 1); R(9, Y(6), 'G'); R(11, Y(6), 'G'); R(7, Y(6), 'G', 2, 1); }
    R(5, Y(6), 'e'); R(10, Y(6), 'e');
    if (acao === 'piscar') { R(5, Y(6), 'S'); R(10, Y(6), 'S'); }
    // nariz, bigode e cavanhaque
    R(8, Y(8), 's'); if (!outro || barba) { R(6, Y(9), 'm', 4, 1); R(7, Y(10), 'm', 2, 1); } else R(7, Y(9), 'k', 2, 1);
    if (acao === 'feliz' || acao === 'acenar') { R(6, Y(9), 'm', 4, 1); R(7, Y(10), 'k', 2, 1); }
  }
  // cabelo cacheado com volume
  const cab = frente ? [
    '..kkkkkkkk..', '.kHlhLhlHhk.', 'kHhLhHlhLhHk', 'kHlhHLhHhlHk', 'kHHhHhHHhHHk', 'kHHk....kHHk', 'kHk......kHk',
  ] : [
    '..kkkkkkkk..', '.kHlhLhlHhk.', 'kHhLhHlhLhHk', 'kHlhHLhHhlHk', 'kHHhHhHHhHHk', 'kHhHhHHhHhHk', 'kHHhHhHhHHHk', 'kHhHHhHHhHHk', '.kHhHHHhHHk.', '..kkkkkkkk..',
  ];
  const cabF = outro ? (frente ? CABELOS[cabTipo].f : CABELOS[cabTipo].c) : cab;
  for (let j = 0; j < cabF.length; j++) for (let i = 0; i < 12; i++) { const c = cabF[j][i]; if (!c || c === '.') continue; R(2 + i, Y(-1 + j), c); }
  if (chap === 'bone') { const BN = ['..kkkkkkkk..', '.kBBBBBBBBk.', 'kBBBBwBBBBBk', 'kBBBBBBBBBBk', 'kkkkkkkkkkkkkkk']; for (let j = 0; j < BN.length; j++) for (let i = 0; i < 15; i++) { const c = BN[j][i]; if (!c || c === '.') continue; R((frente ? 2 : 1) + i - (frente ? 0 : 0), Y(-3 + j), c === 'B' ? '#2f86c9' : c === 'w' ? '#5fd3ff' : 'k'); } }
  if (chap === 'praia') { const PR = ['....kkkkkk....', '...kYYYYYYk...', '...kYyYYyYk...', '..krrrrrrrrk..', 'kkYYYYYYYYYYkk', 'kYYYYYYYYYYYYk', '.kkkkkkkkkkkk.']; for (let j = 0; j < PR.length; j++) for (let i = 0; i < 14; i++) { const c = PR[j][i]; if (!c || c === '.') continue; R(1 + i, Y(-5 + j), c === 'Y' ? '#f0d18a' : c === 'y' ? '#d9b56a' : c === 'r' ? '#c2416b' : 'k'); } }
  if (chap === 'coroa') { const CR = ['.k..k..k..k.', 'kYk.kYk.kYk.', 'kYYkYYYkYYk.', 'kYrYYbYYrYk.', 'kkkkkkkkkkk.']; for (let j = 0; j < CR.length; j++) for (let i = 0; i < 12; i++) { const c = CR[j][i]; if (!c || c === '.') continue; R(2 + i, Y(-5 + j), c === 'Y' ? '#ffd54a' : c === 'r' ? '#ff4d6d' : c === 'b' ? '#5fd3ff' : 'k'); } }
  if (gorro) { const GR = ['........kk..', '.......kWWk.', '....kkkkWWk.', '...kRRRRkk..', '..kRRrRRRk..', '.kRRRRRrRRk.', 'kWWWWWWWWWWk', 'kWWWWWWWWWWk'];
    for (let j = 0; j < GR.length; j++) for (let i = 0; i < 12; i++) { const c = GR[j][i]; if (c === '.') continue; R(2 + i, Y(-6 + j), c === 'R' ? '#d62f3a' : c === 'r' ? '#a81f2b' : c === 'W' ? '#fffef6' : 'k'); } }
  if (extra === 'gravata' && frente) { R(7, Y(13), '#c62f3a', 2, 1); R(7, Y(14), '#e2453a', 2, 4); R(7, Y(18), '#c62f3a', 2, 1); }
  if (extra === 'laptop') { R(10, Y(15), 'k', 7, 5); R(11, Y(16), '#9aa3ad', 5, 3); R(11, Y(16), '#3fc3ff', 2, 1); }
  if (extra === 'papel') { R(11, Y(15), 'k', 6, 7); R(12, Y(16), '#f4f1e8', 4, 5); R(12, Y(17), '#ff4d6d', 4, 1); }
  if (extra === 'prancheta') { R(11, Y(14), 'k', 6, 8); R(12, Y(15), '#c9925a', 4, 6); R(12, Y(16), '#f4f1e8', 4, 4); }
  if (extra === 'coco') { R(11, Y(15), 'k', 6, 6); R(12, Y(16), '#3d9b4a', 4, 4); R(14, Y(13), '#ffffff', 1, 3); }
}

// ---------- animais ----------
export function gato(g, cx, by, { esp = false, quadro = 0, dorme = false, t = 0, cores = null } = {}) {
  const pal = { k: '#2a1a12', o: '#e8913a', O: '#c56f22', w: '#fff3e0', e: '#2d8a3c', p: '#f59fb0', ...(cores || {}) };
  const corpo = dorme ? ['....kkkk......', '..kkoOoOkk.kk.', '.kOoOoOoOokok.', 'kOoOoOoOoOoOk.', 'kwwoOoOoOwwk..', '.kkkkkkkkkk...'] :
    quadro ? ['k.k..........', 'kok........k.', 'kooo......kok', 'kweo.kkkkkok.', 'koOoOoOoOok..', '.kOoOoOoOk...', '.k.k...k.k...'] :
             ['k.k..........', 'kok.........k', 'kooo.......ko', 'kweo.kkkkkkok', 'koOoOoOoOok..', '.kOoOoOoOk...', '.kk.k..k.kk..'];
  const x = Math.round(cx - 7), y = Math.round(by - corpo.length);
  g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x + 1, by, 11, 1);
  mapa(g, x, y, corpo, pal, esp);
  if (dorme) { g.fillStyle = '#cfe6ff'; g.font = '8px Pixelify Sans'; g.fillText('z', x + (esp ? -2 : 12), y - 4 - Math.round((t * 3) % 4)); }
}
export function cachorro(g, cx, by, { esp = false, quadro = 0, deitado = false, abana = 0 } = {}) {
  const pal = { k: '#2a1a12', c: '#d4934a', C: '#b5733a', w: '#f6e3c4', n: '#1b1424', r: '#e0566b' };
  const rabo = abana ? '.k' : 'k.';
  const corpo = deitado ? ['.......kk.....', '......kcck....', 'kk.kkkkcnc....', 'kckcCcCcccck..', 'kcCcCcCcwwck..', '.kkkkkkkkkk...'] :
    ['........kk....', '.......kcck...', rabo + '.....kcCnk..', 'kckkkkkkcck...', '.kcCcCcCcwk...', '.kcCcCcCcck...', quadro ? '.k.k...k.k....' : '..k.k...k.k...', quadro ? '.k..k..k..k...' : '..k.k...k.k...'];
  const x = Math.round(cx - 7), y = Math.round(by - corpo.length);
  g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x + 1, by, 12, 1);
  mapa(g, x, y, corpo, pal, esp);
}
export function papagaio(g, x, y, { quadro = 0, fala = false } = {}) {
  const pal = { k: '#13221a', g: '#2fb14a', G: '#1f8a36', y: '#f3d23a', r: '#e2453a', b: '#3a7be0', w: '#ffffff', p: '#5e3a22' };
  const s = quadro ? ['..kkk..', '.kyyrk.', '.kwkyk.', 'kgggyk.', 'kgGgk..', 'kgGgk..', 'kgbGk..', '.kbk...', '..k....'] : ['..kkk..', '.kyyrk.', '.kwkyk.', '.kgggk.', 'kgGgk..', 'kgGgk..', 'kgbGk..', '.kbk...', '..k....'];
  mapa(g, x, y + (quadro ? 1 : 0), s, pal);
  if (fala) { g.fillStyle = '#ffffff'; g.fillRect(x + 8, y - 4, 2, 2); }
}
export function peixe(g, x, y, cor, esp) { mapa(g, x, y, ['.kk.k', 'kccck', '.kk.k'], { k: tom(cor, -0.5), c: cor }, esp); }
export function lagartixa(g, x, y, esp) { mapa(g, x, y, ['k...k.', '.kkkkkkk', 'k...k...'], { k: '#9bb07a' }, esp); }
export function passaro(g, x, y, q) { mapa(g, x, y, q ? ['k...k', '.k.k.', '..k..'] : ['.....', 'kk.kk', '..k..'], { k: '#2a2a3a' }); }

// ---------- bugs selvagens (criaturas originais da Vila Nexora) ----------
const BUGS_MAPA = {
  bugzinho: { m: ['..k......k....', '...k....k.....', '....kkkk......', '..kkGGGGkk....', '.kGGgGGgGGk...', 'kGGkwGGkwGGk..', 'kGGkkGGkkGGk..', 'kGGGGGGGGGGk..', '.kGgGGGGgGk...', 'k.kkkkkkkk.k..', '.k.k....k.k...'], p: { k: '#1b1424', G: '#4fd16a', g: '#2e9a48', w: '#ffffff' } },
  gambiarra: { m: ['....kkkkk.....', '...kAAAAAk....', '..kAAsAsAAk...', '.kAsAAsAAsAk..', '.kAAkwAkwAAk..', '.kAsAAAAAAsAk.', '.kAAAkkkAAAk..', '..kAsAAAsAk...', '...kkAkAkk....', '....k.k.k.....'], p: { k: '#1b1424', A: '#8a93a6', s: '#d9dde6', w: '#ffffff' } },
  planilhossauro: { m: ['.........kkkk...', '........kDDDDk..', '........kDwkDk..', '........kDDDDDk.', '..kkkkkkkDDkkk..', '.kLgLgLgLDDk....', 'kDLgLgLgLDDk....', 'kDLLLLLLLDDk....', 'kDDDDDDDDDDk....', '.kDDkDDDkDDk....', '..kk.kk..kk.....'], p: { k: '#1b1424', D: '#1f9d55', L: '#e8fff0', g: '#1f9d55', w: '#ffffff' } },
  loop: { m: ['..kkk....kkk..', '.kPPPk..kPPPk.', 'kPPkPPkkPPwkPk', 'kPk.kPPPPk.kPk', 'kPPkPPkkPPkPPk', '.kPPPk..kPPPk.', '..kkk....kkk..'], p: { k: '#1b1424', P: '#a46cff', w: '#ffffff' } },
  erro404: { m: ['....kkkkkk....', '..kkWWWWWWkk..', '.kWWWWWWWWWWk.', 'kWWkkWWWWkkWWk', 'kWWkkWWWWkkWWk', 'kWWWWWWWWWWWWk', 'kWrWrWrrWrWrWk', 'kWrrWWrrWrrWWk', 'kWWrWWrrWWrWWk', 'kWkWWkWWkWWkWk', 'k.k..k..k..k.k'], p: { k: '#1b1424', W: '#f4f2ff', r: '#ff4d6d' } },
  telaazul: { m: ['kkkkkkkkkkkkkk', 'kBBBBBBBBBBBBk', 'kBBwBBBBBBwBBk', 'kBBBBBBBBBBBBk', 'kBBBBwwwwBBBBk', 'kBBBwBBBBwBBBk', 'kBBBBBBBBBBBBk', 'kkkkkkkkkkkkkk', '.....kkkk.....', '....kkkkkk....'], p: { k: '#1b1424', B: '#1f5fd6', w: '#ffffff' } },
};
export function bug(g, x, y, tipo, { esc = 1, esp = false, alpha = 1 } = {}) {
  const b = BUGS_MAPA[tipo]; if (!b) return; const w = Math.max(...b.m.map((l) => l.length));
  g.save(); g.globalAlpha = alpha;
  for (let j = 0; j < b.m.length; j++) for (let i = 0; i < w; i++) { const c = b.m[j][i]; if (!c || c === '.' || !b.p[c]) continue; g.fillStyle = b.p[c]; g.fillRect(Math.round(x + (esp ? w - 1 - i : i) * esc), Math.round(y + j * esc), esc, esc); }
  g.restore();
}
export const bugTam = (tipo) => { const b = BUGS_MAPA[tipo]; return [Math.max(...b.m.map((l) => l.length)), b.m.length]; };
export function caranguejo(g, x, y, q) { mapa(g, x, y, q ? ['k.k..k.k', '.krrrrk.', 'krwrrwrk', '.rrrrrr.', 'r.r..r.r'] : ['.k....k.', 'kkrrrrkk', '.rwrrwr.', '.rrrrrr.', '.r.rr.r.'], { k: '#1b1424', r: '#ff5a3d', w: '#ffffff' }); }
// roda no lado direito de um veículo (face x constante), com aro e raios que giram
export function roda(g, x, y, z, giro = 0) {
  const [cx, cy] = iso(x, y, z);
  g.save(); g.translate(cx, cy); g.transform(1, -0.5, 0, 1, 0, 0);
  g.fillStyle = '#0e0b1c'; g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill();
  g.fillStyle = '#2b2b3a'; g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fill();
  g.fillStyle = '#9aa3ad'; g.beginPath(); g.arc(0, 0, 2, 0, 7); g.fill();
  g.fillStyle = '#5b6472'; for (let k = 0; k < 3; k++) { const a = giro + (k * Math.PI * 2) / 3; g.fillRect(Math.round(Math.cos(a) * 3) - 1, Math.round(Math.sin(a) * 3) - 1, 2, 2); }
  g.restore();
}

// ---------- iluminação: escurece a cena e abre "furos" de luz quente com brilho suave ----------
// luzes: [{ x, y, r, cor, forca }] em coordenadas da tela interna (já com a câmera aplicada no contexto)
const _luzCv = typeof document !== 'undefined' ? document.createElement('canvas') : null;
export function iluminar(g, cam, escuro, luzes, corNoite = '10,12,40') {
  if (!_luzCv || escuro <= 0.01) return;
  const w = Math.ceil(cam.vw) + 2, h = Math.ceil(cam.vh) + 2, cx0 = Math.round(cam.x), cy0 = Math.round(cam.y);
  if (_luzCv.width !== w || _luzCv.height !== h) { _luzCv.width = w; _luzCv.height = h; }
  const m = _luzCv.getContext('2d'); m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, w, h);
  m.fillStyle = `rgba(${corNoite},${Math.min(0.86, escuro)})`; m.fillRect(0, 0, w, h);
  m.globalCompositeOperation = 'destination-out';
  luzes.forEach((l) => { const x = l.x - cx0, y = l.y - cy0, r = l.r; if (x < -r || y < -r || x > w + r || y > h + r) return; const gr = m.createRadialGradient(x, y, 0, x, y, r); const f = l.forca ?? 1; gr.addColorStop(0, `rgba(0,0,0,${0.95 * f})`); gr.addColorStop(0.45, `rgba(0,0,0,${0.55 * f})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); m.fillStyle = gr; m.fillRect(x - r, y - r, r * 2, r * 2); });
  g.drawImage(_luzCv, cx0, cy0);
  // brilho colorido somado por cima (luz quente de lâmpada, fogueira, janela)
  g.globalCompositeOperation = 'lighter';
  luzes.forEach((l) => { const r = l.r * 0.75, gr = g.createRadialGradient(l.x, l.y, 0, l.x, l.y, r); const a = Math.min(1, escuro) * 0.32 * (l.forca ?? 1); gr.addColorStop(0, `rgba(${l.cor || '255,200,120'},${a})`); gr.addColorStop(1, `rgba(${l.cor || '255,200,120'},0)`); g.fillStyle = gr; g.fillRect(l.x - r, l.y - r, r * 2, r * 2); });
  g.globalCompositeOperation = 'source-over';
}
// sombra macia no chão (elipse escura) para pessoas, bichos e objetos
export function sombra(g, cx, cy, rx = 7, ry = 3, a = 0.28) { g.fillStyle = `rgba(10,8,30,${a})`; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill(); }
