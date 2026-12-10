// Sede Nexora · orquestra intro, mundo, HUD, missões, cartões, minijogos e clima
// © Nexora Team · Heitor Freitas Melo
import { UI, PREDIOS, FATOS, CASES, IMG, WHATS } from './dados.js';
import { som, acorda, setLigado, estaLigado, ambiente, radio } from './som.js';
import { climaAoVivo, interpretar, horaAracaju, CENARIOS, rotulo } from './clima.js';
import { criarJogos } from './jogos.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CHAVE = 'sedeNexora.ilha.v2';
const ler = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; } };
const salvo = ler();
const st = {
  lang: salvo.lang || (/^pt/i.test(navigator.language || 'pt') ? 'pt' : 'en'),
  visitados: new Set(salvo.visitados || []), jogos: salvo.jogos || {}, chips: new Set(salvo.chips || []),
  interesses: new Set(salvo.interesses || []), certificado: !!salvo.certificado, andou: !!salvo.andou, som: salvo.som !== false,
};
const gravar = () => { try { localStorage.setItem(CHAVE, JSON.stringify({ lang: st.lang, visitados: [...st.visitados], jogos: st.jogos, chips: [...st.chips], interesses: [...st.interesses], certificado: st.certificado, andou: st.andou, som: st.som })); } catch (e) { /* privado */ } };
const T = (k) => UI[st.lang][k];
const P = (id) => { const p = PREDIOS.find((x) => x.id === id); return p && { ...p, ...p[st.lang] }; };
const toque = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
if (toque) document.body.classList.add('toque');
const params = new URLSearchParams(location.search);
const TOTAL_JOGOS = PREDIOS.filter((p) => p.jogo).length;

let mundo = null, climaAtual = null, cenarioForcado = params.get('clima') || null, iniciado = false, janelaAberta = null;
setLigado(st.som);

// ---------- idioma ----------
function aplicaIdioma() {
  document.documentElement.lang = st.lang === 'en' ? 'en' : 'pt-BR';
  document.querySelectorAll('[data-t]').forEach((n) => { n.textContent = T(n.dataset.t); });
  $('ilang').textContent = T('idioma');
  $('ictrl').innerHTML = (toque ? T('ctrlCel') : T('ctrlPc')).map(([k, v]) => `<span><kbd>${k}</kbd>${v}</span>`).join('');
  $('ibtn').textContent = mundo ? (temProgresso() ? (st.lang === 'en' ? 'Continue exploring' : 'Continuar explorando') : T('comecar')) : T('carregando') + '…';
  $('iextra').innerHTML = `<a href="../portfolio/">${T('leitura')}</a>${temProgresso() ? ` · <button type="button" id="zerar">${st.lang === 'en' ? 'start over' : 'recomeçar do zero'}</button>` : ''}`;
  const z = $('zerar'); z && z.addEventListener('click', () => { try { localStorage.removeItem(CHAVE); } catch (e) {} location.reload(); });
  mostraClima(); atualizaHud();
}
const temProgresso = () => st.visitados.size + st.chips.size + Object.keys(st.jogos).length > 0;

// ---------- clima ----------
const iconeClima = (e) => (e.trovoada ? '⛈️' : e.chuva > 0.5 ? '🌧️' : e.chuva > 0 ? '🌦️' : e.neblina ? '🌫️' : e.hora < 5.6 || e.hora > 18.4 ? (e.nuvens > 0.6 ? '☁️' : '🌙') : e.nuvens > 0.75 ? '☁️' : e.nuvens > 0.35 ? '⛅' : '☀️');
function mostraClima() {
  if (!climaAtual) return;
  const e = climaAtual, d = T('climas')[rotulo(e.codigo)], ic = iconeClima(e);
  const t = e.temp !== undefined ? `${e.temp}°C · ` : '';
  document.querySelector('#clima .ic').textContent = ic; $('ctxt').innerHTML = `${t}<small>${d}${cenarioForcado ? '' : ' · Aracaju'}</small>`;
  document.querySelector('#iclima .ic').textContent = ic; $('iclimaT').textContent = `${T('climaAgora')}: ${t}${d}`;
}
async function atualizaClima() {
  if (cenarioForcado && CENARIOS[cenarioForcado]) climaAtual = CENARIOS[cenarioForcado]();
  else { const vivo = await climaAoVivo(); climaAtual = vivo; }
  aplicaClima();
}
function aplicaClima() {
  if (!climaAtual) return;
  if (!cenarioForcado) climaAtual = { ...interpretar(climaAtual.codigo, null, 0, horaAracaju()), ...climaAtual, hora: horaAracaju() };
  if (mundo) mundo.setClima(climaAtual);
  if (iniciado) { ambiente('chuva', climaAtual.chuva * 0.32); ambiente('mar', 0.05); }
  mostraClima();
}
setInterval(() => { if (!cenarioForcado) aplicaClima(); }, 60e3);
setInterval(() => { if (!cenarioForcado) atualizaClima(); }, 10 * 60e3);

