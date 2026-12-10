// Sede Nexora · minijogos: cada um ensina, brincando, o que um sistema faz
// © Nexora Team · Heitor Freitas Melo
import { som, radio, ambiente } from './som.js';

const $ = (r, s) => r.querySelector(s);
const $$ = (r, s) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sorteia = (a) => a[(Math.random() * a.length) | 0];
const embaralha = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };

export function criarJogos(raiz, ctx) {
  const L = (pt, en) => (ctx.lang() === 'en' ? en : pt);
  let fimAtual = null, limpar = () => {};

  // moldura comum: título, tempo, pontos, área e tela final
  function moldura({ titulo, dica, dur, metas, licao, montar }) {
    return new Promise((resolve) => {
      raiz.classList.add('on'); raiz.innerHTML = `
        <div class="jcard" role="dialog" aria-modal="true" aria-label="${esc(titulo)}">
          <header class="jtop"><b>${esc(titulo)}</b><div class="jhud"><span>⏱ <i id="jt">${dur}</i>s</span><span>⭐ <i id="jp">0</i></span></div><button class="ib" id="jx" type="button" aria-label="Fechar">✕</button></header>
          <div class="jbarra"><i id="jb"></i></div>
          <div class="jarea" id="ja"></div>
          <p class="jdica">${dica}</p>
        </div>`;
      const area = $(raiz, '#ja'); let pontos = 0, resta = dur, vivo = true, ult = performance.now(), raf = 0;
      const pts = $(raiz, '#jp'), tt = $(raiz, '#jt'), jb = $(raiz, '#jb');
      const api = {
        area, get resta() { return resta; },
        soma(n, x, y) { pontos = Math.max(0, pontos + n); pts.textContent = pontos; if (x !== undefined) flutua(n, x, y); },
        fim: () => terminar(),
      };
      function flutua(n, x, y) { const f = document.createElement('span'); f.className = 'flut ' + (n >= 0 ? 'mais' : 'menos'); f.textContent = (n >= 0 ? '+' : '') + n; const r = area.getBoundingClientRect(); f.style.left = (x - r.left) + 'px'; f.style.top = (y - r.top) + 'px'; area.appendChild(f); setTimeout(() => f.remove(), 900); }
      const parar = montar(api) || (() => {});
      function loop(t) { if (!vivo) return; const dt = (t - ult) / 1000; ult = t; resta = Math.max(0, resta - dt); tt.textContent = Math.ceil(resta); jb.style.width = (resta / dur) * 100 + '%'; if (resta <= 5 && Math.ceil(resta) !== Math.ceil(resta + dt)) som.tique(); if (resta <= 0) return terminar(); raf = requestAnimationFrame(loop); }
      raf = requestAnimationFrame(loop);
      function terminar(cancelado) {
        if (!vivo) return; vivo = false; cancelAnimationFrame(raf); parar();
        if (cancelado) { fechar(); return resolve(null); }
        const est = metas.filter((m) => pontos >= m).length;
        est >= 2 ? som.conquista() : som.ok();
        $(raiz, '.jcard').innerHTML = `
          <div class="jfim"><div class="estrelas">${[0, 1, 2].map((i) => `<span class="${i < est ? 'on' : ''}" style="animation-delay:${i * 0.18}s">★</span>`).join('')}</div>
          <h3>${est === 3 ? ctx.T('otimo') : est === 2 ? ctx.T('bom') : ctx.T('quase')}</h3>
          <p class="placar">${pontos} ${ctx.T('pontos')}</p>
          <div class="licao"><b>💡 ${ctx.T('aprendeu')}</b><p>${licao}</p></div>
          <div class="acoes"><button class="btn" type="button" id="jd">↺ ${ctx.T('denovo')}</button><button class="btn pri" type="button" id="jv">${ctx.T('voltar')}</button></div></div>`;
        $(raiz, '#jd').addEventListener('click', () => { resolve({ pontos, est, denovo: true }); });
        $(raiz, '#jv').addEventListener('click', () => { fechar(); resolve({ pontos, est }); });
        $(raiz, '#jv').focus();
      }
      $(raiz, '#jx').addEventListener('click', () => terminar(true));
      limpar = () => terminar(true);
    });
  }
  function fechar() { raiz.classList.remove('on'); raiz.innerHTML = ''; limpar = () => {}; }

  // ---------- 1. Agenda: escala relâmpago ----------
  function agenda() {
    const funcoes = L(['Cinegrafista', 'Repórter', 'Editor', 'Motorista', 'Produtor'], ['Camera op.', 'Reporter', 'Editor', 'Driver', 'Producer']);
    const nomes = ['Lucas', 'Marina', 'Tiago', 'Bia', 'Sérgio', 'Ana', 'Caio', 'Júlia', 'Davi', 'Lara'];
    const progs = L(['Feira do Livro', 'Jogo no estádio', 'Entrevista', 'Desfile cívico', 'Previsão do tempo', 'Show na orla'], ['Book fair', 'Stadium match', 'Interview', 'Parade', 'Weather report', 'Beach concert']);
    return moldura({
      titulo: L('Escala relâmpago', 'Lightning crew'), dur: 45, metas: [500, 1000, 1500],
      dica: L('Toque em quem tem a <b>função certa</b> e está <b>livre</b> no horário da gravação (barra roxa). Teclas 1, 2, 3.', 'Tap who has the <b>right role</b> and is <b>free</b> at recording time (purple bar). Keys 1, 2, 3.'),
      licao: L('No <b>Nexora Agenda</b> é o sistema que confere isso: se a pessoa já está em outra gravação no mesmo horário, ele nem deixa salvar. Acabou o conflito de escala.', 'In <b>Nexora Agenda</b> the system checks this: if the person is already on another shoot at that time, it will not even save. No more clashes.'),
      montar(api) {
        let rodada = null, t0 = 0;
        function nova() {
          const h = 8 + ((Math.random() * 8) | 0), d = 1 + ((Math.random() * 2) | 0), f = sorteia(funcoes);
          const ns = embaralha(nomes).slice(0, 3);
          const ocupa = (livre) => { const b = []; for (let i = 0; i < 2; i++) { let s, e; let tent = 0; do { s = 8 + ((Math.random() * 9) | 0); e = s + 1 + ((Math.random() * 2) | 0); tent++; } while (tent < 40 && (livre ? s < h + d && e > h : false)); b.push([s, Math.min(18, e)]); } if (!livre) { const s = Math.max(8, h - ((Math.random() * 1.5) | 0)); b[0] = [s, Math.min(18, s + 1 + d)]; } return b; };
          const outraF = sorteia(funcoes.filter((x) => x !== f));
          const pessoas = embaralha([
            { n: ns[0], f, blocos: ocupa(true), certo: true },
            { n: ns[1], f, blocos: ocupa(false), certo: false, motivo: 'ocupado' },
            { n: ns[2], f: outraF, blocos: ocupa(Math.random() < 0.5), certo: false, motivo: 'funcao' },
          ]);
          rodada = { h, d, f, pessoas, prog: sorteia(progs) }; t0 = performance.now(); desenha();
        }
        const pct = (x) => ((x - 8) / 10) * 100;
        function desenha() {
          const r = rodada;
          api.area.innerHTML = `<div class="ag-grav"><span>📹 ${esc(r.prog)}</span><b>${r.h}:00 – ${r.h + r.d}:00</b><em>${L('precisa de', 'needs')}: ${esc(r.f)}</em></div>
            <div class="ag-lista">${r.pessoas.map((p, i) => `<button class="ag-p" type="button" data-i="${i}"><span class="num">${i + 1}</span><span class="nm">${esc(p.n)}<small>${esc(p.f)}</small></span>
              <span class="ag-bar"><i class="jan" style="left:${pct(r.h)}%;width:${(r.d / 10) * 100}%"></i>${p.blocos.map(([s, e]) => `<i class="ocup" style="left:${pct(s)}%;width:${((e - s) / 10) * 100}%"></i>`).join('')}</span></button>`).join('')}</div>
            <div class="ag-eixo"><span>8h</span><span>13h</span><span>18h</span></div><div id="msg" class="jmsg"></div>`;
          $$(api.area, '.ag-p').forEach((b) => b.addEventListener('click', (ev) => escolhe(+b.dataset.i, ev)));
        }
        function escolhe(i, ev) {
          const p = rodada.pessoas[i], b = $$(api.area, '.ag-p')[i], r = b.getBoundingClientRect(), x = ev && ev.clientX ? ev.clientX : r.left + r.width / 2, y = ev && ev.clientY ? ev.clientY : r.top;
          const choque = p.blocos.some(([s, e]) => s < rodada.h + rodada.d && e > rodada.h);
          if (p.f === rodada.f && !choque) { const bonus = Math.max(0, 100 - Math.round((performance.now() - t0) / 40)); api.soma(100 + bonus, x, y); som.acerto(); b.classList.add('ok'); setTimeout(nova, 380); }
          else { api.soma(-50, x, y); som.erro(); b.classList.add('err'); $(api.area, '#msg').innerHTML = choque && p.f === rodada.f ? L(`⛔ ${esc(p.n)} já está em outra gravação nesse horário.`, `⛔ ${esc(p.n)} is already on another shoot at that time.`) : L(`⛔ ${esc(p.n)} é ${esc(p.f)}, não ${esc(rodada.f)}.`, `⛔ ${esc(p.n)} is ${esc(p.f)}, not ${esc(rodada.f)}.`); }
        }
        const tecla = (e) => { if (['1', '2', '3'].includes(e.key)) escolhe(+e.key - 1); };
        addEventListener('keydown', tecla); nova();
        return () => removeEventListener('keydown', tecla);
      },
    });
  }

  // ---------- 2. Refeitório: hora do almoço ----------
  function refeitorio() {
    const gente = [['👩🏽', 'Ana', L('Jornalismo', 'Newsroom')], ['👨🏻', 'Bruno', L('Técnica', 'Engineering')], ['👩🏾', 'Carla', L('Comercial', 'Sales')], ['🧔🏽', 'Davi', L('TI', 'IT')], ['👩🏻', 'Elis', L('RH', 'HR')], ['👨🏾', 'Fábio', L('Jornalismo', 'Newsroom')], ['👵🏽', 'Glória', L('Financeiro', 'Finance')], ['👨🏼', 'Hugo', L('Técnica', 'Engineering')]];
    return moldura({
      titulo: L('Hora do almoço', 'Lunch rush'), dur: 45, metas: [600, 1100, 1600],
      dica: L('Almoço é das <b>11:00 às 14:00</b> e cada um come <b>uma vez</b>. Libere ✅ ou bloqueie ⛔ (setas ← →).', 'Lunch is <b>11:00 to 14:00</b> and each person eats <b>once</b>. Release ✅ or block ⛔ (← → keys).'),
      licao: L('O <b>Nexora Refeitório</b> faz essa conferência sozinho no terminal: horário, refeição repetida e o setor que paga, sem vale de papel e sem fila de conferência.', '<b>Nexora Cafeteria</b> checks this at the kiosk by itself: time window, repeated meals and which department pays, with no paper vouchers.'),
      montar(api) {
        const comeram = new Set(); let atual = null, min0 = 10 * 60 + 30;
        const hora = () => { const m = Math.round(min0 + ((45 - api.resta) / 45) * 270); return [Math.floor(m / 60), m % 60]; };
        api.area.innerHTML = `<div class="rf"><div class="rf-relogio"><span id="hr">10:30</span><small>${L('almoço 11:00–14:00', 'lunch 11:00–14:00')}</small></div>
          <div class="rf-fila" id="fila"></div>
          <div class="rf-bt"><button class="btn bloq" type="button" id="no">⛔ ${L('Bloquear', 'Block')}</button><button class="btn libera" type="button" id="si">✅ ${L('Liberar', 'Release')}</button></div>
          <div class="rf-ja"><b>${L('Já almoçaram hoje', 'Already had lunch')}</b><div id="ja"></div></div><div id="msg" class="jmsg"></div><div id="tk"></div></div>`;
        const id = setInterval(() => { const [h, m] = hora(); $(api.area, '#hr').textContent = `${h}:${String(m).padStart(2, '0')}`; $(api.area, '#hr').className = h >= 11 && h < 14 ? 'dentro' : 'fora'; }, 250);
        function nova() {
          const repete = comeram.size && Math.random() < 0.35; const p = repete ? gente.find((g) => g[1] === sorteia([...comeram])) : sorteia(gente);
          atual = p; $(api.area, '#fila').innerHTML = `<div class="rf-cr"><span class="av">${p[0]}</span><b>${p[1]}</b><small>${p[2]} · ${L('matrícula', 'ID')} ${1000 + gente.indexOf(p) * 137}</small></div>`;
        }
        function decide(libera, ev) {
          const [h] = hora(); const dentro = h >= 11 && h < 14; const certo = dentro && !comeram.has(atual[1]);
          const b = $(api.area, libera ? '#si' : '#no').getBoundingClientRect(); const x = ev && ev.clientX ? ev.clientX : b.left + b.width / 2, y = ev && ev.clientY ? ev.clientY : b.top;
          if (libera === certo) {
            api.soma(100, x, y); som.acerto();
            if (libera) { comeram.add(atual[1]); $(api.area, '#ja').innerHTML = [...comeram].map((n) => `<span>${n}</span>`).join(''); som.imprime(); $(api.area, '#tk').innerHTML = `<div class="ticket mini"><b>TICKET</b>${atual[1]} · ${atual[2]}</div>`; }
            $(api.area, '#msg').textContent = '';
          } else {
            api.soma(-60, x, y); som.erro();
            $(api.area, '#msg').innerHTML = libera ? (!dentro ? L('⛔ Fora do horário de almoço!', '⛔ Outside lunch hours!') : L(`⛔ ${atual[1]} já almoçou hoje!`, `⛔ ${atual[1]} already had lunch!`)) : L(`🙁 ${atual[1]} podia almoçar.`, `🙁 ${atual[1]} could have eaten.`);
          }
          nova();
        }
        $(api.area, '#si').addEventListener('click', (e) => decide(true, e)); $(api.area, '#no').addEventListener('click', (e) => decide(false, e));
        const tecla = (e) => { if (e.key === 'ArrowRight') decide(true); if (e.key === 'ArrowLeft') decide(false); };
        addEventListener('keydown', tecla); nova();
        return () => { clearInterval(id); removeEventListener('keydown', tecla); };
      },
    });
  }

  // ---------- 3. Estoque: não deixa faltar ----------
  function estoque() {
    const itens = [['🧤', L('Luvas', 'Gloves')], ['⛑️', L('Capacetes', 'Helmets')], ['🔩', L('Parafusos', 'Screws')], ['☕', L('Café', 'Coffee')]];
    return moldura({
      titulo: L('Não deixa faltar', "Don't run out"), dur: 40, metas: [500, 900, 1300],
      dica: L('Os itens vão sendo usados. Compre quando passar da <b>linha vermelha (mínimo)</b>: a entrega leva 3 s. Comprar cedo demais deixa dinheiro parado.', 'Items get used up. Buy when they pass the <b>red line (minimum)</b>: delivery takes 3 s. Buying too early ties up cash.'),
      licao: L('O <b>Nexora Estoque</b> avisa quando um item chega no mínimo e já sugere quanto comprar e de qual fornecedor, com o último preço pago. A nota chega e dá entrada sozinha pelo XML.', '<b>Nexora Stock</b> warns when an item hits its minimum and suggests how much to buy and from whom, at the last price paid. The invoice arrives and is entered from its XML.'),
      montar(api) {
        const st = itens.map(() => ({ n: 55 + Math.random() * 40, v: 3 + Math.random() * 4, chega: 0 }));
        api.area.innerHTML = `<div class="es">${itens.map(([ic, nm], i) => `<div class="es-it" data-i="${i}"><span class="ic">${ic}</span><b>${nm}</b><div class="es-bar"><i></i><em class="min"></em></div><button class="btn mini" type="button" data-c="${i}">🛒 ${L('Comprar', 'Buy')}</button><span class="es-st"></span></div>`).join('')}</div><div id="msg" class="jmsg"></div>`;
        const els = $$(api.area, '.es-it'); let acc = 0, ult = performance.now(), raf = 0;
        function passo(t) {
          const dt = Math.min(0.1, (t - ult) / 1000); ult = t; acc += dt;
          st.forEach((s, i) => {
            s.n -= s.v * dt * (1 + (40 - api.resta) / 40); if (s.chega > 0) { s.chega -= dt; if (s.chega <= 0) { s.n = Math.min(100, s.n + 60); som.ok(); } }
            if (s.n <= 0) { s.n = 0; if (!s.zerou) { s.zerou = true; const r = els[i].getBoundingClientRect(); api.soma(-100, r.left + r.width / 2, r.top); som.erro(); $(api.area, '#msg').innerHTML = L(`⛔ Acabou ${itens[i][1].toLowerCase()}! A obra parou.`, `⛔ Out of ${itens[i][1].toLowerCase()}! Work stopped.`); } } else s.zerou = false;
            const e = els[i]; e.querySelector('.es-bar i').style.width = s.n + '%'; e.classList.toggle('baixo', s.n < 25); e.querySelector('.es-st').textContent = s.chega > 0 ? `🚚 ${s.chega.toFixed(1)}s` : s.n < 25 ? L('abaixo do mínimo', 'below minimum') : '';
          });
          if (acc >= 1) { acc = 0; if (st.every((s) => s.n > 0)) api.soma(10); }
          raf = requestAnimationFrame(passo);
        }
        $$(api.area, '[data-c]').forEach((b) => b.addEventListener('click', (ev) => {
          const i = +b.dataset.c, s = st[i]; if (s.chega > 0) return;
          if (s.n > 60) { api.soma(-30, ev.clientX, ev.clientY); som.aviso(); $(api.area, '#msg').innerHTML = L('💸 Cedo demais: dinheiro parado na prateleira.', '💸 Too early: cash sitting on the shelf.'); }
          else { api.soma(s.n < 25 ? 80 : 30, ev.clientX, ev.clientY); som.clique(); $(api.area, '#msg').innerHTML = s.n < 25 ? L('✅ No ponto certo! Pedido enviado ao fornecedor.', '✅ Right on time! Order sent to the supplier.') : ''; }
          s.chega = 3;
        }));
        raf = requestAnimationFrame(passo);
        return () => cancelAnimationFrame(raf);
      },
    });
  }

  // ---------- 4. Rádio: sintoniza aí ----------
  function radioJogo() {
    const est = [['Rádio Litoral', 89.3], ['Rádio Orla', 93.7], ['Rádio Centro', 97.1], ['Rádio Farol', 101.5], ['Rádio Maré', 105.9]];
    return moldura({
      titulo: L('Sintoniza aí', 'Tune it in'), dur: 40, metas: [400, 800, 1200],
      dica: L('Gire o dial até a rádio pedida e segure no ponto onde a música fica limpa (setas ← → também).', 'Turn the dial to the requested station and hold where the music is clear (← → keys too).'),
      licao: L('Com o <b>Nexora Rádio</b> o ouvinte não precisa sintonizar nada: abre o app com a marca da emissora, escolhe a rádio do grupo e ouve até com a tela bloqueada. Se o sinal cair, o app reconecta sozinho.', 'With <b>Nexora Radio</b> listeners never tune anything: they open the branded app, pick a station of the group and listen even with the screen locked. If the signal drops, it reconnects by itself.'),
      montar(api) {
        const ordem = embaralha(est); let k = 0, f = 88, segura = 0, ult = performance.now(), raf = 0, t0 = performance.now();
        api.area.innerHTML = `<div class="rd"><div class="rd-pede">📻 ${L('Sintonize', 'Tune in')}: <b id="nm"></b></div>
          <div class="rd-visor"><div class="rd-esc">${[88, 92, 96, 100, 104, 108].map((x) => `<span style="left:${((x - 88) / 20) * 100}%">${x}</span>`).join('')}</div><i id="ag"></i><b id="fq">88.0</b></div>
          <input type="range" id="dial" min="88" max="108" step="0.1" value="88" aria-label="dial">
          <div class="rd-sinal"><span>${L('sinal', 'signal')}</span><div class="es-bar"><i id="sn"></i></div></div><div id="msg" class="jmsg"></div></div>`;
        const dial = $(api.area, '#dial');
        const mostra = () => { $(api.area, '#nm').textContent = ordem[k % ordem.length][0]; };
        mostra();
        dial.addEventListener('input', () => { f = +dial.value; });
        const tecla = (e) => { if (e.key === 'ArrowLeft') { f = Math.max(88, f - 0.2); dial.value = f; } if (e.key === 'ArrowRight') { f = Math.min(108, f + 0.2); dial.value = f; } };
        addEventListener('keydown', tecla);
        function passo(t) {
          const dt = (t - ult) / 1000; ult = t; const alvo = ordem[k % ordem.length][1], d = Math.abs(f - alvo), q = Math.max(0, 1 - d / 1.6);
          $(api.area, '#fq').textContent = f.toFixed(1); $(api.area, '#ag').style.left = ((f - 88) / 20) * 100 + '%'; $(api.area, '#sn').style.width = q * 100 + '%';
          ambiente('estatica', (1 - q) * 0.22); radio(q > 0.15, k, q * 0.55);
          if (d < 0.25) { segura += dt; if (segura > 1.1) { const bonus = Math.max(0, 150 - Math.round((t - t0) / 60)); api.soma(150 + bonus); som.ok(); $(api.area, '#msg').innerHTML = L(`✅ ${ordem[k % ordem.length][0]} no ar!`, `✅ ${ordem[k % ordem.length][0]} on air!`); k++; segura = 0; t0 = t; mostra(); } }
          else segura = 0;
          raf = requestAnimationFrame(passo);
        }
        raf = requestAnimationFrame(passo);
        return () => { cancelAnimationFrame(raf); removeEventListener('keydown', tecla); ambiente('estatica', 0); radio(false); };
      },
    });
  }

  // ---------- 5. Studio: encaixa o cliente ----------
  function studio() {
    const horas = [9, 10, 11, 12, 13, 14, 15, 16, 17];
    const prof = [[L('Léo · barbeiro', 'Leo · barber'), '💈'], [L('Bia · tatuadora', 'Bia · tattoo artist'), '🖋️']];
    const servs = [[L('Corte', 'Haircut'), 1, 0], [L('Barba', 'Beard'), 1, 0], [L('Corte + barba', 'Cut + beard'), 2, 0], [L('Tattoo pequena', 'Small tattoo'), 2, 1], [L('Retoque', 'Touch-up'), 1, 1], [L('Tattoo média', 'Medium tattoo'), 3, 1]];
    return moldura({
      titulo: L('Encaixa o cliente', 'Fit the client'), dur: 45, metas: [500, 900, 1300],
      dica: L('Toque no horário de início na coluna do profissional certo. O serviço precisa caber inteiro, sem passar por cima de ninguém.', "Tap the start time in the right professional's column. The whole service must fit, without overlapping anyone."),
      licao: L('No <b>Nexora Studio</b> o cliente agenda sozinho pelo site, sem criar conta, e o sistema só mostra os horários em que o serviço inteiro cabe. Nunca dois clientes no mesmo horário.', 'In <b>Nexora Studio</b> clients book by themselves on the website, no account needed, and only times where the whole service fits are shown. Never two clients at once.'),
      montar(api) {
        const grade = [new Array(9).fill(null), new Array(9).fill(null)];
        [[0, 1], [0, 5], [1, 3], [1, 7]].forEach(([p, h]) => (grade[p][h] = '🔒'));
        let atual = null;
        function nova() { const livres = servs.filter((s) => grade[s[2]].some((_, i) => cabe(s[2], i, s[1]))); if (!livres.length) { api.soma(300); som.conquista(); grade.forEach((g) => g.fill(null)); [[0, 2], [1, 6]].forEach(([p, h]) => (grade[p][h] = '🔒')); } atual = sorteia(livres.length ? livres : servs); desenha(); }
        const cabe = (p, i, d) => i + d <= 9 && grade[p].slice(i, i + d).every((x) => !x);
        function desenha() {
          api.area.innerHTML = `<div class="st-cli">🙋 ${L('Cliente quer', 'Client wants')}: <b>${esc(atual[0])}</b> · ${atual[1]}h · ${prof[atual[2]][1]} ${esc(prof[atual[2]][0].split('·')[0])}</div>
            <div class="st-grade">${prof.map(([n, ic], p) => `<div class="st-col ${p === atual[2] ? 'alvo' : ''}"><b>${ic} ${esc(n)}</b>${horas.map((h, i) => `<button type="button" class="st-h ${grade[p][i] ? 'oc' : ''}" data-p="${p}" data-i="${i}"><span>${h}h</span>${grade[p][i] ? `<em>${grade[p][i]}</em>` : ''}</button>`).join('')}</div>`).join('')}</div><div id="msg" class="jmsg"></div>`;
          $$(api.area, '.st-h').forEach((b) => b.addEventListener('click', (ev) => escolhe(+b.dataset.p, +b.dataset.i, ev)));
        }
        function escolhe(p, i, ev) {
          if (p !== atual[2]) { som.erro(); api.soma(-30, ev.clientX, ev.clientY); $(api.area, '#msg').innerHTML = L('⛔ Profissional errado para esse serviço.', '⛔ Wrong professional for this service.'); return; }
          if (!cabe(p, i, atual[1])) { som.erro(); api.soma(-40, ev.clientX, ev.clientY); $(api.area, '#msg').innerHTML = L('⛔ Não cabe: ia passar por cima de outro cliente.', '⛔ It does not fit: it would overlap another client.'); return; }
          for (let k = 0; k < atual[1]; k++) grade[p][i + k] = k ? '·' : '✂️';
          som.acerto(); api.soma(100 * atual[1], ev.clientX, ev.clientY); nova();
        }
        nova();
      },
    });
  }

  // ---------- 6. Licenças: chave falsa ----------
  function licencas() {
    const ch = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    const gera = () => ['NXR', ...[0, 1, 2].map(() => Array.from({ length: 4 }, () => ch[(Math.random() * ch.length) | 0]).join(''))].join('-');
    return moldura({
      titulo: L('Chave falsa', 'Fake key'), dur: 35, metas: [400, 800, 1200],
      dica: L('Chegam chaves de licença. Toque só nas <b>adulteradas</b> (assinatura ✗) antes que entrem. Bloquear chave boa tira pontos.', 'License keys come in. Tap only the <b>tampered</b> ones (signature ✗) before they get in. Blocking a good key costs points.'),
      licao: L('As chaves do <b>Nexora Licenças</b> são assinadas com Ed25519: se alguém muda um único caractere, a assinatura não confere e o sistema não abre. E dá para suspender ou liberar um cliente com um clique.', '<b>Nexora Licenses</b> keys are signed with Ed25519: change a single character and the signature fails, so the system will not open. Clients can be suspended or released in one click.'),
      montar(api) {
        api.area.innerHTML = `<div class="lc" id="lc">${Array.from({ length: 6 }, (_, i) => `<div class="lc-s" data-s="${i}"></div>`).join('')}</div><div id="msg" class="jmsg"></div>`;
        const slots = $$(api.area, '.lc-s'); const vivos = new Map(); let id = 0;
        function spawn() {
          const livres = slots.filter((s) => !s.firstChild); if (!livres.length) return;
          const s = sorteia(livres), falsa = Math.random() < 0.45, k = gera(), pos = 4 + ((Math.random() * 14) | 0);
          const txt = falsa ? k.slice(0, pos) + `<u>${ch[(Math.random() * ch.length) | 0]}</u>` + k.slice(pos + 1) : k;
          const el = document.createElement('button'); el.type = 'button'; el.className = 'lc-k ' + (falsa ? 'f' : 'v'); const vida = Math.max(1.4, 2.6 - (35 - api.resta) * 0.03);
          el.innerHTML = `<code>${txt}</code><small>${falsa ? L('assinatura ✗', 'signature ✗') : L('assinatura ✓', 'signature ✓')}</small><i style="animation-duration:${vida}s"></i>`;
          s.appendChild(el); const me = ++id; vivos.set(me, { el, falsa });
          el.addEventListener('click', (ev) => { if (!vivos.has(me)) return; vivos.delete(me); if (falsa) { api.soma(100, ev.clientX, ev.clientY); som.acerto(); el.classList.add('pego'); } else { api.soma(-50, ev.clientX, ev.clientY); som.erro(); $(api.area, '#msg').innerHTML = L('🙁 Essa era de um cliente em dia.', '🙁 That one belonged to a paying client.'); el.classList.add('errei'); } setTimeout(() => el.remove(), 250); });
          setTimeout(() => { if (!vivos.has(me)) return; vivos.delete(me); if (falsa) { const r = el.getBoundingClientRect(); api.soma(-80, r.left + r.width / 2, r.top); som.erro(); $(api.area, '#msg').innerHTML = L('⚠️ Uma chave adulterada passou!', '⚠️ A tampered key got through!'); } else api.soma(10); el.remove(); }, vida * 1000);
        }
        const iv = setInterval(spawn, 520); spawn();
        return () => clearInterval(iv);
      },
    });
  }

  // ---------- 7. Quiz do Heitor ----------
  function quiz() {
    const perg = [
      [L('Onde o App Rádio Atalaia está publicado?', 'Where is the Rádio Atalaia app published?'), [L('Google Play e App Store', 'Google Play and App Store'), L('Só no site', 'Only on the website'), L('Só no Android', 'Only on Android'), L('Em CD', 'On CD')]],
      [L('Quantos testes automatizados os produtos Nexora somam?', 'How many automated tests do Nexora products add up to?'), ['2.285', '85', '500', L('Nenhum', 'None')]],
      [L('O que o sistema da GSI emite direto na SEFAZ?', 'What does the GSI system issue straight to SEFAZ?'), [L('Nota fiscal eletrônica', 'Electronic invoices'), L('Boletos de multa', 'Fines'), L('Passaportes', 'Passports'), L('Cupons', 'Coupons')]],
      [L('Em que cidade o Heitor mora e trabalha?', 'Which city does Heitor live and work in?'), ['Aracaju/SE', 'Recife/PE', 'São Paulo/SP', 'Salvador/BA']],
      [L('O que o Nexora Agenda nunca deixa acontecer?', 'What does Nexora Agenda never allow?'), [L('A mesma pessoa em duas gravações ao mesmo tempo', 'The same person on two shoots at once'), L('Gravar ao vivo', 'Recording live'), L('Exportar para Excel', 'Exporting to Excel'), L('Abrir no celular', 'Opening on a phone')]],
      [L('Qual a formação do Heitor?', "What is Heitor's degree?"), [L('Sistemas de Informação (UNIT)', 'Information Systems (UNIT)'), L('Medicina', 'Medicine'), L('Direito', 'Law'), L('Arquitetura', 'Architecture')]],
      [L('O app dos motoristas da GSI funciona sem internet?', 'Does the GSI driver app work offline?'), [L('Sim, e sincroniza depois', 'Yes, and syncs later'), L('Não', 'No'), L('Só no Wi-Fi', 'Only on Wi-Fi'), L('Só de dia', 'Only by day')]],
      [L('Como o cliente agenda no Nexora Studio?', 'How does a client book in Nexora Studio?'), [L('Pelo site, sem criar conta', 'On the website, no account needed'), L('Só por telefone', 'Only by phone'), L('Mandando carta', 'By letter'), L('Não agenda', 'They cannot')]],
    ];
    return moldura({
      titulo: L('Quiz do Heitor', "Heitor's quiz"), dur: 60, metas: [400, 700, 1000],
      dica: L('Responda rápido: quanto mais cedo, mais pontos. Teclas 1 a 4.', 'Answer fast: the sooner, the more points. Keys 1 to 4.'),
      licao: L('Agora você conhece o trabalho do Heitor melhor que muito recrutador 😄. Tudo isso está nas vitrines do GitHub e no portfólio com telas.', 'Now you know Heitor\'s work better than many recruiters 😄. It is all in the GitHub showcases and the portfolio with screens.'),
      montar(api) {
        const lista = embaralha(perg).slice(0, 6); let i = 0, t0 = performance.now(), trava = false;
        function mostra() {
          if (i >= lista.length) return api.fim();
          const [q, ops] = lista[i]; const ordem = embaralha(ops.map((o, k) => [o, k === 0]));
          api.area.innerHTML = `<div class="qz"><small>${i + 1}/${lista.length}</small><h4>${esc(q)}</h4><div class="qz-op">${ordem.map(([o, c], k) => `<button type="button" class="qz-b" data-c="${c ? 1 : 0}"><span>${k + 1}</span>${esc(o)}</button>`).join('')}</div></div>`;
          $$(api.area, '.qz-b').forEach((b) => b.addEventListener('click', (ev) => responde(b, ev)));
          t0 = performance.now(); trava = false;
        }
        function responde(b, ev) {
          if (trava) return; trava = true;
          const r = b.getBoundingClientRect(), x = ev && ev.clientX ? ev.clientX : r.left + r.width / 2, y = ev && ev.clientY ? ev.clientY : r.top;
          if (b.dataset.c === '1') { api.soma(100 + Math.max(0, 100 - Math.round((performance.now() - t0) / 60)), x, y); som.acerto(); b.classList.add('ok'); }
          else { som.erro(); b.classList.add('err'); $$(api.area, '.qz-b').find((x) => x.dataset.c === '1').classList.add('ok'); }
          i++; setTimeout(mostra, 900);
        }
        const tecla = (e) => { const n = +e.key; if (n >= 1 && n <= 4) { const b = $$(api.area, '.qz-b')[n - 1]; b && responde(b); } };
        addEventListener('keydown', tecla); mostra();
        return () => removeEventListener('keydown', tecla);
      },
    });
  }

  // ---------- 8. GSI: entrega na obra (dirigindo o caminhão na ilha) ----------
  function gsi() {
    return new Promise((resolve) => {
      const m = ctx.mundo, hud = ctx.hudJogo; const dur = 100; let resta = dur, vivo = true, ult = performance.now(), raf = 0, pontos = 0, fila = 0;
      const feitas = [false, false, false]; let longeDaNuvem = true;
      ctx.antesDeDirigir && ctx.antesDeDirigir();
      hud.classList.add('on');
      const desenha = () => { hud.innerHTML = `<b>🚚 ${L('Entrega na obra', 'Site delivery')}</b><span>⏱ ${Math.ceil(resta)}s</span><span>📦 ${feitas.filter(Boolean).length}/3</span>${fila ? `<span class="fila">📴 ${L('na fila', 'queued')}: ${fila}</span>` : ''}<span>⭐ ${pontos}</span><button class="btn mini" type="button" id="gsiSair">${ctx.T('sair')}</button><small>${L('W/S acelera e freia · A/D vira · siga os feixes amarelos', 'W/S throttle and brake · A/D steer · follow the yellow beams')}</small>`; };
      hud.onclick = (e) => { if (e.target.id === 'gsiSair') fim(true); };
      m.obras.forEach((o, i) => m.obraAtiva(i, true));
      m.caminhaoIniciar((p) => {
        m.obras.forEach((o, i) => {
          const d = Math.hypot(p.x - o.P.x, p.z - o.P.z);
          if (!feitas[i] && d < 7) {
            feitas[i] = true; m.obraAtiva(i, false); som.foto();
            if (o.semSinal) { fila++; longeDaNuvem = false; pontos += 250; ctx.aviso('📴', L('Sem sinal aqui: a entrega ficou guardada no celular.', 'No signal here: the delivery was stored on the phone.')); }
            else { pontos += 300; ctx.aviso('📸', L('Entrega confirmada com foto e assinatura!', 'Delivery confirmed with photo and signature!')); }
          }
          if (o.semSinal && !longeDaNuvem && d > 20) { longeDaNuvem = true; if (fila) { pontos += 100 * fila; ctx.aviso('📶', L(`Sinal voltou: ${fila} entrega sincronizada sozinha.`, `Signal back: ${fila} delivery synced by itself.`)); som.ok(); fila = 0; } }
        });
      });
      function loop(t) {
        if (!vivo) return; const dt = (t - ult) / 1000; ult = t; resta = Math.max(0, resta - dt);
        hud.querySelector('span') && (hud.querySelectorAll('span')[0].textContent = `⏱ ${Math.ceil(resta)}s`);
        if (feitas.every(Boolean) && fila === 0) { pontos += Math.round(resta) * 5; return fim(); }
        if (resta <= 0) return fim();
        if (Math.round(t / 250) !== Math.round((t - dt * 1000) / 250)) desenhaParcial();
        raf = requestAnimationFrame(loop);
      }
      let ultimoTexto = '';
      function desenhaParcial() { const s = `${feitas.join()}|${fila}|${pontos}`; if (s !== ultimoTexto) { ultimoTexto = s; desenha(); } }
      function fim(cancel) {
        if (!vivo) return; vivo = false; cancelAnimationFrame(raf); m.caminhaoParar(); hud.classList.remove('on'); ctx.depoisDeDirigir && ctx.depoisDeDirigir();
        if (cancel) return resolve(null);
        const est = [300, 700, 1100].filter((x) => pontos >= x).length; est >= 2 ? som.conquista() : som.ok();
        raiz.classList.add('on'); raiz.innerHTML = `<div class="jcard"><div class="jfim"><div class="estrelas">${[0, 1, 2].map((i) => `<span class="${i < est ? 'on' : ''}" style="animation-delay:${i * 0.18}s">★</span>`).join('')}</div>
          <h3>${est === 3 ? ctx.T('otimo') : est === 2 ? ctx.T('bom') : ctx.T('quase')}</h3><p class="placar">${pontos} ${ctx.T('pontos')}</p>
          <div class="licao"><b>💡 ${ctx.T('aprendeu')}</b><p>${L('No app da <b>GSI</b> o motorista segue a rota com GPS e confirma cada entrega com foto e assinatura. Se a internet cair na obra, a entrega fica guardada no celular e sobe sozinha quando o sinal volta.', 'In the <b>GSI</b> app the driver follows a GPS route and confirms each delivery with photo and signature. If the internet drops at the site, the delivery is stored on the phone and uploads by itself when the signal returns.')}</p></div>
          <div class="acoes"><button class="btn" type="button" id="jd">↺ ${ctx.T('denovo')}</button><button class="btn pri" type="button" id="jv">${ctx.T('voltar')}</button></div></div></div>`;
        raiz.querySelector('#jd').addEventListener('click', () => { fechar(); resolve({ pontos, est, denovo: true }); });
        raiz.querySelector('#jv').addEventListener('click', () => { fechar(); resolve({ pontos, est }); });
      }
      desenha();
      raf = requestAnimationFrame(loop);
      limpar = () => fim(true);
    });
  }

  const JOGOS = { agenda, refeitorio, estoque, radio: radioJogo, studio, licencas, quiz, gsi };
  return {
    async jogar(id) { let r; do { r = await JOGOS[id](); } while (r && r.denovo && (ctx.registrar(id, r), true)); if (r) ctx.registrar(id, r); fechar(); return r; },
    ativo: () => raiz.classList.contains('on'),
    cancelar: () => limpar(),
  };
}
