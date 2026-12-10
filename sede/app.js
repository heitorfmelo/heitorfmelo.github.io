// Sede Nexora · orquestra a sala, o painel, os minijogos, os segredos e o clima
// © Nexora Team · Heitor Freitas Melo
import { PREDIOS, ARCADE, TAGS, SEGREDO_TXT, CASES, IMG, WHATS } from './dados.js';
import { som, acorda, setLigado, estaLigado, ambiente } from './som.js';
import { climaAoVivo, interpretar, horaAracaju, CENARIOS, rotulo } from './clima.js';
import { criarSala, CW, CH, ESTACOES } from './sala.js';
import { criarJogos } from './jogos.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CHAVE = 'sedeNexora.pixel.v1';
const salvo = (() => { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; } })();
const recente = salvo.t && Date.now() - salvo.t < 3600e3;
const st = { lang: salvo.lang || (/^pt/i.test(navigator.language || 'pt') ? 'pt' : 'en'), visitas: new Set(salvo.visitas || []), segredos: new Set(salvo.segredos || []), jogos: salvo.jogos || {}, som: salvo.som !== false, fatos: salvo.fatos || 0 };
const gravar = () => { try { localStorage.setItem(CHAVE, JSON.stringify({ t: Date.now(), lang: st.lang, visitas: [...st.visitas], segredos: [...st.segredos], jogos: st.jogos, som: st.som, fatos: st.fatos })); } catch (e) {} };
const L = (pt, en) => (st.lang === 'en' ? en : pt);
const ITEM = (id) => { const p = id === 'arcade' ? ARCADE : PREDIOS.find((x) => x.id === id); return p && { ...p, ...p[st.lang] }; };
const params = new URLSearchParams(location.search);
setLigado(st.som);
let clima = null, cenario = params.get('clima');

// ---------- sala ----------
const canvas = $('sala');
const sala = criarSala(canvas, {
  nome: (id) => TAGS[st.lang][id] || id, cor: (id) => (ITEM(id) || { cor: '#5fd3ff' }).cor, visto: (id) => st.visitas.has(id), dica: true,
  gesto: () => acorda(), trovao: () => som.trovao(),
});
let ultPasso = 0;
sala.aoPasso = () => { const t = performance.now(); if (t - ultPasso > 90) { ultPasso = t; som.passo(); } };
sala.aoChegar = (id) => { abrirEstacao(id); sala.usar(id); };
sala.aoClique = (id, jaLa) => { acorda(); if (jaLa) { sala.usar(id); som.abre(); } else som.clique(); };
sala.aoSegredo = (id) => {
  acorda();
  const sons = { gato: () => miau(), cachorro: () => au(), papagaio: () => curupaco(), aquario: () => som.whoosh(), cafe: () => som.imprime() }; (sons[id] || som.clique)();
  let txt;
  if (id === 'papagaio') { const f = SEGREDO_TXT.papagaio; txt = f[st.fatos % f.length][st.lang === 'en' ? 1 : 0]; st.fatos++; }
  else txt = SEGREDO_TXT[id][0][st.lang === 'en' ? 1 : 0];
  bolha(id, txt); descobre(id);
};
function descobre(id) { if (!st.segredos.has(id)) { st.segredos.add(id); gravar(); hud(); if (st.segredos.size === 6) setTimeout(() => { som.conquista(); bolha('papagaio', L('Curupaco! Você achou todos os segredos da sede! 🏆', 'Squawk! You found every secret in the HQ! 🏆'), 5000); }, 1500); } }
// sons dos bichos (sintetizados)
function miau() { som.aviso(); } function au() { som.buzina(); } function curupaco() { som.chip(); }

// ---------- escala do canvas ----------
let esc_ = 1, panoramico = false;
function escala() {
  const c = $('cena'), w = c.clientWidth - 16, h = c.clientHeight - 16;
  let s = Math.min(w / CW, h / CH); panoramico = false;
  if (w < 700 && h / CH > s * 1.15) { s = Math.min(h / CH, s * 1.7); panoramico = true; }
  if (s >= 2) s = Math.floor(s * 2) / 2; esc_ = s;
  canvas.style.width = Math.floor(CW * s) + 'px'; canvas.style.height = Math.floor(CH * s) + 'px';
  if (!panoramico) canvas.style.transform = '';
}
new ResizeObserver(escala).observe($('cena')); escala();
// no celular a sala fica maior e acompanha o Heitor
let panX = null;
(function segue() {
  if (panoramico) {
    const cw = $('cena').clientWidth, larg = CW * esc_, [x] = sala.posEu();
    const alvo = Math.max(cw - larg - 8, Math.min(8, cw / 2 - x * esc_)) - (cw - larg) / 2;
    panX = panX === null ? alvo : panX + (alvo - panX) * 0.08; canvas.style.transform = `translateX(${panX.toFixed(1)}px)`;
  }
  requestAnimationFrame(segue);
})();

