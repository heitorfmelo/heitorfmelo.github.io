// Sede Nexora · orquestra intro, 3D, painel, roteiro e progresso
// © Nexora Team · Heitor Freitas Melo
import { SALAS, UI, PERFIS } from './dados.js';
import { som, acorda, setLigado, estaLigado } from './som.js';
import { criarPainel } from './painel.js';

const $ = (id) => document.getElementById(id);
const CHAVE = 'sedeNexora.v1';
const guarda = {
  ler() { try { return JSON.parse(localStorage.getItem(CHAVE)) || null; } catch (e) { return null; } },
  gravar(o) { try { localStorage.setItem(CHAVE, JSON.stringify(o)); } catch (e) { /* navegação privada */ } },
};
const toque = matchMedia('(pointer:coarse)').matches;
const celular = () => matchMedia('(max-width:860px)').matches;
if (toque) document.body.classList.add('touch');

// ---------- estado ----------
const salvo = guarda.ler();
const recente = salvo && Date.now() - salvo.t < 3600e3;
let lang = (salvo && salvo.lang) || (/^pt/i.test(navigator.language || 'pt') ? 'pt' : 'en');
const visitados = new Set(recente ? salvo.visitados : []);
const interesses = new Set(recente ? salvo.interesses || [] : []);
let rota = recente ? salvo.rota || [] : [];
let inicio = recente ? salvo.inicio : Date.now();
let fimEm = recente ? salvo.fimEm || 0 : 0;
let salaAtual = null, cena = null;
if (!recente) inicio = Date.now();
const persistir = () => guarda.gravar({ t: Date.now(), lang, visitados: [...visitados], interesses: [...interesses], rota, inicio, fimEm });
const T = (k) => UI[lang][k];
const S = (id) => { const s = SALAS.find((x) => x.id === id); return s && { ...s, ...s[lang] }; };
const proxima = () => rota.find((id) => !visitados.has(id)) || null;

// ---------- painel ----------
const painel = criarPainel($('pin'), {
  lang: () => lang, get cena() { return cena; }, visitados, interesses,
  rota: () => rota, proxima, irPara, abrirLuz, modoLista,
  foco(id) { if (celular() && cena) { const r = $('cena').getBoundingClientRect(); if (r.bottom < 120) toast('👀', lang === 'en' ? 'The room reacted in 3D. Scroll up to see it.' : 'A sala reagiu no 3D. Suba a tela para ver.'); } },
  mostraSala(id) { if (cena) toast(S(id).icone, (lang === 'en' ? 'Look at the room ' : 'Olhe a sala ') + S(id).nome + (lang === 'en' ? ' in 3D' : ' no 3D')); },
});

// ---------- textos / idioma ----------
function aplicaIdioma() {
  document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
  document.querySelectorAll('[data-t]').forEach((n) => { n.textContent = T(n.dataset.t); });
  $('btnLang').textContent = lang === 'pt' ? 'EN' : 'PT';
  $('ilang').textContent = T('idioma');
  $('btnLang').title = T('idioma'); $('btnSom').title = T('som'); $('btnGirar').title = T('girar'); $('btnLista').title = T('simples');
  $('dica').textContent = toque ? T('dicaToque') : T('dica');
  montaRotulos(); atualizaHud(); atualizaCeu();
  salaAtual ? painel.sala(salaAtual) : painel.geral();
  if ($('perfis').classList.contains('on')) montaPerfis();
}
function trocaIdioma() { lang = lang === 'pt' ? 'en' : 'pt'; persistir(); aplicaIdioma(); som.clique(); }

// ---------- HUD ----------
function atualizaHud() {
  $('segs').innerHTML = SALAS.map((s) => `<i class="${visitados.has(s.id) ? 'on' : ''}" style="--c:${s.cor}" title="${S(s.id).nome}"></i>`).join('');
  $('tourn').textContent = `${visitados.size}/${SALAS.length}`;
  const p = proxima();
  $('rota').classList.toggle('on', !!rota.length); document.body.classList.toggle('rotaon', !!rota.length);
  if (rota.length) {
    $('rotatxt').textContent = p ? `${T('proxima')}: ${S(p).icone} ${S(p).nome}` : `✓ ${T('fim')}`;
    $('rotabtn').textContent = p ? '→' : '💬';
  }
  document.querySelectorAll('.lab').forEach((l) => { l.classList.toggle('visto', visitados.has(l.dataset.id)); l.classList.toggle('prox', l.dataset.id === p); l.classList.toggle('alvo', l.dataset.id === salaAtual); });
  if (cena) cena.destaca(p ? [p] : []);
}
function atualizaCeu() {
  if (!cena) { $('ceu').textContent = ''; return; }
  const c = cena.ceu(); $('ceu').textContent = `${c.dia ? '☀️' : '🌙'} ${c.hora} · ${c.dia ? T('dia') : T('noite')}`;
}
setInterval(atualizaCeu, 60e3);