// ---------- HUD ----------
function atualizaHud() {
  $('pP').textContent = `🏢 ${st.visitados.size}/${PREDIOS.length}`;
  $('pJ').textContent = `🎮 ${Object.keys(st.jogos).length}/${TOTAL_JOGOS}`;
  $('pC').textContent = `💠 ${st.chips.size}/12`;
  missao();
}
function pulsa(id) { const e = $(id); e.classList.remove('pulsa'); void e.offsetWidth; e.classList.add('pulsa'); }
let tToast = 0;
function toast(ic, titulo, txt, ms = 4200) { const t = $('toast'); t.innerHTML = `<span class="ic">${ic}</span><div><b>${esc(titulo)}</b>${txt ? `<p>${txt}</p>` : ''}</div>`; t.classList.add('on'); clearTimeout(tToast); tToast = setTimeout(() => t.classList.remove('on'), ms); }

// ---------- missões e seta ----------
let alvoMissao = null;
function missao() {
  if (!mundo) return;
  const pos = mundo.posicao(); let txt, alvo = null;
  const pertoDe = (lista) => lista.sort((a, b) => Math.hypot(a.x - pos.x, a.z - pos.z) - Math.hypot(b.x - pos.x, b.z - pos.z))[0];
  const portas = (filtro) => mundo.alvos.filter(filtro).map((a) => ({ x: a.x, z: a.z, id: a.id }));
  const chipsLivres = mundo.chips.filter((c) => !c.pego).map((c) => ({ x: c.g.position.x, z: c.g.position.z }));
  const faltaP = PREDIOS.length - st.visitados.size, faltaJ = TOTAL_JOGOS - Object.keys(st.jogos).length, faltaC = 12 - st.chips.size;
  if (!st.andou) txt = T('m1');
  else if (!st.chips.size) { txt = T('m2'); alvo = pertoDe(chipsLivres); }
  else if (!st.visitados.size) { txt = T('m3'); alvo = pertoDe(portas(() => true)); }
  else if (!Object.keys(st.jogos).length) { txt = T('m4'); alvo = pertoDe(portas((a) => P(a.id).jogo)); }
  else if (faltaP + faltaJ + faltaC > 0) { txt = T('mLivre')(faltaP, faltaJ, faltaC); alvo = pertoDe(portas((a) => !st.visitados.has(a.id) || (P(a.id).jogo && !st.jogos[P(a.id).jogo]))) || pertoDe(chipsLivres); }
  else { txt = T('mFim'); alvo = pertoDe(portas((a) => a.id === 'farol')); }
  $('mtxt').textContent = txt; alvoMissao = alvo;
  $('seta').style.visibility = alvo ? 'visible' : 'hidden';
}
function giraSeta() {
  if (!alvoMissao || !mundo) return;
  const p = mundo.posicao(), yaw = mundo.yaw(), dx = alvoMissao.x - p.x, dz = alvoMissao.z - p.z;
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
  const ang = Math.atan2(dx * rx + dz * rz, dx * fx + dz * fz);
  $('seta').style.transform = `rotate(${ang - Math.PI / 2}rad)`;
  $('seta').title = `${Math.round(Math.hypot(dx, dz))} m`;
}