// ---------- balão de fala ----------
let tBolha = 0;
function bolha(id, txt, ms = 4200) {
  const [x, y] = sala.posTela(id), r = canvas.getBoundingClientRect(), c = $('cena').getBoundingClientRect(), s = r.width / CW;
  const b = $('bolha'); b.textContent = txt; b.style.left = Math.max(130, Math.min(c.width - 130, r.left - c.left + x * s)) + 'px'; b.style.top = Math.max(60, r.top - c.top + y * s - 8) + 'px'; b.classList.add('on');
  clearTimeout(tBolha); tBolha = setTimeout(() => b.classList.remove('on'), ms);
}

// ---------- HUD ----------
function hud() {
  const ids = ESTACOES.map((e) => e.id);
  $('segV').innerHTML = ids.map((id) => `<em class="${st.visitas.has(id) ? 'on' : ''}" style="--c:${ITEM(id).cor}"></em>`).join(''); $('numV').textContent = `${st.visitas.size}/${ids.length}`;
  $('segS').innerHTML = sala.SEGREDOS.map((id) => `<em class="${st.segredos.has(id) ? 'on' : ''}" style="--c:#ffd54a"></em>`).join(''); $('numS').textContent = `${st.segredos.size}/6`;
}
function textos() {
  document.documentElement.lang = st.lang === 'en' ? 'en' : 'pt-BR';
  document.querySelectorAll('[data-t]').forEach((n) => { n.textContent = { visitas: L('Visitas', 'Visits'), segredos: L('Segredos', 'Secrets') }[n.dataset.t]; });
  $('cargo').textContent = L('Desenvolvedor Full Stack · Nexora Team', 'Full Stack Developer · Nexora Team');
  $('btLang').textContent = st.lang === 'pt' ? 'EN' : 'PT';
  $('dica').textContent = L('setas ou WASD para andar · clique numa estação ou num bicho · E para usar', 'arrows or WASD to walk · click a station or an animal · E to use');
  $('ibtn').textContent = L('▶ Entrar na sede', '▶ Enter the HQ');
  $('imini').textContent = recente && st.visitas.size ? L('Bem-vindo de volta! Seu progresso continua salvo.', 'Welcome back! Your progress is still saved.') : L('Ande pela sede, conheça os sistemas e procure os segredos.', 'Walk around the HQ, meet the systems and look for secrets.');
  mostraClima(); hud();
  atual ? abrirEstacao(atual, true) : inicio();
}

// ---------- clima real na janela ----------
const icone = (e) => (e.trovoada ? '⛈️' : e.chuva > 0.5 ? '🌧️' : e.chuva > 0 ? '🌦️' : e.neblina ? '🌫️' : e.hora < 6 || e.hora >= 18.3 ? (e.nuvens > 0.6 ? '☁️' : '🌙') : e.nuvens > 0.75 ? '☁️' : e.nuvens > 0.35 ? '⛅' : '☀️');
const DESC = { pt: { 0: 'céu limpo', 1: 'poucas nuvens', 2: 'parcialmente nublado', 3: 'nublado', 45: 'neblina', 51: 'garoa', 61: 'chuva fraca', 63: 'chuva', 65: 'chuva forte', 80: 'pancadas de chuva', 95: 'trovoada' }, en: { 0: 'clear sky', 1: 'few clouds', 2: 'partly cloudy', 3: 'overcast', 45: 'fog', 51: 'drizzle', 61: 'light rain', 63: 'rain', 65: 'heavy rain', 80: 'showers', 95: 'thunderstorm' } };
function mostraClima() {
  if (!clima) return; const d = DESC[st.lang][rotulo(clima.codigo)];
  $('climaIc').textContent = icone(clima); $('climaTx').textContent = `${clima.temp !== undefined ? clima.temp + '° · ' : ''}${d}`;
  $('clima').title = L(`Agora em Aracaju: ${d}. A janela da sede mostra o mesmo tempo.`, `Right now in Aracaju: ${d}. The HQ window shows the same weather.`);
}
async function atualizaClima() {
  if (cenario && CENARIOS[cenario]) clima = CENARIOS[cenario](); else clima = await climaAoVivo();
  aplica();
}
function aplica() { if (!clima) return; if (!cenario) clima.hora = horaAracaju(); sala.setClima(clima); ambiente('chuva', iniciado ? clima.chuva * 0.25 : 0); mostraClima(); }
setInterval(() => { if (!cenario) aplica(); }, 60e3); setInterval(() => { if (!cenario) atualizaClima(); }, 10 * 60e3);

