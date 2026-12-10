// Sede Nexora · minijogos em pixel art: uma regra, 30 segundos, aprendizado no final
// © Nexora Team · Heitor Freitas Melo
import { som, radio as radioSom } from './som.js';
import { focar, ligarPad } from './controle.js';
import { heitor, tom } from './pixel.js';

const GW = 320, GH = 200;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = (a, b) => a + Math.random() * (b - a);
const sorteia = (a) => a[(Math.random() * a.length) | 0];

export function criarJogos(raiz, ctx) {
  const L = (pt, en) => (ctx.lang() === 'en' ? en : pt);
  let ativo = null;

  const PAD = `<div class="gpad"><div class="cruz"><button type="button" data-pad="cima" aria-label="cima">▲</button><button type="button" data-pad="esq" aria-label="esquerda">◀</button><button type="button" data-pad="dir" aria-label="direita">▶</button><button type="button" data-pad="baixo" aria-label="baixo">▼</button></div><div class="ab"><button type="button" data-pad="b" class="bb" aria-label="B">B</button><button type="button" data-pad="a" class="ba" aria-label="A">A</button></div></div>`;
  function abrir(def) {
    return new Promise((resolve) => {
      raiz.classList.add('on');
      raiz.innerHTML = `<div class="jcard" role="dialog" aria-modal="true"><header class="jtop"><b>${esc(def.titulo)}</b><span class="jhud" id="jhud"></span><button class="jx" id="jx" type="button" aria-label="Fechar">✕</button></header>
        <div class="jtela"><canvas id="jc" width="${GW}" height="${GH}"></canvas></div>
        <p class="jctl">${def.ctl}</p>${PAD}<div class="jbaixo" id="jbaixo"></div></div>`;
      ligarPad(raiz);
      const cv = raiz.querySelector('#jc'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
      const s = { t: 0, pts: 0, resta: def.dur || 0, fase: 'intro', conta: 3.6, teclas: {}, msg: '', tMsg: 0, ptr: null, sel: 0, tremor: 0, parts: [], combo: 0, tCombo: 0 };
      const api = {
        soma(n, x, y, txt) {
          if (n > 0 && x !== undefined) { s.combo++; s.tCombo = 2.2; if (s.combo >= 3) { const b = Math.min(10, Math.floor(s.combo / 3) * 2); n += b; } for (let k = 0; k < 10; k++) s.parts.push({ x, y, vx: rnd(-60, 60), vy: rnd(-90, -20), v: 0.7, c: sorteia(['#ffd54a', '#5fd3ff', '#22e58a', '#ff6bd6']) }); }
          if (n < 0) { s.combo = 0; s.tremor = 0.25; try { navigator.vibrate && navigator.vibrate(40); } catch (e) {} }
          s.pts = Math.max(0, s.pts + n); s.flut = s.flut || []; if (x !== undefined) s.flut.push({ x, y, txt: txt || (n > 0 ? '+' + n : String(n)), cor: n >= 0 ? '#22e58a' : '#ff4d6d', v: 1 }); n > 0 ? som.acerto() : som.erro();
        },
        msg(m) { s.msg = m; s.tMsg = 1.8; },
        acabar() { terminar(); },
      };
      def.init(s, api);
      let ult = performance.now(), raf = 0, vivo = true, final = null;
      function texto(t, x, y, { tam = 8, cor = '#f4f2ff', alin = 'center', sombra = true } = {}) { g.font = `${tam}px "Pixelify Sans"`; g.textAlign = alin; g.textBaseline = 'top'; if (sombra) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillText(t, x + 1, y + 1); } g.fillStyle = cor; g.fillText(t, x, y); }
      api.texto = texto;
      api.cursor = (x, y) => { const b = Math.round(Math.sin(s.t * 8) * 2); g.fillStyle = '#ffd54a'; g.fillRect(x - 4, y + b, 9, 2); g.fillRect(x - 3, y + 2 + b, 7, 2); g.fillRect(x - 2, y + 4 + b, 5, 2); g.fillRect(x - 1, y + 6 + b, 3, 2); };
      function hud() { raiz.querySelector('#jhud').innerHTML = `${def.dur ? `<span>⏱ ${Math.max(0, Math.ceil(s.resta))}</span>` : ''}<span>⭐ ${s.pts}</span>`; }
      function loop(t) {
        if (!vivo) return; const dt = Math.min(0.05, (t - ult) / 1000); ult = t; s.t += dt;
        if (s.fase === 'conta') { const antes = Math.ceil(s.conta); s.conta -= dt; if (Math.ceil(s.conta) !== antes && s.conta > 0.6) som.tique(); if (s.conta <= 0) { s.fase = 'jogo'; } else if (s.conta <= 0.6 && antes > 0.6 + 0) som.ok(); }
        else if (s.fase === 'jogo') { def.update(s, dt, api); if (def.dur) { s.resta -= dt; if (s.resta <= 5 && Math.ceil(s.resta) !== Math.ceil(s.resta + dt)) som.tique(); if (s.resta <= 0) return terminar(); } }
        if (s.tMsg > 0) s.tMsg -= dt; if (s.tCombo > 0) { s.tCombo -= dt; if (s.tCombo <= 0) s.combo = 0; } if (s.tremor > 0) s.tremor -= dt;
        g.setTransform(1, 0, 0, 1, 0, 0); if (s.tremor > 0) g.translate(Math.round(rnd(-3, 3)), Math.round(rnd(-2, 2)));
        def.draw(g, s, api);
        if (s.fase === 'jogo' && def.cursor) { const c = def.cursor(s); if (c) api.cursor(c[0], c[1]); }
        s.parts.forEach((p) => { p.v -= dt; p.vy += 220 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); }); s.parts = s.parts.filter((p) => p.v > 0);
        (s.flut || []).forEach((f) => { f.v -= dt; f.y -= dt * 20; texto(f.txt, f.x, f.y, { tam: 10, cor: f.cor }); }); if (s.flut) s.flut = s.flut.filter((f) => f.v > 0);
        if (s.combo >= 3 && s.fase === 'jogo') texto(`COMBO x${s.combo}`, GW - 6, 6, { tam: 10, cor: '#ffd54a', alin: 'right' });
        if (s.tMsg > 0 && s.msg) { g.fillStyle = '#fffef6'; g.fillRect(14, GH - 30, GW - 28, 22); g.fillStyle = '#1b1424'; g.fillRect(14, GH - 30, GW - 28, 2); g.fillRect(14, GH - 10, GW - 28, 2); texto(s.msg, GW / 2, GH - 24, { tam: 8, cor: '#1b1424', sombra: false }); }
        g.setTransform(1, 0, 0, 1, 0, 0);
        if (s.fase === 'intro') {
          g.fillStyle = 'rgba(8,6,24,.86)'; g.fillRect(0, 0, GW, GH); texto(def.titulo, GW / 2, 26, { tam: 16, cor: '#5fd3ff' });
          def.regra.forEach((l, i) => texto(l, GW / 2, 62 + i * 16, { tam: 10 }));
          g.fillStyle = '#fffef6'; g.fillRect(60, 112, 200, 28); g.fillStyle = '#1b1424'; g.fillRect(60, 112, 200, 2); g.fillRect(60, 138, 200, 2); texto(def.ctlCurto, GW / 2, 121, { tam: 8, cor: '#1b1424', sombra: false });
          if (Math.sin(s.t * 5) > -0.3) texto(L('aperte Ⓐ ou toque para começar', 'press Ⓐ or tap to start'), GW / 2, 158, { tam: 8, cor: '#ffd54a' });
        }
        if (s.fase === 'conta') texto(s.conta > 0.6 ? String(Math.ceil(s.conta - 0.6)) : L('VAI!', 'GO!'), GW / 2, GH / 2 - 24, { tam: 32, cor: '#ffd54a' });
        hud(); raf = requestAnimationFrame(loop);
      }
      raf = requestAnimationFrame(loop);
      const comecar = () => { if (s.fase === 'intro') { s.fase = 'conta'; s.conta = 3.6; som.clique(); } };
      const pos = (ev) => { const r = cv.getBoundingClientRect(); return [((ev.clientX - r.left) / r.width) * GW, ((ev.clientY - r.top) / r.height) * GH]; };
      cv.addEventListener('pointerdown', (ev) => { ev.preventDefault(); if (s.fase === 'intro') return comecar(); if (s.fase !== 'jogo') return; const [x, y] = pos(ev); s.ptr = { x, y, ini: [x, y] }; def.clique && def.clique(s, x, y, api); });
      cv.addEventListener('pointermove', (ev) => { if (!s.ptr) return; const [x, y] = pos(ev); s.ptr.x = x; s.ptr.y = y; def.arrasta && def.arrasta(s, x, y, api); });
      const solta = () => { if (s.ptr && def.solta) def.solta(s, api); s.ptr = null; };
      cv.addEventListener('pointerup', solta); cv.addEventListener('pointercancel', solta);
      const soltarFoco = focar({
        dir: (d) => { if (s.fase !== 'jogo') return; s.teclas[d] = true; def.tecla && def.tecla(s, d, api); },
        solta: (d) => { s.teclas[d] = false; },
        a: () => { if (!vivo) return raiz.querySelector('#jd') && raiz.querySelector('#jd').click(); if (s.fase === 'intro') return comecar(); if (s.fase === 'jogo') { s.teclas.acao = true; setTimeout(() => (s.teclas.acao = false), 120); def.tecla && def.tecla(s, 'acao', api); } },
        b: () => { if (vivo) terminar(true); else { fechar(); resolve(final); } },
      });
      raiz.querySelector('#jx').addEventListener('click', () => { if (vivo) terminar(true); else { fechar(); resolve(final); } });
      function terminar(cancelado) {
        if (!vivo) return; vivo = false; cancelAnimationFrame(raf); def.parar && def.parar(s);
        if (cancelado) { soltarFoco(); fechar(); return resolve(null); }
        const est = def.metas.filter((m) => s.pts >= m).length; est >= 2 ? som.conquista() : som.ok(); final = { pontos: s.pts, est };
        const rec = ctx.recorde(def.id); const nota = ['C', 'B', 'A', 'S'][est];
        raiz.querySelector('.jtela').insertAdjacentHTML('beforeend', `<div class="jfim"><span class="rank r${est}">${nota}</span><div class="estrelas">${[0, 1, 2].map((i) => `<span class="${i < est ? 'on' : ''}" style="animation-delay:${i * 0.18}s">★</span>`).join('')}</div>
          <b>${s.pts} ${L('pontos', 'points')}${rec && s.pts > rec.pontos ? ` · ${L('novo recorde!', 'new record!')}` : ''}</b></div>`);
        raiz.querySelector('.gpad').classList.add('esconde'); raiz.querySelector('.jctl').classList.add('esconde');
        raiz.querySelector('#jbaixo').innerHTML = `${def.licao ? `<div class="licao"><b>💡 ${L('Na vida real', 'In real life')}</b><p>${def.licao}</p></div>` : ''}<div class="acoes"><button class="btn" type="button" id="jd">↺ ${L('De novo', 'Again')} <small>Ⓐ</small></button><button class="btn pri" type="button" id="jv">${L('Voltar à sede', 'Back to the HQ')} <small>Ⓑ</small></button></div>`;
        raiz.querySelector('#jd').addEventListener('click', () => { soltarFoco(); resolve({ ...final, denovo: true }); });
        raiz.querySelector('#jv').addEventListener('click', () => { soltarFoco(); fechar(); resolve(final); });
      }
      const resolveOrig = resolve; resolve = (v) => { soltarFoco(); resolveOrig(v); };
      ativo = () => terminar(true);
    });
  }
  function fechar() { raiz.classList.remove('on'); raiz.innerHTML = ''; ativo = null; }

  // fundos
  function chaoXadrez(g, a, b, tam = 16) { for (let y = 0; y < GH; y += tam) for (let x = 0; x < GW; x += tam) { g.fillStyle = ((x + y) / tam) % 2 ? a : b; g.fillRect(x, y, tam, tam); } }

  // ---------- 1. Refeitório: pega a bandeja ----------
  const refeitorio = () => ({
    id: 'refeitorio', titulo: L('Pega a bandeja', 'Catch the tray'), dur: 30, metas: [120, 220, 320],
    regra: [L('Pegue os pratos de comida 🍛', 'Catch the food plates 🍛'), L('Fuja do vale de papel 🎫', 'Dodge the paper vouchers 🎫')],
    regraLonga: L('Mova o Heitor com ◀ ▶ (ou arraste). Prato vale +10, vale de papel tira 15.', 'Move Heitor with ◀ ▶ (or drag). A plate is +10, a paper voucher is −15.'),
    licao: L('No <b>Nexora Refeitório</b> não existe vale de papel: o funcionário passa o crachá, o ticket sai e a refeição já é cobrada do setor certo.', 'In <b>Nexora Cafeteria</b> there are no paper vouchers: the employee taps the badge, the ticket prints and the meal is billed to the right department.'),
    ctl: L('◀ ▶ mover · ou arraste o dedo', '◀ ▶ move · or drag your finger'), ctlCurto: L('◀ ▶  mover o Heitor', '◀ ▶  move Heitor'),
    init(s) { s.x = GW / 2; s.itens = []; s.tSpawn = 0; },
    update(s, dt, api) {
      const v = 160; if (s.teclas.esq) s.x -= v * dt; if (s.teclas.dir) s.x += v * dt; if (s.ptr) s.x += (s.ptr.x - s.x) * Math.min(1, dt * 10); s.x = Math.max(16, Math.min(GW - 16, s.x));
      s.tSpawn -= dt; const rit = 0.75 - (30 - s.resta) * 0.012; if (s.tSpawn < 0) { s.tSpawn = Math.max(0.32, rit); s.itens.push({ x: rnd(14, GW - 14), y: -10, v: rnd(55, 85) + (30 - s.resta) * 2.5, ruim: Math.random() < 0.3, c: sorteia(['#ff8a3d', '#22c97a', '#ffd54a', '#ff4d6d']) }); }
      s.itens.forEach((it) => { it.y += it.v * dt; if (!it.pego && it.y > 158 && it.y < 172 && Math.abs(it.x - s.x) < 20) { it.pego = true; if (it.ruim) { api.soma(-15, it.x, 150); api.msg(L('Vale de papel? Aqui não!', 'Paper voucher? Not here!')); } else api.soma(10, it.x, 150); } });
      s.itens = s.itens.filter((it) => !it.pego && it.y < GH + 10);
    },
    draw(g, s) {
      g.fillStyle = '#2f8a5c'; g.fillRect(0, 0, GW, GH); for (let y = 0; y < 120; y += 12) for (let x = (y / 12) % 2 ? 0 : 12; x < GW; x += 24) { g.fillStyle = '#358f62'; g.fillRect(x, y, 12, 12); }
      g.fillStyle = '#e8e6f2'; g.fillRect(0, 120, GW, 6); g.fillStyle = '#8a5e3c'; g.fillRect(0, 176, GW, 24);
      s.itens.forEach((it) => { if (it.ruim) { g.fillStyle = '#f4f1e8'; g.fillRect(it.x - 7, it.y - 4, 14, 9); g.fillStyle = '#ff4d6d'; g.fillRect(it.x - 7, it.y - 4, 14, 2); g.font = '6px "Pixelify Sans"'; g.fillStyle = '#1b1424'; g.textAlign = 'center'; g.fillText('VALE', it.x, it.y - 1); } else { g.fillStyle = '#ffffff'; g.fillRect(it.x - 8, it.y, 16, 3); g.fillRect(it.x - 6, it.y + 3, 12, 1); g.fillStyle = it.c; g.fillRect(it.x - 5, it.y - 3, 10, 3); g.fillStyle = tom(it.c, -0.3); g.fillRect(it.x - 3, it.y - 4, 6, 1); } });
      heitor(g, s.x, 178, { dir: 'se', quadro: s.teclas.esq || s.teclas.dir ? (Math.floor(s.t * 8) % 2) + 1 : 0, t: s.t });
      g.fillStyle = '#9aa3ad'; g.fillRect(s.x - 14, 156, 28, 3); g.fillStyle = '#6a7280'; g.fillRect(s.x - 14, 159, 28, 1);
    },
  });

  // ---------- 2. Estoque: não deixa faltar ----------
  const estoque = () => ({
    id: 'estoque', titulo: L('Não deixa faltar', "Don't run out"), dur: 30, metas: [120, 200, 260],
    regra: [L('As prateleiras vão esvaziando 📦', 'Shelves keep emptying 📦'), L('Toque na que ficar VERMELHA', 'Tap the one that turns RED')],
    regraLonga: L('Toque na prateleira (ou teclas 1 a 4) quando ela passar do mínimo. Comprar cedo demais tira ponto. Deixar zerar tira mais.', 'Tap the shelf (or keys 1 to 4) when it drops below the minimum. Buying too early costs points. Letting it hit zero costs more.'),
    licao: L('O <b>Nexora Estoque</b> faz isso por você: avisa quando um item chega no mínimo e já sugere quanto comprar e de qual fornecedor.', '<b>Nexora Stock</b> does this for you: it warns when an item hits its minimum and suggests how much to buy and from which supplier.'),
    ctl: L('◀ ▶ escolher prateleira · Ⓐ comprar · ou toque nela', '◀ ▶ pick shelf · Ⓐ buy · or tap it'), ctlCurto: L('◀ ▶ escolher  ·  Ⓐ comprar', '◀ ▶ pick  ·  Ⓐ buy'),
    cursor: (s) => [45 + s.sel * 74, 14],
    init(s) { s.prat = ['🧤', '⛑️', '🔩', '☕'].map((ic, i) => ({ ic, n: rnd(0.6, 1), v: rnd(0.05, 0.1), chega: 0, zerou: false })); s.acc = 0; },
    update(s, dt, api) {
      s.acc += dt; const ok = s.prat.every((p) => p.n > 0);
      s.prat.forEach((p, i) => { p.n -= p.v * dt * (1 + (30 - s.resta) / 25); if (p.chega > 0) { p.chega -= dt; if (p.chega <= 0) p.n = 1; } if (p.n <= 0) { p.n = 0; if (!p.zerou) { p.zerou = true; api.soma(-20, 50 + i * 74, 60); api.msg(L('Faltou! A obra parou.', 'Out of stock! Work stopped.')); } } else p.zerou = false; });
      if (s.acc > 0.5) { s.acc = 0; if (ok) { s.pts += 2; } }
    },
    tecla(s, k, api) { if (k === 'esq') s.sel = (s.sel + 3) % 4; if (k === 'dir') s.sel = (s.sel + 1) % 4; if (k === 'acao') comprar(s, s.sel, api); if (k === 'esq' || k === 'dir') som.tique(); },
    clique(s, x, y, api) { const i = Math.floor((x - 12) / 74); if (i >= 0 && i < 4) { s.sel = i; comprar(s, i, api); } },
    draw(g, s, api) {
      g.fillStyle = '#3a3f52'; g.fillRect(0, 0, GW, GH); g.fillStyle = '#77808e'; g.fillRect(0, 168, GW, 32);
      s.prat.forEach((p, i) => {
        const x = 12 + i * 74, baixo = p.n < 0.25; g.fillStyle = baixo && Math.sin(s.t * 12) > 0 ? '#ff4d6d' : '#7c8296'; g.fillRect(x, 26, 66, 140); g.fillStyle = '#2a2d3e'; g.fillRect(x + 3, 29, 60, 134);
        [0, 1, 2, 3].forEach((r) => { g.fillStyle = '#7c8296'; g.fillRect(x + 3, 60 + r * 34, 60, 3); });
        const total = 12, cheio = Math.round(p.n * total); for (let k = 0; k < cheio; k++) { const rr = 3 - Math.floor(k / 3), cc = k % 3; g.fillStyle = ['#c9925a', '#b78048', '#d9a46a'][(k + i) % 3]; g.fillRect(x + 6 + cc * 19, 40 + rr * 34, 16, 18); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 6 + cc * 19, 47 + rr * 34, 16, 2); }
        g.font = '14px sans-serif'; g.textAlign = 'center'; g.fillText(p.ic, x + 33, 6 + 12);
        api.texto(String(i + 1), x + 58, 8, { tam: 8, cor: '#a9a6cf' });
        g.fillStyle = '#ff4d6d'; g.fillRect(x + 3, 29 + 134 * 0.75, 60, 1);
        if (p.chega > 0) api.texto('🚚 ' + p.chega.toFixed(1), x + 33, 176, { tam: 8, cor: '#ffd54a' }); else if (baixo) api.texto(L('COMPRAR!', 'BUY!'), x + 33, 176, { tam: 8, cor: '#ff4d6d' });
      });
    },
  });
  function comprar(s, i, api) { const p = s.prat[i]; if (p.chega > 0) return; if (p.n > 0.55) { api.soma(-5, 45 + i * 74, 40); api.msg(L('Cedo demais: dinheiro parado na prateleira.', 'Too early: cash sitting on the shelf.')); } else api.soma(p.n < 0.25 ? 15 : 5, 45 + i * 74, 40); p.chega = 1.2; som.clique(); }

  // ---------- 3. Rádio: pega o sinal ----------
  const radio = () => ({
    id: 'radio', titulo: L('Pega o sinal', 'Catch the signal'), dur: 30, metas: [100, 180, 260],
    regra: [L('Toque para o radinho subir 📻', 'Tap to make the radio fly up 📻'), L('Pegue as notas ♪ e fuja da estática ⚡', 'Grab the notes ♪, avoid the static ⚡')],
    regraLonga: L('Toque na tela, ▲ ou ESPAÇO para subir. Cada nota vale +10, a estática tira 15.', 'Tap the screen, ▲ or SPACE to go up. Each note is +10, static costs 15.'),
    licao: L('No <b>Nexora Rádio</b> o ouvinte não sofre com sinal: o app toca com a tela bloqueada e, se a internet cair, ele reconecta sozinho.', 'With <b>Nexora Radio</b> listeners never fight the signal: the app plays with the screen locked and reconnects by itself if the internet drops.'),
    ctl: L('Ⓐ, ▲ ou toque na tela para subir', 'Ⓐ, ▲ or tap the screen to go up'), ctlCurto: L('Ⓐ  subir', 'Ⓐ  go up'),
    init(s) { s.y = 90; s.vy = 0; s.obj = []; s.tS = 0; s.inv = 0; radioSom(true, 1, 0.35); },
    parar() { radioSom(false); },
    tecla(s, k) { if (k === 'cima' || k === 'acao') { s.vy = -150; som.pulo(); } },
    clique(s) { s.vy = -150; som.pulo(); },
    update(s, dt, api) {
      s.vy += 380 * dt; s.y += s.vy * dt; if (s.y < 10) { s.y = 10; s.vy = 0; } if (s.y > 180) { s.y = 180; s.vy = -120; }
      s.tS -= dt; if (s.tS < 0) { s.tS = rnd(0.5, 0.9); s.obj.push({ x: GW + 10, y: rnd(20, 175), nota: Math.random() < 0.65 }); }
      if (s.inv > 0) s.inv -= dt;
      s.obj.forEach((o) => { o.x -= (90 + (30 - s.resta) * 2.5) * dt; if (!o.pego && Math.abs(o.x - 60) < 12 && Math.abs(o.y - s.y) < 13) { o.pego = true; if (o.nota) api.soma(10, 60, s.y - 14); else if (s.inv <= 0) { api.soma(-15, 60, s.y - 14); s.inv = 1; api.msg(L('Chiado! Mas o app reconecta sozinho.', 'Static! But the app reconnects by itself.')); } } });
      s.obj = s.obj.filter((o) => o.x > -20 && !o.pego);
    },
    draw(g, s) {
      const gr = g.createLinearGradient(0, 0, 0, GH); gr.addColorStop(0, '#1d2660'); gr.addColorStop(1, '#ff8a5a'); g.fillStyle = gr; g.fillRect(0, 0, GW, GH);
      for (let i = 0; i < 6; i++) { const x = ((i * 70 - s.t * 20) % (GW + 60) + GW + 60) % (GW + 60) - 30; g.fillStyle = '#2a1d5a'; g.fillRect(x, 150 - (i % 3) * 20, 30, 60); g.fillStyle = '#ffd54a'; for (let k = 0; k < 4; k++) g.fillRect(x + 5 + (k % 2) * 12, 158 - (i % 3) * 20 + Math.floor(k / 2) * 12, 4, 4); }
      s.obj.forEach((o) => { if (o.nota) { g.fillStyle = '#5fd3ff'; g.fillRect(o.x - 3, o.y + 2, 5, 4); g.fillRect(o.x + 1, o.y - 8, 2, 11); g.fillRect(o.x + 1, o.y - 8, 6, 2); } else { g.fillStyle = '#ffd54a'; [[0, -8], [-3, -3], [2, -3], [-1, 2], [3, 6]].forEach(([dx, dy]) => g.fillRect(o.x + dx, o.y + dy, 4, 4)); g.fillStyle = '#9aa3ad'; g.fillRect(o.x - 10, o.y - 12, 20, 5); g.fillRect(o.x - 7, o.y - 15, 14, 3); } });
      const pisca = s.inv > 0 && Math.sin(s.t * 30) > 0; if (!pisca) { const y = Math.round(s.y); g.fillStyle = '#ff8a3d'; g.fillRect(48, y - 8, 24, 16); g.fillStyle = '#1b1424'; g.fillRect(50, y - 6, 9, 12); g.fillStyle = '#ffd29e'; g.fillRect(61, y - 6, 9, 5); g.fillStyle = '#ffffff'; g.fillRect(62, y + 1, 2, 2); g.fillRect(66, y + 1, 2, 2); g.fillStyle = '#9aa3ad'; g.fillRect(66, y - 16, 1, 8); g.fillStyle = '#ff4d6d'; g.fillRect(65, y - 17, 3, 2); for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(95,211,255,${0.6 - i * 0.2})`; g.fillRect(70 + i * 4, y - 15 - i, 1, 3 + i * 2); } }
    },
  });

  // ---------- 4. GSI: entrega rápida (dirigindo) ----------
  const gsi = () => ({
    id: 'gsi', titulo: L('Entrega rápida', 'Quick delivery'), dur: 40, metas: [90, 150, 210],
    regra: [L('Dirija o caminhão até a obra que pisca ⛑️', 'Drive the truck to the blinking site ⛑️'), L('Na nuvem ☁️ não tem sinal: a entrega espera', 'Under the cloud ☁️ there is no signal: delivery waits')],
    regraLonga: L('Setas ou ◀ ▲ ▼ ▶ para dirigir. Cada entrega vale +30. Embaixo da nuvem a entrega fica na fila e sobe quando você sai.', 'Arrows or ◀ ▲ ▼ ▶ to drive. Each delivery is +30. Under the cloud the delivery is queued and uploads when you leave.'),
    licao: L('No app da <b>GSI</b> o motorista segue a rota no GPS e confirma a entrega com foto e assinatura. Sem internet, a entrega fica guardada e sobe sozinha depois.', 'In the <b>GSI</b> app the driver follows the GPS route and confirms the delivery with photo and signature. Offline, the delivery is stored and uploads by itself later.'),
    ctl: L('cruz para dirigir · ou segure o dedo para onde quer ir', 'D-pad to drive · or hold your finger where you want to go'), ctlCurto: L('cruz  dirigir o caminhão', 'D-pad  drive the truck'),
    init(s) {
      s.c = { x: 24, y: 100, r: 0 }; s.quarteiroes = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) s.quarteiroes.push({ x: 48 + i * 70, y: 22 + j * 60, w: 44, h: 34, cor: sorteia(['#c2416b', '#5b6472', '#2f8a5c', '#7a5238', '#4b6aa8']) });
      s.obras = []; s.quarteiroes.forEach((q) => s.obras.push({ x: q.x + q.w / 2, y: q.y + q.h + 6 })); s.nuvem = { x: 188, y: 130, r: 34 }; s.fila = 0; s.alvo = null; novoAlvo(s);
    },
    update(s, dt, api) {
      const v = 95 * dt; let dx = 0, dy = 0; if (s.teclas.esq) dx -= v; if (s.teclas.dir) dx += v; if (s.teclas.cima) dy -= v; if (s.teclas.baixo) dy += v;
      if (s.ptr) { const ax = s.ptr.x - s.c.x, ay = s.ptr.y - s.c.y, d = Math.hypot(ax, ay); if (d > 6) { dx = (ax / d) * v; dy = (ay / d) * v; } }
      if (dx || dy) s.c.r = Math.atan2(dy, dx);
      const bate = (x, y) => x < 6 || y < 6 || x > GW - 6 || y > GH - 6 || s.quarteiroes.some((q) => x > q.x - 5 && x < q.x + q.w + 5 && y > q.y - 5 && y < q.y + q.h + 5);
      if (!bate(s.c.x + dx, s.c.y)) s.c.x += dx; if (!bate(s.c.x, s.c.y + dy)) s.c.y += dy;
      const naNuvem = Math.hypot(s.c.x - s.nuvem.x, s.c.y - s.nuvem.y) < s.nuvem.r;
      if (s.alvo && Math.hypot(s.c.x - s.alvo.x, s.c.y - s.alvo.y) < 12) { som.foto(); if (naNuvem) { s.fila++; api.msg(L('Sem sinal: entrega guardada no celular 📴', 'No signal: delivery stored on the phone 📴')); } else api.soma(30, s.alvo.x, s.alvo.y - 10); novoAlvo(s); }
      if (!naNuvem && s.fila) { api.soma(30 * s.fila, s.c.x, s.c.y - 12, `+${30 * s.fila} ☁️→✅`); api.msg(L('Sinal voltou: fila sincronizada sozinha!', 'Signal back: queue synced by itself!')); s.fila = 0; }
    },
    draw(g, s, api) {
      g.fillStyle = '#5a5f73'; g.fillRect(0, 0, GW, GH);
      for (let x = 0; x < GW; x += 16) { g.fillStyle = '#ffd54a'; g.fillRect(x, 102, 8, 1); }
      s.quarteiroes.forEach((q) => { g.fillStyle = '#2fb14a'; g.fillRect(q.x - 3, q.y - 3, q.w + 6, q.h + 6); g.fillStyle = q.cor; g.fillRect(q.x, q.y, q.w, q.h - 6); g.fillStyle = tom(q.cor, -0.3); g.fillRect(q.x, q.y + q.h - 6, q.w, 6); g.fillStyle = 'rgba(255,255,255,.5)'; for (let k = 0; k < 3; k++) g.fillRect(q.x + 6 + k * 13, q.y + 6, 7, 6); });
      g.fillStyle = 'rgba(40,46,70,.55)'; g.beginPath(); g.arc(s.nuvem.x, s.nuvem.y, s.nuvem.r, 0, 7); g.fill(); api.texto('☁️ ' + L('sem sinal', 'no signal'), s.nuvem.x, s.nuvem.y - 6, { tam: 8, cor: '#cfd6e4' });
      if (s.alvo) { const p = Math.sin(s.t * 8) > 0; g.fillStyle = p ? '#ffb020' : '#ff7a1a'; g.fillRect(s.alvo.x - 6, s.alvo.y - 6, 12, 12); g.fillStyle = '#ffffff'; g.fillRect(s.alvo.x - 4, s.alvo.y - 2, 8, 2); api.texto('⛑️', s.alvo.x, s.alvo.y - 20, { tam: 10 }); }
      g.save(); g.translate(Math.round(s.c.x), Math.round(s.c.y)); g.rotate(s.c.r); g.fillStyle = '#f4f1ea'; g.fillRect(-9, -5, 12, 10); g.fillStyle = '#ffb020'; g.fillRect(3, -5, 6, 10); g.fillStyle = '#9fd8ff'; g.fillRect(6, -4, 2, 8); g.fillStyle = '#1b1424'; g.fillRect(-8, -6, 3, 1); g.fillRect(-8, 5, 3, 1); g.fillRect(4, -6, 3, 1); g.fillRect(4, 5, 3, 1); g.restore();
      if (s.fila) api.texto(`📴 ${L('na fila', 'queued')}: ${s.fila}`, 60, 4, { tam: 8, cor: '#ffd54a' });
    },
  });
  function novoAlvo(s) { let o; do { o = sorteia(s.obras); } while (s.alvo && o === s.alvo); s.alvo = o; }

  // ---------- 5. Agenda: quem está livre? ----------
  const agenda = () => {
    const funcoes = [['🎥', L('Cinegrafista', 'Camera op.')], ['🎤', L('Repórter', 'Reporter')], ['🎬', L('Editor', 'Editor')], ['🚐', L('Motorista', 'Driver')]];
    const nomes = ['Lucas', 'Marina', 'Tiago', 'Bia', 'Sérgio', 'Ana', 'Caio', 'Júlia', 'Davi', 'Lara'];
    return {
      id: 'agenda', titulo: L('Quem está livre?', 'Who is free?'), dur: 30, metas: [100, 180, 260],
      regra: [L('A gravação precisa de alguém 🎥', 'The shoot needs someone 🎥'), L('Toque em quem tem a função e está LIVRE 🟢', 'Tap who has the role and is FREE 🟢')],
      regraLonga: L('Toque no cartão certo (ou teclas 1 a 3). 🔴 GRAVANDO já está em outra gravação.', 'Tap the right card (or keys 1 to 3). 🔴 RECORDING is already on another shoot.'),
      licao: L('No <b>Nexora Agenda</b> é o sistema que confere: se a pessoa já está em outra gravação no mesmo horário, ele nem deixa escalar.', 'In <b>Nexora Agenda</b> the system checks: if someone is already on another shoot at that time, it will not let you book them.'),
      ctl: L('◀ ▶ escolher · Ⓐ confirmar · ou toque no cartão', '◀ ▶ pick · Ⓐ confirm · or tap the card'), ctlCurto: L('◀ ▶ escolher  ·  Ⓐ escalar', '◀ ▶ pick  ·  Ⓐ book'),
      cursor: (s) => [60 + s.sel * 100, 50],
      init(s) { nova(s); },
      update() {},
      tecla(s, k, api) { if (k === 'esq') s.sel = (s.sel + 2) % 3; if (k === 'dir') s.sel = (s.sel + 1) % 3; if (k === 'esq' || k === 'dir') som.tique(); if (k === 'acao') escolhe(s, s.sel, api); },
      clique(s, x, y, api) { if (y > 60 && y < 180) { const i = Math.floor((x - 14) / 100); if (i >= 0 && i < 3) { s.sel = i; escolhe(s, i, api); } } },
      draw(g, s, api) {
        g.fillStyle = '#1b1640'; g.fillRect(0, 0, GW, GH); g.fillStyle = '#2a2350'; g.fillRect(0, 0, GW, 52);
        api.texto(L('Gravação:', 'Shoot:') + ' ' + s.prog + ' · ' + L('precisa de', 'needs'), GW / 2, 10, { tam: 8, cor: '#cfc8ff' });
        api.texto(s.pede[0] + ' ' + s.pede[1], GW / 2, 24, { tam: 16, cor: '#ffd54a' });
        s.cards.forEach((c, i) => {
          const x = 14 + i * 100, sel = s.erro === i ? '#ff4d6d' : s.certo === i ? '#22e58a' : '#3c3a84';
          g.fillStyle = sel; g.fillRect(x - 2, 62, 96, 116); g.fillStyle = '#efeaff'; g.fillRect(x, 64, 92, 112);
          // rostinho pixel
          g.fillStyle = c.pele; g.fillRect(x + 34, 74, 24, 22); g.fillStyle = c.cabelo; g.fillRect(x + 32, 70, 28, 8); g.fillRect(x + 32, 70, 4, 16); g.fillRect(x + 56, 70, 4, 16); g.fillStyle = '#1b1424'; g.fillRect(x + 40, 84, 3, 3); g.fillRect(x + 49, 84, 3, 3); g.fillRect(x + 43, 91, 6, 1);
          g.fillStyle = c.roupa; g.fillRect(x + 30, 96, 32, 12);
          api.texto(c.nome, x + 46, 112, { tam: 10, cor: '#1b1424', sombra: false });
          api.texto(c.f[0] + ' ' + c.f[1], x + 46, 126, { tam: 8, cor: '#4a4570', sombra: false });
          g.fillStyle = c.livre ? '#22c97a' : '#e2453a'; g.fillRect(x + 8, 146, 76, 18); api.texto(c.livre ? L('🟢 LIVRE', '🟢 FREE') : L('🔴 GRAVANDO', '🔴 RECORDING'), x + 46, 151, { tam: 8, sombra: false });
          api.texto(String(i + 1), x + 84, 66, { tam: 8, cor: '#8a84b8', sombra: false });
        });
      },
    };
    function nova(s) {
      s.pede = sorteia(funcoes); s.prog = sorteia([L('Feira do Livro', 'Book fair'), L('Jogo no estádio', 'Stadium match'), L('Entrevista', 'Interview'), L('Show na orla', 'Beach concert')]);
      const outra = sorteia(funcoes.filter((f) => f !== s.pede)); const ns = [...nomes].sort(() => Math.random() - 0.5);
      const look = () => ({ pele: sorteia(['#f2c9a0', '#d9a479', '#a8724a', '#7a4e2e']), cabelo: sorteia(['#3f2618', '#1b1424', '#a06a3c', '#d9a46a']), roupa: sorteia(['#5b6472', '#c2416b', '#2f8a5c', '#4b6aa8']) });
      s.cards = [{ f: s.pede, livre: true, certo: true }, { f: s.pede, livre: false }, { f: outra, livre: Math.random() < 0.6 }].sort(() => Math.random() - 0.5).map((c, i) => ({ ...c, nome: ns[i], ...look() }));
      s.t0 = s.t; s.erro = -1; s.certo = -1;
    }
    function escolhe(s, i, api) {
      const c = s.cards[i], x = 60 + i * 100;
      if (c.certo) { s.certo = i; api.soma(10 + Math.max(0, 10 - Math.round((s.t - s.t0) * 4)), x, 60); setTimeout(() => nova(s), 250); }
      else { s.erro = i; api.soma(-5, x, 60); api.msg(!c.livre ? L(`${c.nome} já está gravando em outro lugar!`, `${c.nome} is already recording elsewhere!`) : L(`${c.nome} não é ${s.pede[1]}.`, `${c.nome} is not a ${s.pede[1]}.`)); }
    }
  };

  // ---------- 6. Studio: cadeira vaga ----------
  const studio = () => ({
    id: 'studio', titulo: L('Cadeira vaga', 'Free chair'), dur: 30, metas: [80, 140, 200],
    regra: [L('Chegou cliente na porta 💈', 'A client is at the door 💈'), L('Toque numa cadeira VAZIA', 'Tap an EMPTY chair')],
    regraLonga: L('Toque na cadeira livre (ou 1 a 3). Cadeira ocupada não dá. Cliente que espera demais vai embora.', 'Tap the free chair (or 1 to 3). Busy chairs do not work. Clients who wait too long leave.'),
    licao: L('No <b>Nexora Studio</b> o cliente agenda pelo site, sem criar conta, e o sistema só mostra horário vago. Nunca dois clientes na mesma cadeira.', 'In <b>Nexora Studio</b> clients book on the website without an account, and only free slots are shown. Never two clients in the same chair.'),
    ctl: L('◀ ▶ escolher cadeira · Ⓐ sentar o cliente · ou toque', '◀ ▶ pick chair · Ⓐ seat the client · or tap'), ctlCurto: L('◀ ▶ cadeira  ·  Ⓐ sentar', '◀ ▶ chair  ·  Ⓐ seat'),
    cursor: (s) => [50 + s.sel * 84, 6],
    init(s) { s.cad = [0, 0, 0].map(() => ({ ocup: 0, dur: 1, c: null })); s.fila = []; s.tC = 0.5; },
    update(s, dt, api) {
      s.cad.forEach((c) => { if (c.ocup > 0) { c.ocup -= dt; if (c.ocup <= 0) { c.c = null; som.clique(); } } });
      s.tC -= dt; if (s.tC < 0 && s.fila.length < 4) { s.tC = rnd(0.9, 1.6) - (30 - s.resta) * 0.015; s.fila.push({ esp: 0, cor: sorteia(['#c2416b', '#4b6aa8', '#2f8a5c', '#ffb020']), cab: sorteia(['#3f2618', '#1b1424', '#d9a46a']) }); }
      s.fila.forEach((c) => (c.esp += dt)); if (s.fila[0] && s.fila[0].esp > 6) { s.fila.shift(); api.soma(-10, 290, 80); api.msg(L('Cliente cansou de esperar e foi embora.', 'A client got tired of waiting and left.')); }
    },
    tecla(s, k, api) { if (k === 'esq') s.sel = (s.sel + 2) % 3; if (k === 'dir') s.sel = (s.sel + 1) % 3; if (k === 'esq' || k === 'dir') som.tique(); if (k === 'acao') senta(s, s.sel, api); },
    clique(s, x, y, api) { const i = Math.floor((x - 16) / 84); if (i >= 0 && i < 3 && y > 40) { s.sel = i; senta(s, i, api); } },
    draw(g, s, api) {
      g.fillStyle = '#fbeef7'; g.fillRect(0, 0, GW, GH); for (let x = 0; x < GW; x += 20) { g.fillStyle = '#f3dbec'; g.fillRect(x, 0, 10, 110); }
      chaoXadrez(g, '#e9e2f0', '#2a2350', 16); g.fillStyle = '#fbeef7'; g.fillRect(0, 0, GW, 110); for (let x = 0; x < GW; x += 20) { g.fillStyle = '#f3dbec'; g.fillRect(x, 0, 10, 110); }
      s.cad.forEach((c, i) => {
        const x = 16 + i * 84; g.fillStyle = '#a9c8ec'; g.fillRect(x + 8, 20, 52, 50); g.fillStyle = '#cfe6ff'; g.fillRect(x + 12, 24, 10, 42);
        g.fillStyle = '#7a1f5c'; g.fillRect(x + 14, 96, 40, 10); g.fillRect(x + 14, 74, 8, 24); g.fillStyle = '#c0c4d0'; g.fillRect(x + 30, 106, 6, 16); g.fillRect(x + 20, 120, 26, 4);
        if (c.c) { g.fillStyle = c.c.cab; g.fillRect(x + 26, 68, 16, 8); g.fillStyle = '#f2c9a0'; g.fillRect(x + 28, 74, 12, 12); g.fillStyle = '#ffffff'; g.fillRect(x + 22, 86, 26, 12); g.fillStyle = '#22c97a'; g.fillRect(x + 10, 132, 48 * (c.ocup / c.dur), 4); g.fillStyle = '#7a1f5c'; g.fillRect(x + 8, 138, 52, 13); api.texto(L('ocupada', 'busy'), x + 34, 140, { tam: 8, cor: '#ffffff', sombra: false }); }
        else { g.fillStyle = '#22a86a'; g.fillRect(x + 8, 138, 52, 15); api.texto(L('LIVRE', 'FREE'), x + 34, 139, { tam: 10, cor: '#ffffff', sombra: false }); }
        api.texto(String(i + 1), x + 6, 8, { tam: 8, cor: '#8a84b8', sombra: false });
      });
      g.fillStyle = '#5a3a2a'; g.fillRect(270, 30, 46, 100); g.fillStyle = '#ffd54a'; g.fillRect(274, 34, 38, 92);
      s.fila.forEach((c, k) => { const y = 150 + k * 0, x = 290 - k * 16; g.fillStyle = c.cab; g.fillRect(x - 5, 128 - 26 + 0, 10, 5); g.fillStyle = '#f2c9a0'; g.fillRect(x - 4, 128 - 22, 8, 8); g.fillStyle = c.cor; g.fillRect(x - 6, 128 - 14, 12, 14); if (k === 0 && c.esp > 4 && Math.sin(s.t * 10) > 0) api.texto('!', x, 92, { tam: 10, cor: '#ff4d6d' }); });
      api.texto(L('fila', 'queue') + ': ' + s.fila.length, 290, 168, { tam: 8, cor: '#7a1f5c', sombra: false });
    },
  });
  function senta(s, i, api) { const c = s.cad[i]; if (!s.fila.length) return; if (c.c) { api.soma(-5, 50 + i * 84, 60); api.msg(L('Ocupada! Nunca dois clientes na mesma cadeira.', 'Busy! Never two clients in the same chair.')); return; } c.c = s.fila.shift(); c.dur = c.ocup = rnd(2.5, 4.5); api.soma(10, 50 + i * 84, 60); }

  // ---------- 7. Licenças: pega o hacker ----------
  const licencas = () => ({
    id: 'licencas', titulo: L('Pega o hacker', 'Catch the hacker'), dur: 30, metas: [100, 180, 260],
    regra: [L('Chaves saem dos servidores 🔑', 'Keys pop out of the servers 🔑'), L('Toque só nas FALSAS 💀', 'Tap only the FAKE ones 💀')],
    regraLonga: L('Chave verde ✓ é de cliente em dia: deixe passar. Chave vermelha 💀 foi adulterada: toque nela antes que entre.', 'A green ✓ key belongs to a paying client: let it pass. A red 💀 key was tampered with: tap it before it gets in.'),
    licao: L('No <b>Nexora Licenças</b> cada chave é assinada com Ed25519. Se alguém muda um caractere, a assinatura não confere e o sistema não abre.', 'In <b>Nexora Licenses</b> every key is signed with Ed25519. Change one character and the signature fails, so the system will not open.'),
    ctl: L('cruz escolhe o servidor · Ⓐ bloqueia · ou toque direto na chave', 'D-pad picks the server · Ⓐ blocks · or tap the key'), ctlCurto: L('cruz escolher  ·  Ⓐ bloquear', 'D-pad pick  ·  Ⓐ block'),
    cursor: (s) => [cx(s.sel), cy(s.sel) - 44],
    tecla(s, k, api) { const c = s.sel % 3, r = Math.floor(s.sel / 3); if (k === 'esq') s.sel = r * 3 + (c + 2) % 3; if (k === 'dir') s.sel = r * 3 + (c + 1) % 3; if (k === 'cima' || k === 'baixo') s.sel = ((r + 1) % 2) * 3 + c; if (k !== 'acao') som.tique(); else bate(s, s.sel, api); },
    init(s) { s.slots = Array.from({ length: 6 }, () => null); s.tS = 0.3; },
    update(s, dt, api) {
      s.tS -= dt; if (s.tS < 0) { s.tS = Math.max(0.35, 0.8 - (30 - s.resta) * 0.015); const l = s.slots.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0); if (l.length) s.slots[sorteia(l)] = { falsa: Math.random() < 0.5, vida: Math.max(0.9, 1.7 - (30 - s.resta) * 0.025), t: 0 }; }
      s.slots.forEach((k, i) => { if (!k) return; k.t += dt; if (k.t > k.vida) { if (k.falsa && !k.pego) { api.soma(-10, cx(i), cy(i) - 10); api.msg(L('Uma chave falsa entrou!', 'A fake key got in!')); } s.slots[i] = null; } });
    },
    clique(s, x, y, api) { s.slots.forEach((k, i) => { if (Math.abs(x - cx(i)) < 44 && Math.abs(y - cy(i)) < 34) { s.sel = i; bate(s, i, api); } }); },
    draw(g, s, api) {
      g.fillStyle = '#141625'; g.fillRect(0, 0, GW, GH);
      for (let i = 0; i < 6; i++) { const x = cx(i), y = cy(i); g.fillStyle = '#2a2d3e'; g.fillRect(x - 44, y - 34, 88, 68); for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) { g.fillStyle = Math.sin(s.t * 4 + r + c * 2 + i) > 0 ? '#3fc3ff' : '#1b1d2b'; g.fillRect(x - 38 + c * 10, y + 22 + (r % 2) * 4, 4, 2); } g.fillStyle = '#0b0c16'; g.fillRect(x - 36, y - 26, 72, 40);
        const k = s.slots[i]; if (k) { const sobe = Math.min(1, k.t * 6), cor = k.falsa ? '#ff4d6d' : '#22e58a'; g.fillStyle = cor; g.fillRect(x - 18, y - 12 - sobe * 4, 12, 12); g.fillStyle = '#0b0c16'; g.fillRect(x - 15, y - 9 - sobe * 4, 6, 6); g.fillStyle = cor; g.fillRect(x - 6, y - 8 - sobe * 4, 24, 4); g.fillRect(x + 10, y - 4 - sobe * 4, 3, 5); g.fillRect(x + 15, y - 4 - sobe * 4, 3, 4); api.texto(k.falsa ? '💀' : '✓', x + 22, y - 18 - sobe * 4, { tam: 10, cor }); g.fillStyle = cor; g.fillRect(x - 36, y + 12, 72 * (1 - k.t / k.vida), 2); } }
    },
  });
  const cx = (i) => 56 + (i % 3) * 104, cy = (i) => 60 + Math.floor(i / 3) * 90;
  function bate(s, i, api) { const k = s.slots[i]; if (!k) { som.tique(); return; } if (k.falsa) api.soma(10, cx(i), cy(i) - 12); else { api.soma(-10, cx(i), cy(i) - 12); api.msg(L('Essa era de um cliente em dia!', 'That one belonged to a paying client!')); } s.slots[i] = null; }

  // ---------- 8. Cobrinha Nexora (segredo do fliperama) ----------
  const cobrinha = () => ({
    id: 'cobrinha', titulo: L('Cobrinha Nexora', 'Nexora Snake'), dur: 0, metas: [50, 120, 200],
    regra: [L('Coma os chips 💠 da Nexora', 'Eat the Nexora chips 💠'), L('Não bata na parede nem em você', 'Do not hit the wall or yourself')],
    regraLonga: L('Setas, ◀ ▲ ▼ ▶ ou deslize o dedo para virar.', 'Arrows, ◀ ▲ ▼ ▶ or swipe to turn.'), licao: '',
    ctl: L('cruz ou deslize o dedo para virar', 'D-pad or swipe to turn'), ctlCurto: L('cruz  virar a cobrinha', 'D-pad  turn the snake'),
    init(s) { s.cob = [[10, 6], [9, 6], [8, 6]]; s.d = [1, 0]; s.prox = [1, 0]; s.acc = 0; chip(s); },
    tecla(s, k) { const m = { esq: [-1, 0], dir: [1, 0], cima: [0, -1], baixo: [0, 1] }[k]; if (m && (m[0] !== -s.d[0] || m[1] !== -s.d[1])) s.prox = m; },
    solta(s) { const [x0, y0] = s.ptr.ini, dx = s.ptr.x - x0, dy = s.ptr.y - y0; if (Math.hypot(dx, dy) < 12) return; this.tecla(s, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'dir' : 'esq') : dy > 0 ? 'baixo' : 'cima'); },
    update(s, dt, api) {
      s.acc += dt; const v = Math.max(0.06, 0.13 - s.pts * 0.0003); if (s.acc < v) return; s.acc = 0; s.d = s.prox;
      const [hx, hy] = s.cob[0], n = [hx + s.d[0], hy + s.d[1]];
      if (n[0] < 0 || n[1] < 0 || n[0] >= 20 || n[1] >= 12 || s.cob.some(([x, y]) => x === n[0] && y === n[1])) { som.erro(); return api.acabar(); }
      s.cob.unshift(n); if (n[0] === s.chip[0] && n[1] === s.chip[1]) { api.soma(10, n[0] * 16 + 8, n[1] * 16 + 4); som.chip(); chip(s); } else s.cob.pop();
    },
    draw(g, s) {
      chaoXadrez(g, '#14102e', '#1b1640', 16);
      const [x, y] = s.chip; g.fillStyle = Math.sin(s.t * 8) > 0 ? '#5fd3ff' : '#a98cff'; g.fillRect(x * 16 + 5, y * 16 + 2 + 4, 6, 6); g.fillRect(x * 16 + 3, y * 16 + 6, 10, 4); g.fillRect(x * 16 + 7, y * 16 + 2, 2, 12);
      s.cob.forEach(([cx_, cy_], i) => { g.fillStyle = i ? (i % 2 ? '#22c97a' : '#1fae6a') : '#3fe39a'; g.fillRect(cx_ * 16 + 1, cy_ * 16 + 1, 14, 14); if (!i) { g.fillStyle = '#1b1424'; g.fillRect(cx_ * 16 + 4, cy_ * 16 + 4, 3, 3); g.fillRect(cx_ * 16 + 9, cy_ * 16 + 4, 3, 3); g.fillStyle = '#e2b862'; g.fillRect(cx_ * 16 + 3, cy_ * 16 + 3, 5, 1); g.fillRect(cx_ * 16 + 8, cy_ * 16 + 3, 5, 1); } });
    },
  });
  function chip(s) { let c; do { c = [(Math.random() * 20) | 0, (Math.random() * 12) | 0]; } while (s.cob.some(([x, y]) => x === c[0] && y === c[1])); s.chip = c; }

  // ---------- 9. Quiz do Heitor (texto, sem pressa) ----------
  function quiz() {
    const perg = [
      [L('Onde o App Rádio Atalaia está publicado?', 'Where is the Rádio Atalaia app published?'), [L('Google Play e App Store', 'Google Play and App Store'), L('Só no site', 'Only on the website'), L('Em CD', 'On CD')]],
      [L('Quantos testes automatizados os produtos Nexora somam?', 'How many automated tests do Nexora products add up to?'), ['2.285', '85', L('Nenhum', 'None')]],
      [L('O que o sistema da GSI emite direto na SEFAZ?', 'What does the GSI system issue straight to SEFAZ?'), [L('Nota fiscal eletrônica', 'E-invoices'), L('Passaportes', 'Passports'), L('Figurinhas', 'Stickers')]],
      [L('Em que cidade fica a Nexora?', 'Which city is Nexora in?'), ['Aracaju/SE', 'Recife/PE', 'Salvador/BA']],
      [L('O que o Nexora Agenda nunca deixa acontecer?', 'What does Nexora Agenda never allow?'), [L('A mesma pessoa em duas gravações ao mesmo tempo', 'Same person on two shoots at once'), L('Gravar ao vivo', 'Recording live'), L('Abrir no celular', 'Opening on a phone')]],
      [L('Como o cliente agenda no Nexora Studio?', 'How do clients book in Nexora Studio?'), [L('Pelo site, sem criar conta', 'On the website, no account needed'), L('Só por carta', 'Only by letter'), L('Não agenda', 'They cannot')]],
      [L('Qual o nome do cachorro da sede?', "What is the HQ dog's name?"), ['Caramelo', 'Rex', 'Bolt']],
    ];
    return new Promise((resolve) => {
      const lista = perg.sort(() => Math.random() - 0.5).slice(0, 5); let i = 0, pts = 0, sel = 0;
      raiz.classList.add('on');
      const bts = () => [...raiz.querySelectorAll('.qz-b, .acoes .btn')];
      const marca = () => bts().forEach((b, k) => b.classList.toggle('sel', k === sel));
      const soltar = focar({ dir: (d) => { const n = bts().length; if (!n) return; if (d === 'cima' || d === 'esq') sel = (sel + n - 1) % n; if (d === 'baixo' || d === 'dir') sel = (sel + 1) % n; som.tique(); marca(); }, a: () => { const b = bts()[sel]; b && !b.disabled && b.click(); }, b: () => { const x = raiz.querySelector('#jx'); x && x.click(); } });
      const fim = (v) => { soltar(); resolve(v); };
      const mostra = () => {
        if (i >= lista.length) {
          const est = [20, 35, 50].filter((m) => pts >= m).length; est >= 2 ? som.conquista() : som.ok();
          raiz.innerHTML = `<div class="jcard"><header class="jtop"><b>${L('Quiz do Heitor', "Heitor's quiz")}</b><span></span><button class="jx" id="jx" type="button">✕</button></header><div class="jfim estatico"><div class="estrelas">${[0, 1, 2].map((k) => `<span class="${k < est ? 'on' : ''}" style="animation-delay:${k * 0.18}s">★</span>`).join('')}</div><b>${pts / 10}/5 · ${pts} ${L('pontos', 'points')}</b></div><div class="jbaixo"><div class="licao"><b>💡</b><p>${L('Agora você conhece o trabalho do Heitor melhor que muito recrutador 😄', 'Now you know Heitor\'s work better than many recruiters 😄')}</p></div><div class="acoes"><button class="btn" id="jd" type="button">↺ ${L('Jogar de novo', 'Play again')}</button><button class="btn pri" id="jv" type="button">${L('Voltar à sede', 'Back to the HQ')}</button></div></div></div>`;
          raiz.querySelector('#jd').onclick = () => fim({ pontos: pts, est, denovo: true });
          raiz.querySelector('#jv').onclick = () => { fechar(); fim({ pontos: pts, est }); };
          raiz.querySelector('#jx').onclick = () => { fechar(); fim({ pontos: pts, est }); };
          sel = 1; marca(); return;
        }
        const [q, ops] = lista[i]; const ordem = ops.map((o, k) => [o, k === 0]).sort(() => Math.random() - 0.5);
        raiz.innerHTML = `<div class="jcard"><header class="jtop"><b>${L('Quiz do Heitor', "Heitor's quiz")}</b><span class="jhud"><span>${i + 1}/5</span><span>⭐ ${pts}</span></span><button class="jx" id="jx" type="button">✕</button></header><div class="qz"><h4>${esc(q)}</h4>${ordem.map(([o, c], k) => `<button type="button" class="qz-b" data-c="${c ? 1 : 0}"><span>${k + 1}</span>${esc(o)}</button>`).join('')}</div></div>`;
        raiz.querySelector('#jx').onclick = () => { fechar(); fim(null); }; sel = 0; marca();
        raiz.querySelectorAll('.qz-b').forEach((b) => b.addEventListener('click', () => { if (b.dataset.c === '1') { pts += 10; som.acerto(); b.classList.add('ok'); } else { som.erro(); b.classList.add('err'); raiz.querySelector('[data-c="1"]').classList.add('ok'); } raiz.querySelectorAll('.qz-b').forEach((x) => (x.disabled = true)); i++; setTimeout(mostra, 900); }));
      };
      mostra(); ativo = () => { fechar(); fim(null); };
    });
  }

  const JOGOS = { refeitorio, estoque, radio, gsi, agenda, studio, licencas, cobrinha };
  return {
    async jogar(id) {
      let r;
      do { r = id === 'quiz' ? await quiz() : await abrir(JOGOS[id]()); if (r) ctx.registrar(id, r); } while (r && r.denovo);
      fechar(); return r;
    },
    ativo: () => raiz.classList.contains('on'),
    cancelar: () => ativo && ativo(),
  };
}