// ---------- minimapa ----------
const mc = $('miniC'), mg = mc.getContext('2d');
let fundoMapa = null;
function desenhaFundoMapa(tam) {
  const c = document.createElement('canvas'); c.width = c.height = tam; const g = c.getContext('2d'); const m = mundo.mapa, esc = tam / 2 / (m.AREIA + 12), cx = tam / 2;
  g.fillStyle = '#1b6e9a'; g.fillRect(0, 0, tam, tam);
  const ilha = (R, cor) => { g.fillStyle = cor; g.beginPath(); for (let i = 0; i <= 120; i++) { const a = (i / 120) * Math.PI * 2, r = R * m.forma(a) * esc; g.lineTo(cx + r * Math.sin(a), cx - r * Math.cos(a)); } g.fill(); };
  ilha(m.AREIA + 4, '#3fa7c9'); ilha(m.AREIA, '#ead7a4'); ilha(m.ILHA, '#6fb455');
  g.strokeStyle = '#e6dccb'; g.lineWidth = 3.2 * esc; g.beginPath(); g.arc(cx, cx, m.ANEL * esc, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#e6dccb'; g.beginPath(); g.arc(cx, cx, m.PRACA * esc, 0, Math.PI * 2); g.fill();
  return { c, esc, cx };
}
function desenhaMapa(ctx, tam, grande) {
  if (!mundo) return;
  if (!fundoMapa || fundoMapa.c.width !== tam) fundoMapa = desenhaFundoMapa(tam);
  const { c, esc: k, cx } = fundoMapa; ctx.drawImage(c, 0, 0, tam, tam);
  const xy = (x, z) => [cx + x * k, cx + z * k];
  mundo.alvos.forEach((a) => { const p = P(a.id), [x, y] = xy(a.x, a.z); ctx.fillStyle = p.cor; ctx.beginPath(); ctx.arc(x, y, grande ? 9 : 7, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); if (st.visitados.has(a.id)) { ctx.fillStyle = '#fff'; ctx.font = `bold ${grande ? 11 : 9}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('✓', x, y + 1); } if (grande) { ctx.font = '18px sans-serif'; ctx.fillText(p.icone, x, y - 20); } });
  mundo.chips.forEach((ch) => { if (ch.pego) return; const [x, y] = xy(ch.g.position.x, ch.g.position.z); ctx.fillStyle = '#7fe3ff'; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-3, -3, 6, 6); ctx.restore(); });
  const p = mundo.posicao(), [x, y] = xy(p.x, p.z), r = mundo.rumo();
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI - r); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#07051a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(7, 8); ctx.lineTo(0, 4); ctx.lineTo(-7, 8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  if (alvoMissao) { const [ax, ay] = xy(alvoMissao.x, alvoMissao.z); ctx.strokeStyle = '#ffd54a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ax, ay, grande ? 14 : 11, 0, 7); ctx.stroke(); }
}
$('miniC').addEventListener('click', () => abrirMenu());

// ---------- interação com prédios ----------
let pertoId = null;
function atualizaPrompt() {
  const id = janelaAberta || document.body.classList.contains('dirigindo') ? null : mundo.perto();
  if (id === pertoId) return; pertoId = id;
  const pr = $('prompt');
  if (!id) { pr.classList.remove('on'); $('btAcao').classList.remove('on'); return; }
  const p = P(id); pr.style.setProperty('--c', p.cor);
  $('pIc').textContent = p.icone; $('pNome').textContent = `${T('entrar')} · ${p.nome}`; $('pSub').textContent = p.prod;
  pr.classList.add('on'); $('btAcao').classList.add('on'); som.clique();
}
function interagir() { if (pertoId) abrirCard(pertoId); }
$('prompt').addEventListener('click', interagir);

function pausa(v) { if (mundo) { mundo.ctrl.pausado = v; Object.keys(mundo.ctrl.teclas).forEach((k) => (mundo.ctrl.teclas[k] = 0)); mundo.ctrl.joy.x = mundo.ctrl.joy.y = 0; } }
function abrirJanela(id) { janelaAberta = id; $(id).classList.add('on'); pausa(true); atualizaPrompt(); }
function fecharJanela() { if (!janelaAberta) return; $(janelaAberta).classList.remove('on'); janelaAberta = null; pausa(false); $('gl').focus({ preventScroll: true }); pertoId = null; }
['card', 'menu'].forEach((id) => $(id).addEventListener('click', (e) => { if (e.target.id === id) fecharJanela(); }));

function abrirCard(id) {
  const p = P(id); if (!p) return;
  const novo = !st.visitados.has(id); st.visitados.add(id); gravar(); if (novo) { pulsa('pP'); mundo.robo.acenar(); }
  const c = $('cardIn'); c.style.setProperty('--c', p.cor); $('card').style.setProperty('--c', p.cor);
  const rec = p.jogo && st.jogos[p.jogo];
  let extra = '';
  if (id === 'escritorio') {
    extra = `<h4 class="sec">${st.lang === 'en' ? 'Success cases' : 'Cases de sucesso'}</h4><div class="cases">${CASES.map((k) => `<a href="${k.link}" target="_blank" rel="noopener"><img loading="lazy" src="${IMG}${k.img}.jpg" alt=""><div><b>${k.icone} ${esc(k[st.lang][0])}</b><span>${esc(k[st.lang][1])}</span></div></a>`).join('')}</div>
      <div class="acoes" style="margin-top:14px"><a class="btn" href="https://github.com/heitorfmelo" target="_blank" rel="noopener">🐙 GitHub</a><a class="btn" href="https://www.linkedin.com/in/heitor-freitas-melo-648511229" target="_blank" rel="noopener">💼 LinkedIn</a><a class="btn" href="../portfolio/" target="_blank" rel="noopener">📁 ${st.lang === 'en' ? 'Portfolio' : 'Portfólio'}</a></div>`;
  }
  if (id === 'farol') {
    const prods = PREDIOS.filter((x) => x.repo && x.id !== 'gsi');
    const marc = new Set([...st.interesses].length ? st.interesses : [...st.visitados].filter((v) => prods.some((x) => x.id === v)));
    extra = `<label class="lb">${st.lang === 'en' ? 'Your name' : 'Seu nome'}</label><input class="campo" id="fNome" maxlength="40" autocomplete="name">
      <label class="lb">${st.lang === 'en' ? 'Interested in' : 'Interesse'}</label><div class="chips" id="fChips">${prods.map((x) => `<button type="button" class="chip ${marc.has(x.id) ? 'on' : ''}" data-p="${x.id}">${x.icone} ${esc(x[st.lang].prod)}</button>`).join('')}<button type="button" class="chip ${marc.has('sob') ? 'on' : ''}" data-p="sob">🛠️ ${st.lang === 'en' ? 'Custom system' : 'Sistema sob medida'}</button></div>
      <label class="lb">${st.lang === 'en' ? 'Tell me about your operation' : 'Conta um pouco da operação'}</label><textarea class="campo" id="fMsg" rows="3" maxlength="400"></textarea>
      <div class="acoes" style="margin-top:14px"><button class="btn wa" type="button" id="fEnv">💬 ${st.lang === 'en' ? 'Send on WhatsApp' : 'Enviar no WhatsApp'}</button><a class="btn" href="mailto:heitormello260@gmail.com">✉️ E-mail</a></div>`;
  }
  c.innerHTML = `<button class="ib fecha" type="button" id="cX" aria-label="Fechar">✕</button>
    <div class="cab">${id === 'escritorio' ? `<img class="foto" src="${IMG}heitor.jpg" alt="Heitor Freitas Melo">` : `<span class="ic">${p.icone}</span>`}<div><small>${esc(p.prod)}</small><h2>${esc(p.nome)}</h2></div></div>
    <p class="frase">${esc(p.frase)}</p>
    <div class="itens">${p.itens.map(([i, t]) => `<div><span>${i}</span>${esc(t)}</div>`).join('')}</div>
    ${p.jogo ? `<div class="jogarbox"><span class="ic">🎮</span><div><b>${esc(p.jogoNome)}</b><small>${st.lang === 'en' ? 'mini game · learn by playing' : 'minijogo · aprenda jogando'}${rec ? ` · <span class="recorde">${T('recorde')}: ${rec.pontos} ${'★'.repeat(rec.est)}</span>` : ''}</small></div><button class="btn pri" type="button" id="cJogar">▶ ${T('jogar')}</button></div>` : ''}
    ${p.telas && p.telas.length ? `<h4 class="sec">${T('telas')}</h4><div class="telas">${p.telas.map((n, i) => `<button type="button" data-t="${i}"><img loading="lazy" src="${IMG}${n}.jpg" alt=""></button>`).join('')}</div>` : ''}
    ${p.repo ? `<div class="acoes"><a class="btn" href="https://github.com/heitorfmelo/${p.repo}" target="_blank" rel="noopener">🐙 ${T('vitrine')}</a><a class="btn wa" id="cQuero" href="https://wa.me/${WHATS}?text=${encodeURIComponent(T('msgWhats')(p.prod))}" target="_blank" rel="noopener">💬 ${T('quero')}</a></div>` : ''}
    ${extra}`;
  $('cX').addEventListener('click', fecharJanela);
  c.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => { const l = $('luz'); l.querySelector('img').src = IMG + p.telas[+b.dataset.t] + '.jpg'; l.classList.add('on'); }));
  const q = $('cQuero'); q && q.addEventListener('click', () => { st.interesses.add(id); gravar(); });
  const j = $('cJogar'); j && j.addEventListener('click', () => jogar(p.jogo, id));
  if (id === 'farol') {
    c.querySelectorAll('#fChips [data-p]').forEach((b) => b.addEventListener('click', () => { b.classList.toggle('on'); b.classList.contains('on') ? st.interesses.add(b.dataset.p) : st.interesses.delete(b.dataset.p); gravar(); som.clique(); }));
    $('fEnv').addEventListener('click', () => {
      const itens = [...c.querySelectorAll('#fChips .on')].map((b) => b.textContent.replace(/^\S+\s/, '')).join(', ');
      let m = T('msgWhats')(itens); const n = $('fNome').value.trim(), t = $('fMsg').value.trim();
      if (n) m += (st.lang === 'en' ? '\nName: ' : '\nNome: ') + n; if (t) m += '\n' + t;
      som.ok(); window.open(`https://wa.me/${WHATS}?text=${encodeURIComponent(m)}`, '_blank', 'noopener');
    });
  }
  abrirJanela('card'); som.abre(); atualizaHud(); verificaFim();
  history.replaceState(null, '', '#' + id);
}

// ---------- minijogos ----------
const jogos = criarJogos($('jogo'), {
  lang: () => st.lang, T, get mundo() { return mundo; }, hudJogo: $('hudJogo'),
  aviso: (ic, txt) => toast(ic, txt, '', 2600),
  antesDeDirigir: () => { document.body.classList.add('dirigindo'); },
  depoisDeDirigir: () => { document.body.classList.remove('dirigindo'); ambiente('motor', 0); },
  registrar(id, r) {
    const a = st.jogos[id]; const novo = !a;
    if (!a || r.pontos > a.pontos) st.jogos[id] = { pontos: r.pontos, est: Math.max(r.est, a ? a.est : 0) };
    else st.jogos[id].est = Math.max(a.est, r.est);
    gravar(); if (novo) pulsa('pJ');
  },
});
async function jogar(jogo, predio) {
  $('card').classList.remove('on'); const antes = janelaAberta; janelaAberta = 'jogo';
  if (jogo === 'gsi') { pausa(false); } else pausa(true);
  const r = await jogos.jogar(jogo);
  janelaAberta = null; pausa(false);
  if (r) { if (r.est >= 2) mundo.robo.comemorar(); else mundo.robo.acenar(); }
  atualizaHud(); verificaFim();
  if (jogo !== 'gsi' && antes === 'card') abrirCard(predio);
}

// ---------- chips ----------
function aoChip(i) {
  if (st.chips.has(i)) return; st.chips.add(i); gravar(); som.chip(); pulsa('pC');
  const f = FATOS[i % FATOS.length][st.lang === 'en' ? 1 : 0];
  toast('💠', `${T('chipNovo')} · ${st.chips.size}/12`, esc(f), 5200); atualizaHud(); verificaFim();
}

// ---------- fim ----------
function verificaFim() {
  if (st.certificado) return;
  if (st.visitados.size === PREDIOS.length && Object.keys(st.jogos).length === TOTAL_JOGOS && st.chips.size === 12) {
    st.certificado = true; gravar();
    const pts = Object.values(st.jogos).reduce((s, j) => s + j.pontos, 0);
    setTimeout(() => {
      mundo.fogos(); mundo.robo.comemorar(); som.conquista();
      const c = $('menuIn'); c.style.setProperty('--c', '#ffd54a');
      c.innerHTML = `<button class="ib fecha" type="button" id="mX">✕</button><div class="cert"><div class="selo">🏆</div><h2>${T('certTit')}</h2><p class="frase">${T('certTxt')(pts)}</p><div class="acoes" style="justify-content:center;margin-top:16px"><a class="btn wa" href="https://wa.me/${WHATS}?text=${encodeURIComponent(T('msgWhats')('') + (st.lang === 'en' ? ` (I finished the island with ${pts} points!)` : ` (Zerei a ilha com ${pts} pontos!)`))}" target="_blank" rel="noopener">💬 WhatsApp</a><button class="btn pri" type="button" id="mOk">${T('voltar')}</button></div></div>`;
      abrirJanela('menu'); $('mX').addEventListener('click', fecharJanela); $('mOk').addEventListener('click', fecharJanela);
    }, 1200);
  }
}

// ---------- menu ----------
function abrirMenu() {
  const c = $('menuIn'); c.style.setProperty('--c', 'var(--cyan)');
  const climas = [['', T('aoVivo')], ['sol', '☀️'], ['nublado', '☁️'], ['chuva', '🌧️'], ['trovoada', '⛈️'], ['por-do-sol', '🌅'], ['noite', '🌙']];
  c.innerHTML = `<button class="ib fecha" type="button" id="mX" aria-label="Fechar">✕</button>
    <div class="cab"><span class="ic">🗺️</span><div><small>${T('menu')}</small><h2>${T('mapa')}</h2></div></div>
    <canvas id="mapaG" width="640" height="640"></canvas>
    <div class="lugares">${PREDIOS.map((p) => `<button type="button" data-ir="${p.id}" style="--c:${p.cor}"><span>${p.icone}</span>${esc(p[st.lang].nome)}${st.visitados.has(p.id) ? '<em>✓</em>' : ''}</button>`).join('')}</div>
    <h4 class="sec">${T('clima')}</h4><div class="opcoes">${climas.map(([k, n]) => `<button type="button" class="chip ${(cenarioForcado || '') === k ? 'on' : ''}" data-clima="${k}">${n}</button>`).join('')}</div>
    <h4 class="sec">${T('qualidade')} · ${T('som')}</h4><div class="opcoes"><button type="button" class="chip ${params.has('leve') ? 'on' : ''}" data-q="leve">${T('leve')}</button><button type="button" class="chip ${params.has('leve') ? '' : 'on'}" data-q="alta">${T('alta')}</button><button type="button" class="chip" id="mLang">${T('idioma')}</button><button type="button" class="chip ${estaLigado() ? 'on' : ''}" id="mSom">🔊 ${T('som')}</button></div>
    <h4 class="sec">Links</h4><div class="acoes"><a class="btn" href="../portfolio/">📁 ${T('leitura')}</a><a class="btn" href="../">🧊 ${T('site3d')}</a></div>`;
  const cv = $('mapaG'); desenhaMapa(cv.getContext('2d'), 640, true);
  $('mX').addEventListener('click', fecharJanela);
  c.querySelectorAll('[data-ir]').forEach((b) => b.addEventListener('click', () => { mundo.teleporta(b.dataset.ir); som.whoosh(); fecharJanela(); }));
  c.querySelectorAll('[data-clima]').forEach((b) => b.addEventListener('click', () => { cenarioForcado = b.dataset.clima || null; atualizaClima(); c.querySelectorAll('[data-clima]').forEach((x) => x.classList.toggle('on', x === b)); som.clique(); }));
  c.querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => { const u = new URL(location.href); b.dataset.q === 'leve' ? u.searchParams.set('leve', '1') : u.searchParams.delete('leve'); location.href = u.toString(); }));
  $('mLang').addEventListener('click', () => { st.lang = st.lang === 'pt' ? 'en' : 'pt'; gravar(); aplicaIdioma(); abrirMenu(); });
  $('mSom').addEventListener('click', alternaSom);
  abrirJanela('menu'); som.abre();
}
function alternaSom() { acorda(); st.som = !estaLigado(); setLigado(st.som); gravar(); $('btSom').textContent = st.som ? '🔊' : '🔇'; $('btSom').setAttribute('aria-pressed', st.som); const m = $('mSom'); m && m.classList.toggle('on', st.som); if (st.som && iniciado) { ambiente('mar', 0.05); ambiente('chuva', (climaAtual?.chuva || 0) * 0.32); } }
$('btSom').addEventListener('click', alternaSom); $('btSom').textContent = st.som ? '🔊' : '🔇';
$('btMenu').addEventListener('click', () => (janelaAberta === 'menu' ? fecharJanela() : abrirMenu()));
$('luzX').addEventListener('click', () => $('luz').classList.remove('on'));
$('luz').addEventListener('click', (e) => { if (e.target.id === 'luz') $('luz').classList.remove('on'); });

