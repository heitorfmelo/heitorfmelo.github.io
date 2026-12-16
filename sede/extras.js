// Sede Nexora · "Monte seu sistema" e a sala de demonstrações (versões simplificadas, com dados fictícios)
// © Nexora Team · Heitor Freitas Melo
import { som } from './som.js';
import { focar } from './controle.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function criarExtras(ctx) {
  const L = (pt, en) => (ctx.lang() === 'en' ? en : pt);
  const raiz = document.createElement('div'); raiz.id = 'extra'; raiz.className = 'extra'; document.body.appendChild(raiz);
  let soltar = null;
  function abre(html) { raiz.innerHTML = `<div class="jcard xcard" role="dialog" aria-modal="true">${html}</div>`; raiz.classList.add('on'); som.abre(); if (!soltar) soltar = focar({ dir: () => {}, a: () => {}, b: fecha }); raiz.querySelector('.jx').addEventListener('click', fecha); }
  function fecha() { raiz.classList.remove('on'); raiz.innerHTML = ''; if (soltar) { soltar(); soltar = null; } ctx.aoFechar && ctx.aoFechar(); }
  raiz.addEventListener('click', (e) => { if (e.target === raiz) fecha(); });

  // ---------- Monte seu sistema ----------
  const TIPOS = [
    ['comida', '🍽️', L('Restaurante, cozinha ou refeições', 'Restaurant, kitchen or catering'), ['estoque', 'refeitorio', 'pedidos']],
    ['obra', '🏗️', L('Construtora ou obra', 'Construction'), ['estoque', 'refeitorio', 'pedidos']],
    ['loja', '🛒', L('Comércio ou loja', 'Shop or retail'), ['estoque', 'site']],
    ['salao', '💈', L('Barbearia, salão ou estúdio de tatuagem', 'Barbershop, salon or tattoo studio'), ['studio', 'site']],
    ['midia', '📺', L('Emissora, rádio ou produtora', 'TV, radio or production company'), ['agenda', 'radio']],
    ['escritorio', '🏢', L('Escritório, indústria ou empresa média', 'Office, factory or mid-size company'), ['refeitorio', 'documentos', 'estoque']],
    ['outro', '✨', L('Outro tipo', 'Something else'), []],
  ];
  const MODULOS = [
    ['estoque', '📦', L('Controle de estoque', 'Stock control'), L('entrada pelo XML da nota, estoque mínimo, lote e validade', 'invoice XML entry, minimum stock, batch and expiry'), 'Nexora Estoque'],
    ['refeitorio', '🍽️', L('Refeitório sem vale de papel', 'Cafeteria without paper vouchers'), L('crachá ou matrícula no terminal, ticket e fechamento por setor', 'badge or ID at the kiosk, ticket and closing by department'), 'Nexora Refeitório'],
    ['agenda', '🎬', L('Agenda e escala de equipe', 'Crew schedule'), L('ninguém escalado em dois lugares, quadro do dia e horas em Excel', 'nobody booked twice, day board and hours in Excel'), 'Nexora Agenda'],
    ['studio', '💈', L('Agendamento online para clientes', 'Online booking for clients'), L('site com a sua marca, só horário vago, equipe e financeiro', 'branded site, only free slots, staff and finances'), 'Nexora Studio'],
    ['radio', '📻', L('App próprio para rádio', 'Own radio app'), L('toca com a tela bloqueada e reconecta sozinho', 'plays with the screen locked and reconnects by itself'), 'Nexora Rádio'],
    ['pedidos', '🚚', L('Pedidos, rotas e entregas', 'Orders, routes and deliveries'), L('sob medida, como o sistema da GSI', 'custom, like the GSI system'), L('Sob medida', 'Custom')],
    ['documentos', '📝', L('Aprovações e documentos internos', 'Internal approvals and documents'), L('como o fluxo de memorandos no Google Workspace', 'like the Google Workspace memo workflow'), L('Sob medida', 'Custom')],
    ['site', '🌐', L('Site profissional', 'Professional website'), L('rápido, com cotação ou agendamento, pronto pro Google', 'fast, with quotes or booking, ready for Google'), L('Sob medida', 'Custom')],
  ];
  const TAMS = [['1-5', L('1 a 5 pessoas', '1 to 5 people')], ['6-20', L('6 a 20 pessoas', '6 to 20 people')], ['21-100', L('21 a 100 pessoas', '21 to 100 people')], ['100+', L('mais de 100', 'over 100')]];
  function monte() {
    const st = { tipo: null, mods: new Set(), tam: null, ideia: '', nome: '' };
    const passo1 = () => { abre(`<header class="jtop"><b>🧩 ${L('Monte seu sistema', 'Build your system')}</b><span class="jhud"><span>1/3</span></span><button class="jx" type="button" aria-label="${L('Fechar', 'Close')}">✕</button></header>
      <div class="xcorpo"><p class="xk">${L('Que tipo de empresa é a sua?', 'What kind of business is yours?')}</p><div class="xchips">${TIPOS.map(([id, ic, t]) => `<button type="button" class="xchip" data-t="${id}"><span>${ic}</span>${esc(t)}</button>`).join('')}</div></div>`);
      raiz.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => { st.tipo = b.dataset.t; st.mods = new Set(TIPOS.find((x) => x[0] === st.tipo)[3]); som.clique(); passo2(); })); };
    const passo2 = () => { abre(`<header class="jtop"><b>🧩 ${L('Monte seu sistema', 'Build your system')}</b><span class="jhud"><span>2/3</span></span><button class="jx" type="button">✕</button></header>
      <div class="xcorpo"><p class="xk">${L('O que precisa resolver? Já marquei o que costuma servir pra sua área.', 'What do you need to solve? I pre-selected what usually fits your field.')}</p>
      <div class="xmods">${MODULOS.map(([id, ic, t, d, prod]) => `<label class="xmod"><input type="checkbox" value="${id}" ${st.mods.has(id) ? 'checked' : ''}><span class="xic">${ic}</span><span><b>${esc(t)}</b><small>${esc(d)} · <em>${esc(prod)}</em></small></span></label>`).join('')}</div>
      <label class="xcampo">✨ ${L('Outra ideia? Conta em uma frase (opcional)', 'Another idea? One sentence (optional)')}<input type="text" maxlength="140" id="xideia" value="${esc(st.ideia)}"></label>
      <div class="acoes"><button type="button" class="btn" id="xv">← ${L('Voltar', 'Back')}</button><button type="button" class="btn pri" id="xs">${L('Continuar', 'Continue')} →</button></div></div>`);
      raiz.querySelector('#xv').addEventListener('click', passo1);
      raiz.querySelector('#xs').addEventListener('click', () => { st.mods = new Set([...raiz.querySelectorAll('.xmod input:checked')].map((i) => i.value)); st.ideia = raiz.querySelector('#xideia').value.trim(); if (!st.mods.size && !st.ideia) { raiz.querySelector('.xk').innerHTML = `<b style="color:#ff4d6d">${L('Marque pelo menos uma opção ou escreva sua ideia.', 'Pick at least one option or write your idea.')}</b>`; som.erro(); return; } som.clique(); passo3(); }); };
    const passo3 = () => { abre(`<header class="jtop"><b>🧩 ${L('Monte seu sistema', 'Build your system')}</b><span class="jhud"><span>3/3</span></span><button class="jx" type="button">✕</button></header>
      <div class="xcorpo"><p class="xk">${L('Quantas pessoas vão usar no dia a dia?', 'How many people will use it daily?')}</p><div class="xchips">${TAMS.map(([id, t]) => `<button type="button" class="xchip ${st.tam === id ? 'on' : ''}" data-z="${id}">${esc(t)}</button>`).join('')}</div>
      <label class="xcampo">🏢 ${L('Nome da empresa (opcional)', 'Company name (optional)')}<input type="text" maxlength="60" id="xnome" value="${esc(st.nome)}"></label>
      <div class="acoes"><button type="button" class="btn" id="xv">← ${L('Voltar', 'Back')}</button><button type="button" class="btn pri" id="xs">${L('Ver meu sistema', 'See my system')} →</button></div></div>`);
      raiz.querySelectorAll('[data-z]').forEach((b) => b.addEventListener('click', () => { st.tam = b.dataset.z; raiz.querySelectorAll('[data-z]').forEach((x) => x.classList.toggle('on', x === b)); som.tique(); }));
      raiz.querySelector('#xv').addEventListener('click', () => { st.nome = raiz.querySelector('#xnome').value.trim(); passo2(); });
      raiz.querySelector('#xs').addEventListener('click', () => { st.nome = raiz.querySelector('#xnome').value.trim(); som.conquista(); resumo(); }); };
    const resumo = () => {
      const mods = MODULOS.filter((m) => st.mods.has(m[0])), tipo = TIPOS.find((t) => t[0] === st.tipo), tam = TAMS.find((t) => t[0] === st.tam), c = ctx.cupom();
      const linhas = [L('Olá Heitor! Montei meu sistema na Sede Nexora:', 'Hi Heitor! I built my system at Nexora HQ:'), st.nome ? `🏢 ${st.nome}` : '', `${tipo[1]} ${tipo[2]}`, tam ? `👥 ${tam[1]}` : '', '', ...mods.map((m) => `${m[1]} ${m[2]} (${m[4]})`), st.ideia ? `✨ ${st.ideia}` : '', c ? `\n🎟️ ${L('Tenho o cupom', 'I have coupon')} ${c.codigo} (${c.pct}%)` : '', '', L('Podemos conversar?', 'Can we talk?')].filter((x, i, a) => x !== '' || (a[i - 1] !== '' && i > 0));
      const msg = linhas.join('\n').replace(/\n{3,}/g, '\n\n');
      abre(`<header class="jtop"><b>🧩 ${L('Seu sistema Nexora', 'Your Nexora system')}</b><span></span><button class="jx" type="button">✕</button></header>
        <div class="xcorpo"><div class="xresumo"><p class="xk">${st.nome ? esc(st.nome) + ' · ' : ''}${tipo[1]} ${esc(tipo[2])}${tam ? ' · ' + esc(tam[1]) : ''}</p>
        <ul>${mods.map((m) => `<li><span>${m[1]}</span><b>${esc(m[2])}</b><small>${esc(m[4])}</small></li>`).join('')}${st.ideia ? `<li><span>✨</span><b>${esc(st.ideia)}</b></li>` : ''}</ul>
        ${c ? `<p class="xcupom">🎟️ ${L('Seu cupom', 'Your coupon')} <code>${c.codigo}</code> (${c.pct}%) ${L('vai junto na mensagem.', 'goes with the message.')}</p>` : ''}
        <p class="xnota">${L('Os módulos conversam entre si e tudo é ajustado ao jeito da sua empresa. O orçamento é sem compromisso.', 'Modules work together and everything is tailored to your business. The quote is free.')}</p></div>
        <div class="acoes"><button type="button" class="btn" id="xv">← ${L('Ajustar', 'Adjust')}</button><a class="btn pri wa" target="_blank" rel="noopener" id="xwa" href="https://wa.me/${ctx.whats}?text=${encodeURIComponent(msg)}">💬 ${L('Enviar pro Heitor no WhatsApp', 'Send to Heitor on WhatsApp')}</a></div></div>`);
      raiz.querySelector('#xv').addEventListener('click', passo2); raiz.querySelector('#xwa').addEventListener('click', () => ctx.aoConcluir && ctx.aoConcluir('monte'));
      ctx.aoConcluir && ctx.aoConcluir('montou', mods.map((m) => m[4]));
    };
    passo1();
  }

  // ---------- Demonstrações ----------
  const AVISO = () => `<p class="xaviso">🧪 ${L('Demonstração simplificada, com dados fictícios. O sistema de verdade tem bem mais coisa.', 'Simplified demo with fake data. The real system does a lot more.')}</p>`;
  const DEMOS = ['estoque', 'refeitorio', 'agenda', 'studio'];
  const NOMES = { estoque: ['📦', 'Nexora Estoque'], refeitorio: ['🍽️', L('Nexora Refeitório', 'Nexora Cafeteria')], agenda: ['🎬', 'Nexora Agenda'], studio: ['💈', 'Nexora Studio'] };
  function demos(qual) {
    const d = qual && DEMOS.includes(qual) ? qual : 'estoque';
    abre(`<header class="jtop"><b>🧪 ${L('Sala de demonstrações', 'Demo room')}</b><span></span><button class="jx" type="button">✕</button></header>
      <nav class="xabas">${DEMOS.map((k) => `<button type="button" data-d="${k}" class="${k === d ? 'on' : ''}">${NOMES[k][0]} ${NOMES[k][1]}</button>`).join('')}</nav><div class="xcorpo" id="xdemo"></div>`);
    raiz.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => { raiz.querySelectorAll('[data-d]').forEach((x) => x.classList.toggle('on', x === b)); som.clique(); mostra(b.dataset.d); }));
    mostra(d);
  }
  const vistos = new Set();
  function mostra(k) { const el = raiz.querySelector('#xdemo'); vistos.add(k); ctx.aoConcluir && ctx.aoConcluir('demo:' + k, vistos.size); ({ estoque: demoEstoque, refeitorio: demoRefeitorio, agenda: demoAgenda, studio: demoStudio })[k](el); }

  function demoEstoque(el) {
    const itens = [[L('Luva de proteção', 'Safety gloves'), 'cx', 14, 10, null], [L('Capacete', 'Helmet'), 'un', 6, 5, null], [L('Parafuso 8mm', '8mm screw'), 'cx', 32, 12, null], [L('Arroz 5kg', 'Rice 5kg'), 'pct', 9, 8, 5], [L('Óleo de soja', 'Soy oil'), 'un', 4, 6, 40]].map(([n, u, q, m, v]) => ({ n, u, q, m, v }));
    const desenha = () => {
      el.innerHTML = AVISO() + `<p class="xk">${L('Toque em −1 para dar saída. Quando um item passa do mínimo, o sistema avisa e sugere a compra.', 'Tap −1 to take items out. When an item drops below minimum, the system warns and suggests a purchase.')}</p>
      <table class="xtab"><thead><tr><th>${L('Produto', 'Product')}</th><th>${L('Qtd', 'Qty')}</th><th>${L('Mín.', 'Min')}</th><th></th></tr></thead><tbody>${itens.map((it, i) => `<tr class="${it.q < it.m ? 'baixo' : ''}"><td><b>${esc(it.n)}</b>${it.v ? `<small class="${it.v <= 7 ? 'vence' : ''}">${L('lote', 'batch')} A${17 + i} · ${L('vence em', 'expires in')} ${it.v} ${L('dias', 'days')}</small>` : ''}${it.q < it.m ? `<small class="alerta">⚠️ ${L('abaixo do mínimo · sugerir compra de', 'below minimum · suggest buying')} ${it.m * 2 - it.q} ${it.u}</small>` : ''}</td><td>${it.q} ${it.u}</td><td>${it.m}</td><td><button type="button" class="btn mini" data-s="${i}" ${it.q ? '' : 'disabled'}>−1</button></td></tr>`).join('')}</tbody></table>
      <div class="acoes"><button type="button" class="btn pri" id="xxml">📄 ${L('Dar entrada por XML de nota (exemplo)', 'Enter from invoice XML (example)')}</button></div><p class="xlog" id="xlog"></p>`;
      el.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => { const it = itens[+b.dataset.s]; it.q = Math.max(0, it.q - 1); som.tique(); desenha(); }));
      el.querySelector('#xxml').addEventListener('click', () => { const baixos = itens.filter((it) => it.q < it.m); (baixos.length ? baixos : itens.slice(0, 2)).forEach((it) => { it.q += it.m * 2 - Math.min(it.q, it.m); }); som.ok(); desenha(); el.querySelector('#xlog').textContent = L(`Nota NF-e 4.512 lida: ${baixos.length || 2} itens entraram no estoque sem digitar nada.`, `Invoice 4,512 read: ${baixos.length || 2} items entered with no typing.`); });
    };
    desenha();
  }
  function demoRefeitorio(el) {
    const pessoas = { 1001: ['Ana Souza', L('Jornalismo', 'Newsroom')], 1002: ['Bruno Lima', L('Técnica', 'Engineering')], 1003: ['Carla Dias', L('Comercial', 'Sales')], 1004: ['Diego Melo', L('Técnica', 'Engineering')], 1005: ['Eva Rocha', L('Jornalismo', 'Newsroom')] };
    const comeu = new Set(), porSetor = {};
    const desenha = (msg = '', ok = null) => {
      el.innerHTML = AVISO() + `<div class="xterm"><p class="xk">${L('Terminal do refeitório · Almoço (11h às 14h)', 'Cafeteria kiosk · Lunch (11 am to 2 pm)')}</p>
        <div class="xlinha"><input type="text" inputmode="numeric" maxlength="4" id="xmat" placeholder="${L('Matrícula: 1001 a 1005', 'ID: 1001 to 1005')}"><button type="button" class="btn pri" id="xok">${L('Confirmar', 'Confirm')}</button><button type="button" class="btn" id="xcr">🪪 ${L('Passar crachá', 'Tap badge')}</button></div>
        ${msg ? `<div class="${ok ? 'xticket' : 'xerro'}">${msg}</div>` : ''}</div>
        <p class="xk">${L('Fechamento por setor (atualiza sozinho)', 'Closing by department (updates by itself)')}</p><ul class="xsetor">${Object.keys(porSetor).length ? Object.entries(porSetor).map(([s, n]) => `<li><b>${esc(s)}</b><span>${n} ${L(n > 1 ? 'refeições' : 'refeição', n > 1 ? 'meals' : 'meal')}</span></li>`).join('') : `<li class="vazio">${L('Nenhuma refeição ainda.', 'No meals yet.')}</li>`}</ul>`;
      const vai = (m) => { const p = pessoas[m]; if (!p) { som.erro(); return desenha(L('Matrícula não encontrada.', 'ID not found.'), false); } if (comeu.has(m)) { som.erro(); return desenha(`🚫 ${esc(p[0])} ${L('já almoçou hoje. Bloqueado: nada de refeição repetida.', 'already had lunch today. Blocked: no repeat meals.')}`, false); } comeu.add(m); porSetor[p[1]] = (porSetor[p[1]] || 0) + 1; som.imprime(); const h = new Date(); desenha(`<b>🧾 TICKET · ${L('ALMOÇO', 'LUNCH')}</b><span>${esc(p[0])} · ${esc(p[1])}</span><span>${String(h.getHours()).padStart(2, '0')}:${String(h.getMinutes()).padStart(2, '0')} · Nº ${1200 + comeu.size}</span>`, true); };
      el.querySelector('#xok').addEventListener('click', () => vai(+el.querySelector('#xmat').value)); el.querySelector('#xmat').addEventListener('keydown', (e) => { if (e.key === 'Enter') vai(+e.target.value); });
      el.querySelector('#xcr').addEventListener('click', () => { const l = Object.keys(pessoas).map(Number); vai(l[(Math.random() * l.length) | 0]); });
    };
    desenha();
  }
  function demoAgenda(el) {
    const equipe = ['Lucas', 'Marina', 'Tiago', 'Bia'];
    const grav = [{ p: 'Lucas', t: L('Entrevista', 'Interview'), a: 9, b: 11 }, { p: 'Marina', t: L('Jogo no estádio', 'Stadium match'), a: 14, b: 17 }, { p: 'Bia', t: L('Show na orla', 'Beach concert'), a: 19, b: 22 }];
    const desenha = (msg = '', ok = null) => {
      const h = new Date().getHours();
      el.innerHTML = AVISO() + `<p class="xk">${L('Quadro do dia', 'Day board')}</p><ul class="xquadro">${grav.sort((x, y) => x.a - y.a).map((g) => `<li class="${h >= g.a && h < g.b ? 'noar' : ''}"><span>${g.a}h–${g.b}h</span><b>${esc(g.t)}</b><small>${esc(g.p)}</small>${h >= g.a && h < g.b ? `<em>● ${L('NO AR', 'ON AIR')}</em>` : ''}</li>`).join('')}</ul>
        <p class="xk">${L('Nova gravação', 'New shoot')}</p><div class="xlinha"><select id="xp">${equipe.map((p) => `<option>${p}</option>`).join('')}</select><select id="xa">${[8, 9, 10, 11, 13, 14, 15, 16, 18, 19, 20].map((n) => `<option value="${n}">${n}h</option>`).join('')}</select><select id="xd"><option value="1">1h</option><option value="2" selected>2h</option><option value="3">3h</option></select><button type="button" class="btn pri" id="xadd">${L('Escalar', 'Book')}</button></div>
        ${msg ? `<div class="${ok ? 'xok' : 'xerro'}">${msg}</div>` : ''}`;
      el.querySelector('#xadd').addEventListener('click', () => {
        const p = el.querySelector('#xp').value, a = +el.querySelector('#xa').value, b = a + +el.querySelector('#xd').value;
        const bate = grav.find((g) => g.p === p && a < g.b && b > g.a);
        if (bate) { som.erro(); return desenha(`🚫 ${esc(p)} ${L('já está em', 'is already on')} "${esc(bate.t)}" ${L('das', 'from')} ${bate.a}h ${L('às', 'to')} ${bate.b}h. ${L('O sistema não deixa escalar.', 'The system will not allow it.')}`, false); }
        grav.push({ p, t: L('Nova gravação', 'New shoot'), a, b }); som.ok(); desenha(`✅ ${esc(p)} ${L('escalado das', 'booked from')} ${a}h ${L('às', 'to')} ${b}h.`, true);
      });
    };
    desenha();
  }
  function demoStudio(el) {
    const serv = [['corte', '✂️', L('Corte', 'Haircut'), 1], ['barba', '🧔', L('Barba', 'Beard'), 1], ['tattoo', '🖋️', L('Tatuagem pequena', 'Small tattoo'), 3]];
    const prof = { corte: ['Rafa', 'Duda'], barba: ['Rafa', 'Duda'], tattoo: ['Nina'] };
    const ocupado = { Rafa: new Set([10, 14, 15]), Duda: new Set([9, 11, 16]), Nina: new Set([13, 14, 15]) };
    const s = { sv: null, p: null };
    const horas = [9, 10, 11, 13, 14, 15, 16, 17];
    const desenha = (msg = '') => {
      const sv = serv.find((x) => x[0] === s.sv), livre = (h) => sv && s.p && Array.from({ length: sv[3] }, (_, i) => h + i).every((x) => horas.includes(x) && !ocupado[s.p].has(x));
      el.innerHTML = AVISO() + `<p class="xk">1. ${L('Serviço', 'Service')}</p><div class="xchips">${serv.map(([id, ic, n, d]) => `<button type="button" class="xchip ${s.sv === id ? 'on' : ''}" data-sv="${id}">${ic} ${esc(n)} <small>${d}h</small></button>`).join('')}</div>
        ${s.sv ? `<p class="xk">2. ${L('Profissional', 'Professional')}</p><div class="xchips">${prof[s.sv].map((p) => `<button type="button" class="xchip ${s.p === p ? 'on' : ''}" data-p="${p}">${p}</button>`).join('')}</div>` : ''}
        ${s.p ? `<p class="xk">3. ${L('Horário (só aparece o que está vago de verdade)', 'Time (only truly free slots)')}</p><div class="xhoras">${horas.map((h) => `<button type="button" data-h="${h}" ${livre(h) ? '' : 'disabled'}>${h}h</button>`).join('')}</div>` : ''}
        ${msg ? `<div class="xok">${msg}</div>` : ''}`;
      el.querySelectorAll('[data-sv]').forEach((b) => b.addEventListener('click', () => { s.sv = b.dataset.sv; s.p = null; som.tique(); desenha(); }));
      el.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => { s.p = b.dataset.p; som.tique(); desenha(); }));
      el.querySelectorAll('[data-h]').forEach((b) => b.addEventListener('click', () => { const h = +b.dataset.h; for (let i = 0; i < sv[3]; i++) ocupado[s.p].add(h + i); som.ok(); const p = s.p; s.p = null; desenha(`✅ ${L('Agendado', 'Booked')}: ${sv[1]} ${esc(sv[2])} ${L('com', 'with')} ${p}, ${h}h. ${L('Esse horário já sumiu da lista pra todo mundo.', 'That slot is now gone for everyone.')}`); }));
    };
    desenha();
  }
  // ---------- calculadora de economia ----------
  const brl = (v) => v.toLocaleString(ctx.lang() === 'en' ? 'en-US' : 'pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  function calculadora() {
    const v = { pessoas: 5, horas: 4, valor: 25 };
    abre(`<header class="jtop"><b>🧮 ${L('Quanto custa o trabalho manual?', 'What does manual work cost?')}</b><span></span><button class="jx" type="button">✕</button></header>
      <div class="xcorpo"><p class="xk">${L('Pense no tempo gasto com planilha, papel, conferência e ligação pra saber das coisas.', 'Think about time spent on spreadsheets, paper, double-checking and calls to find things out.')}</p>
      <label class="xslider">👥 ${L('Pessoas que fazem isso', 'People doing it')} <b id="cpv">5</b><input type="range" min="1" max="60" value="5" id="cp"></label>
      <label class="xslider">⏱️ ${L('Horas por semana, cada uma', 'Hours per week, each')} <b id="chv">4</b><input type="range" min="1" max="20" value="4" id="ch"></label>
      <label class="xslider">💰 ${L('Custo de 1 hora de trabalho (salário + encargos)', 'Cost of 1 work hour (salary + charges)')} <b id="cvv">${brl(25)}</b><input type="range" min="10" max="120" step="5" value="25" id="cv"></label>
      <div class="xconta"><div><small>${L('por mês', 'per month')}</small><b id="cm"></b></div><div><small>${L('por ano', 'per year')}</small><b id="ca"></b></div><div><small>${L('horas por ano', 'hours per year')}</small><b id="chr"></b></div></div>
      <p class="xnota2" id="cfrase"></p>
      <p class="xaviso">ℹ️ ${L('É uma estimativa simples: horas × pessoas × custo da hora, com 4,3 semanas por mês. Não é promessa de economia; serve pra enxergar o tamanho do problema.', 'A simple estimate: hours × people × hourly cost, with 4.3 weeks a month. Not a promise of savings; it shows the size of the problem.')}</p>
      <div class="acoes"><button type="button" class="btn pri" id="cres">🧩 ${L('Quero resolver isso', 'I want to fix this')}</button></div></div>`);
    const conta = () => {
      v.pessoas = +raiz.querySelector('#cp').value; v.horas = +raiz.querySelector('#ch').value; v.valor = +raiz.querySelector('#cv').value;
      const hm = v.pessoas * v.horas * 4.3, m = hm * v.valor;
      raiz.querySelector('#cpv').textContent = v.pessoas; raiz.querySelector('#chv').textContent = v.horas; raiz.querySelector('#cvv').textContent = brl(v.valor);
      raiz.querySelector('#cm').textContent = brl(m); raiz.querySelector('#ca').textContent = brl(m * 12); raiz.querySelector('#chr').textContent = Math.round(hm * 12).toLocaleString('pt-BR') + 'h';
      const dias = Math.round((hm * 12) / 8);
      raiz.querySelector('#cfrase').textContent = L(`São cerca de ${dias} dias de trabalho por ano gastos com tarefa repetida.`, `That is about ${dias} work days a year spent on repetitive tasks.`);
    };
    raiz.querySelectorAll('input[type=range]').forEach((i) => i.addEventListener('input', () => { conta(); }));
    conta(); ctx.aoConcluir && ctx.aoConcluir('calc');
    raiz.querySelector('#cres').addEventListener('click', () => { som.clique(); monte(); });
  }
  // ---------- agendar conversa ----------
  function agendar() {
    const dias = []; const d = new Date(); while (dias.length < 6) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) dias.push(new Date(d)); }
    const horas = ['09:00', '10:30', '14:00', '15:30', '17:00', '19:00'];
    const st = { dia: null, hora: null, forma: 'video' };
    const fmtDia = (x) => x.toLocaleDateString(ctx.lang() === 'en' ? 'en-GB' : 'pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
    const desenha = () => {
      abre(`<header class="jtop"><b>📅 ${L('Agendar uma conversa', 'Book a call')}</b><span></span><button class="jx" type="button">✕</button></header>
        <div class="xcorpo"><p class="xk">${L('Escolha uma sugestão de dia e horário. O Heitor confirma pelo WhatsApp.', 'Pick a suggested day and time. Heitor confirms on WhatsApp.')}</p>
        <p class="xk">1. ${L('Dia', 'Day')}</p><div class="xchips">${dias.map((x, i) => `<button type="button" class="xchip ${st.dia === i ? 'on' : ''}" data-di="${i}">${fmtDia(x)}</button>`).join('')}</div>
        <p class="xk">2. ${L('Horário', 'Time')}</p><div class="xhoras">${horas.map((h) => `<button type="button" class="${st.hora === h ? 'on' : ''}" data-hr="${h}">${h}</button>`).join('')}</div>
        <p class="xk">3. ${L('Como prefere?', 'How do you prefer?')}</p><div class="xchips">${[['video', '💻', L('Chamada de vídeo', 'Video call')], ['lig', '📞', L('Ligação', 'Phone call')], ['zap', '💬', L('Pelo WhatsApp', 'On WhatsApp')]].map(([id, ic, n]) => `<button type="button" class="xchip ${st.forma === id ? 'on' : ''}" data-fo="${id}">${ic} ${n}</button>`).join('')}</div>
        <label class="xcampo">📝 ${L('Assunto (opcional)', 'Topic (optional)')}<input type="text" maxlength="120" id="xas"></label>
        <div class="acoes"><button type="button" class="btn pri" id="xag" ${st.dia === null || !st.hora ? 'disabled' : ''}>💬 ${L('Pedir esse horário', 'Request this time')}</button></div></div>`);
      raiz.querySelectorAll('[data-di]').forEach((b) => b.addEventListener('click', () => { st.dia = +b.dataset.di; som.tique(); desenha(); }));
      raiz.querySelectorAll('[data-hr]').forEach((b) => b.addEventListener('click', () => { st.hora = b.dataset.hr; som.tique(); desenha(); }));
      raiz.querySelectorAll('[data-fo]').forEach((b) => b.addEventListener('click', () => { st.forma = b.dataset.fo; som.tique(); desenha(); }));
      raiz.querySelector('#xag').addEventListener('click', () => {
        const forma = { video: L('chamada de vídeo', 'video call'), lig: L('ligação', 'phone call'), zap: 'WhatsApp' }[st.forma], as = raiz.querySelector('#xas').value.trim(), c = ctx.cupom();
        const msg = L(`Olá Heitor! Vim pela Sede Nexora e quero agendar uma conversa:
📅 ${fmtDia(dias[st.dia])} às ${st.hora}
📞 Por ${forma}${as ? `
📝 Assunto: ${as}` : ''}${c ? `
🎟️ Tenho o cupom ${c.codigo}` : ''}
Esse horário funciona pra você?`, `Hi Heitor! I came from Nexora HQ and would like to book a call:
📅 ${fmtDia(dias[st.dia])} at ${st.hora}
📞 By ${forma}${as ? `
📝 Topic: ${as}` : ''}${c ? `
🎟️ I have coupon ${c.codigo}` : ''}
Does this time work for you?`);
        window.open(`https://wa.me/${ctx.whats}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener'); ctx.aoConcluir && ctx.aoConcluir('agendou'); fecha();
      });
    };
    desenha();
  }
  return { monte, demos, calculadora, agendar, aberto: () => raiz.classList.contains('on'), fecha };
}
