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
        <p class="jctl" id="jobj">${def.ctl}</p>${PAD}<div class="jbaixo" id="jbaixo"></div></div>`;
      ligarPad(raiz);
      const cv = raiz.querySelector('#jc'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
      const s = { nivel: 0, jogado: 0, pag: 0, t: 0, pts: 0, resta: def.dur || 0, fase: 'intro', conta: 3.6, teclas: {}, msg: '', tMsg: 0, ptr: null, sel: 0, tremor: 0, parts: [], combo: 0, tCombo: 0 };
      const api = {
        soma(n, x, y, txt) {
          if (n > 0 && x !== undefined) { s.combo++; s.tCombo = 2.2; if (s.combo >= 3) { const b = Math.min(10, Math.floor(s.combo / 3) * 2); n += b; } for (let k = 0; k < 10; k++) s.parts.push({ x, y, vx: rnd(-60, 60), vy: rnd(-90, -20), v: 0.7, c: sorteia(['#ffd54a', '#5fd3ff', '#22e58a', '#ff6bd6']) }); }
          if (n < 0) { s.combo = 0; s.tremor = window.SEDE_CALMO ? 0 : 0.25; try { navigator.vibrate && navigator.vibrate(40); } catch (e) {} }
          s.pts = Math.max(0, s.pts + n); s.flut = s.flut || []; if (x !== undefined) s.flut.push({ x, y, txt: txt || (n > 0 ? '+' + n : String(n)), cor: n >= 0 ? '#22e58a' : '#ff4d6d', v: 1 }); n > 0 ? som.acerto() : som.erro();
        },
        msg(m) { s.msg = m; s.tMsg = 1.8; },
        acabar() { terminar(); },
      };
      def.init(s, api);
      let ult = performance.now(), raf = 0, vivo = true, final = null;
      function texto(t, x, y, { tam = 8, cor = '#f4f2ff', alin = 'center', sombra = true } = {}) { g.font = `${tam}px "Pixelify Sans"`; g.letterSpacing = '0.2px'; g.textAlign = alin; g.textBaseline = 'top'; if (sombra) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillText(t, x + 1, y + 1); } g.fillStyle = cor; g.fillText(t, x, y); }
      api.texto = texto;
      api.cursor = (x, y) => { const b = Math.round(Math.sin(s.t * 8) * 2); g.fillStyle = '#ffd54a'; g.fillRect(x - 4, y + b, 9, 2); g.fillRect(x - 3, y + 2 + b, 7, 2); g.fillRect(x - 2, y + 4 + b, 5, 2); g.fillRect(x - 1, y + 6 + b, 3, 2); };
      function hud() { const prox = def.metas.find((m) => s.pts < m); raiz.querySelector('#jhud').innerHTML = `${def.fases ? `<span>${L('Fase', 'Stage')} ${s.nivel + 1}/3</span>` : ''}${def.dur ? `<span>⏱ ${Math.max(0, Math.ceil(s.resta))}</span>` : ''}<span>⭐ ${s.pts}${prox ? `<small>/${prox}</small>` : ''}</span>`; }
      function quebra(t, n) { const r = []; let l = ''; String(t).split(' ').forEach((w) => { if ((l + ' ' + w).trim().length > n) { r.push(l.trim()); l = w; } else l += ' ' + w; }); if (l.trim()) r.push(l.trim()); return r; }
      function objetivo() { const f = def.fases && def.fases[s.nivel]; raiz.querySelector('#jobj').innerHTML = f ? `<b>🎯 ${esc(f.obj || f.dica)}</b><br><span>${def.ctl}</span>` : def.ctl; }
      function telaIntro() {
        const tela = raiz.querySelector('.jtela'); let el = tela.querySelector('.jintro'); if (!el) { el = document.createElement('div'); el.className = 'jintro'; tela.appendChild(el); } tela.classList.add('intro');
        const toque = matchMedia('(pointer:coarse)').matches;
        if (s.pag === 0) el.innerHTML = `<p class="ji-k">${L('missão', 'mission')}</p><div class="ji-cli"><span class="ji-r">${def.missao ? def.missao.r : '🎮'}</span><div><b>${esc(def.missao ? def.missao.quem : def.titulo)}</b><p>${def.missao ? def.missao.txt : esc(def.regra.join(' '))}</p></div></div>
          ${def.fases ? `<ol class="ji-fases">${def.fases.map((f, k) => `<li><b>${L('Fase', 'Stage')} ${k + 1}</b> ${esc(f.nome)}</li>`).join('')}</ol>` : ''}<p class="ji-go">${toque ? L('toque para continuar', 'tap to continue') : L('Ⓐ / Enter para continuar', 'Ⓐ / Enter to continue')} ▶</p>`;
        else { el.innerHTML = `<p class="ji-k">${L('como jogar', 'how to play')}</p><ul class="ji-leg">${(def.legenda || []).map((l, k) => `<li><canvas width="28" height="28" data-lg="${k}"></canvas><span>${l[1]}</span></li>`).join('')}</ul><p class="ji-ctl">🕹️ ${def.ctl}</p><p class="ji-go">${toque ? L('toque para começar', 'tap to start') : L('Ⓐ / Enter para começar', 'Ⓐ / Enter to start')} ▶</p>`;
          el.querySelectorAll('[data-lg]').forEach((c) => { const gg = c.getContext('2d'); gg.imageSmoothingEnabled = false; def.legenda[+c.dataset.lg][0](gg, s); }); }
        el.onclick = () => comecar();
      }
      function loop(t) {
        if (!vivo) return; const dt = Math.min(0.05, (t - ult) / 1000); ult = t; s.t += dt;
        if (s.fase === 'conta') { const antes = Math.ceil(s.conta); s.conta -= dt; if (Math.ceil(s.conta) !== antes && s.conta > 0.6) som.tique(); if (s.conta <= 0) { s.fase = 'jogo'; } else if (s.conta <= 0.6 && antes > 0.6 + 0) som.ok(); }
        else if (s.fase === 'banner') { s.tBan -= dt; if (s.tBan <= 0) { s.fase = 'jogo'; objetivo(); } }
        else if (s.fase === 'jogo') { def.update(s, dt, api); s.jogado += dt; if (def.fases && s.nivel < 2 && s.jogado >= (def.dur / 3) * (s.nivel + 1)) { s.nivel++; s.fase = 'banner'; s.tBan = 2.4; som.conquista(); def.novaFase && def.novaFase(s, s.nivel, api); }
          if (def.dur) { s.resta -= dt; if (s.resta <= 5 && Math.ceil(s.resta) !== Math.ceil(s.resta + dt)) som.tique(); if (s.resta <= 0) return terminar(); } }
        if (s.tMsg > 0) s.tMsg -= dt; if (s.tCombo > 0) { s.tCombo -= dt; if (s.tCombo <= 0) s.combo = 0; } if (s.tremor > 0) s.tremor -= dt;
        g.setTransform(1, 0, 0, 1, 0, 0); if (s.tremor > 0) g.translate(Math.round(rnd(-3, 3)), Math.round(rnd(-2, 2)));
        def.draw(g, s, api);
        if (s.fase === 'jogo' && def.cursor) { const c = def.cursor(s); if (c) api.cursor(c[0], c[1]); }
        s.parts.forEach((p) => { p.v -= dt; p.vy += 220 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); }); s.parts = s.parts.filter((p) => p.v > 0);
        (s.flut || []).forEach((f) => { f.v -= dt; f.y -= dt * 20; texto(f.txt, f.x, f.y, { tam: 10, cor: f.cor }); }); if (s.flut) s.flut = s.flut.filter((f) => f.v > 0);
        if (s.combo >= 3 && s.fase === 'jogo') texto(`COMBO x${s.combo}`, GW - 6, 6, { tam: 10, cor: '#ffd54a', alin: 'right' });
        if (s.tMsg > 0 && s.msg) { g.fillStyle = '#fffef6'; g.fillRect(14, GH - 30, GW - 28, 22); g.fillStyle = '#1b1424'; g.fillRect(14, GH - 30, GW - 28, 2); g.fillRect(14, GH - 10, GW - 28, 2); texto(s.msg, GW / 2, GH - 24, { tam: 8, cor: '#1b1424', sombra: false }); }
        g.setTransform(1, 0, 0, 1, 0, 0);
        if (s.fase === 'banner') { const f = def.fases[s.nivel]; g.fillStyle = 'rgba(8,6,24,.86)'; g.fillRect(0, 0, GW, GH); g.fillStyle = '#ffd54a'; g.fillRect(0, 58, GW, 3); g.fillRect(0, 150, GW, 3);
          texto(`${L('FASE', 'STAGE')} ${s.nivel + 1}/3`, GW / 2, 70, { tam: 12, cor: '#ffd54a' }); texto(f.nome, GW / 2, 88, { tam: 16, cor: '#ffffff' }); quebra(f.dica, 40).forEach((l, k) => texto(l, GW / 2, 110 + k * 12, { tam: 10, cor: '#e9e6ff' })); }
        if (s.fase === 'conta') texto(s.conta > 0.6 ? String(Math.ceil(s.conta - 0.6)) : L('VAI!', 'GO!'), GW / 2, GH / 2 - 24, { tam: 32, cor: '#ffd54a' });
        hud(); raf = requestAnimationFrame(loop);
      }
      raf = requestAnimationFrame(loop);
      const comecar = () => { if (s.fase !== 'intro') return; som.clique(); if (s.pag === 0 && def.legenda) { s.pag = 1; telaIntro(); return; } const el = raiz.querySelector('.jintro'); el && el.remove(); raiz.querySelector('.jtela').classList.remove('intro'); s.fase = 'conta'; s.conta = 3.6; objetivo(); };
      telaIntro();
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

  // ícones das legendas (desenhados no mesmo estilo do jogo)
  const IC = {
    prato(g) { g.fillStyle = '#ffffff'; g.fillRect(6, 16, 16, 3); g.fillRect(8, 19, 12, 1); g.fillStyle = '#ff8a3d'; g.fillRect(9, 13, 10, 3); },
    vale(g) { g.fillStyle = '#f4f1e8'; g.fillRect(5, 9, 18, 11); g.fillStyle = '#ff4d6d'; g.fillRect(5, 9, 18, 3); g.fillStyle = '#1b1424'; g.fillRect(8, 14, 12, 1); g.fillRect(8, 16, 8, 1); },
    cracha(g) { cracha(g, 14, 14); },
    bandeja(g) { g.fillStyle = '#9aa3ad'; g.fillRect(4, 14, 20, 3); g.fillStyle = '#6a7280'; g.fillRect(4, 17, 20, 1); },
    caixa(g) { g.fillStyle = '#c9925a'; g.fillRect(6, 8, 16, 14); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(6, 14, 16, 2); },
    linhaV(g) { g.fillStyle = '#2a2d3e'; g.fillRect(2, 4, 24, 20); g.fillStyle = '#ff4d6d'; g.fillRect(2, 18, 24, 2); },
    linhaA(g) { g.fillStyle = '#2a2d3e'; g.fillRect(2, 4, 24, 20); g.fillStyle = '#ffd54a'; g.fillRect(2, 13, 24, 2); },
    fogo(g) { g.font = '18px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🔥', 14, 15); },
    nota(g) { g.fillStyle = '#5fd3ff'; g.fillRect(9, 17, 5, 4); g.fillRect(13, 6, 2, 13); g.fillRect(13, 6, 6, 2); },
    estatica(g) { g.fillStyle = '#ffd54a'; [[12, 4], [9, 9], [14, 9], [11, 14], [15, 18]].forEach(([x, y]) => g.fillRect(x, y, 4, 4)); },
    parede(g) { g.fillStyle = '#ffd54a'; g.fillRect(10, 0, 8, 9); g.fillRect(10, 19, 8, 9); g.fillStyle = '#5fd3ff'; g.fillRect(12, 12, 4, 4); },
    radinho(g) { g.fillStyle = '#ff8a3d'; g.fillRect(4, 8, 20, 14); g.fillStyle = '#1b1424'; g.fillRect(6, 10, 8, 10); g.fillStyle = '#ffd29e'; g.fillRect(16, 10, 6, 4); },
    obra(g) { g.fillStyle = '#ffb020'; g.fillRect(8, 8, 12, 12); g.fillStyle = '#ffffff'; g.fillRect(10, 13, 8, 2); },
    nuvem(g) { g.fillStyle = 'rgba(80,90,120,.9)'; g.beginPath(); g.arc(14, 15, 11, 0, 7); g.fill(); g.fillStyle = '#cfd6e4'; g.fillRect(8, 13, 12, 2); },
    caminhao(g) { g.fillStyle = '#f4f1ea'; g.fillRect(5, 9, 12, 10); g.fillStyle = '#ffb020'; g.fillRect(17, 9, 6, 10); g.fillStyle = '#9fd8ff'; g.fillRect(20, 10, 2, 8); },
    relogio(g) { g.fillStyle = '#ffd54a'; g.beginPath(); g.arc(14, 14, 10, 0, 7); g.fill(); g.fillStyle = '#1b1424'; g.fillRect(13, 7, 2, 8); g.fillRect(13, 13, 6, 2); },
    livre(g) { g.fillStyle = '#22c97a'; g.fillRect(2, 9, 24, 10); g.fillStyle = '#ffffff'; g.fillRect(6, 13, 16, 2); },
    ocupado(g) { g.fillStyle = '#e2453a'; g.fillRect(2, 9, 24, 10); g.fillStyle = '#ffffff'; g.fillRect(6, 13, 16, 2); },
    agendaC(g) { g.fillStyle = '#efeaff'; g.fillRect(3, 5, 22, 18); g.fillStyle = '#4b6aa8'; g.fillRect(3, 5, 22, 5); g.fillStyle = '#1b1424'; g.fillRect(7, 13, 14, 2); g.fillRect(7, 17, 9, 2); },
    cadeira(g) { g.fillStyle = '#7a1f5c'; g.fillRect(6, 14, 16, 5); g.fillRect(6, 4, 4, 12); g.fillStyle = '#c0c4d0'; g.fillRect(12, 19, 4, 6); },
    tesoura(g) { g.font = '18px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('✂️', 14, 15); },
    pena(g) { g.font = '18px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🖋️', 14, 15); },
    chaveV(g) { chave(g, 14, 16, '#22e58a'); }, chaveF(g) { chave(g, 14, 16, '#ff4d6d'); },
    chaveD(g) { chave(g, 14, 16, '#22e58a'); g.fillStyle = '#ff4d6d'; g.fillRect(20, 3, 6, 2); g.fillRect(22, 1, 2, 6); },
  };
  function cracha(g, x, y) { g.fillStyle = '#1b1424'; g.fillRect(x - 8, y - 6, 16, 12); g.fillStyle = '#3fc3ff'; g.fillRect(x - 7, y - 5, 14, 10); g.fillStyle = '#ffffff'; g.fillRect(x - 5, y - 3, 4, 5); g.fillRect(x + 1, y - 3, 5, 1); g.fillRect(x + 1, y, 4, 1); g.fillStyle = '#1b1424'; g.fillRect(x - 1, y - 8, 2, 3); }
  function chave(g, x, y, cor) { g.fillStyle = cor; g.fillRect(x - 10, y - 6, 9, 9); g.fillStyle = '#0b0c16'; g.fillRect(x - 8, y - 4, 5, 5); g.fillStyle = cor; g.fillRect(x - 1, y - 3, 12, 3); g.fillRect(x + 6, y, 2, 3); g.fillRect(x + 9, y, 2, 2); }

  // ---------- 1. Refeitório: pega a bandeja ----------
  const refeitorio = () => ({
    id: 'refeitorio', titulo: L('Pega a bandeja', 'Catch the tray'), dur: 36, metas: [160, 300, 440],
    missao: { r: '👩‍🍳', quem: L('Cozinha do refeitório', 'Cafeteria kitchen'), txt: L('Meio-dia, fila enorme e tem gente que ainda usa vale de papel. Sirva os pratos e não deixe vale de papel entrar na conta da empresa.', 'Noon, huge line, and some people still use paper vouchers. Serve the plates and keep paper vouchers off the company bill.') },
    legenda: [[IC.prato, L('<b>Prato</b>: pegue com a bandeja · +10', '<b>Plate</b>: catch it with the tray · +10')], [IC.vale, L('<b>Vale de papel</b>: fuja dele · −15', '<b>Paper voucher</b>: dodge it · −15')], [IC.cracha, L('<b>Crachá</b> (fase 2): almoço registrado · +20', '<b>Badge</b> (stage 2): meal recorded · +20')], [IC.bandeja, L('<b>Sua bandeja</b>: arraste o dedo ou use ◀ ▶', '<b>Your tray</b>: drag your finger or use ◀ ▶')]],
    fases: [{ nome: L('Abriu o refeitório', 'Cafeteria is open'), dica: L('Pegue os pratos e fuja do vale de papel.', 'Catch the plates and dodge the paper vouchers.'), obj: L('Pegue 🍛 e fuja do VALE 🎫', 'Catch 🍛, dodge the VOUCHER 🎫') },
      { nome: L('Chegou o crachá', 'Badges arrive'), dica: L('Agora caem crachás azuis. Cada um é um almoço registrado certinho: +20.', 'Blue badges start falling. Each one is a correctly recorded meal: +20.'), obj: L('Crachá azul vale +20', 'Blue badge is +20') },
      { nome: L('Pico do meio-dia', 'Lunch rush'), dica: L('Tudo cai mais rápido e vem mais vale. Segura a fila!', 'Everything falls faster and more vouchers come. Hold the line!'), obj: L('Mais rápido: prato e crachá, nada de vale', 'Faster: plates and badges, no vouchers') }],
    regra: [L('Pegue os pratos de comida 🍛', 'Catch the food plates 🍛'), L('Fuja do vale de papel 🎫', 'Dodge the paper vouchers 🎫')],
    regraLonga: L('Mova o Heitor com ◀ ▶ (ou arraste). Prato vale +10, vale de papel tira 15.', 'Move Heitor with ◀ ▶ (or drag). A plate is +10, a paper voucher is −15.'),
    licao: L('No <b>Nexora Refeitório</b> não existe vale de papel: o funcionário passa o crachá, o ticket sai e a refeição já é cobrada do setor certo.', 'In <b>Nexora Cafeteria</b> there are no paper vouchers: the employee taps the badge, the ticket prints and the meal is billed to the right department.'),
    ctl: L('◀ ▶ mover · ou arraste o dedo', '◀ ▶ move · or drag your finger'), ctlCurto: L('◀ ▶  mover o Heitor', '◀ ▶  move Heitor'),
    init(s) { s.x = GW / 2; s.itens = []; s.tSpawn = 0; },
    update(s, dt, api) {
      const v = 160; if (s.teclas.esq) s.x -= v * dt; if (s.teclas.dir) s.x += v * dt; if (s.ptr) s.x += (s.ptr.x - s.x) * Math.min(1, dt * 10); s.x = Math.max(16, Math.min(GW - 16, s.x));
      s.tSpawn -= dt; const rit = [0.75, 0.6, 0.42][s.nivel]; if (s.tSpawn < 0) { s.tSpawn = Math.max(0.32, rit); const r = Math.random(), cr = s.nivel >= 1 && r < 0.16, ruim = !cr && r < (s.nivel === 2 ? 0.52 : 0.3); s.itens.push({ x: rnd(14, GW - 14), y: -10, v: (rnd(55, 85) + s.nivel * 22) * (s.nivel === 2 ? 1.25 : 1), ruim, cracha: cr, c: sorteia(['#ff8a3d', '#22c97a', '#ffd54a', '#ff4d6d']) }); }
      s.itens.forEach((it) => { it.y += it.v * dt; if (!it.pego && it.y > 158 && it.y < 172 && Math.abs(it.x - s.x) < 20) { it.pego = true; if (it.ruim) { api.soma(-15, it.x, 150); api.msg(L('Vale de papel? Aqui não!', 'Paper voucher? Not here!')); } else if (it.cracha) { api.soma(20, it.x, 150, '+20 🪪'); } else api.soma(10, it.x, 150); } });
      s.itens = s.itens.filter((it) => !it.pego && it.y < GH + 10);
    },
    draw(g, s) {
      g.fillStyle = '#2f8a5c'; g.fillRect(0, 0, GW, GH); for (let y = 0; y < 120; y += 12) for (let x = (y / 12) % 2 ? 0 : 12; x < GW; x += 24) { g.fillStyle = '#358f62'; g.fillRect(x, y, 12, 12); }
      g.fillStyle = '#e8e6f2'; g.fillRect(0, 120, GW, 6); g.fillStyle = '#8a5e3c'; g.fillRect(0, 176, GW, 24);
      s.itens.forEach((it) => { if (it.cracha) { cracha(g, it.x, it.y); return; } if (it.ruim) { g.fillStyle = '#f4f1e8'; g.fillRect(it.x - 7, it.y - 4, 14, 9); g.fillStyle = '#ff4d6d'; g.fillRect(it.x - 7, it.y - 4, 14, 2); g.font = '6px "Pixelify Sans"'; g.fillStyle = '#1b1424'; g.textAlign = 'center'; g.fillText('VALE', it.x, it.y - 1); } else { g.fillStyle = '#ffffff'; g.fillRect(it.x - 8, it.y, 16, 3); g.fillRect(it.x - 6, it.y + 3, 12, 1); g.fillStyle = it.c; g.fillRect(it.x - 5, it.y - 3, 10, 3); g.fillStyle = tom(it.c, -0.3); g.fillRect(it.x - 3, it.y - 4, 6, 1); } });
      heitor(g, s.x, 178, { dir: 'se', quadro: s.teclas.esq || s.teclas.dir ? (Math.floor(s.t * 8) % 2) + 1 : 0, t: s.t });
      g.fillStyle = '#9aa3ad'; g.fillRect(s.x - 14, 156, 28, 3); g.fillStyle = '#6a7280'; g.fillRect(s.x - 14, 159, 28, 1);
    },
  });

  // ---------- 2. Estoque: não deixa faltar ----------
  const estoque = () => ({
    id: 'estoque', titulo: L('Não deixa faltar', "Don't run out"), dur: 39, metas: [150, 260, 360],
    missao: { r: '👷', quem: L('Almoxarifado da obra', 'Site storeroom'), txt: L('Se faltar luva, capacete ou parafuso, a obra para. Se comprar cedo demais, o dinheiro fica parado na prateleira. Compre na hora certa.', 'If gloves, helmets or screws run out, the site stops. Buy too early and the cash sits on the shelf. Buy at the right time.') },
    legenda: [[IC.caixa, L('<b>Caixas</b>: vão saindo sozinhas da prateleira', '<b>Boxes</b>: they leave the shelf by themselves')], [IC.linhaV, L('<b>Linha vermelha</b>: estoque mínimo. Passou dela, compre', '<b>Red line</b>: minimum stock. Below it, buy')], [IC.linhaA, L('<b>Linha amarela</b> (fase 2): ponto de pedido', '<b>Yellow line</b> (stage 2): reorder point')], [IC.fogo, L('<b>Prateleira 🔥</b> (fase 3): saindo 3x mais rápido', '<b>🔥 shelf</b> (stage 3): selling 3x faster')]],
    fases: [{ nome: L('Abaixo do mínimo', 'Below minimum'), dica: L('Compre quando a prateleira passar da linha vermelha. Zerou, a obra para: −20.', 'Buy when the shelf drops below the red line. If it hits zero the site stops: −20.'), obj: L('Compre quando passar da linha VERMELHA', 'Buy when it passes the RED line') },
      { nome: L('O fornecedor demorou', 'Slow supplier'), dica: L('A entrega agora leva 3 segundos. Peça na linha AMARELA: é o ponto de pedido, chega antes de acabar.', 'Delivery now takes 3 seconds. Order at the YELLOW line: that is the reorder point, it arrives before running out.'), obj: L('Peça na linha AMARELA (ponto de pedido)', 'Order at the YELLOW line (reorder point)') },
      { nome: L('Promoção na loja', 'Sale at the store'), dica: L('Uma prateleira 🔥 está saindo 3x mais rápido. Fique de olho nela!', 'One 🔥 shelf is selling 3x faster. Keep an eye on it!'), obj: L('Cuidado com a prateleira 🔥', 'Watch the 🔥 shelf') }],
    novaFase(s, n) { if (n === 2) { const p = sorteia(s.prat); p.hot = true; p.v *= 2.6; } },
    regra: [L('As prateleiras vão esvaziando 📦', 'Shelves keep emptying 📦'), L('Toque na que ficar VERMELHA', 'Tap the one that turns RED')],
    regraLonga: L('Toque na prateleira (ou teclas 1 a 4) quando ela passar do mínimo. Comprar cedo demais tira ponto. Deixar zerar tira mais.', 'Tap the shelf (or keys 1 to 4) when it drops below the minimum. Buying too early costs points. Letting it hit zero costs more.'),
    licao: L('O <b>Nexora Estoque</b> faz isso por você: avisa quando um item chega no mínimo e já sugere quanto comprar e de qual fornecedor.', '<b>Nexora Stock</b> does this for you: it warns when an item hits its minimum and suggests how much to buy and from which supplier.'),
    ctl: L('◀ ▶ escolher prateleira · Ⓐ comprar · ou toque nela', '◀ ▶ pick shelf · Ⓐ buy · or tap it'), ctlCurto: L('◀ ▶ escolher  ·  Ⓐ comprar', '◀ ▶ pick  ·  Ⓐ buy'),
    cursor: (s) => [45 + s.sel * 74, 14],
    init(s) { s.prat = ['🧤', '⛑️', '🔩', '☕'].map((ic, i) => ({ ic, n: rnd(0.6, 1), v: rnd(0.05, 0.1), chega: 0, zerou: false })); s.acc = 0; },
    update(s, dt, api) {
      s.acc += dt; const ok = s.prat.every((p) => p.n > 0);
      s.prat.forEach((p, i) => { p.n -= p.v * dt * (1 + s.nivel * 0.2); if (p.chega > 0) { p.chega -= dt; if (p.chega <= 0) p.n = 1; } if (p.n <= 0) { p.n = 0; if (!p.zerou) { p.zerou = true; api.soma(-20, 50 + i * 74, 60); api.msg(L('Faltou! A obra parou.', 'Out of stock! Work stopped.')); } } else p.zerou = false; });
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
        g.fillStyle = '#ff4d6d'; g.fillRect(x + 3, 29 + 134 * 0.75, 60, 2); if (s.nivel >= 1) { g.fillStyle = '#ffd54a'; g.fillRect(x + 3, 29 + 134 * 0.5, 60, 2); } if (p.hot) api.texto('🔥', x + 10, 8, { tam: 12 });
        if (p.chega > 0) api.texto('🚚 ' + p.chega.toFixed(1), x + 33, 176, { tam: 8, cor: '#ffd54a' }); else if (baixo || (s.nivel >= 1 && p.n < 0.5)) api.texto(s.nivel >= 1 && !baixo ? L('PEDIR!', 'ORDER!') : L('COMPRAR!', 'BUY!'), x + 33, 176, { tam: 8, cor: baixo ? '#ff4d6d' : '#ffd54a' });
      });
    },
  });
  function comprar(s, i, api) { const p = s.prat[i]; if (p.chega > 0) return; const x = 45 + i * 74;
    if (p.n > 0.55) { api.soma(-5, x, 40); api.msg(L('Cedo demais: dinheiro parado na prateleira.', 'Too early: cash sitting on the shelf.')); }
    else if (s.nivel === 0) api.soma(p.n < 0.25 ? 15 : 5, x, 40);
    else if (p.n >= 0.25) { api.soma(15, x, 40); api.msg(L('Na hora certa: chega antes de acabar!', 'Just in time: it arrives before running out!')); }
    else { api.soma(5, x, 40); api.msg(L('Em cima da hora! Com fornecedor lento, peça na amarela.', 'Cutting it close! With a slow supplier, order at the yellow line.')); }
    p.chega = s.nivel >= 1 ? 3 : 1.2; som.clique(); }

  // ---------- 3. Rádio: pega o sinal ----------
  const radio = () => ({
    id: 'radio', titulo: L('Pega o sinal', 'Catch the signal'), dur: 36, metas: [130, 240, 340],
    missao: { r: '🎙️', quem: L('Locutor da rádio', 'Radio host'), txt: L('O ouvinte está na estrada e o sinal vai e volta. Guie o radinho pelas ondas boas e fuja da estática.', 'The listener is on the road and the signal comes and goes. Fly the radio through the good waves and avoid the static.') },
    legenda: [[IC.radinho, L('<b>Radinho</b>: toque na tela ou Ⓐ para subir', '<b>Radio</b>: tap the screen or Ⓐ to go up')], [IC.nota, L('<b>Nota</b>: música chegando · +10', '<b>Note</b>: music coming in · +10')], [IC.estatica, L('<b>Estática</b>: chiado · −15', '<b>Static</b>: noise · −15')], [IC.parede, L('<b>Parede de estática</b> (fase 2): passe pelo buraco · +5', '<b>Static wall</b> (stage 2): go through the gap · +5')]],
    fases: [{ nome: L('No ar', 'On air'), dica: L('Toque para subir. Pegue as notas e fuja da estática.', 'Tap to go up. Grab the notes and avoid the static.'), obj: L('Pegue ♪ e fuja do ⚡', 'Grab ♪, avoid ⚡') },
      { nome: L('Zona de sombra', 'Dead zone'), dica: L('Paredes de estática! Passe pelo buraco: é onde o sinal pega.', 'Static walls! Go through the gap: that is where the signal works.'), obj: L('Passe pelo buraco da parede', 'Go through the gap in the wall') },
      { nome: L('Tempestade', 'Storm'), dica: L('Tudo mais rápido. O app reconecta sozinho, mas você precisa desviar!', 'Everything is faster. The app reconnects by itself, but you need to dodge!'), obj: L('Mais rápido: buracos e notas', 'Faster: gaps and notes') }],
    regra: [L('Toque para o radinho subir 📻', 'Tap to make the radio fly up 📻'), L('Pegue as notas ♪ e fuja da estática ⚡', 'Grab the notes ♪, avoid the static ⚡')],
    regraLonga: L('Toque na tela, ▲ ou ESPAÇO para subir. Cada nota vale +10, a estática tira 15.', 'Tap the screen, ▲ or SPACE to go up. Each note is +10, static costs 15.'),
    licao: L('No <b>Nexora Rádio</b> o ouvinte não sofre com sinal: o app toca com a tela bloqueada e, se a internet cair, ele reconecta sozinho.', 'With <b>Nexora Radio</b> listeners never fight the signal: the app plays with the screen locked and reconnects by itself if the internet drops.'),
    ctl: L('Ⓐ, ▲ ou toque na tela para subir', 'Ⓐ, ▲ or tap the screen to go up'), ctlCurto: L('Ⓐ  subir', 'Ⓐ  go up'),
    init(s) { s.y = 90; s.vy = 0; s.obj = []; s.tS = 0; s.inv = 0; s.paredes = []; s.tP = 1; radioSom(true, 1, 0.35); },
    parar() { radioSom(false); },
    tecla(s, k) { if (k === 'cima' || k === 'acao') { s.vy = -150; som.pulo(); } },
    clique(s) { s.vy = -150; som.pulo(); },
    update(s, dt, api) {
      s.vy += 380 * dt; s.y += s.vy * dt; if (s.y < 10) { s.y = 10; s.vy = 0; } if (s.y > 180) { s.y = 180; s.vy = -120; }
      s.tS -= dt; if (s.tS < 0) { s.tS = rnd(0.5, 0.9); s.obj.push({ x: GW + 10, y: rnd(20, 175), nota: Math.random() < 0.65 }); }
      if (s.inv > 0) s.inv -= dt;
      s.obj.forEach((o) => { o.x -= (90 + s.nivel * 30) * dt; if (!o.pego && Math.abs(o.x - 60) < 12 && Math.abs(o.y - s.y) < 13) { o.pego = true; if (o.nota) api.soma(10, 60, s.y - 14); else if (s.inv <= 0) { api.soma(-15, 60, s.y - 14); s.inv = 1; api.msg(L('Chiado! Mas o app reconecta sozinho.', 'Static! But the app reconnects by itself.')); } } });
      s.obj = s.obj.filter((o) => o.x > -20 && !o.pego);
      if (s.nivel >= 1) { s.tP -= dt; if (s.tP < 0) { s.tP = s.nivel === 2 ? 1.6 : 2.3; s.paredes.push({ x: GW + 10, c: rnd(55, 145), h: s.nivel === 2 ? 50 : 62 }); } }
      s.paredes.forEach((w) => { w.x -= (90 + s.nivel * 30) * dt; if (!w.ok && w.x < 66 && w.x > 46) { if (Math.abs(s.y - w.c) > w.h / 2 - 6) { if (s.inv <= 0) { api.soma(-15, 60, s.y - 14); s.inv = 1; api.msg(L('Bateu na estática! Mire no buraco.', 'Hit the static! Aim for the gap.')); } w.ok = true; } } if (!w.ok && w.x <= 46) { w.ok = true; api.soma(5, 60, s.y - 14, '+5 📶'); } });
      s.paredes = s.paredes.filter((w) => w.x > -20);
    },
    draw(g, s) {
      const gr = g.createLinearGradient(0, 0, 0, GH); gr.addColorStop(0, '#1d2660'); gr.addColorStop(1, '#ff8a5a'); g.fillStyle = gr; g.fillRect(0, 0, GW, GH);
      for (let i = 0; i < 6; i++) { const x = ((i * 70 - s.t * 20) % (GW + 60) + GW + 60) % (GW + 60) - 30; g.fillStyle = '#2a1d5a'; g.fillRect(x, 150 - (i % 3) * 20, 30, 60); g.fillStyle = '#ffd54a'; for (let k = 0; k < 4; k++) g.fillRect(x + 5 + (k % 2) * 12, 158 - (i % 3) * 20 + Math.floor(k / 2) * 12, 4, 4); }
      s.obj.forEach((o) => { if (o.nota) { g.fillStyle = '#5fd3ff'; g.fillRect(o.x - 3, o.y + 2, 5, 4); g.fillRect(o.x + 1, o.y - 8, 2, 11); g.fillRect(o.x + 1, o.y - 8, 6, 2); } else { g.fillStyle = '#ffd54a'; [[0, -8], [-3, -3], [2, -3], [-1, 2], [3, 6]].forEach(([dx, dy]) => g.fillRect(o.x + dx, o.y + dy, 4, 4)); g.fillStyle = '#9aa3ad'; g.fillRect(o.x - 10, o.y - 12, 20, 5); g.fillRect(o.x - 7, o.y - 15, 14, 3); } });
      s.paredes.forEach((w) => { const x = Math.round(w.x); for (let y = 0; y < GH; y += 6) { if (Math.abs(y + 3 - w.c) < w.h / 2) continue; g.fillStyle = (y / 6 + Math.floor(s.t * 10)) % 2 ? '#ffd54a' : '#ff8a3d'; g.fillRect(x - 6 + ((y / 6) % 2) * 2, y, 10, 5); } g.fillStyle = 'rgba(95,211,255,.25)'; g.fillRect(x - 8, w.c - w.h / 2 + 4, 16, w.h - 8); });
      const pisca = s.inv > 0 && Math.sin(s.t * 30) > 0; if (!pisca) { const y = Math.round(s.y); g.fillStyle = '#ff8a3d'; g.fillRect(48, y - 8, 24, 16); g.fillStyle = '#1b1424'; g.fillRect(50, y - 6, 9, 12); g.fillStyle = '#ffd29e'; g.fillRect(61, y - 6, 9, 5); g.fillStyle = '#ffffff'; g.fillRect(62, y + 1, 2, 2); g.fillRect(66, y + 1, 2, 2); g.fillStyle = '#9aa3ad'; g.fillRect(66, y - 16, 1, 8); g.fillStyle = '#ff4d6d'; g.fillRect(65, y - 17, 3, 2); for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(95,211,255,${0.6 - i * 0.2})`; g.fillRect(70 + i * 4, y - 15 - i, 1, 3 + i * 2); } }
    },
  });

  // ---------- 4. GSI: entrega rápida (dirigindo) ----------
  const gsi = () => ({
    id: 'gsi', titulo: L('Entrega rápida', 'Quick delivery'), dur: 45, metas: [120, 220, 320],
    missao: { r: '🚚', quem: L('Zé do Caminhão', 'Joe the Trucker'), txt: L('Tem obra esperando material. Leve o caminhão até a obra que pisca. Onde não tem sinal, a entrega fica guardada no celular e sobe depois.', 'A site is waiting for material. Drive the truck to the blinking site. Where there is no signal, the delivery is stored on the phone and uploads later.') },
    legenda: [[IC.caminhao, L('<b>Caminhão</b>: cruz, setas ou segure o dedo onde quer ir', '<b>Truck</b>: D-pad, arrows or hold your finger where you want to go')], [IC.obra, L('<b>Obra piscando</b>: entregue aqui · +30', '<b>Blinking site</b>: deliver here · +30')], [IC.nuvem, L('<b>Nuvem sem sinal</b>: entrega fica na fila até você sair', '<b>No-signal cloud</b>: delivery is queued until you leave')], [IC.relogio, L('<b>Prazo</b> (fase 3): chegue antes de zerar · +20', '<b>Deadline</b> (stage 3): arrive before zero · +20')]],
    fases: [{ nome: L('Primeiras entregas', 'First deliveries'), dica: L('Dirija até a obra que pisca.', 'Drive to the blinking site.'), obj: L('Leve o caminhão até a obra ⛑️', 'Drive the truck to the site ⛑️') },
      { nome: L('O sinal mudou de lugar', 'The signal moved'), dica: L('A nuvem sem sinal agora anda. A entrega fica na fila e sobe sozinha quando você sai dela.', 'The no-signal cloud now moves. Deliveries queue up and upload by themselves when you leave it.'), obj: L('Saia da ☁️ para sincronizar a fila', 'Leave the ☁️ to sync the queue') },
      { nome: L('Entrega urgente', 'Urgent delivery'), dica: L('Cada obra tem prazo! Chegue antes do relógio zerar e ganhe +20 de bônus.', 'Every site has a deadline! Arrive before the clock hits zero for a +20 bonus.'), obj: L('Chegue antes do ⏱ zerar', 'Arrive before the ⏱ runs out') }],
    novaFase(s, n) { if (n === 2) s.prazo = 9; },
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
      if (s.nivel >= 1) { s.nuvem.x = 160 + Math.sin(s.t * 0.5) * 110; s.nuvem.y = 100 + Math.cos(s.t * 0.37) * 50; }
      if (s.nivel === 2) { s.prazo -= dt; if (s.prazo <= 0) { api.soma(-10, s.alvo.x, s.alvo.y - 10); api.msg(L('Estourou o prazo! Próxima obra.', 'Missed the deadline! Next site.')); novoAlvo(s); s.prazo = 9; } }
      const naNuvem = Math.hypot(s.c.x - s.nuvem.x, s.c.y - s.nuvem.y) < s.nuvem.r;
      if (s.alvo && Math.hypot(s.c.x - s.alvo.x, s.c.y - s.alvo.y) < 12) { som.foto(); if (naNuvem) { s.fila++; api.msg(L('Sem sinal: entrega guardada no celular 📴', 'No signal: delivery stored on the phone 📴')); } else api.soma(30, s.alvo.x, s.alvo.y - 10); if (s.nivel === 2) { if (s.prazo > 0) api.soma(20, s.alvo.x, s.alvo.y - 22, '+20 ⏱'); s.prazo = 9; } novoAlvo(s); }
      if (!naNuvem && s.fila) { api.soma(30 * s.fila, s.c.x, s.c.y - 12, `+${30 * s.fila} ☁️→✅`); api.msg(L('Sinal voltou: fila sincronizada sozinha!', 'Signal back: queue synced by itself!')); s.fila = 0; }
    },
    draw(g, s, api) {
      g.fillStyle = '#5a5f73'; g.fillRect(0, 0, GW, GH);
      for (let x = 0; x < GW; x += 16) { g.fillStyle = '#ffd54a'; g.fillRect(x, 102, 8, 1); }
      s.quarteiroes.forEach((q) => { g.fillStyle = '#2fb14a'; g.fillRect(q.x - 3, q.y - 3, q.w + 6, q.h + 6); g.fillStyle = q.cor; g.fillRect(q.x, q.y, q.w, q.h - 6); g.fillStyle = tom(q.cor, -0.3); g.fillRect(q.x, q.y + q.h - 6, q.w, 6); g.fillStyle = 'rgba(255,255,255,.5)'; for (let k = 0; k < 3; k++) g.fillRect(q.x + 6 + k * 13, q.y + 6, 7, 6); });
      g.fillStyle = 'rgba(40,46,70,.55)'; g.beginPath(); g.arc(s.nuvem.x, s.nuvem.y, s.nuvem.r, 0, 7); g.fill(); api.texto('☁️ ' + L('sem sinal', 'no signal'), s.nuvem.x, s.nuvem.y - 6, { tam: 8, cor: '#cfd6e4' });
      if (s.alvo) { const p = Math.sin(s.t * 8) > 0; g.fillStyle = p ? '#ffb020' : '#ff7a1a'; g.fillRect(s.alvo.x - 6, s.alvo.y - 6, 12, 12); g.fillStyle = '#ffffff'; g.fillRect(s.alvo.x - 4, s.alvo.y - 2, 8, 2); api.texto('⛑️', s.alvo.x, s.alvo.y - 20, { tam: 10 }); if (s.nivel === 2) api.texto('⏱ ' + Math.max(0, Math.ceil(s.prazo)), s.alvo.x, s.alvo.y + 8, { tam: 8, cor: s.prazo < 3 ? '#ff4d6d' : '#ffd54a' }); }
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
      id: 'agenda', titulo: L('Quem está livre?', 'Who is free?'), dur: 39, metas: [130, 240, 340],
      missao: { r: '🎬', quem: L('Produção da TV', 'TV production'), txt: L('Toda gravação precisa da pessoa certa, livre naquele horário. Escalar quem já está gravando em outro lugar derruba a pauta do jornal.', 'Every shoot needs the right person, free at that time. Booking someone already recording elsewhere wrecks the news lineup.') },
      legenda: [[IC.agendaC, L('<b>Pedido</b>: a função que a gravação precisa', '<b>Request</b>: the role the shoot needs')], [IC.livre, L('<b>LIVRE</b>: pode escalar', '<b>FREE</b>: can be booked')], [IC.ocupado, L('<b>GRAVANDO</b>: já está em outra gravação', '<b>RECORDING</b>: already on another shoot')], [IC.relogio, L('<b>Horários</b> (fase 2): a agenda não pode bater', '<b>Times</b> (stage 2): schedules cannot overlap')]],
      fases: [{ nome: L('Quem está livre?', 'Who is free?'), dica: L('Escolha quem tem a função pedida e está LIVRE.', 'Pick who has the requested role and is FREE.'), obj: L('Função certa e LIVRE 🟢', 'Right role and FREE 🟢') },
        { nome: L('Confira o horário', 'Check the time'), dica: L('Agora cada um mostra a agenda. Escolha quem não tem gravação no mesmo horário.', 'Now each person shows their schedule. Pick someone with no shoot at the same time.'), obj: L('A agenda não pode bater com o horário', 'Their schedule cannot overlap the shoot') },
        { nome: L('Encaixe apertado', 'Tight fit'), dica: L('Quem termina às 14h está livre para gravar às 14h. Olho no relógio!', 'Someone who finishes at 2 pm is free to shoot at 2 pm. Watch the clock!'), obj: L('Terminar às 14h não bate com 14h', 'Ending at 2 pm does not clash with 2 pm') }],
      novaFase(s) { nova(s); },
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
        api.texto(L('Gravação:', 'Shoot:') + ' ' + s.prog + (s.slot ? ` · ${s.slot[0]}h–${s.slot[1]}h` : '') + ' · ' + L('precisa de', 'needs'), GW / 2, 10, { tam: 8, cor: s.slot ? '#ffd54a' : '#cfc8ff' });
        api.texto(s.pede[0] + ' ' + s.pede[1], GW / 2, 24, { tam: 16, cor: '#ffd54a' });
        s.cards.forEach((c, i) => {
          const x = 14 + i * 100, sel = s.erro === i ? '#ff4d6d' : s.certo === i ? '#22e58a' : '#3c3a84';
          g.fillStyle = sel; g.fillRect(x - 2, 62, 96, 116); g.fillStyle = '#efeaff'; g.fillRect(x, 64, 92, 112);
          // rostinho pixel
          g.fillStyle = c.pele; g.fillRect(x + 34, 74, 24, 22); g.fillStyle = c.cabelo; g.fillRect(x + 32, 70, 28, 8); g.fillRect(x + 32, 70, 4, 16); g.fillRect(x + 56, 70, 4, 16); g.fillStyle = '#1b1424'; g.fillRect(x + 40, 84, 3, 3); g.fillRect(x + 49, 84, 3, 3); g.fillRect(x + 43, 91, 6, 1);
          g.fillStyle = c.roupa; g.fillRect(x + 30, 96, 32, 12);
          api.texto(c.nome, x + 46, 112, { tam: 10, cor: '#1b1424', sombra: false });
          api.texto(c.f[0] + ' ' + c.f[1], x + 46, 126, { tam: 8, cor: '#4a4570', sombra: false });
          if (!s.slot) { g.fillStyle = c.livre ? '#22c97a' : '#e2453a'; g.fillRect(x + 8, 146, 76, 18); api.texto(c.livre ? L('🟢 LIVRE', '🟢 FREE') : L('🔴 GRAVANDO', '🔴 RECORDING'), x + 46, 151, { tam: 8, sombra: false }); } else { g.fillStyle = s.erro === i ? '#e2453a' : s.certo === i ? '#22c97a' : '#4b6aa8'; g.fillRect(x + 6, 144, 80, 22); api.texto(c.ag ? `🗓 ${c.ag[0]}h–${c.ag[1]}h` : L('🗓 dia livre', '🗓 free day'), x + 46, 147, { tam: 8, sombra: false }); api.texto(c.ag ? L('gravando', 'recording') : L('sem gravação', 'no shoot'), x + 46, 156, { tam: 8, cor: '#dfe6ff', sombra: false }); }
          api.texto(String(i + 1), x + 84, 66, { tam: 8, cor: '#8a84b8', sombra: false });
        });
      },
    };
    function nova(s) {
      s.pede = sorteia(funcoes); s.prog = sorteia([L('Feira do Livro', 'Book fair'), L('Jogo no estádio', 'Stadium match'), L('Entrevista', 'Interview'), L('Show na orla', 'Beach concert')]);
      const outra = sorteia(funcoes.filter((f) => f !== s.pede)); const ns = [...nomes].sort(() => Math.random() - 0.5);
      if (s.nivel >= 1) {
        const h = sorteia([8, 10, 14, 16]); s.slot = [h, h + 2];
        const bom = s.nivel === 2 ? (Math.random() < 0.5 ? [h - 2, h] : [h + 2, h + 4]) : (Math.random() < 0.5 ? null : sorteia([[h - 4, h - 2], [h + 3, h + 5]]));
        const ruim = sorteia([[h - 1, h + 1], [h + 1, h + 3], [h, h + 2]]);
        const look2 = () => ({ pele: sorteia(['#f2c9a0', '#d9a479', '#a8724a', '#7a4e2e']), cabelo: sorteia(['#3f2618', '#1b1424', '#a06a3c', '#d9a46a']), roupa: sorteia(['#5b6472', '#c2416b', '#2f8a5c', '#4b6aa8']) });
        s.cards = [{ f: s.pede, ag: bom }, { f: s.pede, ag: ruim }, { f: outra, ag: Math.random() < 0.5 ? null : ruim }].sort(() => Math.random() - 0.5).map((c, i) => { const livre = !c.ag || c.ag[1] <= h || c.ag[0] >= h + 2; return { ...c, livre, certo: livre && c.f === s.pede, nome: ns[i], ...look2() }; });
        s.t0 = s.t; s.erro = -1; s.certo = -1; return;
      }
      s.slot = null;
      const look = () => ({ pele: sorteia(['#f2c9a0', '#d9a479', '#a8724a', '#7a4e2e']), cabelo: sorteia(['#3f2618', '#1b1424', '#a06a3c', '#d9a46a']), roupa: sorteia(['#5b6472', '#c2416b', '#2f8a5c', '#4b6aa8']) });
      s.cards = [{ f: s.pede, livre: true, certo: true }, { f: s.pede, livre: false }, { f: outra, livre: Math.random() < 0.6 }].sort(() => Math.random() - 0.5).map((c, i) => ({ ...c, nome: ns[i], ...look() }));
      s.t0 = s.t; s.erro = -1; s.certo = -1;
    }
    function escolhe(s, i, api) {
      const c = s.cards[i], x = 60 + i * 100;
      if (c.certo) { s.certo = i; api.soma(10 + Math.max(0, 10 - Math.round((s.t - s.t0) * 4)), x, 60); setTimeout(() => nova(s), 250); }
      else { s.erro = i; api.soma(-5, x, 60); api.msg(!c.livre && s.slot ? L(`${c.nome} grava das ${c.ag[0]}h às ${c.ag[1]}h: bate com o horário!`, `${c.nome} records ${c.ag[0]}–${c.ag[1]}h: it clashes!`) : !c.livre ? L(`${c.nome} já está gravando em outro lugar!`, `${c.nome} is already recording elsewhere!`) : L(`${c.nome} não é ${s.pede[1]}.`, `${c.nome} is not a ${s.pede[1]}.`)); }
    }
  };

  // ---------- 6. Studio: cadeira vaga ----------
  const studio = () => ({
    id: 'studio', titulo: L('Cadeira vaga', 'Free chair'), dur: 39, metas: [110, 200, 290],
    missao: { r: '💈', quem: L('Dona Navalha', 'Ms. Razor'), txt: L('Cliente chegando sem parar. Sente cada um na cadeira livre certa, sem deixar ninguém esperando demais na porta.', 'Clients keep coming. Seat each one in the right free chair, and do not leave anyone waiting too long at the door.') },
    legenda: [[IC.cadeira, L('<b>Cadeira LIVRE</b>: toque para sentar o próximo da fila · +10', '<b>FREE chair</b>: tap to seat the next client · +10')], [IC.ocupado, L('<b>Ocupada</b>: nunca dois na mesma cadeira · −5', '<b>Busy</b>: never two in one chair · −5')], [IC.tesoura, L('<b>✂️ Corte</b> (fase 2): cadeira de barbeiro', '<b>✂️ Haircut</b> (stage 2): barber chair')], [IC.pena, L('<b>🖋️ Tatuagem</b> (fase 2): cadeira de tatuador, demora mais', '<b>🖋️ Tattoo</b> (stage 2): tattoo chair, takes longer')]],
    fases: [{ nome: L('Abriu o salão', 'Doors open'), dica: L('Toque numa cadeira LIVRE para sentar o próximo da fila.', 'Tap a FREE chair to seat the next client.'), obj: L('Próximo da fila → cadeira LIVRE', 'Next client → FREE chair') },
      { nome: L('Barbearia e tatuagem', 'Barber and tattoo'), dica: L('Cadeira ✂️ é corte, cadeira 🖋️ é tatuagem. Veja o pedido no balão do cliente.', 'A ✂️ chair is for haircuts, a 🖋️ chair is for tattoos. Check the client bubble.'), obj: L('✂️ com ✂️ · 🖋️ com 🖋️', '✂️ with ✂️ · 🖋️ with 🖋️') },
      { nome: L('Sexta-feira lotada', 'Busy Friday'), dica: L('A fila anda rápido e tatuagem demora. Não deixe ninguém ir embora!', 'The line moves fast and tattoos take long. Do not let anyone leave!'), obj: L('Ninguém pode desistir da fila', 'Nobody may give up waiting') }],
    novaFase(s, n) { if (n === 1) { const t = ['✂️', '✂️', '🖋️'].sort(() => Math.random() - 0.5); s.cad.forEach((c, i) => (c.tipo = t[i])); s.fila.forEach((c) => (c.serv = sorteia(['✂️', '✂️', '🖋️']))); } },
    regra: [L('Chegou cliente na porta 💈', 'A client is at the door 💈'), L('Toque numa cadeira VAZIA', 'Tap an EMPTY chair')],
    regraLonga: L('Toque na cadeira livre (ou 1 a 3). Cadeira ocupada não dá. Cliente que espera demais vai embora.', 'Tap the free chair (or 1 to 3). Busy chairs do not work. Clients who wait too long leave.'),
    licao: L('No <b>Nexora Studio</b> o cliente agenda pelo site, sem criar conta, e o sistema só mostra horário vago. Nunca dois clientes na mesma cadeira.', 'In <b>Nexora Studio</b> clients book on the website without an account, and only free slots are shown. Never two clients in the same chair.'),
    ctl: L('◀ ▶ escolher cadeira · Ⓐ sentar o cliente · ou toque', '◀ ▶ pick chair · Ⓐ seat the client · or tap'), ctlCurto: L('◀ ▶ cadeira  ·  Ⓐ sentar', '◀ ▶ chair  ·  Ⓐ seat'),
    cursor: (s) => [50 + s.sel * 84, 6],
    init(s) { s.cad = [0, 0, 0].map(() => ({ ocup: 0, dur: 1, c: null })); s.fila = []; s.tC = 0.5; },
    update(s, dt, api) {
      s.cad.forEach((c) => { if (c.ocup > 0) { c.ocup -= dt; if (c.ocup <= 0) { c.c = null; som.clique(); } } });
      s.tC -= dt; if (s.tC < 0 && s.fila.length < 4) { s.tC = rnd(0.9, 1.6) * [1.1, 1, 0.72][s.nivel]; s.fila.push({ serv: s.nivel >= 1 ? sorteia(['✂️', '✂️', '🖋️']) : null, esp: 0, cor: sorteia(['#c2416b', '#4b6aa8', '#2f8a5c', '#ffb020']), cab: sorteia(['#3f2618', '#1b1424', '#d9a46a']) }); }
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
        api.texto(String(i + 1), x + 6, 8, { tam: 8, cor: '#8a84b8', sombra: false }); if (c.tipo) { g.fillStyle = '#ffffff'; g.fillRect(x + 22, 26, 24, 18); api.texto(c.tipo, x + 34, 28, { tam: 12, sombra: false }); }
      });
      g.fillStyle = '#5a3a2a'; g.fillRect(270, 30, 46, 100); g.fillStyle = '#ffd54a'; g.fillRect(274, 34, 38, 92);
      s.fila.forEach((c, k) => { const y = 150 + k * 0, x = 290 - k * 16; g.fillStyle = c.cab; g.fillRect(x - 5, 128 - 26 + 0, 10, 5); g.fillStyle = '#f2c9a0'; g.fillRect(x - 4, 128 - 22, 8, 8); g.fillStyle = c.cor; g.fillRect(x - 6, 128 - 14, 12, 14); if (k === 0 && c.esp > 4 && Math.sin(s.t * 10) > 0) api.texto('!', x, 92, { tam: 10, cor: '#ff4d6d' }); if (c.serv && k === 0) { g.fillStyle = '#ffffff'; g.fillRect(x - 10, 70, 20, 16); g.fillRect(x - 2, 86, 4, 3); api.texto(c.serv, x, 72, { tam: 10, sombra: false }); } });
      api.texto(L('fila', 'queue') + ': ' + s.fila.length, 290, 168, { tam: 8, cor: '#7a1f5c', sombra: false });
    },
  });
  function senta(s, i, api) { const c = s.cad[i]; if (!s.fila.length) return; if (!c.c && c.tipo && s.fila[0].serv && s.fila[0].serv !== c.tipo) { api.soma(-5, 50 + i * 84, 60); api.msg(c.tipo === '🖋️' ? L('Essa cadeira é de tatuagem! O cliente quer corte.', 'That is the tattoo chair! The client wants a haircut.') : L('Essa cadeira é de corte! O cliente quer tatuagem.', 'That is the barber chair! The client wants a tattoo.')); return; } if (c.c) { api.soma(-5, 50 + i * 84, 60); api.msg(L('Ocupada! Nunca dois clientes na mesma cadeira.', 'Busy! Never two clients in the same chair.')); return; } c.c = s.fila.shift(); c.dur = c.ocup = c.c.serv === '🖋️' ? rnd(5, 6.5) : rnd(2.5, 4.5); api.soma(10, 50 + i * 84, 60); }

  // ---------- 7. Licenças: pega o hacker ----------
  const licencas = () => ({
    id: 'licencas', titulo: L('Pega o hacker', 'Catch the hacker'), dur: 36, metas: [130, 240, 340],
    missao: { r: '🔐', quem: L('Cofre de licenças', 'License vault'), txt: L('Cliente em dia entra com chave verde. Hacker tenta entrar com chave adulterada. Bloqueie só as falsas: bloquear cliente em dia dá prejuízo.', 'Paying clients come in with green keys. Hackers try tampered keys. Block only the fake ones: blocking a paying client costs you.') },
    legenda: [[IC.chaveV, L('<b>Chave ✓</b>: cliente em dia, deixe passar', '<b>✓ key</b>: paying client, let it through')], [IC.chaveF, L('<b>Chave 💀</b>: adulterada, toque nela · +10', '<b>💀 key</b>: tampered, tap it · +10')], [IC.chaveD, L('<b>Chave ✗</b> (fase 2): pintada de verde, mas a assinatura não confere', '<b>✗ key</b> (stage 2): painted green, but the signature fails')]],
    fases: [{ nome: L('Chave falsa', 'Fake key'), dica: L('Bloqueie só as chaves vermelhas 💀. As verdes ✓ são de clientes.', 'Block only the red 💀 keys. Green ✓ keys belong to clients.'), obj: L('Bloqueie só as 💀', 'Block only 💀') },
      { nome: L('Disfarce', 'Disguise'), dica: L('Hackers pintaram a chave de verde! Confira a assinatura: ✓ é real, ✗ é falsa.', 'Hackers painted keys green! Check the signature: ✓ is real, ✗ is fake.'), obj: L('Olhe a assinatura: ✗ é falsa', 'Check the signature: ✗ is fake') },
      { nome: L('Ataque em massa', 'Mass attack'), dica: L('Mais rápido! Confira a assinatura antes de bater.', 'Faster! Check the signature before you strike.'), obj: L('Rápido: bloqueie 💀 e ✗', 'Fast: block 💀 and ✗') }],
    regra: [L('Chaves saem dos servidores 🔑', 'Keys pop out of the servers 🔑'), L('Toque só nas FALSAS 💀', 'Tap only the FAKE ones 💀')],
    regraLonga: L('Chave verde ✓ é de cliente em dia: deixe passar. Chave vermelha 💀 foi adulterada: toque nela antes que entre.', 'A green ✓ key belongs to a paying client: let it pass. A red 💀 key was tampered with: tap it before it gets in.'),
    licao: L('No <b>Nexora Licenças</b> cada chave é assinada com Ed25519. Se alguém muda um caractere, a assinatura não confere e o sistema não abre.', 'In <b>Nexora Licenses</b> every key is signed with Ed25519. Change one character and the signature fails, so the system will not open.'),
    ctl: L('cruz escolhe o servidor · Ⓐ bloqueia · ou toque direto na chave', 'D-pad picks the server · Ⓐ blocks · or tap the key'), ctlCurto: L('cruz escolher  ·  Ⓐ bloquear', 'D-pad pick  ·  Ⓐ block'),
    cursor: (s) => [cx(s.sel), cy(s.sel) - 44],
    tecla(s, k, api) { const c = s.sel % 3, r = Math.floor(s.sel / 3); if (k === 'esq') s.sel = r * 3 + (c + 2) % 3; if (k === 'dir') s.sel = r * 3 + (c + 1) % 3; if (k === 'cima' || k === 'baixo') s.sel = ((r + 1) % 2) * 3 + c; if (k !== 'acao') som.tique(); else bate(s, s.sel, api); },
    init(s) { s.slots = Array.from({ length: 6 }, () => null); s.tS = 0.3; },
    update(s, dt, api) {
      s.tS -= dt; if (s.tS < 0) { s.tS = [0.8, 0.7, 0.46][s.nivel]; const l = s.slots.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0); if (l.length) { const f = Math.random() < 0.5; s.slots[sorteia(l)] = { falsa: f, disf: f && s.nivel >= 1 && Math.random() < 0.6, vida: [1.7, 1.6, 1.15][s.nivel], t: 0 }; } }
      s.slots.forEach((k, i) => { if (!k) return; k.t += dt; if (k.t > k.vida) { if (k.falsa && !k.pego) { api.soma(-10, cx(i), cy(i) - 10); api.msg(L('Uma chave falsa entrou!', 'A fake key got in!')); } s.slots[i] = null; } });
    },
    clique(s, x, y, api) { s.slots.forEach((k, i) => { if (Math.abs(x - cx(i)) < 44 && Math.abs(y - cy(i)) < 34) { s.sel = i; bate(s, i, api); } }); },
    draw(g, s, api) {
      g.fillStyle = '#141625'; g.fillRect(0, 0, GW, GH);
      for (let i = 0; i < 6; i++) { const x = cx(i), y = cy(i); g.fillStyle = '#2a2d3e'; g.fillRect(x - 44, y - 34, 88, 68); for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) { g.fillStyle = Math.sin(s.t * 4 + r + c * 2 + i) > 0 ? '#3fc3ff' : '#1b1d2b'; g.fillRect(x - 38 + c * 10, y + 22 + (r % 2) * 4, 4, 2); } g.fillStyle = '#0b0c16'; g.fillRect(x - 36, y - 26, 72, 40);
        const k = s.slots[i]; if (k) { const sobe = Math.min(1, k.t * 6), cor = k.falsa && !k.disf ? '#ff4d6d' : '#22e58a'; g.fillStyle = cor; g.fillRect(x - 18, y - 12 - sobe * 4, 12, 12); g.fillStyle = '#0b0c16'; g.fillRect(x - 15, y - 9 - sobe * 4, 6, 6); g.fillStyle = cor; g.fillRect(x - 6, y - 8 - sobe * 4, 24, 4); g.fillRect(x + 10, y - 4 - sobe * 4, 3, 5); g.fillRect(x + 15, y - 4 - sobe * 4, 3, 4); api.texto(k.falsa ? (k.disf ? '✍✗' : '💀') : (s.nivel >= 1 ? '✍✓' : '✓'), x + 22, y - 18 - sobe * 4, { tam: 10, cor: k.disf ? '#ff4d6d' : cor }); g.fillStyle = cor; g.fillRect(x - 36, y + 12, 72 * (1 - k.t / k.vida), 2); } }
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


  // ---------- 10. Padaria Pão de Bit: fila do pão ----------
  const padaria = () => {
    const ITENS = [['pao', L('Pão', 'Bread')], ['cafe', L('Café', 'Coffee')], ['bolo', L('Bolo', 'Cake')]];
    const desenhaItem = (g, id, x, y, e = 1) => {
      const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(x + a * e, y + b * e, w * e, h * e); };
      if (id === 'pao') { R(-9, -3, 18, 7, '#1b1424'); R(-8, -2, 16, 5, '#e0a25a'); R(-5, -2, 2, 1, '#fff3c4'); R(0, -2, 2, 1, '#fff3c4'); R(5, -2, 2, 1, '#fff3c4'); }
      if (id === 'cafe') { R(-6, -5, 12, 11, '#1b1424'); R(-5, -4, 10, 9, '#f4f1ea'); R(-5, -4, 10, 2, '#6a3f22'); R(5, -2, 3, 4, '#1b1424'); R(6, -1, 1, 2, '#f4f1ea'); R(-2, -9, 1, 3, 'rgba(255,255,255,.6)'); R(1, -10, 1, 3, 'rgba(255,255,255,.6)'); }
      if (id === 'bolo') { R(-8, -6, 16, 12, '#1b1424'); R(-7, -5, 14, 10, '#f7d6e0'); R(-7, -1, 14, 2, '#c2416b'); R(-7, -5, 14, 2, '#fffef6'); R(-1, -8, 2, 3, '#ff4d6d'); }
    };
    const icone = (id) => (g) => desenhaItem(g, id, 14, 15, 1);
    return {
      id: 'padaria', titulo: L('Fila do pão', 'Bread line'), dur: 39, metas: [140, 260, 380],
      missao: { r: '🥖', quem: L('Padaria Pão de Bit', 'Pão de Bit bakery'), txt: L('Sete da manhã, fila até a calçada. Cada cliente pede uma coisa e ninguém gosta de receber o pedido errado. Atenda certo e rápido.', 'Seven in the morning, a line out the door. Every client orders something and nobody likes getting the wrong order. Serve right and fast.') },
      legenda: [[icone('pao'), L('<b>Pão</b>: o campeão da manhã', '<b>Bread</b>: the morning champion')], [icone('cafe'), L('<b>Café</b>: pra acordar a fila', '<b>Coffee</b>: wakes up the line')], [icone('bolo'), L('<b>Bolo</b>: pedido de quem tá feliz', '<b>Cake</b>: for happy people')], [IC.relogio, L('<b>Paciência</b>: se a barra zerar, o cliente vai embora · −10', '<b>Patience</b>: if the bar empties, the client leaves · −10')]],
      fases: [{ nome: L('Abriu a padaria', 'Bakery is open'), dica: L('Entregue o que o primeiro da fila pediu no balão.', 'Hand over what the first client asks for in the bubble.'), obj: L('Entregue o item do balão', 'Hand over the item in the bubble') },
        { nome: L('Pedido combinado', 'Combo order'), dica: L('Agora o pedido tem 2 itens. Entregue os dois, na ordem do balão.', 'Now each order has 2 items. Hand over both, in bubble order.'), obj: L('Pedido de 2 itens, na ordem', '2-item order, in order') },
        { nome: L('Hora do rush', 'Rush hour'), dica: L('Pedidos de até 3 itens e a fila andando rápido. Confira antes de entregar!', 'Orders of up to 3 items and a fast line. Check before handing over!'), obj: L('Até 3 itens, rápido e sem errar', 'Up to 3 items, fast, no mistakes') }],
      regra: [L('Entregue o que o cliente pediu', 'Hand over what the client ordered')],
      licao: L('Pedido anotado errado é prejuízo duas vezes: no produto e no cliente. Num sistema de pedidos, cada item fica registrado do jeito que o cliente pediu, como nos pedidos da GSI.', 'A wrong order costs twice: the product and the client. In an order system every item is recorded exactly as the client asked, like the GSI orders.'),
      ctl: L('◀ ▶ escolher · Ⓐ entregar · ou toque no item', '◀ ▶ pick · Ⓐ hand over · or tap the item'),
      cursor: (s) => [60 + s.sel * 100, 140],
      init(s) { s.sel = 0; s.fila = []; s.tC = 0.2; },
      novaFase(s) { s.fila.forEach((c) => { c.ped = pedido(s); c.feitos = 0; }); },
      update(s, dt, api) {
        s.tC -= dt; if (s.tC <= 0 && s.fila.length < 4) { s.tC = [2.4, 2.6, 1.7][s.nivel]; s.fila.push({ ped: pedido(s), feitos: 0, pac: 1, look: sorteia(['#ff8a3d', '#22c97a', '#4b6aa8', '#c2416b', '#a46cff']), pele: sorteia(['#f2c9a0', '#d9a479', '#a8724a', '#7a4e2e']) }); }
        const c = s.fila[0]; if (c) { c.pac -= dt / [9, 10, 8][s.nivel]; if (c.pac <= 0) { s.fila.shift(); api.soma(-10, 60, 40); api.msg(L('Demorou demais e o cliente foi embora!', 'Took too long, the client left!')); } }
      },
      tecla(s, k, api) { if (k === 'esq') s.sel = (s.sel + 2) % 3; if (k === 'dir') s.sel = (s.sel + 1) % 3; if (k === 'esq' || k === 'dir') som.tique(); if (k === 'acao') entrega(s, s.sel, api); },
      clique(s, x, y, api) { if (y > 112) { const i = Math.max(0, Math.min(2, Math.floor((x - 10) / 100))); s.sel = i; entrega(s, i, api); } },
      draw(g, s, api) {
        g.fillStyle = '#3a2418'; g.fillRect(0, 0, GW, GH); g.fillStyle = '#4a2f20'; for (let x = 0; x < GW; x += 20) g.fillRect(x, 0, 10, 96);
        g.fillStyle = '#c9925a'; g.fillRect(0, 96, GW, 16); g.fillStyle = '#9a6a3c'; g.fillRect(0, 110, GW, 4);
        // fila
        s.fila.forEach((c, k) => {
          const x = 40 + k * 70, y = 52;
          g.fillStyle = '#1b1424'; g.fillRect(x - 9, y - 2, 18, 40); g.fillStyle = c.pele; g.fillRect(x - 7, y, 14, 14); g.fillStyle = '#1b1424'; g.fillRect(x - 4, y + 5, 2, 2); g.fillRect(x + 2, y + 5, 2, 2); g.fillStyle = c.look; g.fillRect(x - 8, y + 15, 16, 21);
          if (k === 0) { g.fillStyle = '#1b1424'; g.fillRect(x - 18, y + 40, 36, 5); g.fillStyle = c.pac > 0.35 ? '#22c97a' : '#ff4d6d'; g.fillRect(x - 17, y + 41, 34 * Math.max(0, c.pac), 3); }
          // balão do pedido
          const n = c.ped.length, w = 8 + n * 22, bx = x - w / 2, by = y - 34;
          g.fillStyle = '#1b1424'; g.fillRect(bx - 1, by - 1, w + 2, 26); g.fillStyle = k === 0 ? '#fffef6' : '#d9d4ee'; g.fillRect(bx, by, w, 24); g.fillRect(x - 2, by + 24, 4, 3);
          c.ped.forEach((it, i) => { desenhaItem(g, it, bx + 15 + i * 22, by + 12, 1); if (k === 0 && i < c.feitos) { g.fillStyle = '#22c97a'; g.fillRect(bx + 8 + i * 22, by + 18, 14, 3); } });
        });
        // balcão com os itens
        ITENS.forEach(([id, nome], i) => {
          const x = 60 + i * 100; g.fillStyle = s.sel === i ? '#ffd54a' : '#1b1424'; g.fillRect(x - 38, 122, 76, 70); g.fillStyle = '#efeaff'; g.fillRect(x - 36, 124, 72, 66);
          desenhaItem(g, id, x, 150, 2); api.texto(nome, x, 174, { tam: 9, cor: '#1b1424', sombra: false });
        });
      },
    };
    function pedido(s) { const n = s.nivel === 0 ? 1 : s.nivel === 1 ? 2 : 2 + (Math.random() < 0.5 ? 1 : 0); return Array.from({ length: n }, () => sorteia(ITENS)[0]); }
    function entrega(s, i, api) {
      const c = s.fila[0]; if (!c) return; const it = ITENS[i][0], x = 60 + i * 100;
      if (c.ped[c.feitos] === it) { c.feitos++; som.clique(); if (c.feitos >= c.ped.length) { s.fila.shift(); api.soma(10 + c.ped.length * 5, 40, 30); } }
      else { api.soma(-5, x, 120); api.msg(L(`Pediu ${ITENS.find((q) => q[0] === c.ped[c.feitos])[1].toLowerCase()}, não ${ITENS[i][1].toLowerCase()}!`, `Asked for ${ITENS.find((q) => q[0] === c.ped[c.feitos])[1].toLowerCase()}, not ${ITENS[i][1].toLowerCase()}!`)); }
    }
  };

  // ---------- 11. Faculdade: passo a passo do projeto ----------
  const faculdade = () => {
    const SEQ = [
      { t: L('Criar um sistema', 'Build a system'), p: [L('Entender a rotina', 'Understand the routine'), L('Desenhar a solução', 'Design the solution'), L('Construir e testar', 'Build and test'), L('Entregar e acompanhar', 'Deliver and follow up')] },
      { t: L('Almoço com crachá', 'Badge lunch'), p: [L('Passar o crachá', 'Tap the badge'), L('Conferir o horário', 'Check the time'), L('Imprimir o ticket', 'Print the ticket'), L('Fechar o mês', 'Close the month')] },
      { t: L('Entrega da GSI', 'GSI delivery'), p: [L('Receber o pedido', 'Get the order'), L('Montar a rota', 'Plan the route'), L('Chegar na obra', 'Reach the site'), L('Foto e assinatura', 'Photo and signature')] },
      { t: L('Memorando', 'Memo'), p: [L('Escrever o texto', 'Write the text'), L('Numerar', 'Number it'), L('Aprovar por etapas', 'Approve in steps'), L('Arquivar no Drive', 'File it in Drive')] },
      { t: L('Agendar na barbearia', 'Book a barber'), p: [L('Escolher o serviço', 'Pick the service'), L('Escolher o barbeiro', 'Pick the barber'), L('Escolher o horário', 'Pick the time'), L('Confirmar', 'Confirm')] },
    ];
    const SEQ5 = [
      { t: L('Projeto completo', 'Full project'), p: [L('Conversar', 'Talk'), L('Entender a rotina', 'Understand the routine'), L('Mostrar protótipo', 'Show a prototype'), L('Rodar os testes', 'Run the tests'), L('Entregar', 'Deliver')] },
      { t: L('Comprar no estoque', 'Restock'), p: [L('Item chega no mínimo', 'Item hits minimum'), L('Sistema avisa', 'System warns'), L('Fazer o pedido', 'Place the order'), L('Nota fiscal chega', 'Invoice arrives'), L('Entrada pelo XML', 'Entry from XML')] },
    ];
    const INTRUSOS = [L('Imprimir a planilha 3x', 'Print the sheet 3x'), L('Mandar áudio de 8 min', 'Send an 8 min voice note'), L('Esperar o estagiário', 'Wait for the intern'), L('Reunião sem pauta', 'Meeting with no agenda'), L('Apagar a aba 32', 'Delete tab 32')];
    const POS = (i, n) => { const cols = 3, c = i % cols, r = Math.floor(i / cols); return [8 + c * 104, 58 + r * 66]; };
    const icone = (cor, txt) => (g) => { g.fillStyle = '#1b1424'; g.fillRect(2, 6, 24, 16); g.fillStyle = cor; g.fillRect(3, 7, 22, 14); g.font = '9px "Pixelify Sans"'; g.fillStyle = '#1b1424'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 14, 14); };
    return {
      id: 'faculdade', titulo: L('Passo a passo', 'Step by step'), dur: 39, metas: [120, 230, 330],
      missao: { r: '🎓', quem: L('Aula de Sistemas de Informação', 'Information Systems class'), txt: L('Todo sistema bom segue uma ordem. Se pula etapa, dá retrabalho. Toque nos passos na ordem certa e monte cada processo.', 'Every good system follows an order. Skip a step and you redo work. Tap the steps in the right order to build each process.') },
      legenda: [[icone('#efeaff', '1'), L('<b>Cartão</b>: um passo do processo. Toque na ordem certa', '<b>Card</b>: one step of the process. Tap in the right order')], [icone('#22c97a', '✓'), L('<b>Verde</b>: passo certo · +5', '<b>Green</b>: right step · +5')], [icone('#ff4d6d', '✗'), L('<b>Vermelho</b>: fora de ordem · −5', '<b>Red</b>: out of order · −5')], [icone('#ffd54a', '?'), L('<b>Intruso</b> (fase 3): não faz parte do processo, ignore', '<b>Intruder</b> (stage 3): not part of the process, skip it')]],
      fases: [{ nome: L('4 passos', '4 steps'), dica: L('Toque nos 4 passos na ordem certa.', 'Tap the 4 steps in the right order.'), obj: L('Monte o processo na ordem', 'Build the process in order') },
        { nome: L('5 passos', '5 steps'), dica: L('Processos maiores, com 5 passos. Pense no que vem antes.', 'Bigger processes, 5 steps. Think about what comes first.'), obj: L('5 passos, na ordem', '5 steps, in order') },
        { nome: L('Tem intruso!', 'Intruder!'), dica: L('Apareceu um passo que não serve pra nada. Não toque nele!', 'A useless step showed up. Do not tap it!'), obj: L('Na ordem, e sem tocar no intruso', 'In order, and skip the intruder') }],
      regra: [L('Toque nos passos na ordem certa', 'Tap the steps in the right order')],
      licao: L('Processo bem desenhado é metade do sistema pronto. Antes de programar, o Heitor desenha a ordem certa das coisas com quem vive a rotina.', 'A well-designed process is half the system done. Before coding, Heitor maps the right order of things with the people who live the routine.'),
      ctl: L('◀ ▶ ▲ ▼ escolher · Ⓐ confirmar · ou toque no cartão', '◀ ▶ ▲ ▼ pick · Ⓐ confirm · or tap the card'),
      cursor: (s) => { const [x, y] = POS(s.sel, s.cards.length); return [x + 48, y - 4]; },
      init(s) { s.sel = 0; nova(s); },
      novaFase(s) { nova(s); },
      update(s, dt) { s.cards.forEach((c) => { if (c.erro > 0) c.erro -= dt; }); },
      tecla(s, k, api) { const n = s.cards.length; if (k === 'esq') s.sel = (s.sel + n - 1) % n; if (k === 'dir') s.sel = (s.sel + 1) % n; if (k === 'cima') s.sel = (s.sel + n - 3) % n; if (k === 'baixo') s.sel = (s.sel + 3) % n; if (k !== 'acao') som.tique(); else escolhe(s, s.sel, api); },
      clique(s, x, y, api) { s.cards.forEach((c, i) => { const [cx, cy] = POS(i, s.cards.length); if (x >= cx && x <= cx + 96 && y >= cy && y <= cy + 56) { s.sel = i; escolhe(s, i, api); } }); },
      draw(g, s, api) {
        g.fillStyle = '#1d3a2e'; g.fillRect(0, 0, GW, GH); g.fillStyle = '#244a3a'; g.fillRect(0, 0, GW, 48); g.fillStyle = '#9a6a3c'; g.fillRect(0, 46, GW, 3);
        api.texto(L('Processo:', 'Process:'), GW / 2, 8, { tam: 8, cor: '#cfe8d8' }); api.texto(s.seq.t, GW / 2, 20, { tam: 14, cor: '#ffffff' });
        s.cards.forEach((c, i) => {
          const [x, y] = POS(i, s.cards.length), tremo = c.erro > 0 ? Math.round(Math.sin(c.erro * 60) * 2) : 0;
          g.fillStyle = s.sel === i ? '#ffd54a' : '#0e1f18'; g.fillRect(x - 2 + tremo, y - 2, 100, 60);
          g.fillStyle = c.feito ? '#22c97a' : c.erro > 0 ? '#ff4d6d' : '#efeaff'; g.fillRect(x + tremo, y, 96, 56);
          const linhas = quebraTxt(c.txt, 15); linhas.forEach((l, k) => api.texto(l, x + 48 + tremo, y + 28 - linhas.length * 6 + k * 12, { tam: 9, cor: '#1b1424', sombra: false }));
          if (c.feito) api.texto(String(c.ordem), x + 88, y + 4, { tam: 8, cor: '#0e1f18', sombra: false });
        });
      },
    };
    function quebraTxt(t, n) { const r = []; let l = ''; t.split(' ').forEach((w) => { if ((l + ' ' + w).trim().length > n) { r.push(l.trim()); l = w; } else l += ' ' + w; }); if (l.trim()) r.push(l.trim()); return r; }
    function nova(s) {
      s.seq = sorteia(s.nivel === 1 ? SEQ5 : s.nivel === 2 ? [...SEQ, ...SEQ5] : SEQ); s.prox = 0; s.t0 = s.t;
      const cards = s.seq.p.map((txt, i) => ({ txt, ordem: i + 1, feito: false, erro: 0 }));
      if (s.nivel === 2) cards.push({ txt: sorteia(INTRUSOS), ordem: 0, intruso: true, feito: false, erro: 0 });
      s.cards = cards.sort(() => Math.random() - 0.5); s.sel = 0;
    }
    function escolhe(s, i, api) {
      const c = s.cards[i]; if (!c || c.feito) return; const [x, y] = POS(i, s.cards.length);
      if (!c.intruso && c.ordem === s.prox + 1) { c.feito = true; s.prox++; api.soma(5, x + 48, y); if (s.prox >= s.seq.p.length) { const rap = Math.max(0, Math.round(12 - (s.t - s.t0))); api.soma(15 + rap, GW / 2, 30, `+${15 + rap} ✔`); setTimeout(() => nova(s), 350); } }
      else { c.erro = 0.4; api.soma(-5, x + 48, y); api.msg(c.intruso ? L('Esse passo é intruso: não faz parte do processo!', 'That step is an intruder: not part of the process!') : L('Fora de ordem! O que vem antes?', 'Out of order! What comes first?')); }
    }
  };
  // ---------- Pesca na orla: fisga os problemas do dia a dia ----------
  const pesca = () => {
    const PROB = [
      ['#22b8e6', L('Planilha de estoque', 'Stock spreadsheet'), 'Nexora Estoque'],
      ['#22c97a', L('Lista de papel do refeitório', 'Paper canteen list'), L('Nexora Refeitório', 'Nexora Canteen')],
      ['#a78bfa', L('Escala no grupo de mensagem', 'Crew schedule in a chat group'), 'Nexora Agenda'],
      ['#ff2bd6', L('Agenda no caderno', 'Bookings in a notebook'), 'Nexora Studio'],
      ['#ff8a3d', L('App de rádio que trava', 'Radio app that freezes'), L('Nexora Rádio', 'Nexora Radio')],
      ['#ffb020', L('Entrega sem comprovante', 'Delivery with no proof'), L('sistema da GSI', 'the GSI system')],
      ['#f4f1e8', L('Memorando perdido', 'Lost memo'), L('fluxo de memorandos', 'memo workflow')],
    ];
    const peixe = (g, x, y, cor, esq, q) => { const d = esq ? -1 : 1, R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x + (d > 0 ? a : -a - w)), Math.round(y + b), w, h); };
      R(-9, -5, 16, 10, '#1b1424'); R(-8, -4, 14, 8, cor); R(-12, -4 + (q ? 1 : 0), 4, 8 - (q ? 2 : 0), '#1b1424'); R(-11, -3 + (q ? 1 : 0), 2, 6 - (q ? 2 : 0), cor); R(2, -2, 2, 2, '#1b1424'); R(-4, -1, 6, 1, 'rgba(0,0,0,.25)');
      R(-6, -10, 8, 6, '#1b1424'); R(-5, -9, 6, 4, '#fffef6'); R(-4, -8, 4, 1, '#5b6472'); R(-4, -6, 3, 1, '#5b6472'); };
    const agua = (g, x, y, t) => { g.fillStyle = 'rgba(255,107,214,.85)'; g.beginPath(); g.arc(x, y, 7, Math.PI, 0); g.fill(); g.fillStyle = 'rgba(255,107,214,.6)'; for (let k = -2; k <= 2; k++) g.fillRect(Math.round(x + k * 3), y, 1, 6 + Math.round(Math.sin(t * 6 + k) * 2)); };
    return {
      id: 'pesca', titulo: L('Pesca na orla', 'Beach fishing'), dur: 39, metas: [120, 230, 340],
      missao: { r: '🎣', quem: L('Seu Anzol, pescador', 'Mr. Hook, fisherman'), txt: L('Aqui na orla não se pesca peixe: se pesca problema de empresa. Fisgue cada problema que nadar por perto e descubra qual sistema resolve. Cuidado com as águas-vivas!', 'Here on the beach you do not catch fish: you catch business problems. Hook every problem swimming by and find out which system solves it. Watch out for jellyfish!') },
      legenda: [[(g) => peixe(g, 14, 18, '#22b8e6', false, 0), L('<b>Problema</b>: fisgue e veja o sistema que resolve · +10 a +20', '<b>Problem</b>: hook it and see which system solves it · +10 to +20')], [(g, s) => agua(g, 14, 14, 0), L('<b>Água-viva</b>: queima a linha · −10', '<b>Jellyfish</b>: burns the line · −10')], [IC.relogio, L('<b>Fundo</b>: problema escondido vale mais', '<b>Deep</b>: hidden problems are worth more')]],
      fases: [{ nome: L('Maré mansa', 'Calm tide'), dica: L('Mova o barquinho e solte o anzol em cima de um problema.', 'Move the boat and drop the hook above a problem.'), obj: L('Fisgue problemas', 'Hook problems') },
        { nome: L('Águas-vivas', 'Jellyfish'), dica: L('Agora tem água-viva no caminho. Desvie na descida!', 'Now there are jellyfish in the way. Avoid them on the way down!'), obj: L('Fisgue e desvie das águas-vivas', 'Hook and avoid jellyfish') },
        { nome: L('Cardume', 'School of fish'), dica: L('Os problemas nadam rápido e em bando, como numa segunda-feira.', 'Problems swim fast and in groups, like on a Monday.'), obj: L('Fisgue o máximo, rápido', 'Hook as many as you can') }],
      regra: [L('Fisgue os problemas', 'Hook the problems')],
      licao: L('Todo problema que se repete na rotina pode virar processo: registrar, resolver e acompanhar num lugar só. Cada sistema da Nexora nasceu de um problema assim.', 'Every recurring problem can become a process: record, solve and track it in one place. Every Nexora system was born from a problem like that.'),
      ctl: L('◀ ▶ mover · Ⓐ soltar o anzol · ou toque no mar', '◀ ▶ move · Ⓐ drop the hook · or tap the sea'),
      init(s) { s.bx = 160; s.anzol = null; s.peixes = []; s.aguas = []; s.tP = 0.3; s.tA = 3; s.ondas = 0; },
      update(s, dt, api) {
        const v = [1, 1.2, 1.6][s.nivel];
        if (!s.anzol) { if (s.teclas.esq) s.bx -= 120 * dt; if (s.teclas.dir) s.bx += 120 * dt; s.bx = Math.max(16, Math.min(GW - 16, s.bx)); }
        s.tP -= dt; if (s.tP <= 0 && s.peixes.length < [4, 5, 8][s.nivel]) { s.tP = [1.4, 1.2, 0.6][s.nivel]; const esq = Math.random() < 0.5, p = sorteia(PROB), y = rnd(96, 186); s.peixes.push({ x: esq ? GW + 14 : -14, y, v: (esq ? -1 : 1) * rnd(22, 40) * v, cor: p[0], nome: p[1], sis: p[2], pts: y > 150 ? 20 : 10 }); }
        if (s.nivel >= 1) { s.tA -= dt; if (s.tA <= 0 && s.aguas.length < 3) { s.tA = 2.5; s.aguas.push({ x: rnd(30, GW - 30), y: GH + 10, v: rnd(10, 18) }); } }
        s.peixes.forEach((f) => { if (!f.preso) f.x += f.v * dt; }); s.peixes = s.peixes.filter((f) => f.x > -30 && f.x < GW + 30 && !f.fora);
        s.aguas.forEach((a) => { a.y -= a.v * dt; a.x += Math.sin(s.t * 2 + a.v) * 10 * dt; }); s.aguas = s.aguas.filter((a) => a.y > 84);
        const z = s.anzol; if (z) {
          if (z.fase === 'desce') { z.y += 110 * dt; const hx = s.bx + 8, f = s.peixes.find((q) => !q.preso && Math.abs(q.x - hx) < 12 && Math.abs(q.y - z.y) < 8); if (f) { f.preso = true; z.peixe = f; z.fase = 'sobe'; som.ok(); } const a = s.aguas.find((q) => Math.abs(q.x - hx) < 9 && Math.abs(q.y - z.y) < 8); if (a) { z.fase = 'sobe'; a.y = 0; api.soma(-10, s.bx, z.y); api.msg(L('Água-viva! A linha queimou.', 'Jellyfish! The line got burnt.')); } if (z.y > GH - 6) z.fase = 'sobe'; }
          else { z.y -= 150 * dt; if (z.peixe) { z.peixe.x = s.bx + 8; z.peixe.y = z.y + 6; } if (z.y <= 74) { if (z.peixe) { api.soma(z.peixe.pts, s.bx, 70); api.msg(`${z.peixe.nome} → ${z.peixe.sis}`); z.peixe.fora = true; } s.anzol = null; } }
        }
      },
      tecla(s, k) { if (k === 'acao' && !s.anzol) { s.anzol = { y: 74, fase: 'desce' }; som.tique(); } },
      clique(s, x, y) { if (s.anzol) return; s.bx = Math.max(16, Math.min(GW - 16, x - 8)); s.anzol = { y: 74, fase: 'desce' }; som.tique(); },
      draw(g, s) {
        const gr = g.createLinearGradient(0, 0, 0, 70); gr.addColorStop(0, '#5fb8ff'); gr.addColorStop(1, '#bfe6ff'); g.fillStyle = gr; g.fillRect(0, 0, GW, 72);
        g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(270, 22, 10, 0, 7); g.fill();
        const ag = g.createLinearGradient(0, 72, 0, GH); ag.addColorStop(0, '#2b8fd1'); ag.addColorStop(1, '#0f335c'); g.fillStyle = ag; g.fillRect(0, 72, GW, GH - 72);
        for (let k = 0; k < 12; k++) { const x = ((k * 37 + s.t * 18) % (GW + 30)) - 15; g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(Math.round(x), 74 + (k % 3) * 2, 8, 1); }
        g.fillStyle = '#e9d39a'; g.fillRect(0, GH - 6, GW, 6); for (let k = 0; k < 8; k++) { g.fillStyle = '#2f9a3e'; g.fillRect(20 + k * 40, GH - 16 + (k % 2) * 4, 2, 12 - (k % 2) * 4); }
        s.aguas.forEach((a) => agua(g, a.x, a.y, s.t));
        s.peixes.forEach((f) => peixe(g, f.x, f.y, f.cor, f.v < 0, Math.floor(s.t * 6) % 2));
        // barquinho
        const by = 66 + Math.round(Math.sin(s.t * 2) * 1.5); g.fillStyle = '#1b1424'; g.fillRect(s.bx - 15, by, 30, 8); g.fillStyle = '#c9925a'; g.fillRect(s.bx - 14, by + 1, 28, 5); g.fillStyle = '#f4f1ea'; g.fillRect(s.bx - 2, by - 18, 2, 18); g.beginPath(); g.moveTo(s.bx, by - 18); g.lineTo(s.bx + 11, by - 4); g.lineTo(s.bx, by - 4); g.fill();
        const zy = s.anzol ? s.anzol.y : 78; g.fillStyle = '#1b1424'; g.fillRect(Math.round(s.bx) + 8, by, 1, Math.max(1, zy - by)); g.fillStyle = '#c0c4d0'; g.fillRect(Math.round(s.bx) + 6, zy, 4, 2); g.fillRect(Math.round(s.bx) + 9, zy - 3, 1, 4);
      },
      cursor: (s) => (s.anzol ? null : [s.bx + 8, 44]),
    };
  };
  const JOGOS = { refeitorio, estoque, radio, gsi, agenda, studio, licencas, cobrinha, padaria, faculdade, pesca };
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