// ---------- teclado ----------
const mapa = { KeyW: 'f', ArrowUp: 'f', KeyS: 't', ArrowDown: 't', KeyA: 'e', ArrowLeft: 'e', KeyD: 'd', ArrowRight: 'd', ShiftLeft: 'corre', ShiftRight: 'corre' };
const emCampo = (e) => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
addEventListener('keydown', (e) => {
  const dirigindo = document.body.classList.contains('dirigindo');
  if (e.key === 'Escape') { if ($('luz').classList.contains('on')) return $('luz').classList.remove('on'); if (jogos.ativo() || dirigindo) return; fecharJanela(); return; }
  if (!mundo || !iniciado || emCampo(e) || jogos.ativo() || (janelaAberta && !dirigindo)) return;
  const k = mapa[e.code]; if (k) { mundo.ctrl.teclas[k] = 1; e.preventDefault(); acorda(); }
  if (e.code === 'Space') { e.preventDefault(); mundo.pular(); }
  if (e.code === 'KeyE' || e.code === 'Enter') interagir();
  if (e.code === 'KeyM') abrirMenu();
});
addEventListener('keyup', (e) => { const k = mapa[e.code]; if (k && mundo) mundo.ctrl.teclas[k] = 0; });
addEventListener('blur', () => { if (mundo) Object.keys(mundo.ctrl.teclas).forEach((k) => (mundo.ctrl.teclas[k] = 0)); });

