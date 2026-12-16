// Sede Nexora · cartão de resultado: uma imagem vertical (1080x1920) pronta para o Story, com os Bugs, o cupom e o sistema ideal
// © Nexora Team · Heitor Freitas Melo
import { heitor, bug, bugTam } from './pixel.js';
import { som } from './som.js';
import { focar } from './controle.js';

const W = 1080, H = 1920;
const carrega = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

export async function desenharCartao(d) {
  // d: { lang, bugs:[{id,nome,pego,raro}], conquistas:[n,total], visitas:[n,total], cupom:{pct,ate,codigo}|null, ideal:[nomes], recorde:{nome,pontos}|null }
  const en = d.lang === 'en', L = (pt, e) => (en ? e : pt);
  try { await document.fonts.load('40px "Pixelify Sans"'); await document.fonts.load('40px "VT323"'); } catch (e) {}
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  // fundo noturno com estrelas e a orla
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0b0820'); gr.addColorStop(0.55, '#1b1640'); gr.addColorStop(1, '#2a2360'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 140; i++) { const x = (i * 197) % W, y = (i * 331) % 900; g.fillStyle = i % 7 ? 'rgba(255,255,255,.5)' : '#ffd54a'; const s = i % 5 ? 3 : 6; g.fillRect(x, y, s, s); }
  g.fillStyle = '#2b8fd1'; g.fillRect(0, H - 230, W, 230); g.fillStyle = '#f0d9a0'; g.fillRect(0, H - 120, W, 120); for (let k = 0; k < 20; k++) { g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect((k * 113) % W, H - 210 + (k % 4) * 18, 60, 4); }
  const T = (txt, x, y, tam, cor = '#f4f2ff', alin = 'center', fonte = 'Pixelify Sans') => { g.font = `${tam}px "${fonte}"`; g.textAlign = alin; g.textBaseline = 'top'; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillText(txt, x + 4, y + 4); g.fillStyle = cor; g.fillText(txt, x, y); };
  const caixa = (x, y, w, h, borda = '#5fd3ff') => { g.fillStyle = '#0b0820'; g.fillRect(x - 6, y - 6, w + 12, h + 12); g.fillStyle = borda; g.fillRect(x - 3, y - 3, w + 6, h + 6); g.fillStyle = '#17123a'; g.fillRect(x, y, w, h); };
  T('SEDE NEXORA', W / 2, 70, 92, '#5fd3ff'); T(L('meu resultado na Vila', 'my Village result'), W / 2, 172, 56, '#ffd54a', 'center', 'VT323');
  // Heitor grandão em pixel art
  const sp = document.createElement('canvas'); sp.width = 40; sp.height = 40; const sg = sp.getContext('2d'); heitor(sg, 20, 38, { dir: 'se', acao: 'acenar', t: 0.3 });
  let x0 = 40, x1 = 0, y0 = 40; const px = sg.getImageData(0, 0, 40, 40).data; for (let yy = 0; yy < 40; yy++) for (let xx = 0; xx < 40; xx++) if (px[(yy * 40 + xx) * 4 + 3] > 0) { x0 = Math.min(x0, xx); x1 = Math.max(x1, xx); y0 = Math.min(y0, yy); }
  const ws = x1 - x0 + 1, hs = 39 - y0, esc = Math.floor(270 / hs); g.fillStyle = 'rgba(10,8,30,.45)'; g.beginPath(); g.ellipse(W / 2, 520, 110, 20, 0, 0, 7); g.fill(); g.drawImage(sp, x0, y0, ws, hs, W / 2 - (ws * esc) / 2, 520 - hs * esc, ws * esc, hs * esc);
  // Bugs
  caixa(80, 560, W - 160, 280); T(L('Bugdex', 'Bugdex'), 120, 578, 54, '#ffd54a', 'left');
  const pegos = d.bugs.filter((b) => b.pego).length; T(`${pegos}/${d.bugs.length}`, W - 120, 578, 54, '#22e58a', 'right');
  d.bugs.forEach((b, i) => { const [bw, bh] = bugTam(b.id), e = 6, cx = 170 + i * 148, cy = 770; const tmp = document.createElement('canvas'); tmp.width = bw; tmp.height = bh; bug(tmp.getContext('2d'), 0, 0, b.id); if (!b.pego) { const tg = tmp.getContext('2d'); tg.globalCompositeOperation = 'source-atop'; tg.fillStyle = '#3a3270'; tg.fillRect(0, 0, bw, bh); } if (b.raro) { g.fillStyle = 'rgba(255,213,74,.35)'; g.beginPath(); g.arc(cx, cy - (bh * e) / 2, 62, 0, 7); g.fill(); } g.drawImage(tmp, cx - (bw * e) / 2, cy - bh * e, bw * e, bh * e); T(b.pego ? '✓' : '?', cx, cy + 8, 36, b.pego ? '#22e58a' : '#6b65a8', 'center', 'VT323'); });
  // números
  caixa(80, 876, (W - 200) / 2, 150, '#a98cff'); caixa(120 + (W - 200) / 2, 876, (W - 200) / 2, 150, '#a98cff');
  T(`${d.conquistas[0]}/${d.conquistas[1]}`, 80 + (W - 200) / 4, 888, 80, '#ffd54a'); T(L('conquistas', 'achievements'), 80 + (W - 200) / 4, 972, 42, '#cfc8ff', 'center', 'VT323');
  T(`${d.visitas[0]}/${d.visitas[1]}`, 120 + (W - 200) * 0.75, 888, 80, '#ffd54a'); T(L('sistemas vistos', 'systems seen'), 120 + (W - 200) * 0.75, 972, 42, '#cfc8ff', 'center', 'VT323');
  // cupom ou recorde
  let y = 1066;
  if (d.cupom) { caixa(80, y, W - 160, 136, '#ffd54a'); T(`🎟️ ${d.cupom.pct}% ${L('de desconto', 'off')}`, W / 2, y + 14, 62, '#ffd54a'); T(`${L('válido até', 'valid until')} ${new Date(d.cupom.ate).toLocaleDateString(en ? 'en-GB' : 'pt-BR')} · Nexora Team`, W / 2, y + 86, 40, '#f4f2ff', 'center', 'VT323'); y += 166; }
  else if (d.recorde) { caixa(80, y, W - 160, 130, '#22e58a'); T(`🏆 ${d.recorde.nome}`, W / 2, y + 14, 54, '#22e58a'); T(`${d.recorde.pontos} ${L('pontos', 'points')}`, W / 2, y + 80, 44, '#f4f2ff', 'center', 'VT323'); y += 160; }
  // sistema ideal
  if (d.ideal && d.ideal.length) { const n = Math.min(4, d.ideal.length); caixa(80, y, W - 160, 60 + n * 46, '#22e58a'); T(L('meu sistema ideal', 'my ideal system'), 120, y + 10, 44, '#22e58a', 'left', 'VT323'); d.ideal.slice(0, 4).forEach((nm, k) => T('▸ ' + nm, 120, y + 56 + k * 46, 42, '#f4f2ff', 'left', 'VT323')); y += 90 + n * 46; }
  if (y < 1300) { T(L('Portfólio jogável de', 'Playable portfolio by'), W / 2, y + 30, 44, '#cfc8ff', 'center', 'VT323'); T('Heitor Freitas Melo', W / 2, y + 80, 62, '#ffffff'); T('Nexora Team · Aracaju/SE', W / 2, y + 158, 44, '#5fd3ff', 'center', 'VT323'); }
  // QR e endereço
  const q = Math.max(170, Math.min(250, H - 150 - y - 40)), qy = H - 150 - q - 30;
  const qr = await carrega('./img/qr-sede-simples.png'); if (qr) { g.fillStyle = '#ffffff'; g.fillRect(W / 2 - q / 2 - 8, qy - 8, q + 16, q + 16); g.drawImage(qr, W / 2 - q / 2, qy, q, q); }
  T('heitorfmelo.github.io/sede', W / 2, H - 140, 50, '#1b1424', 'center', 'VT323'); T(L('jogue também', 'play it too'), W / 2, H - 84, 42, '#c2416b', 'center', 'VT323');
  return cv;
}

