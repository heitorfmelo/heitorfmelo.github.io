// Sede Nexora · painel lateral e demonstrações interativas
// © Nexora Team · Heitor Freitas Melo
import { SALAS, CASES, SOBRE, UI, IMG, WHATS } from './dados.js';
import { som, radio } from './som.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (r, s) => r.querySelector(s);
const $$ = (r, s) => [...r.querySelectorAll(s)];

export function criarPainel(raiz, ctx) {
  const L = (pt, en) => (ctx.lang() === 'en' ? en : pt);
  const T = (k) => UI[ctx.lang()][k];
  const S = (id) => { const s = SALAS.find((x) => x.id === id); return s && { ...s, ...s[ctx.lang()] }; };
  const api = (id) => (ctx.cena && ctx.cena.estacoes[id] ? ctx.cena.estacoes[id].api : {});
  const nomeProduto = (id) => S(id).kicker.split('·').pop().trim();
  let pararDemo = () => {};
  const wa = (txt) => `https://wa.me/${WHATS}?text=${encodeURIComponent(txt)}`;

  function alerta(el, tipo, html) { el.innerHTML = `<div class="alerta ${tipo}" role="${tipo === 'err' ? 'alert' : 'status'}"><span>${tipo === 'err' ? '⛔' : tipo === 'warn' ? '⚠️' : '✅'}</span><span>${html}</span></div>`; }

  // ---------- visão geral ----------
  function geral() {
    const rota = ctx.rota();
    const itens = (ids) => ids.map((id) => {
      const s = S(id), v = ctx.visitados.has(id), n = rota.length && ctx.proxima() === id;
      return `<button type="button" data-ir="${id}" style="--c:${s.cor}"><span class="ic">${s.icone}</span><span class="nm">${esc(s.nome)}</span><span class="st ${v ? 'v' : n ? 'n' : ''}">${v ? '✓' : n ? '→' : ''}</span></button>`;
    }).join('');
    raiz.style.setProperty('--c', 'var(--cyan)');
    raiz.innerHTML = `
      <p id="semgl">${esc(T('semWebgl'))}</p>
      <span class="kick">// ${esc(T('titulo'))}</span>
      <h1>${esc(T('boasVindas'))}</h1>
      <p class="frase">${esc(T('boasVindasTxt'))}</p>
      ${rota.length ? `<h3>${esc(T('roteiro'))}</h3><div class="irpara">${itens(rota)}</div>` : ''}
      <h3>${esc(T('ir'))}</h3>
      <div class="irpara">${itens(SALAS.map((s) => s.id).filter((id) => !rota.includes(id)))}</div>
      <div class="acoes"><button class="btn" type="button" id="btnMapa">${esc(T('mapa'))}</button><a class="btn wa" href="${wa(T('msgWhats')(''))}" target="_blank" rel="noopener">💬 WhatsApp</a></div>
      <p class="rodape">${esc(T('autor'))} · Aracaju/SE · ${new Date().getFullYear()}</p>`;
    $$(raiz, '[data-ir]').forEach((b) => b.addEventListener('click', () => ctx.irPara(b.dataset.ir)));
    const bm = $(raiz, '#btnMapa'); bm && bm.addEventListener('click', () => ctx.modoLista(false));
  }

  // ---------- sala ----------
  function sala(id) {
    pararDemo(); pararDemo = () => {};
    const s = S(id); raiz.style.setProperty('--c', s.cor);
    const prox = ctx.proxima();
    const telas = (s.telas || []).map((n, i) => `<button type="button" data-tela="${i}" aria-label="${esc(T('telas'))} ${i + 1}"><img loading="lazy" src="${IMG}${n}.jpg" alt=""></button>`).join('');
    raiz.innerHTML = `
      <button class="voltar" type="button" id="vg">← ${esc(L('Visão geral da sede', 'HQ overview'))}</button>
      <span class="kick">${esc(s.kicker)}</span>
      <h2>${esc(s.titulo)}</h2>
      <p class="frase">${esc(s.frase)}</p>
      <div id="corpo"></div>
      ${s.itens ? `<h3>${esc(L('O que faz', 'What it does'))}</h3><ul class="lista">${s.itens.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}
      ${telas ? `<h3>${esc(T('telas'))}</h3><div class="telas">${telas}</div>` : ''}
      <div class="acoes">
        ${s.repo ? `<a class="btn" href="https://github.com/heitorfmelo/${s.repo}" target="_blank" rel="noopener">🐙 ${esc(T('vitrine'))}</a>` : ''}
        ${s.repo ? `<a class="btn wa" id="quero" href="${wa(T('msgWhats')(nomeProduto(id)))}" target="_blank" rel="noopener">💬 ${esc(T('quero'))}</a>` : ''}
        ${prox && prox !== id ? `<button class="btn pri" type="button" id="seguir">${esc(T('proxima'))}: ${esc(S(prox).nome)} →</button>` : ''}
      </div>
      <p class="rodape">${esc(T('autor'))}</p>`;
    $(raiz, '#vg').addEventListener('click', () => ctx.irPara(null));
    const sg = $(raiz, '#seguir'); sg && sg.addEventListener('click', () => ctx.irPara(prox));
    const q = $(raiz, '#quero'); q && q.addEventListener('click', () => ctx.interesses.add(id));
    $$(raiz, '[data-tela]').forEach((b) => b.addEventListener('click', () => ctx.abrirLuz(s.telas.map((n) => IMG + n + '.jpg'), +b.dataset.tela)));
    const corpo = $(raiz, '#corpo');
    (DEMOS[id] || (() => {}))(corpo, s);
  }

  // ---------- demonstrações ----------
  const DEMOS = {
    agenda(el) {
      const pessoas = [
        ['Lucas Andrade', L('Diretor de TV', 'TV director'), 'Entrevista da Semana, 14:00–15:30'],
        ['Marina Couto', L('Operadora de câmera', 'Camera operator'), 'Entrevista da Semana, 14:00–15:30'],
        ['Tiago Menezes', L('Repórter cinematográfico', 'Camera reporter')],
        ['Beatriz Rocha', L('Repórter', 'Reporter')],
        ['Sérgio Brandão', L('Motorista', 'Driver')],
      ];
      const sel = new Set();
      el.innerHTML = `<h3>${esc(T('demo'))}</h3><div class="demo"><div class="tt">${L('Nova gravação · externa', 'New recording · field')}</div>
        <p class="ajuda">${L('<b>Feira do Livro</b>, hoje das 14:30 às 16:00. Monte a equipe tocando nas pessoas. Tente escalar quem já está no estúdio.', '<b>Book Fair</b>, today 2:30 to 4:00 pm. Build the crew by tapping people. Try booking someone already in the studio.')}</p>
        <div class="chips">${pessoas.map(([n, f], i) => `<button class="chip" type="button" data-p="${i}">${esc(n)} <small style="color:var(--muted)">· ${esc(f)}</small></button>`).join('')}</div>
        <div id="msg"></div>
        <div class="acoes" style="margin-top:12px"><button class="btn pri" type="button" id="salvar" disabled style="opacity:.5">${L('Salvar gravação', 'Save recording')}</button></div></div>`;
      const msg = $(el, '#msg'), salvar = $(el, '#salvar');
      const atual = () => { salvar.disabled = !sel.size; salvar.style.opacity = sel.size ? 1 : 0.5; };
      $$(el, '[data-p]').forEach((b) => b.addEventListener('click', () => {
        const p = pessoas[+b.dataset.p];
        if (p[2]) { som.erro(); alerta(msg, 'err', L(`<b>${p[0]}</b> já está escalado(a) em ${p[2]}. Ninguém fica em dois lugares ao mesmo tempo.`, `<b>${p[0]}</b> is already booked on ${p[2]}. Nobody is in two places at once.`)); b.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 240, iterations: 2 }); return; }
        som.clique(); b.classList.toggle('on'); b.classList.contains('on') ? sel.add(p[0]) : sel.delete(p[0]); msg.innerHTML = ''; atual();
      }));
      salvar.addEventListener('click', () => {
        som.ok(); alerta(msg, 'ok', L(`Gravação salva com ${sel.size} pessoa(s). <b>O quadro da TV no estúdio já mostra</b> (olhe o telão no 3D).`, `Recording saved with ${sel.size} person(s). <b>The studio TV board already shows it</b> (look at the 3D screen).`));
        api('agenda').quadro && api('agenda').quadro([['06:30', 'Bom Dia Horizonte', 'AO VIVO'], ['12:00', 'Jornal do Meio-Dia', 'AO VIVO'], ['14:00', 'Entrevista da Semana', 'ESTÚDIO'], ['14:30', L('Feira do Livro (externa)', 'Book Fair (field)'), 'NOVA']]);
        api('agenda').noar && api('agenda').noar(); ctx.foco('agenda');
      });
    },

    radio(el) {
      const est = [['Rádio 1 FM', '📻'], ['Rádio 2 FM', '🎙️'], ['Rádio 3 AM', '🌊']];
      let i = 0, tocando = false, travada = false, timer = null;
      el.innerHTML = `<h3>${esc(T('demo'))}</h3><div class="demo"><div class="tt">${L('o app no celular', 'the app on the phone')}</div>
        <p class="ajuda">${L('Toque no play. A música é gerada aqui no navegador, só para a demonstração.', 'Press play. The music is generated right here in the browser, just for the demo.')}</p>
        <div class="fone"><div class="notch"></div><div id="tela"></div></div>
        <div class="chips" style="justify-content:center;margin-top:12px"><button class="chip" type="button" id="trava">🔒 ${L('Bloquear a tela', 'Lock the screen')}</button><button class="chip" type="button" id="queda">📶 ${L('Simular queda de sinal', 'Simulate signal loss')}</button></div>
        <div id="msg"></div></div>`;
      const tela = $(el, '#tela'), msg = $(el, '#msg');
      let ondaT = null;
      const desenha = () => {
        const [nome, ic] = est[i];
        tela.innerHTML = travada
          ? `<div style="text-align:center;padding:18px 4px"><div style="font:700 2.4rem var(--disp)">${new Date().toTimeString().slice(0, 5)}</div><div style="font-size:.7rem;color:var(--muted);margin-bottom:16px">${L('tela bloqueada', 'locked screen')}</div>
             <div style="background:rgba(255,255,255,.08);border-radius:14px;padding:10px;text-align:left;font-size:.72rem"><b>${nome}</b><br><span style="color:var(--muted)">${tocando ? L('Tocando agora', 'Now playing') : L('Pausado', 'Paused')}</span><div style="display:flex;justify-content:center;gap:16px;margin-top:6px;font-size:1rem"><span>⏮</span><button type="button" id="play">${tocando ? '❚❚' : '▶'}</button><span>⏭</span></div></div></div>`
          : `<div class="capa ${tocando ? 'toca' : ''}">${ic}</div><div style="text-align:center;margin-top:10px"><b style="font-size:.86rem">${nome}</b><div style="font-size:.7rem;color:var(--muted)">${tocando ? L('Música de demonstração', 'Demo track') : L('Pronto para tocar', 'Ready to play')}</div></div>
             <div class="onda">${'<i></i>'.repeat(14)}</div>
             <div style="display:flex;justify-content:center;gap:20px;align-items:center"><button type="button" id="ant">⏮</button><button type="button" id="play" style="width:52px;height:52px;border-radius:50%;background:linear-gradient(90deg,var(--cyan),var(--violet));color:#05030f;font-size:1.1rem">${tocando ? '❚❚' : '▶'}</button><button type="button" id="prox">⏭</button></div>
             <div class="chips" style="justify-content:center;margin-top:10px">${est.map((e, k) => `<button class="chip ${k === i ? 'on' : ''}" type="button" data-e="${k}" style="font-size:.68rem;padding:5px 8px">${e[0]}</button>`).join('')}</div>`;
        $(tela, '#play').addEventListener('click', alterna);
        const a = $(tela, '#ant'), p = $(tela, '#prox');
        a && a.addEventListener('click', () => troca((i + 2) % 3)); p && p.addEventListener('click', () => troca((i + 1) % 3));
        $$(tela, '[data-e]').forEach((b) => b.addEventListener('click', () => troca(+b.dataset.e)));
      };
      const anima = () => { clearInterval(ondaT); if (!tocando) return; ondaT = setInterval(() => $$(tela, '.onda i').forEach((b) => (b.style.height = 15 + Math.random() * 85 + '%')), 130); };
      const toca = (v) => { tocando = v; radio(v, i); api('radio').tocando && api('radio').tocando(v); desenha(); anima(); };
      const alterna = () => { som.clique(); toca(!tocando); if (tocando) ctx.foco('radio'); };
      const troca = (k) => { i = k; if (tocando) radio(true, i); desenha(); anima(); };
      $(el, '#trava').addEventListener('click', (ev) => { travada = !travada; ev.currentTarget.classList.toggle('on', travada); desenha(); anima(); if (travada && tocando) alerta(msg, 'ok', L('Continua tocando com a tela bloqueada, com os controles no próprio bloqueio.', 'Keeps playing with the screen locked, with controls on the lock screen.')); });
      $(el, '#queda').addEventListener('click', () => {
        if (!tocando) toca(true);
        radio(false); api('radio').tocando && api('radio').tocando(false); alerta(msg, 'warn', L('Sinal caiu… reconectando sozinho.', 'Signal lost… reconnecting by itself.')); som.aviso();
        clearTimeout(timer); timer = setTimeout(() => { if (!tocando) return; radio(true, i); api('radio').tocando && api('radio').tocando(true); alerta(msg, 'ok', L('Reconectado. O ouvinte nem precisou tocar no celular.', 'Reconnected. The listener did not even touch the phone.')); }, 2600);
      });
      desenha();
      pararDemo = () => { clearInterval(ondaT); clearTimeout(timer); radio(false); api('radio').tocando && api('radio').tocando(false); };
    },

    refeitorio(el) {
      const func = [['Ana Lima', '1042', L('Jornalismo', 'Newsroom')], ['Bruno Sá', '2087', L('Técnica', 'Engineering')], ['Carla Reis', '3310', L('Comercial', 'Sales')]];
      const horas = [['07:30', L('café da manhã', 'breakfast'), 'cafe'], ['12:10', L('almoço', 'lunch'), 'almoco'], ['15:40', L('fora do horário', 'out of hours'), null]];
      let h = 1, f = 0, n = 101; const comeu = {}; const consumo = {};
      el.innerHTML = `<h3>${esc(T('demo'))}</h3><div class="demo"><div class="tt">${L('terminal do refeitório', 'cafeteria kiosk')}</div>
        <p class="ajuda">${L('Escolha a hora e o funcionário e passe o crachá. Tente passar duas vezes no mesmo almoço.', 'Pick the time and the employee and tap the badge. Try tapping twice at the same lunch.')}</p>
        <label class="lb">${L('Hora', 'Time')}</label><div class="chips" id="hs">${horas.map((x, k) => `<button class="chip ${k === h ? 'on' : ''}" type="button" data-h="${k}">${x[0]} <small style="color:var(--muted)">· ${x[1]}</small></button>`).join('')}</div>
        <label class="lb">${L('Funcionário', 'Employee')}</label><div class="chips" id="fs">${func.map((x, k) => `<button class="chip ${k === f ? 'on' : ''}" type="button" data-f="${k}">${x[0]} · ${x[1]}</button>`).join('')}</div>
        <div class="acoes" style="margin-top:12px"><button class="btn pri" type="button" id="passa">🪪 ${L('Passar crachá', 'Tap badge')}</button></div>
        <div id="msg"></div><div id="tk"></div>
        <label class="lb">${L('Consumo por setor hoje', 'Meals per department today')}</label><div id="cons"></div></div>`;
      const msg = $(el, '#msg'), tk = $(el, '#tk'), cons = $(el, '#cons');
      const mostraCons = () => { cons.innerHTML = func.map((x) => `<div class="linha"><span>${x[2]}</span><b>${consumo[x[2]] || 0}</b></div>`).join(''); };
      mostraCons();
      $$(el, '[data-h]').forEach((b) => b.addEventListener('click', () => { h = +b.dataset.h; $$(el, '[data-h]').forEach((x) => x.classList.toggle('on', x === b)); som.clique(); }));
      $$(el, '[data-f]').forEach((b) => b.addEventListener('click', () => { f = +b.dataset.f; $$(el, '[data-f]').forEach((x) => x.classList.toggle('on', x === b)); som.clique(); }));
      $(el, '#passa').addEventListener('click', () => {
        const [nome, mat, setor] = func[f], [hora, , ref] = horas[h]; tk.innerHTML = '';
        if (!ref) { som.erro(); return alerta(msg, 'err', L(`Fora do horário de refeição (${hora}). O terminal não libera.`, `Out of meal hours (${hora}). The kiosk does not release.`)); }
        const k = mat + ref;
        if (comeu[k]) { som.erro(); return alerta(msg, 'err', L(`<b>${nome}</b> já registrou ${horas[h][1]} hoje às ${comeu[k]}. Refeição repetida bloqueada.`, `<b>${nome}</b> already had ${horas[h][1]} today at ${comeu[k]}. Repeated meal blocked.`)); }
        comeu[k] = hora; consumo[setor] = (consumo[setor] || 0) + 1; mostraCons();
        som.imprime(); api('refeitorio').ticket && api('refeitorio').ticket(); ctx.foco('refeitorio');
        alerta(msg, 'ok', L(`Liberado. Cobrado do setor <b>${setor}</b>.`, `Released. Billed to <b>${setor}</b>.`));
        tk.innerHTML = `<div class="ticket"><b>REFEITÓRIO</b>${L('Ticket', 'Ticket')} nº ${n++}<br>${nome} · ${mat}<br>${setor}<br>${horas[h][1]} · ${hora}<br>${new Date().toLocaleDateString(ctx.lang() === 'en' ? 'en-US' : 'pt-BR')}</div>`;
      });
    },

    gsi(el) {
      const paradas = [L('Obra Norte', 'North site'), L('Obra Centro', 'Central site'), L('Obra Sul', 'South site')];
      let atual = -1, offline = false, fila = 0; const ok = [false, false, false];
      el.innerHTML = `<h3>${esc(T('demo'))}</h3><div class="demo"><div class="tt">${L('rota de entrega do dia', "today's delivery route")}</div>
        <p class="ajuda">${L('Saia com o motorista, confirme cada entrega e desligue a internet no meio do caminho.', 'Drive out with the driver, confirm each delivery and switch the internet off halfway.')}</p>
        <svg class="mapa" viewBox="0 0 320 170" aria-hidden="true"><path id="rt" d="M30 140 C 70 40, 120 40, 150 80 S 230 150, 290 40" fill="none" stroke="var(--c)" stroke-width="3" stroke-dasharray="6 6" opacity=".7"/>
          <g id="pins"></g><circle id="cam" r="8" fill="#ff8a3d" stroke="#fff" stroke-width="2"/></svg>
        <div id="lista"></div>
        <div class="chips" style="margin-top:10px"><button class="chip" type="button" id="net">📶 ${L('Internet ligada', 'Internet on')}</button></div>
        <div class="acoes" style="margin-top:10px"><button class="btn pri" type="button" id="acao"></button></div>
        <div id="msg"></div></div>`;
      const rt = $(el, '#rt'), camEl = $(el, '#cam'), pins = $(el, '#pins'), lista = $(el, '#lista'), acao = $(el, '#acao'), msg = $(el, '#msg'), net = $(el, '#net');
      const L_ = rt.getTotalLength(), us = [0.22, 0.55, 0.92];
      let u = 0, raf = 0;
      const pnt = (x) => rt.getPointAtLength(L_ * x);
      pins.innerHTML = us.map((x, k) => { const p = pnt(x); return `<circle data-pin="${k}" cx="${p.x}" cy="${p.y}" r="9" fill="#ff4d6d"/><text x="${p.x}" y="${p.y - 14}" fill="#cfcdef" font-size="10" text-anchor="middle">${paradas[k]}</text>`; }).join('');
      const pos = () => { const p = pnt(u); camEl.setAttribute('cx', p.x); camEl.setAttribute('cy', p.y); };
      pos();
      const render = () => {
        lista.innerHTML = paradas.map((p, k) => `<div class="linha"><span>${p}</span><span class="tag ${ok[k] ? 'ok' : k === atual ? 'warn' : ''}" style="${!ok[k] && k !== atual ? 'color:var(--muted)' : ''}">${ok[k] ? L('entregue', 'delivered') : k === atual ? L('no local', 'on site') : L('aguardando', 'pending')}</span></div>`).join('');
        $$(el, '[data-pin]').forEach((c) => c.setAttribute('fill', ok[+c.dataset.pin] ? '#22ff88' : '#ff4d6d'));
        const fim = ok.every(Boolean);
        acao.textContent = fim ? L('Recomeçar a rota', 'Restart route') : atual >= 0 && !ok[atual] ? L('📸 Confirmar com foto e assinatura', '📸 Confirm with photo and signature') : L('🚚 Ir para a próxima obra', '🚚 Go to the next site');
      };
      const anda = (alvo) => { cancelAnimationFrame(raf); const de = u, t0 = performance.now(); const f = (t) => { const k = Math.min(1, (t - t0) / 1400); u = de + (alvo - de) * (1 - Math.pow(1 - k, 3)); pos(); if (k < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
      acao.addEventListener('click', () => {
        if (ok.every(Boolean)) { ok.fill(false); atual = -1; u = 0; pos(); api('gsi').reset && api('gsi').reset(); msg.innerHTML = ''; render(); return; }
        if (atual >= 0 && !ok[atual]) {
          ok[atual] = true; api('gsi').entregue && api('gsi').entregue(atual);
          if (offline) { fila++; som.aviso(); alerta(msg, 'warn', L(`Sem internet: a entrega foi guardada no celular. <b>${fila} na fila</b> para enviar.`, `No internet: the delivery was stored on the phone. <b>${fila} queued</b> to send.`)); }
          else { som.ok(); alerta(msg, 'ok', L('Entrega confirmada com foto, assinatura e horário. O escritório já vê.', 'Delivery confirmed with photo, signature and time. The office sees it already.')); }
        } else { atual++; anda(us[atual]); api('gsi').ate && api('gsi').ate(atual); som.whoosh(); ctx.foco('gsi'); msg.innerHTML = ''; }
        render();
      });
      net.addEventListener('click', () => {
        offline = !offline; net.classList.toggle('on', offline); net.textContent = offline ? '📵 ' + L('Sem internet', 'Offline') : '📶 ' + L('Internet ligada', 'Internet on');
        if (!offline && fila) { som.ok(); alerta(msg, 'ok', L(`Internet voltou: <b>${fila} entrega(s) sincronizada(s)</b> sozinhas.`, `Back online: <b>${fila} delivery(ies) synced</b> by themselves.`)); fila = 0; }
      });
      render();
      pararDemo = () => cancelAnimationFrame(raf);
    },

    estoque(el) {
      let saldo = 48; const min = 20, max = 108;
      el.innerHTML = `<h3>${esc(T('demo'))}</h3><div class="demo"><div class="tt">${L('almoxarifado', 'warehouse')}</div>
        <p class="ajuda">${L('Retire caixas até passar do mínimo e veja o sistema sugerir a compra. Depois dê entrada pela nota.', 'Take boxes out until below the minimum and see the purchase suggestion. Then receive the invoice.')}</p>
        <div class="linha"><span><b>${L('Luva nitrílica M', 'Nitrile glove M')}</b><br><small style="color:var(--muted)">${L('caixa c/ 100 · lote L-2291 · vence em 12 dias', 'box of 100 · batch L-2291 · expires in 12 days')}</small></span><b id="sd"></b></div>
        <div class="barra" id="br"><i></i></div><small style="color:var(--muted);font-size:.72rem">${L('mínimo', 'minimum')}: ${min}</small>
        <div class="acoes" style="margin-top:10px"><button class="btn" type="button" id="sai">➖ ${L('Retirar 10', 'Take 10')}</button><button class="btn pri" type="button" id="nf">🧾 ${L('Entrada pela NF-e (+60)', 'Invoice entry (+60)')}</button></div>
        <div id="msg"></div></div>`;
      const sd = $(el, '#sd'), br = $(el, '#br'), msg = $(el, '#msg');
      const att = () => {
        sd.textContent = saldo; br.firstElementChild.style.width = (saldo / max) * 100 + '%'; br.classList.toggle('baixo', saldo < min);
        api('estoque').nivel && api('estoque').nivel(Math.max(0.04, saldo / max));
      };
      $(el, '#sai').addEventListener('click', () => {
        if (saldo < 10) { som.erro(); return alerta(msg, 'err', L('Saldo insuficiente para essa retirada.', 'Not enough stock for this withdrawal.')); }
        saldo -= 10; som.clique(); att(); ctx.foco('estoque');
        if (saldo < min) { som.aviso(); alerta(msg, 'warn', L(`Abaixo do mínimo. <b>Sugestão de compra: ${min * 3 - saldo} caixas</b> no fornecedor de sempre, já com o último preço pago.`, `Below minimum. <b>Purchase suggestion: ${min * 3 - saldo} boxes</b> from the usual supplier, with the last price paid.`)); }
        else alerta(msg, 'ok', L('Saída registrada com lote e responsável.', 'Withdrawal logged with batch and person.'));
      });
      $(el, '#nf').addEventListener('click', () => { saldo = Math.min(max, saldo + 60); som.ok(); att(); ctx.foco('estoque'); alerta(msg, 'ok', L('Nota importada pelo XML: produto, lote, validade e custo entraram sozinhos.', 'Invoice imported from XML: product, batch, expiry and cost filled in by themselves.')); });
      att();
    },

    studio(el) {
      const serv = [[L('Corte', 'Haircut'), 1], [L('Barba', 'Beard'), 1], [L('Tatuagem pequena', 'Small tattoo'), 2]];
      const horas = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
      const ocup = new Set(['10:00', '14:00', '16:00']); let sv = 0, hr = null;
      el.innerHTML = `<h3>${esc(T('demo'))}</h3><div class="demo"><div class="tt">${L('site de agendamento do cliente', "client's booking site")}</div>
        <p class="ajuda">${L('Escolha o serviço e um horário livre. Os ocupados não dá para escolher.', 'Pick a service and a free time. Taken slots cannot be chosen.')}</p>
        <div class="chips" id="sv">${serv.map((s, i) => `<button class="chip ${i === sv ? 'on' : ''}" type="button" data-s="${i}">${s[0]}${s[1] > 1 ? ' · 2h' : ''}</button>`).join('')}</div>
        <label class="lb">${L('Horários de hoje', "Today's times")}</label><div class="grade" id="hs"></div>
        <label class="lb">${L('Seu nome (não precisa criar conta)', 'Your name (no account needed)')}</label><input class="campo" id="nm" placeholder="${L('Ex.: João', 'e.g. John')}" maxlength="30">
        <div class="acoes" style="margin-top:12px"><button class="btn pri" type="button" id="ok">${L('Confirmar agendamento', 'Confirm booking')}</button></div><div id="msg"></div></div>`;
      const hs = $(el, '#hs'), msg = $(el, '#msg');
      const livre = (h) => { if (ocup.has(h)) return false; if (serv[sv][1] < 2) return true; const i = horas.indexOf(h), n = horas[i + 1]; return n && !ocup.has(n) && +n.slice(0, 2) - +h.slice(0, 2) === 1; };
      const render = () => { hs.innerHTML = horas.map((h) => `<button class="chip ${h === hr ? 'on' : ''}" type="button" data-h="${h}" ${livre(h) ? '' : 'disabled'}>${h}</button>`).join(''); $$(hs, '[data-h]').forEach((b) => b.addEventListener('click', () => { hr = b.dataset.h; som.clique(); render(); })); };
      $$(el, '[data-s]').forEach((b) => b.addEventListener('click', () => { sv = +b.dataset.s; $$(el, '[data-s]').forEach((x) => x.classList.toggle('on', x === b)); if (hr && !livre(hr)) hr = null; som.clique(); render(); }));
      $(el, '#ok').addEventListener('click', () => {
        if (!hr) { som.erro(); return alerta(msg, 'err', L('Escolha um horário livre.', 'Pick a free time.')); }
        const nome = $(el, '#nm').value.trim() || L('Cliente', 'Client');
        ocup.add(hr); if (serv[sv][1] > 1) ocup.add(horas[horas.indexOf(hr) + 1]);
        som.ok(); api('studio').gira && api('studio').gira(); ctx.foco('studio');
        alerta(msg, 'ok', L(`Pronto, ${esc(nome)}! <b>${serv[sv][0]} às ${hr}</b>. A confirmação chega no WhatsApp, e esse horário já sumiu para os outros clientes.`, `Done, ${esc(nome)}! <b>${serv[sv][0]} at ${hr}</b>. Confirmation arrives on WhatsApp, and this slot is gone for other clients.`));
        hr = null; render();
      });
      render();
    },

    licencas(el) {
      const cli = [['Cliente A', 'estoque', 'Nexora Estoque'], ['Cliente B', 'refeitorio', 'Nexora Refeitório'], ['Cliente C', 'agenda', 'Nexora Agenda']];
      const susp = new Set();
      const chave = 'NXR1.eyJjbGkiOiJDbGllbnRlIEEiLCJwcm9kIjoiRVNUIiwidmFsIjoiMjAyNy0xMiJ9.Zk3uQ8rT1yP0aLw9VbN2';
      let adult = -1;
      el.innerHTML = `<h3>${esc(T('demo'))}</h3><div class="demo"><div class="tt">${L('central de licenças', 'license center')}</div>
        <p class="ajuda">${L('Suspenda um cliente e olhe a sala do produto no 3D: a luz de status fica vermelha e a sala apaga.', "Suspend a client and look at that product's room in 3D: the status light turns red and the room dims.")}</p>
        <div id="cl"></div>
        <label class="lb">${L('Chave de licença (exemplo)', 'License key (example)')}</label><div class="chave" id="ch"></div>
        <div class="chips"><button class="chip" type="button" id="adu">✏️ ${L('Adulterar 1 caractere', 'Tamper 1 character')}</button><button class="chip" type="button" id="ver">🔎 ${L('Verificar assinatura', 'Verify signature')}</button></div>
        <div id="msg"></div></div>`;
      const cl = $(el, '#cl'), ch = $(el, '#ch'), msg = $(el, '#msg');
      const render = () => {
        cl.innerHTML = cli.map(([c, id, p], i) => `<div class="linha"><span><b>${c}</b><br><small style="color:var(--muted)">${p}</small></span><button class="chip" type="button" data-c="${i}"><span class="tag ${susp.has(i) ? 'err' : 'ok'}">${susp.has(i) ? L('suspensa', 'suspended') : L('ativa', 'active')}</span></button></div>`).join('');
        $$(cl, '[data-c]').forEach((b) => b.addEventListener('click', () => {
          const i = +b.dataset.c; susp.has(i) ? susp.delete(i) : susp.add(i); const s = susp.has(i);
          s ? som.aviso() : som.ok(); ctx.cena && ctx.cena.status(cli[i][1], !s); ctx.mostraSala(cli[i][1]);
          alerta(msg, s ? 'warn' : 'ok', s ? L(`${cli[i][0]} suspenso: o ${cli[i][2]} dele trava na próxima verificação.`, `${cli[i][0]} suspended: their ${cli[i][2]} locks at the next check.`) : L(`${cli[i][0]} liberado de novo, com um clique.`, `${cli[i][0]} released again, in one click.`));
          render();
        }));
        ch.innerHTML = adult < 0 ? esc(chave) : esc(chave.slice(0, adult)) + `<span class="x">${esc(chave[adult] === 'Q' ? 'R' : 'Q')}</span>` + esc(chave.slice(adult + 1));
      };
      $(el, '#adu').addEventListener('click', () => { adult = adult < 0 ? 40 + Math.floor(Math.random() * 30) : -1; som.clique(); msg.innerHTML = ''; render(); $(el, '#adu').classList.toggle('on', adult >= 0); });
      $(el, '#ver').addEventListener('click', () => {
        if (adult >= 0) { som.erro(); api('licencas').alarme && api('licencas').alarme(); ctx.foco('licencas'); alerta(msg, 'err', L('Assinatura Ed25519 não confere. <b>Licença recusada</b>: ninguém libera o sistema mexendo na chave.', 'Ed25519 signature does not match. <b>License refused</b>: nobody unlocks the system by editing the key.')); }
        else { som.ok(); alerta(msg, 'ok', L('Assinatura Ed25519 válida. Licença aceita, mesmo sem internet.', 'Valid Ed25519 signature. License accepted, even offline.')); }
      });
      render();
      pararDemo = () => {};
    },

    cases(el) {
      el.innerHTML = `<h3>${L('Antes e depois', 'Before and after')}</h3>` + CASES.map((c) => {
        const x = c[ctx.lang()];
        return `<article class="case"><header><span class="ic">${c.icone}</span><div><b class="t">${esc(x.t)}</b><small>${esc(x.s)}</small></div></header>
          ${x.a ? `<div class="antesdepois"><div class="a"><b>${L('Antes', 'Before')}</b>${esc(x.a)}</div><div class="d"><b>${L('Depois', 'After')}</b>${esc(x.d)}</div></div>` : `<p>${esc(x.d)}</p>`}
          <div class="telas" style="margin-top:10px;grid-template-columns:1fr"><button type="button" data-img="${c.img}"><img loading="lazy" src="${IMG}${c.img}.jpg" alt=""></button></div>
          <a href="${c.link}" target="_blank" rel="noopener">${L('ver o case', 'see the case')} →</a></article>`;
      }).join('');
      $$(el, '[data-img]').forEach((b) => b.addEventListener('click', () => { const l = CASES.map((c) => IMG + c.img + '.jpg'); ctx.abrirLuz(l, l.indexOf(IMG + b.dataset.img + '.jpg')); }));
    },

    sobre(el) {
      el.innerHTML = `<div class="foto" style="margin-top:16px"><img src="${IMG}heitor.jpg" alt="Heitor Freitas Melo"><div><b style="font:700 1.05rem var(--disp)">Heitor Freitas Melo</b><br><small class="mono" style="color:var(--muted)">${L('Full Stack · Aracaju/SE · Bacharel em SI (UNIT)', 'Full Stack · Aracaju, Brazil · B.Sc. Information Systems')}</small></div></div>
        <div class="nums">${SOBRE.numeros.map(([n, pt, en, suf]) => `<div><b class="grad" data-n="${n}">0</b><span>${L(pt, en)}</span></div>`).join('')}</div>
        <h3>${L('Trajetória', 'Journey')}</h3><div class="tl">${SOBRE.trajetoria.map(([a, b, pt, en]) => `<div><small>${a}</small><b>${b}</b><span>${L(pt, en)}</span></div>`).join('')}</div>
        <h3>Stack</h3><div class="pilhas">${SOBRE.stack.map((s) => `<span>${s}</span>`).join('')}</div>
        <h3>Links</h3><div class="acoes" style="margin-top:0">${SOBRE.links.map(([i, pt, en, u]) => `<a class="btn" href="${u}" target="_blank" rel="noopener">${i} ${L(pt, en)}</a>`).join('')}</div>`;
      $$(el, '[data-n]').forEach((b, k) => {
        const n = +b.dataset.n, suf = SOBRE.numeros[k][3] || ''; let i = 0;
        const f = () => { i++; b.textContent = Math.round(n * Math.min(1, i / 36)).toLocaleString(ctx.lang() === 'en' ? 'en-US' : 'pt-BR') + (i >= 36 ? suf : ''); if (i < 36) requestAnimationFrame(f); };
        f();
      });
    },

    contato(el) {
      const prods = ['agenda', 'radio', 'refeitorio', 'estoque', 'studio', 'gsi'];
      const marcados = new Set([...ctx.interesses].filter((p) => prods.includes(p)));
      if (!marcados.size) [...ctx.visitados].filter((p) => prods.includes(p)).forEach((p) => marcados.add(p));
      el.innerHTML = `<h3>${L('Monte sua mensagem', 'Build your message')}</h3><div class="demo"><div class="tt">WhatsApp</div>
        <label class="lb">${L('Seu nome', 'Your name')}</label><input class="campo" id="nm" maxlength="40" autocomplete="name">
        <label class="lb">${L('Empresa', 'Company')}</label><input class="campo" id="em" maxlength="60" autocomplete="organization">
        <label class="lb">${L('Interesse', 'Interested in')}</label><div class="chips" id="ps">${prods.map((p) => `<button class="chip ${marcados.has(p) ? 'on' : ''}" type="button" data-p="${p}">${S(p).icone} ${esc(p === 'gsi' ? L('Sistema sob medida', 'Custom system') : nomeProduto(p))}</button>`).join('')}</div>
        <label class="lb">${L('Conta um pouco da operação', 'Tell me about your operation')}</label><textarea class="campo" id="tx" rows="3" maxlength="400"></textarea>
        <div class="acoes"><button class="btn wa" type="button" id="env">💬 ${L('Enviar no WhatsApp', 'Send on WhatsApp')}</button></div></div>
        <h3>${L('Ou, se preferir', 'Or, if you prefer')}</h3>
        <div class="acoes" style="margin-top:0"><a class="btn" href="mailto:heitormello260@gmail.com">✉️ heitormello260@gmail.com</a><a class="btn" href="https://www.linkedin.com/in/heitor-freitas-melo-648511229" target="_blank" rel="noopener">💼 LinkedIn</a><a class="btn" href="https://instagram.com/_heitor77" target="_blank" rel="noopener">📸 Instagram</a></div>`;
      $$(el, '[data-p]').forEach((b) => b.addEventListener('click', () => { const p = b.dataset.p; marcados.has(p) ? marcados.delete(p) : marcados.add(p); b.classList.toggle('on'); som.clique(); }));
      $(el, '#env').addEventListener('click', () => {
        const nm = $(el, '#nm').value.trim(), em = $(el, '#em').value.trim(), tx = $(el, '#tx').value.trim();
        const itens = [...marcados].map((p) => (p === 'gsi' ? L('sistema sob medida', 'custom system') : nomeProduto(p))).join(', ');
        let m = T('msgWhats')(itens);
        if (nm) m += L(`\nNome: ${nm}`, `\nName: ${nm}`); if (em) m += L(`\nEmpresa: ${em}`, `\nCompany: ${em}`); if (tx) m += `\n${tx}`;
        api('contato').bandeira && api('contato').bandeira(true); som.ok();
        window.open(wa(m), '_blank', 'noopener');
      });
    },
  };

  return { geral, sala, parar: () => { pararDemo(); pararDemo = () => {}; } };
}