// ---------- toque: joystick, câmera, pulo ----------
const joy = $('joy'), joyK = joy.querySelector('i'); let joyId = null, joyC = null;
$('joyZona').addEventListener('pointerdown', (e) => { if (!mundo || janelaAberta && janelaAberta !== 'jogo') return; acorda(); joyId = e.pointerId; joyC = { x: e.clientX, y: e.clientY }; joy.style.display = 'block'; joy.style.left = e.clientX + 'px'; joy.style.top = e.clientY + 'px'; joyK.style.transform = ''; $('joyZona').setPointerCapture(e.pointerId); });
$('joyZona').addEventListener('pointermove', (e) => { if (e.pointerId !== joyId) return; let dx = e.clientX - joyC.x, dy = e.clientY - joyC.y; const d = Math.hypot(dx, dy), R = 56; if (d > R) { dx *= R / d; dy *= R / d; } joyK.style.transform = `translate(${dx}px,${dy}px)`; mundo.ctrl.joy.x = dx / R; mundo.ctrl.joy.y = -dy / R; });
const soltaJoy = (e) => { if (e.pointerId !== joyId) return; joyId = null; joy.style.display = 'none'; if (mundo) { mundo.ctrl.joy.x = 0; mundo.ctrl.joy.y = 0; } };
['pointerup', 'pointercancel'].forEach((ev) => $('joyZona').addEventListener(ev, soltaJoy));
let camToque = null;
$('gl').addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch') return; acorda(); camToque = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
$('gl').addEventListener('pointermove', (e) => { if (!camToque || e.pointerId !== camToque.id || !mundo) return; mundo.girar((e.clientX - camToque.x) * 1.4, (e.clientY - camToque.y) * 1.2); camToque.x = e.clientX; camToque.y = e.clientY; });
['pointerup', 'pointercancel'].forEach((ev) => $('gl').addEventListener(ev, (e) => { if (camToque && e.pointerId === camToque.id) camToque = null; }));
$('btPulo').addEventListener('pointerdown', (e) => { e.preventDefault(); acorda(); mundo && mundo.pular(); });
$('btAcao').addEventListener('pointerdown', (e) => { e.preventDefault(); interagir(); });