let tToast = 0;
function toast(ic, txt, titulo) {
  const t = $('toast'); t.innerHTML = `${titulo ? `<b>${ic} ${titulo}</b>` : ic + ' '}${txt}`; t.classList.add('on');
  clearTimeout(tToast); tToast = setTimeout(() => t.classList.remove('on'), titulo ? 6000 : 3200);
}

// ---------- rótulos 3D ----------
function montaRotulos() {
  $('labels').innerHTML = SALAS.map((s) => `<button class="lab" type="button" data-id="${s.id}" style="--c:${s.cor}" tabindex="-1"><span>${s.icone}</span><span>${S(s.id).nome}</span><span class="ok">✓</span></button>`).join('');
  document.querySelectorAll('.lab').forEach((b) => b.addEventListener('click', () => { acorda(); irPara(b.dataset.id); }));
}

// ---------- navegação ----------
function irPara(id) {
  som.clique();
  if (!id) { salaAtual = null; painel.parar(); painel.geral(); history.replaceState(null, '', location.pathname + location.search); atualizaHud(); return; }
  if (!cena || document.body.classList.contains('lista')) { abrir(id); return; }
  const e = cena.estacoes[id];
  if (e.parada.distanceTo(cena.heroi.position) < 0.6) { abrir(id); return; }
  cena.irSala(id);
  if (celular()) { const r = $('cena').getBoundingClientRect(); if (r.top < -80) window.scrollTo({ top: 0, behavior: 'smooth' }); }
}
function abrir(id) {
  if (!S(id)) return;
  const nova = !visitados.has(id);
  salaAtual = id; visitados.add(id);
  painel.sala(id); som.abre();
  history.replaceState(null, '', '#' + id);
  $('painel').scrollTop = 0;
  if (celular() && !document.body.classList.contains('lista')) setTimeout(() => window.scrollTo({ top: $('painel').offsetTop - Math.round(innerHeight * 0.4), behavior: 'smooth' }), 350);
  atualizaHud(); persistir();
  if (nova && visitados.size === SALAS.length && !fimEm) {
    fimEm = Date.now(); persistir();
    const s = Math.round((fimEm - inicio) / 1000), tempo = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    setTimeout(() => { som.conquista(); cena && cena.confete(); toast('🏆', T('completoTxt')(tempo), T('completo')); }, 500);
  }
}

// ---------- modo lista ----------
function modoLista(v) {
  if (!cena && !v) return;
  document.body.classList.toggle('lista', v);
  $('btnLista').textContent = v ? '🧊' : '☰';
  if (v) { salaAtual = null; painel.geral(); }
}

// ---------- lightbox ----------
let luz = { l: [], i: 0 };
function abrirLuz(lista, i) { luz = { l: lista, i }; mostraLuz(); $('luz').classList.add('on'); $('luzX').focus(); }
function mostraLuz() { $('luz').querySelector('img').src = luz.l[luz.i]; }
$('luzX').addEventListener('click', () => $('luz').classList.remove('on'));
$('luz').addEventListener('click', (e) => { if (e.target.id === 'luz') $('luz').classList.remove('on'); });
$('luz').querySelector('.ant').addEventListener('click', () => { luz.i = (luz.i + luz.l.length - 1) % luz.l.length; mostraLuz(); });
$('luz').querySelector('.seg').addEventListener('click', () => { luz.i = (luz.i + 1) % luz.l.length; mostraLuz(); });

// ---------- controles ----------
const mapaTecla = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
const emCampo = (e) => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { $('luz').classList.remove('on'); return; }
  if ($('luz').classList.contains('on')) { if (e.key === 'ArrowLeft') $('luz').querySelector('.ant').click(); if (e.key === 'ArrowRight') $('luz').querySelector('.seg').click(); return; }
  if (emCampo(e) || !cena || document.body.classList.contains('lista') || !$('intro').classList.contains('fora')) return;
  const k = mapaTecla[e.code];
  if (k) { cena.teclas[k] = 1; acorda(); if (e.target === document.body || e.target.id === 'gl') e.preventDefault(); }
  if (e.code === 'KeyE' || ((e.code === 'Space' || e.code === 'Enter') && e.target.id === 'gl')) { const id = cena.maisPerto(); if (id) { e.preventDefault(); abrir(id); } }
});
addEventListener('keyup', (e) => { const k = mapaTecla[e.code]; if (k && cena) cena.teclas[k] = 0; });
addEventListener('blur', () => { if (cena) Object.keys(cena.teclas).forEach((k) => (cena.teclas[k] = 0)); });
document.querySelectorAll('#dpad button').forEach((b) => {
  const k = b.dataset.k; const on = (v) => (e) => { e.preventDefault(); if (cena) cena.teclas[k] = v; acorda(); };
  b.addEventListener('pointerdown', on(1)); ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, on(0)));
});
$('btnSom').addEventListener('click', () => { acorda(); const v = !estaLigado(); setLigado(v); $('btnSom').setAttribute('aria-pressed', v); if (v) som.clique(); });
$('btnGirar').addEventListener('click', () => { cena && cena.girar(); som.whoosh(); });
$('btnLang').addEventListener('click', trocaIdioma);
$('ilang').addEventListener('click', trocaIdioma);
$('btnLista').addEventListener('click', () => modoLista(!document.body.classList.contains('lista')));
$('rotabtn').addEventListener('click', () => { const p = proxima(); irPara(p || 'contato'); });
addEventListener('pointerdown', acorda, { once: true });