// ---------- painel ----------
let atual = null;
function lista() {
  return ESTACOES.map((e) => { const p = ITEM(e.id), j = p.jogo && st.jogos[p.jogo]; return `<button type="button" data-ir="${e.id}" style="--c:${p.cor}"><span class="ic">${p.icone}</span>${esc(TAGS[st.lang][e.id])}${j ? `<span class="est">${'★'.repeat(j.est)}${'☆'.repeat(3 - j.est)}</span>` : st.visitas.has(e.id) ? '<span class="ok">✓</span>' : ''}</button>`; }).join('');
}
function ligaLista() { $('pin').querySelectorAll('[data-ir]').forEach((b) => b.addEventListener('click', () => { acorda(); sala.irPara(b.dataset.ir); som.clique(); if (matchMedia('(max-width:900px)').matches) window.scrollTo({ top: 0, behavior: 'smooth' }); })); }
function inicio() {
  atual = null; $('caminho').textContent = '~/sede-nexora'; $('painel').style.setProperty('--c', 'var(--cyan)');
  $('pin').innerHTML = `<p class="kick">${L('ficha do dev', 'dev sheet')}</p><h2 class="pin-h">${L('Oi, eu sou o Heitor 👋', "Hi, I'm Heitor 👋")}</h2>
    <p class="txt">${L('Desenvolvedor Full Stack em Aracaju/SE e criador da Nexora Team. Monto sistemas do banco de dados ao app na loja.', 'Full Stack developer in Aracaju, Brazil, and creator of Nexora Team. I build systems from the database to the app in the store.')}</p>
    <p class="txt">${L('Cada estação desta sala é um sistema de verdade. Ande até ela, veja o que faz e jogue o minigame. E repare nos bichos: eles também têm segredos.', 'Each station in this room is a real system. Walk to it, see what it does and play the mini game. And pay attention to the animals: they have secrets too.')}</p>
    <p class="secao">${L('ir para', 'go to')}</p><div class="irpara">${lista()}</div>
    <p class="secao">${L('prefere ler?', 'rather read?')}</p><div class="acoes"><a class="btn" href="../portfolio/">📁 ${L('Portfólio com telas', 'Portfolio with screens')}</a><a class="btn" href="../">🧊 ${L('Portfólio 3D', '3D portfolio')}</a></div>
    <p class="rodape">${L('Feito por Nexora Team · Heitor Freitas Melo', 'Made by Nexora Team · Heitor Freitas Melo')}</p>`;
  ligaLista();
}
function abrirEstacao(id, silencioso) {
  const p = ITEM(id); if (!p) return; atual = id;
  const novo = !st.visitas.has(id); st.visitas.add(id); gravar(); hud();
  $('caminho').textContent = `~/sede-nexora/${id}`; $('painel').style.setProperty('--c', p.cor); $('pin').style.setProperty('--c', p.cor);
  const rec = p.jogo && st.jogos[p.jogo];
  let extra = '';
  if (id === 'escritorio') extra = `<div class="eu"><img class="foto" src="${IMG}heitor.jpg" alt="Heitor Freitas Melo"><p class="txt">${L('Bacharel em Sistemas de Informação (UNIT). Antes da Nexora, dev e infra na TV Atalaia e suporte de redes na NETIZ.', 'B.Sc. in Information Systems (UNIT). Before Nexora, dev and infra at TV Atalaia and network support at NETIZ.')}</p></div>
    <p class="secao">${L('mural de cases', 'case wall')}</p><div class="cases">${CASES.map((k) => `<a href="${k.link}" target="_blank" rel="noopener"><img loading="lazy" src="${IMG}${k.img}.jpg" alt=""><div><b>${k.icone} ${esc(k[st.lang][0])}</b><span>${esc(k[st.lang][1])}</span></div></a>`).join('')}</div>
    <div class="acoes"><a class="btn" href="https://github.com/heitorfmelo" target="_blank" rel="noopener">🐙 GitHub</a><a class="btn" href="https://www.linkedin.com/in/heitor-freitas-melo-648511229" target="_blank" rel="noopener">💼 LinkedIn</a><a class="btn" href="https://instagram.com/_heitor77" target="_blank" rel="noopener">📸 Instagram</a></div>`;
  if (id === 'farol') extra = `<label class="lb">${L('seu nome', 'your name')}</label><input class="campo" id="fNome" maxlength="40" autocomplete="name">
    <label class="lb">${L('interesse', 'interested in')}</label><div class="chips" id="fChips">${PREDIOS.filter((x) => x.repo && x.id !== 'gsi').map((x) => `<button type="button" class="chip ${st.visitas.has(x.id) ? 'on' : ''}" data-n="${esc(x[st.lang].prod)}">${x.icone} ${esc(x[st.lang].prod)}</button>`).join('')}<button type="button" class="chip" data-n="${L('sistema sob medida', 'custom system')}">🛠️ ${L('Sob medida', 'Custom')}</button></div>
    <label class="lb">${L('conta um pouco da operação', 'tell me about your operation')}</label><textarea class="campo" id="fMsg" rows="3" maxlength="400"></textarea>
    <div class="acoes"><button class="btn wa" type="button" id="fEnv">💬 ${L('Enviar no WhatsApp', 'Send on WhatsApp')}</button><a class="btn" href="mailto:heitormello260@gmail.com">✉️ E-mail</a></div>`;
  $('pin').innerHTML = `<button class="voltar" type="button" id="vInicio">← ${L('início', 'home')}</button>
    <p class="kick">${esc(p.prod)}</p><h2 class="pin-h">${p.icone} ${esc(p.nome)}</h2><p class="txt">${esc(p.frase)}</p>
    <ul class="itens">${p.itens.map(([i, t]) => `<li><span>${i}</span>${esc(t)}</li>`).join('')}</ul>
    ${p.jogo ? `<button class="btn jg" type="button" id="jogar">🎮 ${L('Jogar', 'Play')}: ${esc(p.jogoNome)}</button>${rec ? `<p class="recorde">${L('seu recorde', 'your best')}: ${rec.pontos} ${'★'.repeat(rec.est)}${'☆'.repeat(3 - rec.est)}</p>` : ''}` : ''}
    ${p.telas && p.telas.length ? `<p class="secao">${L('telas reais', 'real screens')}</p><div class="telas">${p.telas.map((n, i) => `<button type="button" data-tl="${i}"><img loading="lazy" src="${IMG}${n}.jpg" alt=""></button>`).join('')}</div>` : ''}
    ${p.repo ? `<div class="acoes"><a class="btn" href="https://github.com/heitorfmelo/${p.repo}" target="_blank" rel="noopener">🐙 ${L('Vitrine no GitHub', 'GitHub showcase')}</a><a class="btn wa" href="https://wa.me/${WHATS}?text=${encodeURIComponent(L(`Olá Heitor! Vi o ${p.prod} na Sede Nexora e quero saber mais.`, `Hi Heitor! I saw ${p.prod} in Nexora HQ and want to know more.`))}" target="_blank" rel="noopener">💬 ${L('Quero isso', 'I want this')}</a></div>` : ''}
    ${extra}
    <p class="secao">${L('ir para', 'go to')}</p><div class="irpara">${lista()}</div>`;
  $('vInicio').addEventListener('click', inicio);
  const j = $('jogar'); j && j.addEventListener('click', () => jogar(p.jogo, id));
  $('pin').querySelectorAll('[data-tl]').forEach((b) => b.addEventListener('click', () => { $('luz').querySelector('img').src = IMG + p.telas[+b.dataset.tl] + '.jpg'; $('luz').classList.add('on'); }));
  if (id === 'farol') {
    $('fChips').querySelectorAll('.chip').forEach((b) => b.addEventListener('click', () => { b.classList.toggle('on'); som.clique(); }));
    $('fEnv').addEventListener('click', () => {
      const itens = [...$('fChips').querySelectorAll('.on')].map((b) => b.dataset.n).join(', '); const n = $('fNome').value.trim(), t = $('fMsg').value.trim();
      let m = L(`Olá Heitor! Passei pela Sede Nexora${itens ? ' e me interessei por: ' + itens : ''}.`, `Hi Heitor! I visited Nexora HQ${itens ? ' and I am interested in: ' + itens : ''}.`); if (n) m += L('\nNome: ', '\nName: ') + n; if (t) m += '\n' + t;
      som.ok(); window.open(`https://wa.me/${WHATS}?text=${encodeURIComponent(m)}`, '_blank', 'noopener');
    });
  }
  ligaLista();
  if (id === 'arcade') descobre('arcade');
  if (!silencioso) {
    som.abre(); history.replaceState(null, '', '#' + id); $('pin').scrollTop = 0;
    if (matchMedia('(max-width:900px)').matches) setTimeout(() => window.scrollTo({ top: $('painel').offsetTop - Math.round(innerHeight * 0.3), behavior: 'smooth' }), 300);
    if (novo && st.visitas.size === ESTACOES.length) setTimeout(() => { som.conquista(); bolha('papagaio', L('Curupaco! Você visitou a sede inteira! Passa no Contato e fala com o Heitor.', 'Squawk! You visited the whole HQ! Stop by Contact and talk to Heitor.'), 5500); }, 900);
  }
}