// ---------- início ----------
$('ilang').addEventListener('click', () => { st.lang = st.lang === 'pt' ? 'en' : 'pt'; gravar(); aplicaIdioma(); });
$('ibtn').addEventListener('click', entrar);
function entrar() {
  if (!mundo || iniciado) return; iniciado = true; acorda();
  $('intro').classList.add('fora'); $('gl').focus({ preventScroll: true });
  ambiente('mar', 0.05); ambiente('chuva', (climaAtual?.chuva || 0) * 0.32);
  mundo.robo.acenar(); som.abre();
  const h = location.hash.slice(1); if (P(h)) { mundo.teleporta(h); setTimeout(() => abrirCard(h), 500); }
  else toast('👋', st.lang === 'en' ? 'Hi! I am the Heitor-bot.' : 'Oi! Eu sou o robô Heitor.', st.lang === 'en' ? 'Walk around, grab chips and enter the buildings. Each one is a real system with a mini game.' : 'Ande pela ilha, pegue os chips e entre nos prédios. Cada um é um sistema de verdade, com minijogo.', 6500);
  atualizaHud();
}

async function iniciar() {
  aplicaIdioma();
  const climaP = atualizaClima().catch(() => {});
  let ok = false;
  try {
    const c = document.createElement('canvas'); ok = !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch (e) { ok = false; }
  if (ok) {
    try {
      const { criarMundo } = await import('./mundo.js');
      const leve = params.has('leve') || (toque && (navigator.hardwareConcurrency || 4) <= 4);
      let ultMotor = 0;
      mundo = criarMundo($('gl'), {
        leve, gesto: acorda,
        passo: (agua) => (agua ? som.passoAgua() : som.passo()), pulo: () => som.pulo(), trovao: () => som.trovao(), fogos: () => som.fogos(),
        motor: (v) => { const t = performance.now(); if (t - ultMotor > 120) { ultMotor = t; ambiente('motor', 0.05 + v * 0.004, 45 + v * 6); } },
      });
      if (params.has('debug')) window.__sede = { mundo, st };
      mundo.aoChip = aoChip; mundo.aoPouso = () => som.aterrissa();
      st.chips.forEach((i) => { const ch = mundo.chips[i]; if (ch) { ch.pego = true; ch.g.visible = false; } });
      const inicio = mundo.posicao().clone(); let tMapa = 0, tMis = 0;
      mundo.aoQuadro = (dt) => {
        if (!iniciado) return;
        if (!st.andou && mundo.posicao().distanceTo(inicio) > 6) { st.andou = true; gravar(); missao(); }
        atualizaPrompt(); giraSeta();
        tMapa += dt; if (tMapa > 0.1) { tMapa = 0; desenhaMapa(mg, mc.width, false); }
        tMis += dt; if (tMis > 1) { tMis = 0; missao(); }
      };
    } catch (err) { console.warn('3D indisponível', err); mundo = null; }
  }
  await climaP; if (mundo && climaAtual) mundo.setClima(climaAtual);
  if (!mundo) { $('ibtn').outerHTML = `<p>${T('semGl')}</p><a class="btn pri" href="../portfolio/">📁 ${T('leitura')}</a>`; return; }
  $('ibtn').disabled = false; aplicaIdioma();
  if (params.has('auto')) entrar();
}
iniciar();
