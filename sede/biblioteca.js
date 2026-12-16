// Sede Nexora · Biblioteca e Apresentação comercial: tudo sobre o Heitor e a Nexora Team, com os mesmos textos do portfólio comum
// © Nexora Team · Heitor Freitas Melo
import { som } from './som.js';
import { focar } from './controle.js';
import { INFO } from './info.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const chips = (l) => `<div class="bchips">${l.map((t) => `<span>${esc(t)}</span>`).join('')}</div>`;

export function criarBiblioteca(ctx) {
  const L = (pt, en) => (ctx.lang() === 'en' ? en : pt);
  const IMG = ctx.img, wa = (t) => `https://wa.me/${INFO.contato.whats}?text=${encodeURIComponent(t)}`;
  const raiz = document.createElement('div'); raiz.id = 'biblio'; raiz.className = 'biblio'; document.body.appendChild(raiz);
  let soltar = null, aba = 'sobre', prod = null, tecla = null;
  const ABAS = [['sobre', '👤', L('Quem sou', 'About me')], ['produtos', '🧩', L('Sistemas', 'Systems')], ['producao', '🏭', L('Em produção', 'In production')], ['cases', '🏆', 'Cases'], ['competencias', '🛠️', L('Competências', 'Skills')], ['como', '🤝', L('Como trabalho', 'How I work')], ['faq', '❓', L('Perguntas', 'FAQ')], ['contato', '📞', L('Contato', 'Contact')]];
  const nota = () => (ctx.lang() === 'en' ? '<p class="bnota">Detailed content is in Portuguese, the same as the regular portfolio.</p>' : '');
  const galeria = (telas, nome) => `<div class="bgal">${telas.map(([id, cap], i) => `<button type="button" class="bimg" data-gal="${esc(JSON.stringify(telas.map((t) => IMG + t[0] + '.jpg')))}" data-i="${i}" data-nome="${esc(nome)}"><img src="${IMG}${id}.jpg" alt="${esc(cap)}" loading="lazy"><span>${esc(cap)}</span></button>`).join('')}</div>`;
  const mods = (l) => (l && l.length ? `<div class="bmods">${l.map(([t, d]) => `<div><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}</div>` : '');
  const extras = (l) => (l && l.length ? `<div class="bext">${l.map(([t, it]) => `<div><b>${esc(t)}</b><ul>${it.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>` : '');
  const pilha = (l) => (l && l.length ? `<h4>${L('Tecnologias usadas', 'Technologies used')}</h4>${l.map(([g, it]) => `<div class="bpilha"><small>${esc(g)}</small>${chips(it)}</div>`).join('')}` : '');

  function conteudo() {
    const C = INFO;
    if (aba === 'sobre') return `<div class="bsobre"><img src="${IMG}heitor.jpg" alt="Heitor Freitas Melo"><div><h3>Heitor Freitas Melo</h3><p class="bsub">${L('Desenvolvedor Full Stack · Bacharel em Sistemas de Informação (UNIT) · Aracaju/SE · criador da Nexora Team', 'Full Stack developer · B.Sc. in Information Systems (UNIT) · Aracaju, Brazil · creator of Nexora Team')}</p><p>${esc(C.bio)}</p></div></div>
      <div class="bnums"><div><b>2025</b><span>${L('formado em Sistemas de Informação', 'Information Systems graduate')}</span></div><div><b>5</b><span>${L('produtos Nexora', 'Nexora products')}</span></div><div><b>2</b><span>${L('sistemas no ar na GSI Alimentação', 'live systems at GSI Alimentação')}</span></div><div><b>2.285</b><span>${L('testes automatizados', 'automated tests')}</span></div></div>
      <h4>${L('Trajetória', 'Career')}</h4><ol class="btl">${C.trajetoria.map((t) => `<li><b>${esc(t.titulo)}</b><small>${esc(t.quando)}</small><p>${esc(t.txt)}</p></li>`).join('')}</ol>${nota()}`;
    if (aba === 'produtos') {
      if (prod) { const p = C.produtos.find((x) => x.id === prod); return `<button type="button" class="bvolta" data-volta>← ${L('Todos os sistemas', 'All systems')}</button>
        <span class="btag">${esc(p.tag)}</span><h3>${esc(p.nome)}</h3><p class="bpitch">${esc(p.pitch)}</p><p class="bquem">${esc(p.who)}</p><ul class="bfeat">${p.feat.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
        ${galeria(p.telas, p.nome)}${p.mods.length ? `<h4>${L('O que faz', 'What it does')} · ${p.mods.length} ${L('módulos', 'modules')}</h4>` : ''}${mods(p.mods)}${extras(p.extra)}${pilha(p.stack)}
        ${p.id === 'licencas' ? '' : `<a class="btn pri bwa" target="_blank" rel="noopener" href="${wa(`Olá, Heitor! Vi a Sede Nexora e quero ver uma demonstração do ${p.nome}.`)}">💬 ${L('Pedir demonstração do', 'Ask for a demo of')} ${esc(p.nome)}</a>`}${nota()}`; }
      return `<p class="bintro">${L('Cinco sistemas completos e testados, vendidos com a marca Nexora Team, com dados de demonstração para ver funcionando antes de decidir. Cada um recebe o nome, a logo e as cores da sua empresa.', 'Five complete, tested systems sold under the Nexora Team brand, with demo data so you can see them working first. Each one gets your company name, logo and colors.')}</p>
        <div class="bprods">${C.produtos.map((p) => `<button type="button" class="bprod" data-prod="${p.id}"><img src="${IMG}${p.telas[0][0]}.jpg" alt="" loading="lazy"><b>${esc(p.nome)}</b><small>${esc(p.tag)}</small><span>${esc(p.feat[0])}</span></button>`).join('')}</div>`;
    }
    if (aba === 'producao') return `<p class="bintro">${L('A GSI é uma empresa de refeições coletivas de Aracaju que atende canteiros de obra e indústrias. O Heitor desenvolve e mantém o site e o sistema de gestão que a empresa, os clientes e os motoristas usam todos os dias.', 'GSI is a catering company in Aracaju serving construction sites and factories. Heitor builds and maintains the website and the management system used every day.')}</p>`
      + C.casos.map((c) => `<section class="bcaso"><span class="btag vivo">● ${L('No ar', 'Live')} · ${esc(c.tag)}</span><h3>${esc(c.nome)}</h3><p>${esc(c.intro)}</p><a class="blink" href="${c.link[0]}" target="_blank" rel="noopener">${esc(c.link[1])} ↗</a>
        ${galeria(c.telas, c.nome)}${c.fluxo ? `<h4>${L('Como funciona no dia a dia', 'How it works day to day')}</h4><ol class="bfluxo">${c.fluxo.map(([t, d]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ol>` : ''}${c.mods ? `<h4>${L('Módulos', 'Modules')}</h4>${mods(c.mods)}` : ''}${extras(c.extra)}${pilha(c.stack)}</section>`).join('') + nota();
    if (aba === 'cases') return `<p class="bintro">${L('Sistemas e automações que o Heitor entregou e que mudaram a rotina das equipes.', 'Systems and automations Heitor delivered that changed teams\' routines.')}</p>`
      + C.casosL.map((c) => `<section class="bcaso"><span class="btag">${esc(c.tag)}</span><h3>${esc(c.nome)}</h3>${c.img ? `<button type="button" class="bimg larga" data-gal="${esc(JSON.stringify([IMG + c.img]))}" data-i="0" data-nome="${esc(c.nome)}"><img src="${IMG}${c.img}" alt="${esc(c.cap || c.nome)}" loading="lazy"><span>${esc(c.cap || '')}</span></button>` : ''}
        <div class="bad"><div><b>${L('Antes', 'Before')}</b><p>${esc(c.antes)}</p></div><div><b>${L('Depois', 'After')}</b><p>${esc(c.depois)}</p></div></div>
        ${c.fluxo.length ? `<ol class="bfluxo">${c.fluxo.map(([t, d]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ol>` : ''}<ul class="bfeat">${c.itens.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${chips(c.stack)}</section>`).join('')
      + `<section class="bcaso"><h3>${L('Outros sistemas', 'Other systems')}</h3>${C.outros.map((o) => `<p><b>${esc(o.nome)}</b>: ${esc(o.txt)}</p>`).join('')}</section>${nota()}`;
    if (aba === 'competencias') return `<p class="bintro">${L('Tudo isso foi usado de verdade nos sistemas: do banco de dados à publicação nas lojas, somado à experiência com suporte, redes e operação de TI.', 'All of this was used for real in the systems: from the database to the app stores, plus experience in support, networks and IT operations.')}</p>` + C.skills.map(([t, l]) => `<div class="bpilha"><small>${esc(t)}</small>${chips(l)}</div>`).join('') + nota();
    if (aba === 'como') return `<h4>${L('O que vem em todo sistema', 'What comes with every system')}</h4><div class="bmods">${C.entregas.map(([, t, d]) => `<div><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}</div>
      <h4>${L('Do primeiro contato ao sistema rodando', 'From first contact to a running system')}</h4><ol class="bfluxo">${C.como.map(([t, d]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ol>${nota()}`;
    if (aba === 'faq') return `<div class="bfaq">${C.faq.map(([q, r]) => `<details><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join('')}</div>${nota()}`;
    if (aba === 'contato') { const c = C.contato; return `<div class="bcont"><img src="./img/qr-sede-simples.png" alt="QR Code da Sede Nexora" class="bqr"><div>
      <a class="btn pri" target="_blank" rel="noopener" href="${wa('Olá, Heitor! Vi a Sede Nexora e quero conversar sobre um sistema para a minha empresa.')}">💬 WhatsApp ${esc(c.whatsTxt)}</a>
      <a class="btn" href="mailto:${c.email}">✉️ ${esc(c.email)}</a><a class="btn" target="_blank" rel="noopener" href="${c.linkedin}">in LinkedIn</a><a class="btn" target="_blank" rel="noopener" href="${c.github}">⌂ GitHub heitorfmelo</a><a class="btn" target="_blank" rel="noopener" href="${c.instagram}">◎ Instagram @_heitor77</a>
      <a class="btn" href="../portfolio/">📄 ${L('Portfólio comum', 'Regular portfolio')}</a><a class="btn" href="../">🧊 ${L('Portfólio 3D', '3D portfolio')}</a></div></div>`; }
    return '';
  }
  function desenha() {
    raiz.innerHTML = `<div class="jcard bcard" role="dialog" aria-modal="true" aria-label="${L('Biblioteca Nexora', 'Nexora Library')}"><header class="jtop"><b>📚 ${L('Tudo sobre a Nexora Team', 'All about Nexora Team')}</b><button type="button" class="bapres" data-apres>📊 ${L('Apresentação', 'Presentation')}</button><button class="jx" type="button" aria-label="${L('Fechar', 'Close')}">✕</button></header>
      <nav class="babas" role="tablist">${ABAS.map(([id, ic, t]) => `<button type="button" role="tab" aria-selected="${id === aba}" data-aba="${id}"><span>${ic}</span>${esc(t)}</button>`).join('')}</nav><div class="bcorpo">${conteudo()}</div></div>`;
    raiz.querySelector('.jx').addEventListener('click', fecha);
    raiz.querySelectorAll('[data-aba]').forEach((b) => b.addEventListener('click', () => { som.tique(); aba = b.dataset.aba; prod = null; desenha(); ctx.evento && ctx.evento('biblioteca:' + aba); }));
    raiz.querySelectorAll('[data-prod]').forEach((b) => b.addEventListener('click', () => { som.clique(); prod = b.dataset.prod; desenha(); raiz.querySelector('.bcorpo').scrollTop = 0; ctx.evento && ctx.evento('produto:' + prod); }));
    const v = raiz.querySelector('[data-volta]'); v && v.addEventListener('click', () => { prod = null; desenha(); });
    raiz.querySelectorAll('[data-gal]').forEach((b) => b.addEventListener('click', () => ctx.galeria(JSON.parse(b.dataset.gal), +b.dataset.i, b.dataset.nome)));
    raiz.querySelector('[data-apres]').addEventListener('click', () => apresentacao());
    raiz.querySelectorAll('a[href^="https://wa.me"]').forEach((a) => a.addEventListener('click', () => ctx.evento && ctx.evento('whatsapp:biblioteca')));
  }
  function abrir(qual, idProd) {
    aba = qual || aba; prod = idProd || null; raiz.classList.add('on'); som.abre(); desenha();
    if (!soltar) soltar = focar({ dir: (d) => { if (d === 'esq' || d === 'dir') { const i = ABAS.findIndex((a) => a[0] === aba); aba = ABAS[(i + (d === 'dir' ? 1 : ABAS.length - 1)) % ABAS.length][0]; prod = null; som.tique(); desenha(); } }, a: () => { const f = document.activeElement; if (f && raiz.contains(f) && /^(BUTTON|A|SUMMARY)$/.test(f.tagName)) f.click(); }, b: fecha });
    ctx.evento && ctx.evento('biblioteca:' + aba);
  }
  function fecha() { raiz.classList.remove('on'); raiz.innerHTML = ''; if (soltar) { soltar(); soltar = null; } ctx.aoFechar && ctx.aoFechar(); }
  raiz.addEventListener('click', (e) => { if (e.target === raiz) fecha(); });

  // ---------- Apresentação comercial em slides ----------
  function slides() {
    const C = INFO, S = [];
    S.push(`<div class="sl capa"><p class="olho">Nexora Team · ${L('Apresentação comercial', 'Sales presentation')}</p><h2>${L('Sistemas que organizam a rotina da sua empresa.', 'Systems that organize your company\'s routine.')}</h2><p>${L('Troco planilha, papel e mensagem solta por sistemas simples de usar, do banco de dados à tela do celular, com segurança, LGPD e acessibilidade.', 'I replace spreadsheets, paper and scattered messages with easy systems, from the database to the phone screen, with security, privacy and accessibility.')}</p><div class="slpessoa"><img src="${IMG}heitor.jpg" alt=""><div><b>Heitor Freitas Melo</b><small>${L('Desenvolvedor Full Stack · Bacharel em Sistemas de Informação (UNIT) · Aracaju/SE', 'Full Stack developer · B.Sc. Information Systems (UNIT) · Aracaju, Brazil')}</small></div></div></div>`);
    S.push(`<div class="sl"><p class="olho">${L('Quem faz', 'Who builds it')}</p><h2>Heitor Freitas Melo, ${L('da Nexora Team', 'from Nexora Team')}</h2><p>${esc(C.bio)}</p><div class="bnums"><div><b>2025</b><span>${L('formado em SI', 'IS graduate')}</span></div><div><b>5</b><span>${L('produtos Nexora', 'Nexora products')}</span></div><div><b>2</b><span>${L('sistemas no ar na GSI', 'live systems at GSI')}</span></div><div><b>2.285</b><span>${L('testes automatizados', 'automated tests')}</span></div></div></div>`);
    S.push(`<div class="sl"><p class="olho">${L('Em todo sistema', 'In every system')}</p><h2>${L('O que vem junto em cada entrega', 'What comes with every delivery')}</h2><div class="bmods">${C.entregas.map(([, t, d]) => `<div><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}</div></div>`);
    C.produtos.forEach((p) => {
      S.push(`<div class="sl duas"><div><p class="olho">${esc(p.tag)}</p><h2>${esc(p.nome)}</h2><p>${esc(p.pitch)}</p><p class="bquem">${esc(p.who)}</p><ul class="bfeat">${p.feat.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div><img class="${p.celular ? 'cel' : ''}" src="${IMG}${p.telas[0][0]}.jpg" alt="${esc(p.telas[0][1])}"></div>`);
      if (p.mods.length) S.push(`<div class="sl"><p class="olho">${esc(p.nome)}</p><h2>${L('O que faz', 'What it does')} · ${p.mods.length} ${L('módulos', 'modules')}</h2>${mods(p.mods)}${extras(p.extra)}</div>`);
    });
    C.casos.forEach((c) => S.push(`<div class="sl duas"><div><p class="olho">● ${L('No ar', 'Live')} · ${esc(c.tag)}</p><h2>${esc(c.nome)}</h2><p>${esc(c.intro)}</p>${c.fluxo ? `<ol class="bfluxo">${c.fluxo.map(([t, d]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ol>` : mods(c.mods.slice(0, 6))}</div><img src="${IMG}${c.telas[0][0]}.jpg" alt="${esc(c.telas[0][1])}"></div>`));
    C.casosL.forEach((c) => S.push(`<div class="sl ${c.img ? 'duas' : ''}"><div><p class="olho">Case · ${esc(c.tag)}</p><h2>${esc(c.nome)}</h2><div class="bad"><div><b>${L('Antes', 'Before')}</b><p>${esc(c.antes)}</p></div><div><b>${L('Depois', 'After')}</b><p>${esc(c.depois)}</p></div></div></div>${c.img ? `<img src="${IMG}${c.img}" alt="${esc(c.cap || '')}">` : ''}</div>`));
    S.push(`<div class="sl"><p class="olho">${L('Competências', 'Skills')}</p><h2>${L('Do banco de dados à loja de aplicativos', 'From the database to the app store')}</h2>${C.skills.slice(0, 8).map(([t, l]) => `<div class="bpilha"><small>${esc(t)}</small>${chips(l.slice(0, 10))}</div>`).join('')}</div>`);
    S.push(`<div class="sl"><p class="olho">${L('Trajetória', 'Career')}</p><h2>${L('De suporte e redes a sistemas completos', 'From support and networks to complete systems')}</h2><ol class="btl">${C.trajetoria.map((t) => `<li><b>${esc(t.titulo)}</b><small>${esc(t.quando)}</small><p>${esc(t.txt)}</p></li>`).join('')}</ol></div>`);
    S.push(`<div class="sl"><p class="olho">${L('Como trabalho', 'How I work')}</p><h2>${L('Do primeiro contato ao sistema rodando', 'From first contact to a running system')}</h2><ol class="bfluxo">${C.como.map(([t, d]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ol></div>`);
    S.push(`<div class="sl"><p class="olho">${L('Perguntas frequentes', 'FAQ')}</p><h2>${L('O que mais perguntam antes de começar', 'What people ask before starting')}</h2><div class="bmods">${C.faq.map(([q, r]) => `<div><b>${esc(q)}</b><p>${esc(r)}</p></div>`).join('')}</div></div>`);
    S.push(`<div class="sl capa fim"><p class="olho">${L('Vamos conversar?', 'Shall we talk?')}</p><h2>${L('Vamos ver o que dá para organizar na sua empresa?', 'Let us see what we can organize in your company?')}</h2><div class="bcont"><img src="./img/qr-sede-simples.png" alt="QR Code" class="bqr"><div><a class="btn pri" target="_blank" rel="noopener" href="${wa('Olá, Heitor! Vi sua apresentação na Sede Nexora e quero conversar.')}">💬 WhatsApp ${esc(C.contato.whatsTxt)}</a><a class="btn" href="mailto:${C.contato.email}">✉️ ${esc(C.contato.email)}</a><a class="btn" href="../portfolio/">📄 ${L('Portfólio completo', 'Full portfolio')}</a></div></div></div>`);
    return S;
  }
  function apresentacao(ini = 0) {
    const S = slides(); let i = ini;
    const el = document.createElement('div'); el.className = 'apres on'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', L('Apresentação comercial', 'Sales presentation'));
    el.innerHTML = `<div class="apbar"><b>📊 Nexora Team</b><span id="apn"></span><button type="button" class="jx" aria-label="${L('Fechar', 'Close')}">✕</button></div><div class="apslide" id="aps"></div><div class="apnav"><button type="button" class="btn" id="apAnt">◀ ${L('Anterior', 'Previous')}</button><div class="appts" id="apts"></div><button type="button" class="btn pri" id="apProx">${L('Próximo', 'Next')} ▶</button></div>`;
    document.body.appendChild(el); som.abre(); ctx.evento && ctx.evento('apresentacao');
    const mostra = () => { el.querySelector('#aps').innerHTML = S[i]; el.querySelector('#aps').scrollTop = 0; el.querySelector('#apn').textContent = `${i + 1} / ${S.length}`; el.querySelector('#apts').innerHTML = S.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join(''); el.querySelector('#apAnt').disabled = i === 0; el.querySelector('#apProx').textContent = i === S.length - 1 ? L('Fechar ✓', 'Close ✓') : L('Próximo ▶', 'Next ▶'); };
    const vai = (d) => { if (i + d >= S.length) return sai(); i = Math.max(0, Math.min(S.length - 1, i + d)); som.tique(); mostra(); };
    const solta2 = focar({ dir: (d) => { if (d === 'esq' || d === 'cima') vai(-1); if (d === 'dir' || d === 'baixo') vai(1); }, a: () => { const f = document.activeElement; if (f && el.contains(f) && /^(BUTTON|A)$/.test(f.tagName) && !['apAnt', 'apProx'].includes(f.id)) f.click(); else vai(1); }, b: () => sai() });
    function sai() { solta2(); el.remove(); ctx.aoFechar && ctx.aoFechar(); }
    el.querySelector('.jx').addEventListener('click', sai); el.querySelector('#apAnt').addEventListener('click', () => vai(-1)); el.querySelector('#apProx').addEventListener('click', () => vai(1));
    let x0 = null; el.addEventListener('pointerdown', (e) => { x0 = e.clientX; }); el.addEventListener('pointerup', (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 60 && !e.target.closest('a,button')) vai(e.clientX < x0 ? 1 : -1); x0 = null; });
    mostra();
  }
  return { abrir, fecha, apresentacao, aberto: () => raiz.classList.contains('on') || !!document.querySelector('.apres.on'), produto: (id) => abrir('produtos', id) };
}