// ---------- minijogos ----------
const jogos = criarJogos($('jogo'), {
  lang: () => st.lang, recorde: (id) => st.jogos[id],
  registrar(id, r) { const a = st.jogos[id]; if (!a || r.pontos > a.pontos) st.jogos[id] = { pontos: r.pontos, est: Math.max(r.est, a ? a.est : 0) }; else a.est = Math.max(a.est, r.est); gravar(); },
});
async function jogar(jogo, id) { acorda(); await jogos.jogar(jogo); abrirEstacao(id, true); canvas.focus({ preventScroll: true }); }

// ---------- controles ----------
const DIR = { nw: [-1, 0], ne: [0, -1], sw: [0, 1], se: [1, 0] };
const TECLA = { ArrowLeft: 'nw', KeyA: 'nw', ArrowUp: 'ne', KeyW: 'ne', ArrowDown: 'sw', KeyS: 'sw', ArrowRight: 'se', KeyD: 'se' };
const seguro = new Set(); let repete = 0;
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { $('luz').classList.remove('on'); return; }
  if (!iniciado || jogos.ativo() || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  const d = TECLA[e.code]; if (d) { e.preventDefault(); acorda(); seguro.add(d); sala.passo(...DIR[d]); }
  if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') { const n = sala.noPonto(); if (n) { e.preventDefault(); sala.usar(n.id); abrirEstacao(n.id); } }
});
addEventListener('keyup', (e) => { const d = TECLA[e.code]; if (d) seguro.delete(d); });
setInterval(() => { seguro.forEach((d) => sala.passo(...DIR[d])); }, 60);
$('dpad').querySelectorAll('button').forEach((b) => {
  const d = b.dataset.d; let id = 0;
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); acorda(); sala.passo(...DIR[d]); clearInterval(id); id = setInterval(() => sala.passo(...DIR[d]), 70); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, () => clearInterval(id)));
});
$('btSom').addEventListener('click', () => { acorda(); st.som = !estaLigado(); setLigado(st.som); $('btSom').textContent = st.som ? '🔊' : '🔇'; gravar(); if (st.som && clima) ambiente('chuva', clima.chuva * 0.25); });
$('btSom').textContent = st.som ? '🔊' : '🔇';
$('btLang').addEventListener('click', () => { st.lang = st.lang === 'pt' ? 'en' : 'pt'; gravar(); textos(); som.clique(); });
$('luzX').addEventListener('click', () => $('luz').classList.remove('on'));
$('luz').addEventListener('click', (e) => { if (e.target.id === 'luz') $('luz').classList.remove('on'); });