// ---------- intro ----------
function montaPerfis() {
  const box = $('perfis');
  if (recente && visitados.size && !box.dataset.novo) {
    $('pq').textContent = T('voltou');
    $('pqs').textContent = `${visitados.size}/${SALAS.length} ${T('visitadas')}`;
    box.querySelector('.op').innerHTML = `<button type="button" data-c="1"><span>▶</span>${T('continuar')}</button><button type="button" data-c="0"><span>↺</span>${T('recomecar')}</button>`;
    box.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => {
      acorda(); som.ok();
      if (b.dataset.c === '0') { visitados.clear(); rota = []; inicio = Date.now(); fimEm = 0; box.dataset.novo = 1; persistir(); montaPerfis(); return; }
      entrar(proxima());
    }));
    return;
  }
  $('pq').textContent = T('pergunta'); $('pqs').textContent = T('perguntaSub');
  box.querySelector('.op').innerHTML = PERFIS.map((p) => `<button type="button" data-p="${p.id}"><span>${p.icone}</span>${p[lang]}</button>`).join('') + `<button type="button" class="ex" data-p="">🧭 ${T('explorar')}</button>`;
  box.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => {
    acorda(); som.ok();
    const p = PERFIS.find((x) => x.id === b.dataset.p); rota = p ? [...p.rota] : []; inicio = Date.now(); persistir();
    entrar(rota[0] || null);
  }));
  box.querySelector('button').focus();
}
function entrar(primeira) {
  $('intro').classList.add('fora'); $('gl').focus({ preventScroll: true });
  atualizaHud();
  if (primeira) setTimeout(() => irPara(primeira), 650);
  else { painel.geral(); toast('🧭', toque ? T('dicaToque') : T('dica')); }
}

async function iniciar() {
  aplicaIdioma();
  const barra = $('carga').querySelector('i'), msg = $('carga').querySelector('small');
  let fase = 0; const fases = T('carregando');
  const passo = setInterval(() => { fase = Math.min(fase + 1, fases.length - 1); barra.style.width = ((fase + 1) / fases.length) * 100 + '%'; msg.textContent = fases[fase]; }, 380);
  msg.textContent = fases[0]; barra.style.width = '12%';

  // 3D
  const temGl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
  if (temGl) {
    try {
      const { criarCena } = await import('./cena.js');
      const baixa = toque || (navigator.hardwareConcurrency || 8) <= 4 || /leve/.test(location.search);
      cena = criarCena($('gl'), SALAS, { baixa, passo: () => som.passo(), clique: (id) => { acorda(); irPara(id); }, gesto: acorda });
      cena.aoChegar = (id) => abrir(id);
      cena.aoPerto = (id) => { if (id && id !== salaAtual) abrir(id); };
      const labs = () => document.querySelectorAll('.lab');
      cena.aoQuadro = () => {
        labs().forEach((l) => { const e = cena.estacoes[l.dataset.id]; const [x, y] = cena.projeta(e.topo); l.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; });
      };
    } catch (err) { console.warn('3D indisponível', err); cena = null; }
  }
  if (!cena) { document.body.classList.add('lista', 'semgl'); }
  aplicaIdioma();

  await new Promise((r) => setTimeout(r, 1900));
  clearInterval(passo); barra.style.width = '100%'; msg.textContent = fases[fases.length - 1];

  const hash = location.hash.slice(1);
  if (S(hash)) {
    if (cena) cena.teleporta(hash);
    $('intro').classList.add('fora'); abrir(hash); return;
  }
  $('carga').style.display = 'none';
  $('perfis').classList.add('on'); montaPerfis();
}
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (S(h) && h !== salaAtual) irPara(h); });
iniciar();