export async function mostrarCartao(d, ctx) {
  const cv = await desenharCartao(d), url = cv.toDataURL('image/png'), en = d.lang === 'en', L = (pt, e) => (en ? e : pt);
  const el = document.createElement('div'); el.className = 'extra on cartao'; el.innerHTML = `<div class="jcard xcard" role="dialog" aria-modal="true"><header class="jtop"><b>🖼️ ${L('Meu cartão de resultado', 'My result card')}</b><span class="jhud"></span><button class="jx" type="button" aria-label="${L('Fechar', 'Close')}">✕</button></header>
    <div class="xcorpo"><img class="cimg" src="${url}" alt="${L('Cartão com o resultado na Sede Nexora', 'Card with the Nexora HQ result')}"><p class="xnota">${L('Pronto para o Story: Bugs, conquistas, cupom e o seu sistema ideal. Não leva nenhum dado pessoal.', 'Story-ready: Bugs, achievements, coupon and your ideal system. No personal data in it.')}</p>
    <div class="acoes"><button type="button" class="btn pri" id="cshare">📤 ${L('Compartilhar', 'Share')}</button><a class="btn" id="cbaixa" download="sede-nexora-resultado.png" href="${url}">⬇️ ${L('Baixar imagem', 'Download image')}</a></div></div></div>`;
  document.body.appendChild(el); som.abre();
  const sai = () => { solta(); el.remove(); ctx && ctx.aoFechar && ctx.aoFechar(); };
  const solta = focar({ dir: () => {}, a: () => {}, b: sai });
  el.querySelector('.jx').addEventListener('click', sai); el.addEventListener('click', (e) => { if (e.target === el) sai(); });
  const bt = el.querySelector('#cshare');
  bt.addEventListener('click', async () => {
    ctx && ctx.evento && ctx.evento('cartao:compartilhar');
    try { const blob = await new Promise((ok) => cv.toBlob(ok, 'image/png')); const f = new File([blob], 'sede-nexora-resultado.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Sede Nexora', text: L('Meu resultado na Sede Nexora: heitorfmelo.github.io/sede', 'My Nexora HQ result: heitorfmelo.github.io/sede') }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    el.querySelector('#cbaixa').click();
  });
}