// ---------- início ----------
let iniciado = false;
$('ibtn').addEventListener('click', entrar);
function entrar() {
  if (iniciado) return; iniciado = true; acorda(); $('intro').classList.add('fora'); canvas.focus({ preventScroll: true });
  if (clima) ambiente('chuva', clima.chuva * 0.25);
  sala.eu.acao = 'acenar'; sala.eu.tAcao = 2.2; som.abre();
  const h = location.hash.slice(1); if (ITEM(h)) setTimeout(() => sala.irPara(h), 500);
  else setTimeout(() => bolha('papagaio', L('Curupaco! Bem-vindo à Sede Nexora! Clica em mim pra saber curiosidades.', 'Squawk! Welcome to Nexora HQ! Click me for fun facts.'), 5000), 900);
}
async function iniciar() {
  textos();
  let p = 0; const bar = $('ibar'), msgs = L('carregando a sede…|acordando o Caramelo…|enchendo o aquário…|ligando os servidores…|pronto!', 'loading the HQ…|waking up Caramelo…|filling the aquarium…|booting the servers…|ready!').split('|');
  const iv = setInterval(() => { p = Math.min(4, p + 1); bar.style.width = (p + 1) * 20 + '%'; $('iload').textContent = msgs[p]; if (p === 4) { clearInterval(iv); $('ibtn').classList.remove('esconde'); $('ibtn').focus(); } }, 320);
  try { await document.fonts.load('8px "Pixelify Sans"'); await document.fonts.load('20px "VT323"'); } catch (e) {}
  await atualizaClima().catch(() => {});
  if (params.has('auto')) setTimeout(entrar, 1700);
}
iniciar();
