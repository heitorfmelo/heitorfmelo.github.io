// Sede Nexora · orquestra a sala, o painel, os minijogos, os segredos e o clima
// © Nexora Team · Heitor Freitas Melo
import { PREDIOS, ARCADE, TAGS, SEGREDO_TXT, CASES, IMG, WHATS, FALAS, TUTORIAL, NPC_INFO, PROF, PLACAS, BUGDEX, TRAJETORIA } from './dados.js';
import { som, acorda, setLigado, estaLigado, chuva as somChuva, ambiente, trilha, setTrilha } from './som.js';
import { criarBiblioteca } from './biblioteca.js';
import { INFO } from './info.js';
import { mostrarCartao } from './cartao.js';
import { iniciarContagem, conta } from './analytics.js';
import { climaAoVivo, interpretar, horaAracaju, CENARIOS, rotulo, festas } from './clima.js';
import { criarSala, CW, CH, ESTACOES, PORTA_SALA } from './sala.js';
import { criarVila, PORTA, PORTAS_V } from './vila.js';
import { criarInterior, INTERIORES } from './interior.js';
import { criarExtras } from './extras.js';
import { criarCaptura, estadoBugs, restam, cupomAtivo, dataBR, msgCupom, totalBolas, missoesHoje, evento } from './captura.js';
import { criarJogos } from './jogos.js';
import { focar, ligarPad, ligarJoy, segurando, joyAng } from './controle.js';
import { criarDialogo } from './dialogo.js';
import { EXPLICA, ANTES, CONV_NPC, CONV_EST, PIADAS, BALOES, ABRE_ALT, FIM_ALT, REVISITA, EST_ABRE_ALT, BALOES_EXTRA, BALOES_FESTA, BALOES_EVENTO } from './conversas.js';
const umDe = (l) => l[(Math.random() * l.length) | 0];
const recentes = {};
function sorteiaSemRepetir(chave, l) { const r = recentes[chave] || (recentes[chave] = []); const livres = l.filter((x) => !r.includes(x)); const x = umDe(livres.length ? livres : l); r.push(x); if (r.length > Math.min(5, l.length - 1)) r.shift(); return x; }
import { heitor, bug, VISUAL } from './pixel.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CHAVE = 'sedeNexora.pixel.v1';
const salvo = (() => { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; } })();
const recente = salvo.t && Date.now() - salvo.t < 3600e3;
const st = { lang: salvo.lang || (/^pt/i.test(navigator.language || 'pt') ? 'pt' : 'en'), visitas: new Set(salvo.visitas || []), segredos: new Set(salvo.segredos || []), jogos: salvo.jogos || {}, som: salvo.som !== false, fatos: salvo.fatos || 0, tut: !!salvo.tut, npcs: new Set(salvo.npcs || []), vila: !!salvo.vila, conq: new Set(salvo.conq || []), piadas: salvo.piadas || [], dentro: salvo.dentro || [], adotou: !!salvo.adotou, visual: salvo.visual || {}, a11y: salvo.a11y || {}, qr: !!salvo.qr, raro: salvo.raro || null, ideal: salvo.ideal || [], moveisVistos: salvo.moveisVistos || [] };
const gravar = () => { try { localStorage.setItem(CHAVE, JSON.stringify({ t: Date.now(), lang: st.lang, visitas: [...st.visitas], segredos: [...st.segredos], jogos: st.jogos, som: st.som, fatos: st.fatos, tut: st.tut, npcs: [...st.npcs], vila: st.vila, conq: [...st.conq], piadas: st.piadas, dentro: st.dentro, adotou: st.adotou, visual: st.visual, a11y: st.a11y, qr: st.qr, raro: st.raro, ideal: st.ideal, moveisVistos: st.moveisVistos })); } catch (e) {} };
const L = (pt, en) => (st.lang === 'en' ? en : pt);
const ITEM = (id) => { const p = id === 'arcade' ? ARCADE : PREDIOS.find((x) => x.id === id); return p && { ...p, ...p[st.lang] }; };
const params = new URLSearchParams(location.search);
setLigado(st.som);
let clima = null, cenario = params.get('clima');

// ---------- sala ----------
const canvas = $('sala');
const sala = criarSala(canvas, {
  area: () => area(), nome: (id) => TAGS[st.lang][id] || id, cor: (id) => (ITEM(id) || { cor: '#5fd3ff' }).cor, visto: (id) => st.visitas.has(id), dica: true,
  gesto: () => acorda(), trovao: () => som.trovao(),
  aoPorta: () => irVila(), aoMural: () => trajetoria(), adotado: () => !!st.adotou, moveis: () => moveisLiberados(), aoMovel: (id) => verMovel(id), nomeMovel: (id) => nomeMovel(id),
});
// ---------- vila ----------
const vila = criarVila(canvas, {
  area: () => area(), lang: () => st.lang, nomeNpc: (id) => NPC_INFO[id].nome[st.lang === 'en' ? 1 : 0], falou: (id) => st.npcs.has(id),
  gesto: () => acorda(), trovao: () => som.trovao(), fogos: () => { if (Math.random() < 0.5) som.fogos(); }, aoPorta: () => irSala(), aoNpc: (id, fim) => falaNpc(id).then(fim), aoPlaca: (id) => placa(id),
  aoEncontro: () => encontro(), aoEntrar: (nome) => irInterior(nome), aoPesca: () => jogar('pesca', null), raro: () => raroDia(), aoRaro: () => encontroRaro(), aoTotem: () => extras.demos(), adotado: () => !!st.adotou, aoGato: () => gatoRua(), balao: (id) => { if (dlg.aberto()) return null; const l = [...((BALOES[id] && BALOES[id][st.lang]) || []), ...((BALOES_EXTRA[id] && BALOES_EXTRA[id][st.lang]) || [])]; const fe = FESTA.natal && Math.random() < 0.35 ? BALOES_FESTA[st.lang] : FESTA.evento && BALOES_EVENTO[FESTA.evento] && Math.random() < 0.35 ? BALOES_EVENTO[FESTA.evento][st.lang] : null; return fe ? sorteiaSemRepetir('festa', fe) : l.length ? sorteiaSemRepetir('b:' + id, l) : null; }, aoPasso: () => sala.aoPassoF && sala.aoPassoF(),
});
const inter = criarInterior(canvas, {
  area: () => area(), lang: () => st.lang, nomeNpc: (id) => NPC_INFO[id].nome[st.lang === 'en' ? 1 : 0], noite: () => sala.noite(), festa: () => FESTA,
  gesto: () => acorda(), aoSair: (nome) => sairInterior(nome), aoNpc: (id, fim) => falaNpc(id).then(fim), aoEstacao: (jogo) => estacaoInterior(jogo), aoMural: () => trajetoria(),
});
let cena = sala, trocando = false;
function trocaCena(nova, de, msg) {
  if (trocando) return; trocando = true; acorda(); som.whoosh(); if (dlg.aberto()) dlg.fechar();
  $('cena').classList.add('fade');
  setTimeout(() => {
    [sala, vila, inter].forEach((c) => { if (c !== nova) c.ativar(false); }); nova.ativar(true, de); cena = nova; document.body.classList.toggle('na-vila', nova !== sala); tocaChuva();
    $('cena').classList.remove('fade'); trocando = false; hud(); canvas.focus({ preventScroll: true }); if (msg) msg();
    if (!window.SEDE_CALMO) { canvas.classList.remove('entra'); void canvas.offsetWidth; canvas.classList.add('entra'); } atualizaTrilha(); conta('cena:' + (nova === sala ? 'sede' : nova === vila ? 'vila' : 'predio:' + (de || '')));
    if (atual === null) inicio();
  }, 380);
}
function irVila() { trocaCena(vila, [PORTA[0], PORTA[1], 'se'], () => { if (!st.vila) { st.vila = true; gravar(); setTimeout(() => dlg.dizer([{ quem: 'Heitor', retrato: RET, txt: L('Essa é a Vila Nexora, na orla de Aracaju! Fale com o pessoal: cada um tem uma história de empresa. E cuidado com o mato alto…', 'This is Nexora Village, on the Aracaju beach! Talk to people: each one has a business story. And watch out for the tall grass…') }]), 300); } }); }
function irSala() { trocaCena(sala, [PORTA_SALA[0], PORTA_SALA[1], 'se']); }
function irInterior(nome) {
  trocaCena(inter, nome, () => { st.dentro = st.dentro || []; if (!st.dentro.includes(nome)) { st.dentro.push(nome); gravar(); if (['padaria', 'faculdade', 'tv', 'canteiro', 'barbearia', 'mercado', 'radio'].every((x) => st.dentro.includes(x))) conquista('explorador'); setTimeout(() => dlg.dizer([{ quem: 'Heitor', retrato: RET, txt: ({ padaria: L('A Padaria Pão de Bit! Fala com o Seu Pão de Bit e vai pro balcão atender a fila.', 'Pão de Bit bakery! Talk to the baker and go to the counter to serve the line.'), unit: '', faculdade: L('A faculdade! A professora está dando aula de processos. O quadro vira jogo, e na parede tem o mural da minha turma.', 'The college! The professor is teaching processes. The board is a game, and my class photo is on the wall.'), tv: L('A TV da Orla, ao vivo! Aqui a escala de gravação não pode bater horário. Fala com a âncora e testa a escala.', 'Beach TV, live! Here shoot schedules cannot clash. Talk to the anchor and try the crew schedule.'), canteiro: L('O canteiro de obras! A GSI entrega o almoço aqui todo dia. Fala com o mestre de obras.', 'The construction site! GSI delivers lunch here every day. Talk to the foreman.'), barbearia: L('Barbearia e estúdio de tatuagem: é aqui que a Nexora Studio brilha. Agenda, clientes e financeiro num lugar só.', 'Barbershop and tattoo studio: this is where Nexora Studio shines. Bookings, clients and finances in one place.'), mercado: L('O Mercadinho da Orla! Estoque de mercado é onde planilha mais sofre. Fala com o Seu Bodega.', 'The Beach Market! A shop stock is where spreadsheets suffer the most. Talk to Mr. Bodega.'), radio: L('A Rádio Maré FM, no ar 24 horas. O app da emissora é o Nexora Rádio. Fala com o locutor!', 'Maré FM Radio, on air 24 hours. The station app is Nexora Radio. Talk to the DJ!') })[nome] }]), 300); } });
}
function sairInterior(nome) { const pt = PORTAS_V[nome]; trocaCena(vila, [pt.fora[0], pt.fora[1], pt.d[0] ? 'se' : 'sw']); }
const NOME_JOGO = (j) => ({ padaria: L('Fila do pão', 'Bread line'), faculdade: L('Passo a passo', 'Step by step'), pesca: L('Pesca na orla', 'Beach fishing') }[j] || (ITEM(j) && ITEM(j).jogoNome) || j);
const FALA_JOGO = (j) => ({ padaria: L('Bora atender a fila! Cada cliente pede no balão, e eu entrego na ordem certa.', 'Let us serve the line! Each client orders in the bubble, and I hand it over in the right order.'), faculdade: L('O quadro da aula: montar cada processo na ordem certa. É assim que eu começo todo sistema.', 'The class board: build each process in the right order. That is how I start every system.'), agenda: L('Faltam minutos pro jornal: escala quem está livre de verdade, sem bater horário.', 'Minutes to the news: book whoever is really free, no time clashes.'), gsi: L('As marmitas precisam chegar nas obras. Bora dirigir o caminhão da GSI!', 'The meals must reach the sites. Let us drive the GSI truck!'), studio: L('Cliente chegando de todo lado: encaixa cada um no horário livre, sem ninguém esperar em pé.', 'Clients coming from everywhere: fit each one into a free slot, nobody waiting.'), estoque: L('Chegou mercadoria! Guarda cada caixa no lugar certo antes que a validade vença.', 'Goods arrived! Store each box in the right place before it expires.'), radio: L('A transmissão vai cair! Segura o sinal no ar para o ouvinte não perceber.', 'The stream is about to drop! Keep the signal on air so listeners do not notice.') }[j]);
async function estacaoInterior(jogo) {
  if (dlg.aberto()) dlg.fechar();
  const prodSeg = { studio: 'studio', estoque: 'estoque', radio: 'radio', agenda: 'agenda' }[jogo];
  const r = await dlg.dizer([{ quem: 'Heitor', retrato: RET, txt: FALA_JOGO(jogo) }], [{ rotulo: `🎮 ${L('Jogar', 'Play')}: ${NOME_JOGO(jogo)}`, valor: 'j' }, ...(prodSeg ? [{ rotulo: `📚 ${L('Ver tudo sobre o sistema', 'See everything about the system')}`, valor: 'bib' }] : []), ...(['studio', 'estoque', 'agenda'].includes(jogo) ? [{ rotulo: L('🧪 Testar a demonstração', '🧪 Try the demo'), valor: 'demo' }] : []), { rotulo: L('✖ Agora não', '✖ Not now'), valor: null }]);
  if (r === 'j') jogar(jogo, null); if (r === 'bib') biblio.produto(prodSeg); if (r === 'demo') extras.demos(jogo);
}
// ---------- gatinho de rua, guarda-roupa e acessibilidade ----------
async function gatoRua() {
  if (dlg.aberto()) return; som.miau ? som.miau() : som.clique();
  const r = await dlg.dizer([{ quem: L('Gatinho de rua', 'Stray cat'), retrato: '🐈', txt: L('Miau… (ele está magrinho e fica te seguindo com o olhar)', 'Meow… (he is skinny and keeps following you with his eyes)') }, { quem: 'Heitor', retrato: RET, txt: L('Ei, carinha. Quer morar na sede? Tem sofá, ar-condicionado e uma gata que manda em tudo.', 'Hey, buddy. Want to live at the HQ? There is a couch, AC and a cat who runs everything.') }], [{ rotulo: L('🏠 Adotar e levar pra sede', '🏠 Adopt and take him to the HQ'), valor: 'sim' }, { rotulo: L('✖ Agora não', '✖ Not now'), valor: null }]);
  if (r !== 'sim') return; st.adotou = true; gravar(); vila.adotar(); conquista('adotou');
  await dlg.dizer([{ quem: 'Heitor', retrato: RET, txt: L('Ele se chama Bit agora! Vai estar te esperando na sede, perto do sofá.', 'His name is Bit now! He will be waiting for you at the HQ, by the couch.') }]);
}
const CAMISAS = [
  ['padrao', L('Cinza de sempre', 'Classic gray'), null, null],
  ['nexora', L('Azul Nexora', 'Nexora blue'), ['#2f86c9', '#246aa0'], null],
  ['praia', L('Verde praia', 'Beach green'), ['#22c97a', '#1a9a5e'], 2],
  ['bug', L('Vermelha caçador', 'Hunter red'), ['#e2453a', '#b02f27'], 'cacador'],
  ['dev', L('Preta de dev', 'Dev black'), ['#2a2d3e', '#1b1d2b'], 6],
  ['cartao', L('Amarela do cartão', 'Card yellow'), ['#ffd54a', '#d9b23a'], 'cartao'],
  ['ouro', L('Dourada do Bug raro', 'Golden rare Bug'), ['#e0b13a', '#b58a22'], 'raro'],
];
const CHAPEUS = [
  ['nenhum', L('Sem chapéu', 'No hat'), null],
  ['gorro', L('Gorro de Natal', 'Santa hat'), 'natal'],
  ['bone', L('Boné Nexora', 'Nexora cap'), 3],
  ['praia', L('Chapéu de praia', 'Beach hat'), 'explorador'],
  ['coroa', L('Coroa de campeão', "Champion's crown"), 10],
];
const liberado = (req) => req === null || (typeof req === 'number' ? st.conq.size >= req : req === 'natal' ? FESTA.natal || st.conq.has('missoes') : st.conq.has(req));
const textoReq = (req) => (typeof req === 'number' ? L(`${req} conquistas`, `${req} achievements`) : req === 'natal' ? L('época de Natal ou a conquista das missões', 'Christmas season or the missions achievement') : (CONQ.find((c) => c[0] === req) || [, , ['?', '?']])[2][st.lang === 'en' ? 1 : 0]);
function aplicaVisual() { const c = CAMISAS.find((x) => x[0] === st.visual.camisa); VISUAL.camisa = c && c[2] && liberado(c[3]) ? c[2] : null; const h = CHAPEUS.find((x) => x[0] === st.visual.chapeu); VISUAL.chapeu = h && liberado(h[2]) ? h[0] : null; }
function guardaRoupa() {
  atual = 'roupa'; $('caminho').textContent = '~/sede-nexora/guarda-roupa'; $('painel').style.setProperty('--c', '#22e58a'); $('pin').style.setProperty('--c', '#22e58a');
  const item = (tipo, [id, nome, , req], ativo) => { const ok = liberado(tipo === 'c' ? CAMISAS.find((x) => x[0] === id)[3] : req); return `<button type="button" class="roupa ${ativo ? 'on' : ''}" data-${tipo}="${id}" ${ok ? '' : 'disabled'}><b>${ok ? '' : '🔒 '}${esc(nome)}</b>${ok ? '' : `<small>${L('libera com', 'unlocks with')}: ${esc(textoReq(tipo === 'c' ? CAMISAS.find((x) => x[0] === id)[3] : req))}</small>`}</button>`; };
  $('pin').innerHTML = `<button class="voltar" type="button" id="vInicio">← ${L('início', 'home')}</button><p class="kick">${L('vestiário', 'dressing room')}</p><h2 class="pin-h">👕 ${L('Guarda-roupa do Heitor', "Heitor's wardrobe")}</h2>
    <div class="prova"><canvas id="provador" width="40" height="40"></canvas><p class="txt">${L('Novas peças liberam com as conquistas. O visual vale na sede, na Vila e dentro dos prédios.', 'New items unlock with achievements. The look shows at the HQ, the Village and inside buildings.')}</p></div>
    <p class="secao">${L('camisa', 'shirt')}</p><div class="roupas">${CAMISAS.map((c) => item('c', c, (st.visual.camisa || 'padrao') === c[0])).join('')}</div>
    <p class="secao">${L('chapéu', 'hat')}</p><div class="roupas">${CHAPEUS.map(([id, nome, req]) => item('h', [id, nome, null, req], (st.visual.chapeu || 'nenhum') === id)).join('')}</div>`;
  const prova = () => { const cv = $('provador'); if (!cv) return; const g = cv.getContext('2d'); g.clearRect(0, 0, 40, 40); heitor(g, 20, 37, { dir: 'se', t: 0 }); };
  aplicaVisual(); prova();
  $('pin').querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => { st.visual.camisa = b.dataset.c; gravar(); som.tique(); conquista('estilo'); guardaRoupa(); }));
  $('pin').querySelectorAll('[data-h]').forEach((b) => b.addEventListener('click', () => { st.visual.chapeu = b.dataset.h; gravar(); som.tique(); conquista('estilo'); guardaRoupa(); }));
  $('vInicio').addEventListener('click', inicio); mostraPainel();
}
const A11Y = [['grande', '🔠', L('Texto maior', 'Larger text'), L('Aumenta diálogos, balões, nomes e o painel.', 'Enlarges dialogs, bubbles, names and the panel.')], ['contraste', '🌓', L('Alto contraste', 'High contrast'), L('Fundo escuro sólido e letras brancas nas etiquetas e diálogos.', 'Solid dark backgrounds and white text on labels and dialogs.')], ['calmo', '🧘', L('Menos movimento', 'Less motion'), L('Tira clarões de relâmpago, fogos, tremidas e piscadas.', 'Removes lightning flashes, fireworks, shakes and blinking.')], ['mudo', '🔇', L('Jogar sem som', 'Play without sound'), L('Desliga todos os sons. As falas continuam escritas.', 'Turns off all sounds. Dialogs stay written.')], ['semMusica', '🎵', L('Sem música de fundo', 'No background music'), L('Desliga só a trilha 8-bit. Os efeitos continuam.', 'Turns off only the 8-bit soundtrack. Effects stay on.')]];
function aplicaA11y() { ['grande', 'contraste', 'calmo'].forEach((k) => document.body.classList.toggle('a11y-' + k, !!st.a11y[k])); window.SEDE_CALMO = !!st.a11y.calmo; setTrilha(!st.a11y.semMusica); if (st.a11y.mudo !== undefined) { setLigado(!st.a11y.mudo); $('btSom').textContent = st.a11y.mudo ? '🔇' : '🔊'; } }
function acessibilidade() {
  atual = 'a11y'; $('caminho').textContent = '~/sede-nexora/acessibilidade'; $('painel').style.setProperty('--c', '#5fd3ff');
  $('pin').innerHTML = `<button class="voltar" type="button" id="vInicio">← ${L('início', 'home')}</button><p class="kick">${L('do seu jeito', 'your way')}</p><h2 class="pin-h">♿ ${L('Acessibilidade', 'Accessibility')}</h2>
    <div class="a11y">${A11Y.map(([id, ic, n, d]) => `<label class="a11y-op"><input type="checkbox" data-a="${id}" ${st.a11y[id] ? 'checked' : ''}><span class="xic">${ic}</span><span><b>${n}</b><small>${d}</small></span></label>`).join('')}</div>
    <p class="txt">${L('Também dá pra jogar só com o teclado: setas andam, Z ou Enter usa, X volta.', 'You can also play with the keyboard only: arrows walk, Z or Enter uses, X goes back.')}</p>`;
  $('pin').querySelectorAll('[data-a]').forEach((i) => i.addEventListener('change', () => { st.a11y[i.dataset.a] = i.checked; gravar(); aplicaA11y(); som.tique(); }));
  $('vInicio').addEventListener('click', inicio); mostraPainel();
}
if (st.a11y.calmo === undefined && matchMedia('(prefers-reduced-motion: reduce)').matches) st.a11y.calmo = true;
// ---------- conquistas ----------
const CONQ = [
  ['papo', '💬', ['Bom de papo', 'Smooth talker'], ['Conversou com todos os moradores da Vila', 'Talked to every villager']],
  ['turista', '🗺️', ['Turista da sede', 'HQ tourist'], ['Visitou as 10 estações da sede', 'Visited all 10 HQ stations']],
  ['estrela3', '⭐', ['Três estrelas', 'Three stars'], ['Tirou 3 estrelas em um minijogo', 'Got 3 stars in a mini game']],
  ['craque', '🎮', ['Craque dos minijogos', 'Mini game ace'], ['Tirou estrela em todos os 9 minijogos', 'Got a star in all 9 mini games']],
  ['segredos', '🔍', ['Detetive', 'Detective'], ['Descobriu os 6 segredos dos bichos', 'Found all 6 animal secrets']],
  ['cacador', '🔴', ['Caçador de Bugs', 'Bug hunter'], ['Capturou o primeiro Bug', 'Caught the first Bug']],
  ['bugdex', '📖', ['Bugdex completo', 'Full Bugdex'], ['Capturou os 6 tipos de Bug', 'Caught all 6 Bug types']],
  ['lenda', '💙', ['Lenda da Tela Azul', 'Blue Screen legend'], ['Capturou a lendária Tela Azul', 'Caught the legendary Blue Screen']],
  ['historia', '📜', ['Conhece a história', 'Knows the story'], ['Ouviu a trajetória do Heitor até o fim', "Heard Heitor's story to the end"]],
  ['humor', '😂', ['Rei da resenha', 'Joke king'], ['Ouviu 5 "Mito ou verdade?" diferentes', 'Heard 5 different "Myth or truth?"']],
  ['explorador', '🚪', ['Explorador', 'Explorer'], ['Entrou nos 7 prédios da Vila', 'Went into all 7 Village buildings']],
  ['adotou', '🐈', ['Lar doce lar', 'Home sweet home'], ['Adotou o gatinho de rua', 'Adopted the stray cat']],
  ['estilo', '👕', ['Estiloso', 'Stylish'], ['Trocou o visual no guarda-roupa', 'Changed the look in the wardrobe']],
  ['calculou', '🧮', ['Fez as contas', 'Did the math'], ['Usou a calculadora de economia', 'Used the savings calculator']],
  ['arquiteto', '🧩', ['Arquiteto de sistemas', 'System architect'], ['Montou o próprio sistema', 'Built their own system']],
  ['testador', '🧪', ['Testador oficial', 'Official tester'], ['Testou as 4 demonstrações', 'Tried all 4 demos']],
  ['missoes', '✅', ['Aluno do Prof. Debug', "Prof. Debug's student"], ['Cumpriu as 3 missões de um dia', 'Completed all 3 missions in a day']],
  ['raro', '✨', ['Sorte de ouro', 'Golden luck'], ['Capturou o Bug raro do dia', 'Caught the rare Bug of the day']],
  ['pescador', '🎣', ['Pescador de problemas', 'Problem fisher'], ['Pescou na orla', 'Went fishing on the beach']],
  ['leitor', '📊', ['Viu a apresentação', 'Saw the pitch'], ['Abriu a apresentação comercial', 'Opened the sales presentation']],
  ['cartao', '💳', ['Veio do cartão', 'From the card'], ['Chegou pelo QR do cartão do Heitor', "Arrived through Heitor's card QR"]],
  ['decorador', '🛋️', ['Decorador da sede', 'HQ decorator'], ['Liberou 6 móveis do catálogo', 'Unlocked 6 catalog items']],
];
function conquista(id) {
  if (!st.conq || st.conq.has(id)) return; const c = CONQ.find((x) => x[0] === id); if (!c) return; st.conq.add(id); gravar(); som.conquista();
  const t = document.createElement('div'); t.className = 'toast trofeu'; t.innerHTML = `<b>🏆 ${L('Conquista desbloqueada', 'Achievement unlocked')}</b><span>${c[1]} ${esc(c[2][st.lang === 'en' ? 1 : 0])}</span><em>${esc(c[3][st.lang === 'en' ? 1 : 0])}</em>`; t.style.marginTop = document.querySelectorAll('.toast').length * 92 + 'px'; document.body.appendChild(t); setTimeout(() => t.classList.add('sai'), 3800); setTimeout(() => t.remove(), 4400);
}
function trofeus() {
  atual = 'trofeus'; $('caminho').textContent = '~/sede-nexora/conquistas'; $('painel').style.setProperty('--c', '#ffd54a'); $('pin').style.setProperty('--c', '#ffd54a');
  $('pin').innerHTML = `<button class="voltar" type="button" id="vInicio">← ${L('início', 'home')}</button><p class="kick">${L('sala de troféus', 'trophy room')}</p><h2 class="pin-h">🏆 ${L('Conquistas', 'Achievements')} ${st.conq.size}/${CONQ.length}</h2>
    <div class="trofeus">${CONQ.map(([id, ic, n, d]) => `<div class="tf ${st.conq.has(id) ? 'on' : ''}"><span>${st.conq.has(id) ? ic : '🔒'}</span><b>${esc(n[st.lang === 'en' ? 1 : 0])}</b><small>${esc(d[st.lang === 'en' ? 1 : 0])}</small></div>`).join('')}</div>`;
  $('vInicio').addEventListener('click', inicio); som.abre(); $('pin').scrollTop = 0; mostraPainel();
}
// missões do Prof. Debug: avisa sem interromper o jogo
function missao(ev, chave) {
  const novas = evento(ev, chave, st.lang); if (!novas.length) return; if (missoesHoje(st.lang).every((m) => m.feita)) setTimeout(() => conquista('missoes'), 1500);
  hud(); som.conquista();
  novas.forEach((txt, i) => setTimeout(() => { const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = `<b>✅ ${L('Missão do Prof. Debug', 'Prof. Debug mission')}</b><span>${esc(txt)}</span><em>+1 Nexobola 🔴</em>`; t.style.marginTop = document.querySelectorAll('.toast').length * 92 + 'px'; document.body.appendChild(t); setTimeout(() => t.classList.add('sai'), 3600); setTimeout(() => t.remove(), 4200); }, i * 900));
}
function listaMissoes() { return missoesHoje(st.lang).map((m) => `<li class="${m.feita ? 'ok' : ''}"><span>${m.feita ? '✅' : '⬜'}</span>${esc(m.txt)}<small>${m.prog}/${m.meta}</small></li>`).join(''); }
// conversa em árvore: abre, mostra perguntas, responde e volta ao menu até a pessoa sair
async function arvore({ quem, retrato, abre, ops, finais, fim, aoPerguntar }) {
  const fmt = (t) => (t[0] === '@' ? { quem: 'Heitor', retrato: RET, txt: t.slice(1) } : { quem, retrato, txt: t });
  let falas = abre.map(fmt); const vistos = new Set();
  for (;;) {
    const menu = [...ops.map((o, i) => ({ rotulo: `${vistos.has(i) ? '✓' : '💬'} ${o.r}`, valor: 'q' + i })), ...finais];
    const r = await dlg.dizer(falas, menu);
    if (typeof r === 'string' && r.startsWith('q')) { const i = +r.slice(1); vistos.add(i); som.clique(); aoPerguntar && aoPerguntar(ops[i]); falas = ops[i].f.map(fmt); continue; }
    if (r === null && fim) await dlg.dizer([fmt(fim)]);
    return r;
  }
}
async function falaNpc(id) {
  if (jogos.ativo() || cap.ativo()) return; if (dlg.aberto()) dlg.fechar();
  const info = NPC_INFO[id], nome = info.nome[st.lang === 'en' ? 1 : 0], jaFalou = st.npcs.has(id); st.npcs.add(id); gravar();
  if (id === 'prof') return falaProf();
  const c = CONV_NPC[id][st.lang]; missao('npc', id);
  const piada = PIADAS[id] && PIADAS[id][st.lang];
  const jogoNpc = info.vai && info.vai.startsWith('jogo:') ? info.vai.slice(5) : null;
  const finais = jogoNpc ? [{ rotulo: `🎮 ${L('Jogar', 'Play')}: ${NOME_JOGO(jogoNpc)}`, valor: 'jogo' }] : info.vai === 'escritorio' ? [{ rotulo: L('🏆 Ver o case no mural', '🏆 See the case on the board'), valor: 'ver' }] : info.vai === 'trajetoria' ? [{ rotulo: L('📜 Ouvir a trajetória do Heitor', "📜 Hear Heitor's story"), valor: 'ver' }]
    : [{ rotulo: `${ITEM(info.vai).icone} ${L('Ver', 'See')}: ${ITEM(info.vai).nome}`, valor: 'ver' }];
  if (id === 'motorista') finais.unshift({ rotulo: L('🌐 Abrir o site da GSI', '🌐 Open the GSI website'), valor: 'site' }, { rotulo: L('📱 Ver as telas do app da GSI', '📱 See the GSI app screens'), valor: 'app' });
  finais.push({ rotulo: L('✖ Tchau', '✖ Bye'), valor: null });
  const alt = (ABRE_ALT[id] && ABRE_ALT[id][st.lang]) || [], abre = sorteiaSemRepetir('abre:' + id, [c.abre, ...alt]), fim = sorteiaSemRepetir('fim:' + id, [c.fim, ...((FIM_ALT[id] && FIM_ALT[id][st.lang]) || [])]);
  const r = await arvore({ quem: nome, retrato: retratoNpc(id), abre: jaFalou ? [sorteiaSemRepetir('rev', REVISITA[st.lang]), ...abre] : abre, ops: piada ? [...c.ops, piada] : c.ops, finais, fim, aoPerguntar: (o) => { if (o === piada) { missao('piada', id); st.piadas = st.piadas || []; if (!st.piadas.includes(id)) { st.piadas.push(id); gravar(); } if (st.piadas.length >= 5) conquista('humor'); } } });
  if (r === 'site') window.open('https://gsialimentacao.com', '_blank', 'noopener');
  if (r === 'app') { const p = ITEM('gsi'); abrirGaleria(p.telas.map((n) => IMG + n + '.jpg'), 0, p.nome); }
  if (r === 'jogo') jogar(jogoNpc, null);
  if (r === 'ver') { if (info.vai === 'trajetoria') trajetoria(); else { abrirEstacao(info.vai); mostraPainel(); } }
  const todos = NPCS.map((n) => n.id).filter((x) => x !== 'prof'); if (todos.every((x) => st.npcs.has(x))) conquista('papo');
}
async function falaProf() {
  const R = '🧑‍🔬', nome = 'Prof. Debug', c = cupomAtivo(), n = restam();
  const status = c ? L(`Você já tem um cupom de ${c.pct}% até ${dataBR(c.ate)}. Pode caçar Bugs pro Bugdex, mas cupom novo só depois dessa data.`, `You already have a ${c.pct}% coupon until ${dataBR(c.ate, true)}. You can still hunt Bugs for the Bugdex, but a new coupon only after that date.`)
    : n ? L(`Hoje você ainda tem ${n} Nexobola${n > 1 ? 's' : ''}. O desconto sai entre 5% e 10%, válido de 1 a 6 meses. É sorteio!`, `You still have ${n} Nexoball${n > 1 ? 's' : ''} today. The discount is 5% to 10%, valid 1 to 6 months. It is random!`)
      : L('Suas Nexobolas de hoje acabaram. Cumpra uma missão do meu quadro e ganhe mais uma!', 'Your Nexoballs for today are gone. Complete a mission from my board and earn another one!');
  const ms = missoesHoje(st.lang), faltam = ms.filter((m) => !m.feita);
  const txtMis = faltam.length ? [L('No meu quadro tem as missões de hoje. Cada uma cumprida vale +1 Nexobola:', 'My board has today\'s missions. Each one completed is worth +1 Nexoball:'), ms.map((m) => `${m.feita ? '✅' : '⬜'} ${m.txt} (${m.prog}/${m.meta})`).join('\n')] : [L('Você cumpriu todas as missões de hoje! Amanhã tem missão nova no quadro.', 'You completed all of today\'s missions! New ones on the board tomorrow.')];
  const ja = st.npcs.has('prof:ok'); const falas = (ja ? [] : PROF[st.lang]).map((txt) => ({ quem: nome, retrato: R, txt }));
  falas.push({ quem: nome, retrato: R, txt: status }, ...txtMis.map((txt) => ({ quem: nome, retrato: R, txt }))); st.npcs.add('prof:ok'); gravar();
  const r = await dlg.dizer(falas, [{ rotulo: L('📖 Ver meu Bugdex', '📖 Open my Bugdex'), valor: 'dex' }, { rotulo: L('📏 Regras do cupom', '📏 Coupon rules'), valor: 'regras' }, { rotulo: L('✖ Tchau', '✖ Bye'), valor: null }]);
  if (r === 'dex') { bugdex(); mostraPainel(); }
  if (r === 'regras') await dlg.dizer([{ quem: nome, retrato: R, txt: L('São 3 Nexobolas por dia, mais 1 por missão cumprida (até 3 missões). O Bug pode escapar, e aí não tem prêmio.', 'You get 3 Nexoballs a day, plus 1 per completed mission (up to 3). The Bug may escape, and then there is no prize.') }, { quem: nome, retrato: R, txt: L('Pegou: desconto sorteado de 5% a 10% num serviço da Nexora Team, válido de 1 a 6 meses. Um cupom por vez: o próximo só depois que o atual vencer.', 'Caught one: a random 5% to 10% discount on a Nexora Team service, valid 1 to 6 months. One coupon at a time: the next one only after the current one expires.') }, { quem: nome, retrato: R, txt: L('O cupom fica guardado neste aparelho e o Heitor confirma pelo WhatsApp na hora de usar.', 'The coupon is kept on this device and Heitor confirms it on WhatsApp when you use it.') }]);
}
const retratoNpc = (() => { const cache = {}; return (id) => { if (cache[id]) return cache[id]; const n = (vilaNpcs[id]); const c = document.createElement('canvas'); c.width = 16; c.height = 15; const g = c.getContext('2d'); heitor(g, 8, 29, { dir: 'se', outro: true, ...n }); return (cache[id] = `<img class="pxr" src="${c.toDataURL()}" alt="">`); }; })();
async function placa(id) { if (dlg.aberto()) return; som.clique(); missao('placa', id); await dlg.dizer([{ quem: L('Placa', 'Sign'), retrato: '🪧', txt: PLACAS[id][st.lang === 'en' ? 1 : 0] }]); }
async function encontro() {
  if (cap.ativo() || jogos.ativo()) return; if (dlg.aberto()) dlg.fechar(); fechaFicha();
  const r = await cap.encontro(); canvas.focus({ preventScroll: true }); hud();
  if (r && r.pegou) { const dex = estadoBugs().dex; conquista('cacador'); if (r.pegou === 'telaazul') conquista('lenda'); if (BUGDEX.every((b) => dex[b.id])) conquista('bugdex'); }
  if (r && r.cupom && atual === null) inicio();
}
let ultPasso = 0;
sala.aoPassoF = sala.aoPasso = () => { const t = performance.now(); if (t - ultPasso > 90) { ultPasso = t; som.passo(); } };
sala.aoChegar = (id) => { abrirEstacao(id); sala.usar(id); conversaEstacao(id); };
sala.aoClique = (id, jaLa) => { acorda(); if (jaLa) { sala.usar(id); conversaEstacao(id); } else som.clique(); };
sala.aoSegredo = (id) => {
  acorda();
  const sons = { gato: () => miau(), cachorro: () => au(), papagaio: () => curupaco(), aquario: () => som.whoosh(), cafe: () => som.imprime() }; (sons[id] || som.clique)();
  let txt;
  if (id === 'papagaio') { const f = SEGREDO_TXT.papagaio; txt = f[st.fatos % f.length][st.lang === 'en' ? 1 : 0]; st.fatos++; }
  else txt = SEGREDO_TXT[id][0][st.lang === 'en' ? 1 : 0];
  falaBicho(id, txt); descobre(id);
};
function descobre(id) { missao('segredo', id); setTimeout(() => { if (st.segredos.size >= 6) conquista('segredos'); }, 50); if (!st.segredos.has(id)) { st.segredos.add(id); gravar(); hud(); if (st.segredos.size === 6) setTimeout(() => { som.conquista(); dlg.dizer([{ quem: 'Louro', retrato: '🦜', txt: L('Curupaco! Você achou todos os segredos da sede! 🏆', 'Squawk! You found every secret in the HQ! 🏆') }]); }, 900); } }
// sons dos bichos (sintetizados)
function miau() { som.aviso(); } function au() { som.buzina(); } function curupaco() { som.chip(); }

// ---------- câmera ----------
// a sala ocupa a tela toda e a câmera (dentro do canvas) acompanha o Heitor nos dois eixos
import { NPCS } from './vila.js';
const vilaNpcs = Object.fromEntries([...NPCS, ...Object.values(INTERIORES).flatMap((i) => i.npcs)].map((n) => [n.id, { pal: n.pal, cab: n.cab, oculos: n.oculos, barba: n.barba, extra: n.extra, saia: n.saia, jaleco: n.jaleco }]));
function area() { const c = $('cena'), pad = $('pad'), padH = pad && getComputedStyle(pad).display !== 'none' ? pad.offsetHeight : 0, cel = c.clientWidth < 900;
  return { w: c.clientWidth, h: c.clientHeight - padH, topo: cel ? $('hudE').offsetHeight + 18 : 0, base: cel ? 96 : 40 }; }
new ResizeObserver(() => cena.ajusta()).observe($('cena')); requestAnimationFrame(() => cena.ajusta());

// ---------- HUD ----------
function hud() {
  const ids = ESTACOES.map((e) => e.id);
  $('segV').innerHTML = ids.map((id) => `<em class="${st.visitas.has(id) ? 'on' : ''}" style="--c:${ITEM(id).cor}"></em>`).join(''); $('numV').textContent = `${st.visitas.size}/${ids.length}`;
  $('segS').innerHTML = sala.SEGREDOS.map((id) => `<em class="${st.segredos.has(id) ? 'on' : ''}" style="--c:#ffd54a"></em>`).join(''); $('numS').textContent = `${st.segredos.size}/6`;
  const r = restam(), tb = totalBolas(); $('segB').innerHTML = Array.from({ length: tb }, (_, i) => i).map((i) => `<em class="${i < r ? 'on' : ''}" style="--c:#ff4d6d"></em>`).join(''); $('numB').textContent = cupomAtivo() ? `${r}/${tb} 🎟️` : `${r}/${tb}`;
}
function textos() {
  document.documentElement.lang = st.lang === 'en' ? 'en' : 'pt-BR';
  document.querySelectorAll('[data-t]').forEach((n) => { n.textContent = { visitas: L('Visitas', 'Visits'), segredos: L('Segredos', 'Secrets'), bolas: L('Nexobolas', 'Nexoballs') }[n.dataset.t]; });
  $('cargo').textContent = L('Desenvolvedor Full Stack · Nexora Team', 'Full Stack Developer · Nexora Team');
  $('btLang').textContent = st.lang === 'pt' ? 'EN' : 'PT';
  $('dica').textContent = L('setas ou WASD andam · Z ou Enter usa e conversa · X volta · ou clique em tudo', 'arrows or WASD walk · Z or Enter uses and talks · X goes back · or click anything');
  $('ibtn').textContent = L('▶ Entrar na sede', '▶ Enter the HQ');
  $('imini').textContent = recente && st.visitas.size ? L('Bem-vindo de volta! Seu progresso continua salvo.', 'Welcome back! Your progress is still saved.') : L('Ande pela sede, conheça os sistemas e procure os segredos.', 'Walk around the HQ, meet the systems and look for secrets.');
  mostraClima(); hud();
  atual ? abrirEstacao(atual, true) : inicio();
}

// ---------- clima real na janela ----------
const icone = (e) => (e.neve ? '❄️' : e.trovoada ? '⛈️' : e.chuva > 0.5 ? '🌧️' : e.chuva > 0 ? '🌦️' : e.neblina ? '🌫️' : e.hora < 6 || e.hora >= 18.3 ? (e.nuvens > 0.6 ? '☁️' : '🌙') : e.nuvens > 0.75 ? '☁️' : e.nuvens > 0.35 ? '⛅' : '☀️');
const DESC = { pt: { 0: 'céu limpo', 1: 'poucas nuvens', 2: 'parcialmente nublado', 3: 'nublado', 45: 'neblina', 51: 'garoa', 61: 'chuva fraca', 63: 'chuva', 65: 'chuva forte', 80: 'pancadas de chuva', 95: 'trovoada', 71: 'neve de Natal' }, en: { 0: 'clear sky', 1: 'few clouds', 2: 'partly cloudy', 3: 'overcast', 45: 'fog', 51: 'drizzle', 61: 'light rain', 63: 'rain', 65: 'heavy rain', 80: 'showers', 95: 'thunderstorm', 71: 'Christmas snow' } };
function mostraClima() {
  if (!clima) return; const d = DESC[st.lang][rotulo(clima.codigo)];
  $('climaIc').textContent = icone(clima); $('climaTx').textContent = `${cenario ? '🔁 ' : clima.temp !== undefined ? clima.temp + '° · ' : ''}${d}`;
  $('clima').title = cenario ? L('Tempo escolhido por você. Toque para trocar ou voltar ao tempo real de Aracaju.', 'Weather picked by you. Tap to change or go back to live Aracaju weather.') : L(`Agora em Aracaju: ${d}. Toque para trocar o tempo da sede.`, `Right now in Aracaju: ${d}. Tap to change the HQ weather.`);
}
// tocar no chip troca o tempo: ao vivo → sol → nublado → chuva → trovoada → neve → noite → ao vivo
const CICLO = [null, 'sol', 'nublado', 'chuva', 'trovoada', 'neve', 'noite'];
$('clima').setAttribute('role', 'button'); $('clima').tabIndex = 0;
const trocaClima = () => { acorda(); som.clique(); const i = CICLO.indexOf(cenario && CENARIOS[cenario] ? cenario : null); cenario = CICLO[(i + 1) % CICLO.length]; atualizaClima(); };
$('clima').addEventListener('click', trocaClima); $('clima').addEventListener('keydown', (e) => { if (e.key === 'Enter') trocaClima(); });
async function atualizaClima() {
  if (cenario && CENARIOS[cenario]) clima = CENARIOS[cenario](); else clima = await climaAoVivo();
  aplica();
}
const FESTA = festas(params.get('festa'));
// na sede a chuva chega abafada pela janela; na Vila, a céu aberto
function tocaChuva() { if (!clima) return; somChuva(iniciado ? clima.chuva : 0, cena !== vila); }
function aplica() { if (!clima) return; if (!cenario) clima.hora = horaAracaju(); clima.festa = FESTA; sala.setClima(clima); vila.setClima(clima); tocaChuva(); mostraClima(); if (iniciado) atualizaTrilha(); }
setInterval(() => { if (!cenario) aplica(); }, 60e3); setInterval(() => { if (!cenario) atualizaClima(); }, 10 * 60e3);

// ---------- painel ----------
let atual = null;
function lista() {
  return ESTACOES.map((e) => { const p = ITEM(e.id), j = p.jogo && st.jogos[p.jogo]; return `<button type="button" data-ir="${e.id}" style="--c:${p.cor}"><span class="ic">${p.icone}</span>${esc(TAGS[st.lang][e.id])}${j ? `<span class="est">${'★'.repeat(j.est)}${'☆'.repeat(3 - j.est)}</span>` : st.visitas.has(e.id) ? '<span class="ok">✓</span>' : ''}</button>`; }).join('');
}
function ligaLista() { $('pin').querySelectorAll('[data-ir]').forEach((b) => b.addEventListener('click', () => { acorda(); som.clique(); fechaFicha(); const id = b.dataset.ir; if (cena === vila) { trocaCena(sala, [PORTA_SALA[0], PORTA_SALA[1], 'se'], () => setTimeout(() => sala.irPara(id), 200)); } else sala.irPara(id); })); }
function inicio() {
  atual = null; $('caminho').textContent = '~/sede-nexora'; $('painel').style.setProperty('--c', 'var(--cyan)');
  $('pin').innerHTML = `<p class="kick">${L('ficha do dev', 'dev sheet')}</p><h2 class="pin-h">${L('Oi, eu sou o Heitor 👋', "Hi, I'm Heitor 👋")}</h2>
    <p class="txt">${L('Desenvolvedor Full Stack em Aracaju/SE e criador da Nexora Team. Monto sistemas do banco de dados ao app na loja.', 'Full Stack developer in Aracaju, Brazil, and creator of Nexora Team. I build systems from the database to the app in the store.')}</p>
    <p class="txt">${L('Cada estação desta sala é um sistema de verdade. Ande até ela, veja o que faz e jogue o minigame. E repare nos bichos: eles também têm segredos.', 'Each station in this room is a real system. Walk to it, see what it does and play the mini game. And pay attention to the animals: they have secrets too.')}</p>
    <div class="atalhos"><button type="button" class="btn dest" id="aBib">📚 ${L('Tudo sobre a Nexora', 'All about Nexora')}</button><button type="button" class="btn dest" id="aApr">📊 ${L('Apresentação comercial', 'Sales presentation')}</button><button type="button" class="btn" id="aTraj">📜 ${L('Minha trajetória', 'My story')}</button><button type="button" class="btn" id="aVila">${cena === vila ? '🏠 ' + L('Voltar para a sede', 'Back to the HQ') : '🌴 ' + L('Sair para a Vila Nexora', 'Go out to Nexora Village')}</button><button type="button" class="btn" id="aDex">📖 Bugdex${cupomAtivo() ? ' · 🎟️' : ''}</button><button type="button" class="btn" id="aMonte">🧩 ${L('Monte seu sistema', 'Build your system')}</button><button type="button" class="btn" id="aCalc">🧮 ${L('Calcular economia', 'Savings calculator')}</button><button type="button" class="btn" id="aAg">📅 ${L('Agendar conversa', 'Book a call')}</button><button type="button" class="btn" id="aRoupa">👕 ${L('Guarda-roupa', 'Wardrobe')}</button><button type="button" class="btn" id="aA11y">♿ ${L('Acessibilidade', 'Accessibility')}</button><button type="button" class="btn" id="aDemo">🧪 ${L('Demonstrações', 'Demos')}</button><button type="button" class="btn" id="aTrof">🏆 ${L('Conquistas', 'Achievements')} ${st.conq.size}/${CONQ.length}</button><button type="button" class="btn" id="aMov">🛋️ ${L('Catálogo de móveis', 'Furniture catalog')} ${moveisLiberados().length}/${MOVEIS.length}</button><button type="button" class="btn" id="aCart">🖼️ ${L('Meu cartão de resultado', 'My result card')}</button></div>
    ${cartaoCupom()}
    <p class="secao">${L('ir para', 'go to')}</p><div class="irpara">${lista()}</div>
    <p class="secao">${L('prefere ler?', 'rather read?')}</p><div class="acoes"><a class="btn" href="../portfolio/">📁 ${L('Portfólio com telas', 'Portfolio with screens')}</a><a class="btn" href="../">🧊 ${L('Portfólio 3D', '3D portfolio')}</a></div>
    <p class="rodape">${L('Feito por Nexora Team · Heitor Freitas Melo', 'Made by Nexora Team · Heitor Freitas Melo')}</p>`;
  ligaLista(); ligaAtalhos();
}
function cartaoCupom() {
  const c = cupomAtivo(); if (!c) return '';
  return `<div class="cupom mini"><span class="cp-k">${L('seu cupom', 'your coupon')}</span><b class="cp-pct">${c.pct}%</b><span class="cp-txt">${L('em um serviço da Nexora Team · válido até', 'off a Nexora Team service · valid until')} <b>${dataBR(c.ate, st.lang === 'en')}</b></span><code>${c.codigo}</code><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/${WHATS}?text=${encodeURIComponent(msgCupom(c, st.lang === 'en'))}">💬 ${L('Resgatar no WhatsApp', 'Redeem on WhatsApp')}</a></div>`;
}
function ligaAtalhos() {
  const t = $('aTraj'); t && t.addEventListener('click', () => { som.clique(); trajetoria(); });
  const v = $('aVila'); v && v.addEventListener('click', () => { som.clique(); fechaFicha(); if (cena === vila) irSala(); else if (sala.naPorta()) irVila(); else { sala.irPara('porta'); } });
  const d = $('aDex'); d && d.addEventListener('click', () => { som.clique(); bugdex(); });
  const m = $('aMonte'); m && m.addEventListener('click', () => { som.clique(); fechaFicha(); extras.monte(); });
  const dm = $('aDemo'); dm && dm.addEventListener('click', () => { som.clique(); fechaFicha(); extras.demos(); });
  [['aCalc', () => extras.calculadora()], ['aAg', () => extras.agendar()]].forEach(([k, f]) => { const b = $(k); b && b.addEventListener('click', () => { som.clique(); fechaFicha(); f(); }); });
  const ro = $('aRoupa'); ro && ro.addEventListener('click', () => { som.clique(); guardaRoupa(); });
  const ac = $('aA11y'); ac && ac.addEventListener('click', () => { som.clique(); acessibilidade(); });
  const tr = $('aTrof'); tr && tr.addEventListener('click', () => { som.clique(); trofeus(); });
  const bi = $('aBib'); bi && bi.addEventListener('click', () => { som.clique(); fechaFicha(); biblio.abrir('sobre'); });
  const ap = $('aApr'); ap && ap.addEventListener('click', () => { som.clique(); fechaFicha(); abreApresentacao(); });
  const mv = $('aMov'); mv && mv.addEventListener('click', () => { som.clique(); catalogo(); });
  const ca = $('aCart'); ca && ca.addEventListener('click', () => { som.clique(); cartaoResultado(); });
}
function trajetoria(semFala) {
  atual = 'trajetoria'; $('caminho').textContent = '~/sede-nexora/trajetoria'; $('painel').style.setProperty('--c', '#ffd54a'); $('pin').style.setProperty('--c', '#ffd54a');
  $('pin').innerHTML = `<button class="voltar" type="button" id="vInicio">← ${L('início', 'home')}</button>
    <p class="kick">${L('quem é o Heitor', 'who is Heitor')}</p><h2 class="pin-h">📜 ${L('Minha trajetória', 'My story')}</h2>
    <div class="eu"><img class="foto" src="${IMG}heitor.jpg" alt="Heitor Freitas Melo"><p class="txt">${L('Desenvolvedor Full Stack de Aracaju/SE, bacharel em Sistemas de Informação (UNIT) e criador da Nexora Team. Penso no problema da empresa antes do código.', 'Full Stack developer from Aracaju, Brazil, B.Sc. in Information Systems (UNIT) and creator of Nexora Team. I think about the business problem before the code.')}</p></div>
    <ol class="linha">${TRAJETORIA.etapas.map((e) => `<li><span class="ic">${e.ic}</span><div><small>${esc(e.quando[st.lang === 'en' ? 1 : 0])}</small><b>${esc(e[st.lang][0])}</b><p>${esc(e[st.lang][1])}</p></div></li>`).join('')}</ol>
    <div class="acoes"><button class="btn jg" type="button" id="ouvir">💬 ${L('Ouvir o Heitor contar', 'Hear Heitor tell it')}</button><a class="btn" href="../portfolio/#sobre">📁 ${L('Ver no portfólio', 'See in the portfolio')}</a><a class="btn" href="https://www.linkedin.com/in/heitor-freitas-melo-648511229" target="_blank" rel="noopener">💼 LinkedIn</a></div>`;
  $('vInicio').addEventListener('click', inicio); $('ouvir').addEventListener('click', () => { fechaFicha(); contaHistoria(); });
  som.abre(); $('pin').scrollTop = 0;
  if (!semFala) { if (celular()) { fechaFicha(); contaHistoria(); } else { mostraPainel(); contaHistoria(); } }
}
async function contaHistoria() { if (dlg.aberto()) dlg.fechar(); if (cena === sala) { sala.eu.acao = 'acenar'; sala.eu.tAcao = 2; } const r = await dlg.dizer(TRAJETORIA.falas[st.lang].map((txt) => ({ quem: 'Heitor', retrato: RET, txt })), [{ rotulo: L('📋 Ver a linha do tempo', '📋 See the timeline'), valor: 'ver' }, { rotulo: L('💬 Falar com o Heitor', '💬 Talk to Heitor'), valor: 'wa' }, { rotulo: L('✖ Fechar', '✖ Close'), valor: null }]);
  if (r !== undefined) { missao('historia'); conquista('historia'); }
  if (r === 'ver') { trajetoria(true); mostraPainel(); } if (r === 'wa') window.open(`https://wa.me/${WHATS}?text=${encodeURIComponent(L('Olá Heitor! Vi sua trajetória na Sede Nexora e quero conversar.', 'Hi Heitor! I saw your story at Nexora HQ and want to talk.'))}`, '_blank', 'noopener'); }
function bugdex() {
  atual = 'bugdex'; const e = estadoBugs(), c = e.cupom; $('caminho').textContent = '~/sede-nexora/bugdex'; $('painel').style.setProperty('--c', '#ff4d6d'); $('pin').style.setProperty('--c', '#ff4d6d');
  $('pin').innerHTML = `<button class="voltar" type="button" id="vInicio">← ${L('início', 'home')}</button>
    <p class="kick">${L('vila nexora', 'nexora village')}</p><h2 class="pin-h">📖 Bugdex</h2>
    <p class="txt">${L('Ande pelo mato alto da Vila Nexora até um Bug selvagem aparecer. Jogue a Nexobola quando o círculo ficar verde.', 'Walk through the tall grass in Nexora Village until a wild Bug shows up. Throw the Nexoball when the circle turns green.')}</p>
    <ul class="itens"><li><span>🔴</span>${L(`Nexobolas hoje: ${restam()} de ${totalBolas()}`, `Nexoballs today: ${restam()} of ${totalBolas()}`)}</li><li><span>🎟️</span>${L('Pegou um Bug: desconto sorteado de 5% a 10%, válido de 1 a 6 meses', 'Caught a Bug: random 5% to 10% discount, valid 1 to 6 months')}</li><li><span>⏳</span>${L('Um cupom por vez: o próximo só depois que o atual vencer', 'One coupon at a time: the next one only after the current one expires')}</li></ul>
    <p class="secao">${L('missões do Prof. Debug · +1 Nexobola cada', 'Prof. Debug missions · +1 Nexoball each')}</p><ul class="missoes">${listaMissoes()}</ul>
    ${cartaoCupom()}
    <div class="dex">${BUGDEX.map((b) => { const n = e.dex[b.id] || 0; return `<div class="dx ${n ? 'on' : ''}"><canvas width="16" height="12" data-bug="${b.id}"></canvas><b>${n ? esc(b[st.lang][0]) : '???'}</b><small>${'★'.repeat(b.rar)}${n ? ` · x${n}` : ''}</small>${n ? `<p>${esc(b[st.lang][1])}</p><p class="dica">💡 ${esc(b.dica[st.lang === 'en' ? 1 : 0])}</p>` : ''}</div>`; }).join('')}</div>
    <div class="acoes"><button type="button" class="btn" id="aVila">${cena === vila ? '🏠 ' + L('Voltar para a sede', 'Back to the HQ') : '🌴 ' + L('Ir para a Vila Nexora', 'Go to Nexora Village')}</button></div>`;
  $('pin').querySelectorAll('[data-bug]').forEach((cv) => { const g = cv.getContext('2d'); bug(g, 0, 0, cv.dataset.bug, { alpha: e.dex[cv.dataset.bug] ? 1 : 1 }); if (!e.dex[cv.dataset.bug]) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#3a3270'; g.fillRect(0, 0, 16, 12); } });
  $('vInicio').addEventListener('click', inicio); ligaAtalhos(); som.abre(); $('pin').scrollTop = 0; mostraPainel();
}
function abrirEstacao(id, silencioso) {
  const p = ITEM(id); if (!p) return; atual = id;
  const novo = !st.visitas.has(id); st.visitas.add(id); gravar(); hud(); missao('estacao', id); if (st.visitas.size >= 10) conquista('turista');
  $('caminho').textContent = `~/sede-nexora/${id}`; $('painel').style.setProperty('--c', p.cor); $('pin').style.setProperty('--c', p.cor);
  const rec = p.jogo && st.jogos[p.jogo];
  let extra = '';
  if (id === 'escritorio') extra = `<div class="eu"><img class="foto" src="${IMG}heitor.jpg" alt="Heitor Freitas Melo"><p class="txt">${L('Bacharel em Sistemas de Informação (UNIT). Antes da Nexora, dev e infra na TV Atalaia e suporte de redes na NETIZ.', 'B.Sc. in Information Systems (UNIT). Before Nexora, dev and infra at TV Atalaia and network support at NETIZ.')}</p></div>
    <p class="secao">${L('mural de cases', 'case wall')}</p><div class="cases">${CASES.map((k) => `<a href="${k.link}" target="_blank" rel="noopener"><img src="${IMG}${k.img}.jpg" alt="" decoding="async"><div><b>${k.icone} ${esc(k[st.lang][0])}</b><span>${esc(k[st.lang][1])}</span></div></a>`).join('')}</div>
    <div class="acoes"><a class="btn" href="https://github.com/heitorfmelo" target="_blank" rel="noopener">🐙 GitHub</a><a class="btn" href="https://www.linkedin.com/in/heitor-freitas-melo-648511229" target="_blank" rel="noopener">💼 LinkedIn</a><a class="btn" href="https://instagram.com/_heitor77" target="_blank" rel="noopener">📸 Instagram</a></div>`;
  if (id === 'farol') extra = `<label class="lb">${L('seu nome', 'your name')}</label><input class="campo" id="fNome" maxlength="40" autocomplete="name">
    <label class="lb">${L('interesse', 'interested in')}</label><div class="chips" id="fChips">${PREDIOS.filter((x) => x.repo && x.id !== 'gsi').map((x) => `<button type="button" class="chip ${st.visitas.has(x.id) ? 'on' : ''}" data-n="${esc(x[st.lang].prod)}">${x.icone} ${esc(x[st.lang].prod)}</button>`).join('')}<button type="button" class="chip" data-n="${L('sistema sob medida', 'custom system')}">🛠️ ${L('Sob medida', 'Custom')}</button></div>
    <label class="lb">${L('conta um pouco da operação', 'tell me about your operation')}</label><textarea class="campo" id="fMsg" rows="3" maxlength="400"></textarea>
    <div class="acoes"><button class="btn wa" type="button" id="fEnv">💬 ${L('Enviar no WhatsApp', 'Send on WhatsApp')}</button><a class="btn" href="mailto:heitormello260@gmail.com">✉️ E-mail</a></div>`;
  $('pin').innerHTML = `<button class="voltar" type="button" id="vInicio">← ${L('início', 'home')}</button>
    <p class="kick">${esc(p.prod)}</p><h2 class="pin-h">${p.icone} ${esc(p.nome)}</h2><p class="txt">${esc(p.frase)}</p>
    <ul class="itens">${p.itens.map(([i, t]) => `<li><span>${i}</span>${esc(t)}</li>`).join('')}</ul>
    ${p.jogo ? `<button class="btn jg" type="button" id="jogar">🎮 ${L('Jogar', 'Play')}: ${esc(p.jogoNome)}</button>${rec ? `<p class="recorde">${L('seu recorde', 'your best')}: ${rec.pontos} ${'★'.repeat(rec.est)}${'☆'.repeat(3 - rec.est)}</p>` : ''}` : ''}
    ${p.telas && p.telas.length ? `<p class="secao">${L('telas reais', 'real screens')}</p><div class="telas">${p.telas.map((n, i) => `<button type="button" data-tl="${i}"><img src="${IMG}${n}.jpg" alt="${L('Tela', 'Screen')} ${i + 1}" decoding="async"></button>`).join('')}</div>` : ''}
    ${BIB_DE[id] ? `<button class="btn bibl" type="button" id="aBib">📚 ${L('Tudo sobre', 'All about')} ${esc(p.prod || p.nome)}</button>` : ''}
    ${p.repo ? `<div class="acoes"><a class="btn" href="https://github.com/heitorfmelo/${p.repo}" target="_blank" rel="noopener">🐙 ${L('Vitrine no GitHub', 'GitHub showcase')}</a><a class="btn wa" href="https://wa.me/${WHATS}?text=${encodeURIComponent(L(`Olá Heitor! Vi o ${p.prod} na Sede Nexora e quero saber mais.`, `Hi Heitor! I saw ${p.prod} in Nexora HQ and want to know more.`))}" target="_blank" rel="noopener">💬 ${L('Quero isso', 'I want this')}</a></div>` : ''}
    ${extra}
    <p class="secao">${L('ir para', 'go to')}</p><div class="irpara">${lista()}</div>`;
  $('vInicio').addEventListener('click', inicio);
  const j = $('jogar'); j && j.addEventListener('click', () => jogar(p.jogo, id)); const bb = $('aBib'); bb && bb.addEventListener('click', () => { som.clique(); const [ab, pr] = BIB_DE[id]; biblio.abrir(ab, pr); }); conta('estacao:' + id);
  $('pin').querySelectorAll('[data-tl]').forEach((b) => b.addEventListener('click', () => abrirGaleria(p.telas.map((n) => IMG + n + '.jpg'), +b.dataset.tl, p.nome)));
  $('pin').querySelectorAll('.telas img').forEach((im) => { const marca = () => { if (im.naturalHeight > im.naturalWidth) im.parentElement.classList.add('retrato'); }; im.complete ? marca() : im.addEventListener('load', marca); im.addEventListener('error', () => im.parentElement.classList.add('falhou')); });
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
    if (novo && st.visitas.size === ESTACOES.length) setTimeout(() => { som.conquista(); }, 600);
  }
}

// ---------- galeria de telas ----------
let gal = { l: [], i: 0, nome: '' }, soltarGal = null;
function mostraGal() { const im = $('luz').querySelector('img'); im.classList.remove('ok'); im.onload = () => im.classList.add('ok'); im.src = gal.l[gal.i]; $('luzCap').textContent = `${gal.nome} · ${gal.i + 1}/${gal.l.length}`; ['luzAnt', 'luzSeg'].forEach((id) => { $(id).style.display = gal.l.length > 1 ? '' : 'none'; }); }
function abrirGaleria(l, i, nome) { gal = { l, i, nome }; mostraGal(); $('luz').classList.add('on'); som.abre(); if (!soltarGal) soltarGal = focar({ dir: (d) => { if (d === 'esq' || d === 'cima') passaGal(-1); if (d === 'dir' || d === 'baixo') passaGal(1); }, a: () => passaGal(1), b: fechaGal }); }
function passaGal(d) { if (gal.l.length < 2) return; gal.i = (gal.i + d + gal.l.length) % gal.l.length; som.tique(); mostraGal(); }
function fechaGal() { $('luz').classList.remove('on'); if (soltarGal) { soltarGal(); soltarGal = null; } }
$('luzAnt').addEventListener('click', (e) => { e.stopPropagation(); passaGal(-1); });
$('luzSeg').addEventListener('click', (e) => { e.stopPropagation(); passaGal(1); });
{ let x0 = null; $('luz').addEventListener('pointerdown', (e) => { x0 = e.clientX; }); $('luz').addEventListener('pointerup', (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 50) passaGal(e.clientX < x0 ? 1 : -1); x0 = null; }); }

// ---------- minijogos ----------
const jogos = criarJogos($('jogo'), {
  lang: () => st.lang, recorde: (id) => st.jogos[id],
  registrar(id, r) { missao('jogo', id); conta('jogo:' + id); if (id === 'pesca') conquista('pescador'); setTimeout(checaMoveis, 80); if (r.est >= 3) conquista('estrela3'); setTimeout(() => { if (['refeitorio', 'estoque', 'radio', 'gsi', 'agenda', 'studio', 'licencas', 'padaria', 'faculdade'].every((j) => st.jogos[j] && st.jogos[j].est >= 1)) conquista('craque'); }, 50); if (r.est >= 2) missao('estrelas2', id); const a = st.jogos[id]; if (!a || r.pontos > a.pontos) st.jogos[id] = { pontos: r.pontos, est: Math.max(r.est, a ? a.est : 0) }; else a.est = Math.max(a.est, r.est); gravar(); },
});
const cap = criarCaptura($('jogo'), { lang: () => st.lang });
const extras = criarExtras({ lang: () => st.lang, whats: WHATS, cupom: () => cupomAtivo(), aoFechar: () => canvas.focus({ preventScroll: true }), aoConcluir: (t, n) => { conta('extra:' + t); if (t === 'calc') conquista('calculou'); if (t === 'montou') { conquista('arquiteto'); if (Array.isArray(n)) { st.ideal = [...new Set(n)].slice(0, 4); gravar(); } } if (t.startsWith('demo:') && n >= 4) conquista('testador'); } });
// ---------- biblioteca, apresentação comercial e cartão de resultado ----------
const BIB_DE = { estoque: ['produtos', 'estoque'], refeitorio: ['produtos', 'refeitorio'], agenda: ['produtos', 'agenda'], studio: ['produtos', 'studio'], radio: ['produtos', 'radio'], licencas: ['produtos', 'licencas'], gsi: ['producao'], escritorio: ['sobre'], farol: ['contato'] };
const biblio = criarBiblioteca({ lang: () => st.lang, img: IMG, galeria: (l, i, n) => abrirGaleria(l, i, n), aoFechar: () => canvas.focus({ preventScroll: true }), evento: (e) => { conta(e); if (e === 'apresentacao') conquista('leitor'); } });
function abreApresentacao() { if (dlg.aberto()) dlg.fechar(); biblio.apresentacao(); }
function cartaoResultado() {
  const dex = estadoBugs().dex || {}, raros = estadoBugs().raros || {};
  const melhor = Object.entries(st.jogos).sort((a, b) => b[1].pontos - a[1].pontos)[0];
  const vistos = ESTACOES.filter((e) => st.visitas.has(e.id)).length;
  const ideal = st.ideal && st.ideal.length ? st.ideal : (() => { const top = Object.entries(st.jogos).filter(([j]) => ITEM(j) && ITEM(j).prod).sort((a, b) => b[1].pontos - a[1].pontos).slice(0, 2).map(([j]) => ITEM(j).prod); return top; })();
  conta('cartao'); mostrarCartao({ lang: st.lang, bugs: BUGDEX.map((b) => ({ id: b.id, pego: !!dex[b.id], raro: !!raros[b.id] })), conquistas: [st.conq.size, CONQ.length], visitas: [vistos, ESTACOES.length], cupom: cupomAtivo(), ideal, recorde: melhor ? { nome: NOME_JOGO(melhor[0]), pontos: melhor[1].pontos } : null }, { evento: conta, aoFechar: () => canvas.focus({ preventScroll: true }) });
}
// ---------- catálogo de móveis: cada móvel conta a história de um sistema ou case real ----------
const CASO = (i) => (INFO_CASOS()[i] ? [L('Antes: ', 'Before: ') + INFO_CASOS()[i].antes, L('Depois: ', 'After: ') + INFO_CASOS()[i].depois] : ['', '']);
let _casos = null; function INFO_CASOS() { if (!_casos) _casos = biblioInfo().casosL; return _casos; }
const MOVEIS = [
  { id: 'prateleira', ic: '📦', n: ['Prateleira organizada', 'Tidy shelf'], u: [10, 1], ok: () => !!st.jogos.estoque, req: ['jogar o Estoque', 'play Stock'], hist: () => ANTES.estoque[st.lang], bib: ['produtos', 'estoque'] },
  { id: 'bandeja', ic: '🍽️', n: ['Bandeja do refeitório', 'Canteen tray'], u: [4, 1], ok: () => !!st.jogos.refeitorio, req: ['jogar o Refeitório', 'play Canteen'], hist: () => ANTES.refeitorio[st.lang], bib: ['produtos', 'refeitorio'] },
  { id: 'claquete', ic: '🎬', n: ['Claquete do estúdio', 'Studio clapperboard'], u: [5, 1], ok: () => !!st.jogos.agenda, req: ['jogar a Agenda', 'play Schedule'], hist: () => CASO(0), bib: ['cases'] },
  { id: 'radinho', ic: '📻', n: ['Rádio de pilha', 'Transistor radio'], u: [13, 4], ok: () => !!st.jogos.radio, req: ['jogar a Rádio', 'play Radio'], hist: () => ANTES.radio[st.lang], bib: ['produtos', 'radio'] },
  { id: 'cadeira', ic: '💈', n: ['Cadeira de barbeiro', 'Barber chair'], u: [13, 5], ok: () => !!st.jogos.studio, req: ['jogar o Studio', 'play Studio'], hist: () => ANTES.studio[st.lang], bib: ['produtos', 'studio'] },
  { id: 'marmita', ic: '🍱', n: ['Caixa térmica da GSI', 'GSI thermal box'], u: [13, 9], ok: () => !!st.jogos.gsi, req: ['jogar as Entregas GSI', 'play GSI Deliveries'], hist: () => ANTES.gsi[st.lang], bib: ['producao'] },
  { id: 'carimbo', ic: '📝', n: ['Pilha de memorandos', 'Memo pile'], u: [12, 11], ok: () => st.npcs.has('memorando'), req: ['conversar com a Dona Memorando', 'talk to Mrs. Memo'], hist: () => CASO(1), bib: ['cases'] },
  { id: 'chamados', ic: '🖥️', n: ['Monitor de chamados', 'Ticket monitor'], u: [11, 11], ok: () => st.npcs.has('chamado'), req: ['conversar com o Seu Chamado', 'talk to Mr. Ticket'], hist: () => CASO(2), bib: ['cases'] },
  { id: 'diploma', ic: '🎓', n: ['Diploma de SI', 'IS diploma'], u: [10, 11], ok: () => (st.dentro || []).includes('faculdade'), req: ['entrar na Faculdade', 'go into the College'], hist: () => [L('Bacharelado em Sistemas de Informação pela Universidade Tiradentes (UNIT), concluído em 2025.', 'B.Sc. in Information Systems at Universidade Tiradentes (UNIT), completed in 2025.'), L('Antes disso: suporte técnico N1 e N2, redes e coordenação de equipes de campo na NETIZ.', 'Before that: N1 and N2 tech support, networks and field team coordination at NETIZ.')], bib: ['sobre'] },
  { id: 'vara', ic: '🎣', n: ['Vara de pesca', 'Fishing rod'], u: [5, 11], ok: () => !!st.jogos.pesca, req: ['pescar na orla', 'fish on the beach'], hist: () => [L('Todo problema que se repete na rotina pode virar processo.', 'Every recurring problem can become a process.'), L('Cada sistema da Nexora nasceu de um problema assim: planilha, papel ou mensagem solta.', 'Every Nexora system was born from a problem like that: a spreadsheet, paper or scattered messages.')], bib: ['produtos'] },
  { id: 'trofeu', ic: '✨', n: ['Troféu do Bug dourado', 'Golden Bug trophy'], u: [2, 10], ok: () => Object.keys(estadoBugs().raros || {}).length > 0, req: ['capturar o Bug raro do dia', 'catch the rare Bug of the day'], hist: () => [L('Bug raro aparece uma vez por dia, brilhando, em algum canto da Vila.', 'A rare Bug shows up once a day, shining, somewhere in the Village.'), L('Na vida real, bug raro é o mais perigoso: aparece pouco e ninguém sabe reproduzir. Por isso os sistemas Nexora têm milhares de testes automáticos.', 'In real life, rare bugs are the most dangerous: they show up rarely and nobody can reproduce them. That is why Nexora systems have thousands of automated tests.')], bib: ['competencias'] },
  { id: 'cartao', ic: '💳', n: ['Cartão de visita', 'Business card'], u: [2, 3], ok: () => !!st.qr, req: ['chegar pelo QR do cartão do Heitor', "arrive through Heitor's card QR"], hist: () => [L('Este móvel só aparece para quem chegou pelo QR Code do cartão de visita do Heitor.', 'This item only shows up for people who came through the QR Code on Heitor\'s business card.'), L('Se você está aqui, a gente já se conheceu pessoalmente. Que tal continuar a conversa no WhatsApp?', 'If you are here, we have met in person. How about continuing on WhatsApp?')], bib: ['contato'] },
];
function biblioInfo() { return INFO; }
const moveisLiberados = () => MOVEIS.filter((m) => { try { return m.ok(); } catch (e) { return false; } }).map((m) => ({ id: m.id, u: m.u }));
const nomeMovel = (id) => { const m = MOVEIS.find((x) => x.id === id); return m ? `${m.ic} ${m.n[st.lang === 'en' ? 1 : 0]}` : id; };
function checaMoveis() { const l = moveisLiberados(); const novos = l.filter((m) => !st.moveisVistos.includes(m.id)); if (!novos.length) return; novos.forEach((m) => st.moveisVistos.push(m.id)); gravar(); if (l.length >= 6) conquista('decorador');
  novos.forEach((m, i) => setTimeout(() => { const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = `<b>🛋️ ${L('Móvel novo na sede', 'New item at the HQ')}</b><span>${esc(nomeMovel(m.id))}</span><em>${L('Veja no catálogo de móveis', 'See it in the furniture catalog')}</em>`; t.style.marginTop = document.querySelectorAll('.toast').length * 92 + 'px'; document.body.appendChild(t); setTimeout(() => t.classList.add('sai'), 3600); setTimeout(() => t.remove(), 4200); }, 1200 + i * 900)); }
async function verMovel(id) {
  const m = MOVEIS.find((x) => x.id === id); if (!m || dlg.aberto()) return; som.clique();
  const h = m.hist(); const r = await dlg.dizer(h.filter(Boolean).map((txt) => ({ quem: nomeMovel(id), retrato: m.ic, txt })), [{ rotulo: L('📚 Ver o sistema ou case completo', '📚 See the full system or case'), valor: 'bib' }, { rotulo: L('🛋️ Abrir o catálogo', '🛋️ Open the catalog'), valor: 'cat' }, { rotulo: L('✖ Fechar', '✖ Close'), valor: null }]);
  if (r === 'bib') biblio.abrir(m.bib[0], m.bib[1]); if (r === 'cat') catalogo();
}
function catalogo() {
  atual = 'moveis'; $('caminho').textContent = '~/sede-nexora/moveis'; $('painel').style.setProperty('--c', '#ff8a3d'); $('pin').style.setProperty('--c', '#ff8a3d');
  const lib = new Set(moveisLiberados().map((m) => m.id));
  $('pin').innerHTML = `<button class="voltar" type="button" id="vInicio">← ${L('início', 'home')}</button><p class="kick">${L('decoração da sede', 'HQ decoration')}</p><h2 class="pin-h">🛋️ ${L('Catálogo de móveis', 'Furniture catalog')} ${lib.size}/${MOVEIS.length}</h2>
    <p class="txt">${L('Cada móvel aparece na sede quando você libera. E cada um conta a história real de um sistema ou case do Heitor.', 'Each item appears at the HQ when you unlock it. And each one tells the real story of one of Heitor\'s systems or cases.')}</p>
    <div class="trofeus">${MOVEIS.map((m) => `<button type="button" class="tf ${lib.has(m.id) ? 'on' : ''}" data-mv="${m.id}" ${lib.has(m.id) ? '' : 'disabled'}><span>${lib.has(m.id) ? m.ic : '🔒'}</span><b>${esc(m.n[st.lang === 'en' ? 1 : 0])}</b><small>${lib.has(m.id) ? L('toque para ler a história', 'tap to read the story') : L('libera ao ', 'unlocks when you ') + esc(m.req[st.lang === 'en' ? 1 : 0])}</small></button>`).join('')}</div>`;
  $('pin').querySelectorAll('[data-mv]').forEach((b) => b.addEventListener('click', () => verMovel(b.dataset.mv)));
  $('vInicio').addEventListener('click', inicio); som.abre(); $('pin').scrollTop = 0; mostraPainel();
}
// ---------- Bug raro do dia ----------
const hojeK = () => new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
let raroCache = null;
function raroDia() {
  const k = hojeK(); if (st.raro === k) return null; if (raroCache && raroCache.k === k) return raroCache;
  let h = 2166136261; for (const ch of k) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  const cand = []; for (let x = 0; x < vila.W; x++) for (let y = 0; y < vila.H; y++) if (vila.podeTer(x, y)) cand.push([x, y]);
  if (!cand.length) return null; const [x, y] = cand[h % cand.length];
  raroCache = { k, x, y, bug: BUGDEX[(h >>> 9) % BUGDEX.length].id }; return raroCache;
}
async function encontroRaro() {
  if (cap.ativo() || jogos.ativo()) return; const r = raroDia(); if (!r) return;
  if (!restam()) { await dlg.dizer([{ quem: 'Prof. Debug', retrato: '🧑‍🔬', txt: L('Um Bug dourado! Mas suas Nexobolas de hoje acabaram. Ele fica brilhando aqui até a meia-noite: cumpra uma missão e volte!', 'A golden Bug! But your Nexoballs for today are gone. It keeps shining here until midnight: complete a mission and come back!') }]); return; }
  st.raro = hojeK(); gravar(); if (dlg.aberto()) dlg.fechar(); fechaFicha(); conta('raro');
  const res = await cap.encontro({ bug: r.bug, raro: true }); canvas.focus({ preventScroll: true }); hud();
  if (res && res.pegou) { const dex = estadoBugs().dex; conquista('cacador'); conquista('raro'); if (res.pegou === 'telaazul') conquista('lenda'); if (BUGDEX.every((b) => dex[b.id])) conquista('bugdex'); checaMoveis(); }
  if (res && res.cupom && atual === null) inicio();
}
// ---------- missão do cartão de visita (QR Code) ----------
async function missaoCartao() {
  const primeira = !st.qr; st.qr = true; gravar(); conquista('cartao'); conta('qr:cartao'); history.replaceState(null, '', location.pathname);
  await dlg.dizer([{ quem: 'Heitor', retrato: RET, txt: L('Opa! Você veio pelo QR do meu cartão de visita. Que bom te ver aqui na sede!', 'Hey! You came through the QR on my business card. Great to see you at the HQ!') }, ...(primeira ? [{ quem: 'Heitor', retrato: RET, txt: L('De presente: o móvel "Cartão de visita" na sede e a camisa amarela no guarda-roupa.', 'A gift for you: the "Business card" item at the HQ and the yellow shirt in the wardrobe.') }] : []), { quem: 'Heitor', retrato: RET, txt: L('Quer ver tudo o que eu faço de um jeito rápido? Tem a apresentação comercial. Ou anda pela sede e joga.', 'Want a quick look at everything I do? There is the sales presentation. Or walk around and play.') }], [{ rotulo: L('📊 Ver a apresentação', '📊 See the presentation'), valor: 'ap' }, { rotulo: L('🎮 Explorar a sede', '🎮 Explore the HQ'), valor: null }]).then((v) => { if (v === 'ap') abreApresentacao(); });
  checaMoveis(); if (atual === null) inicio();
}
// ---------- trilha sonora conforme o lugar, a hora e a época ----------
function atualizaTrilha() {
  if (!iniciado) return; const noiteV = vila.noite && vila.noite() > 0.6;
  const ev = FESTA.natal ? 'natal' : FESTA.saoJoao ? 'saojoao' : FESTA.carnaval ? 'carnaval' : null;
  trilha(cena === sala ? (ev === 'natal' ? 'natal' : 'sede') : cena === vila ? (ev || (noiteV ? 'noite' : 'vila')) : 'loja');
}
setInterval(() => { if (iniciado) { atualizaTrilha(); checaMoveis(); } }, 15000);
iniciarContagem();
if (!salvo.moveisVistos) { st.moveisVistos = moveisLiberados().map((m) => m.id); gravar(); }
async function jogar(jogo, id) { acorda(); if (dlg.aberto()) dlg.fechar(); fechaFicha(); await jogos.jogar(jogo); if (id && ITEM(id)) abrirEstacao(id, true); canvas.focus({ preventScroll: true }); }

// ---------- controle (cruz + A + B) e diálogos ----------
const dlg = criarDialogo($('dlg'));
ligarPad($('pad')); ligarJoy($('pad').querySelector('[data-joy]'));
const ISO = { cima: [0, -1], baixo: [0, 1], esq: [-1, 0], dir: [1, 0] };
const livreParaAndar = () => iniciado && !trocando && !dlg.aberto() && !jogos.ativo() && !cap.ativo() && !extras.aberto() && !biblio.aberto() && !document.querySelector('.cartao') && !$('luz').classList.contains('on');
// direção desejada: analógico pelo quadrante da tela (o mesmo sentido do desenho) ou teclas
function desejo() {
  const a = joyAng();
  if (a !== null) { const g = (a * 180) / Math.PI; return g < -90 ? [-1, 0] : g < 0 ? [0, -1] : g < 90 ? [1, 0] : [0, 1]; }
  for (const d of ['cima', 'baixo', 'esq', 'dir']) if (segurando(d)) return ISO[d];
  return null;
}
requestAnimationFrame(function dirige() { if (livreParaAndar()) { const d = desejo(); if (d && cena.quaseParado()) cena.mover(...d); } requestAnimationFrame(dirige); });
focar({
  dir: () => { if (!iniciado) return; acorda(); if (dlg.aberto() || !livreParaAndar()) return; const d = desejo(); if (d && cena.quaseParado()) cena.mover(...d); },
  largou: () => { cena.parar(); },
  a: () => {
    if (!iniciado) return entrar(); acorda(); if (!livreParaAndar()) return;
    if (cena === vila) { vila.interagir(); return; }
    if (cena === inter) { inter.interagir(); return; }
    if (sala.naPorta()) return irVila();
    const n = sala.noPonto(); if (n) { sala.usar(n.id); conversaEstacao(n.id); return; } const b = sala.bichoPerto(); if (b) sala.clicaBicho(b);
  },
  b: () => { $('luz').classList.remove('on'); if ($('painel').classList.contains('aberto')) fechaFicha(); },
});
// retrato do Heitor em pixel para a caixa de diálogo
const RET = (() => { const c = document.createElement('canvas'); c.width = 16; c.height = 15; const g = c.getContext('2d'); heitor(g, 8, 29, { dir: 'se' }); return `<img class="pxr" src="${c.toDataURL()}" alt="">`; })();
function falaBicho(id, txt) { const NB = { gato: ['🐱', 'Pipoca'], cachorro: ['🐶', 'Caramelo'], papagaio: ['🦜', 'Louro'], aquario: ['🐠', L('Aquário', 'Aquarium')], cafe: ['☕', L('Café', 'Coffee')] }; const [r, n] = NB[id] || ['✨', id]; dlg.dizer([{ quem: n, retrato: r, txt }]); }
async function antesDepois(id) {
  const [a, d] = ANTES[id][st.lang]; sala.antes(id); som.erro();
  await dlg.dizer([{ quem: 'Heitor', retrato: RET, txt: a }]); sala.antes(null); som.conquista(); sala.eu.acao = 'acenar'; sala.eu.tAcao = 1.5;
  const r = await dlg.dizer([{ quem: 'Heitor', retrato: RET, txt: d }], [{ rotulo: L('🔁 Ver de novo', '🔁 See again'), valor: 'de' }, { rotulo: L('✖ Fechar', '✖ Close'), valor: null }]);
  if (r === 'de') antesDepois(id);
}
async function conversaEstacao(id) {
  if (jogos.ativo()) return; if (dlg.aberto()) dlg.fechar();
  const p = ITEM(id), c = CONV_EST[id] && CONV_EST[id][st.lang];
  if (!c) {
    const f = FALAS[id] ? FALAS[id][st.lang === 'en' ? 1 : 0] : [p.frase];
    const ops = id === 'farol' ? [{ rotulo: L('📊 Ver a apresentação comercial', '📊 See the sales presentation'), valor: 'apres' }, { rotulo: L('🧩 Monte seu sistema', '🧩 Build your system'), valor: 'monte' }, { rotulo: L('🧮 Calcular o custo do trabalho manual', '🧮 Calculate the cost of manual work'), valor: 'calc' }, { rotulo: L('📅 Agendar uma conversa', '📅 Book a call'), valor: 'agenda' }, { rotulo: '💬 WhatsApp', valor: 'wa' }, { rotulo: L('📋 Ver contatos', '📋 See contacts'), valor: 'det' }, { rotulo: L('✖ Sair', '✖ Leave'), valor: null }]
      : [{ rotulo: `🎮 ${L('Jogar', 'Play')}: ${p.jogoNome}`, valor: 'jogar' }, { rotulo: L('✖ Sair', '✖ Leave'), valor: null }];
    const r = await dlg.dizer(f.map((txt) => ({ quem: 'Heitor', retrato: RET, txt })), ops);
    if (r === 'apres') abreApresentacao(); if (r === 'monte') extras.monte(); if (r === 'calc') extras.calculadora(); if (r === 'agenda') extras.agendar();
    if (r === 'jogar') jogar(p.jogo, id); else if (r === 'wa') window.open(`https://wa.me/${WHATS}?text=${encodeURIComponent(L('Olá Heitor! Passei pela Sede Nexora e quero conversar sobre um projeto.', 'Hi Heitor! I visited Nexora HQ and want to talk about a project.'))}`, '_blank', 'noopener'); else if (r === 'det') mostraPainel();
    return;
  }
  const temDemo = ['estoque', 'refeitorio', 'agenda', 'studio'].includes(id);
  const opsE = [...c.ops, ...(EXPLICA[id] ? [{ r: L('👵 Explica fácil, pra minha mãe', '👵 Explain it simply, for my mom'), f: EXPLICA[id][st.lang].map((t) => '@' + t) }] : [])];
  const finais = [{ rotulo: `🎮 ${L('Jogar', 'Play')}: ${p.jogoNome}`, valor: 'jogar' }, ...(temDemo ? [{ rotulo: L('🧪 Testar a demonstração', '🧪 Try the demo'), valor: 'demo' }] : []), { rotulo: id === 'escritorio' ? L('🏆 Ver os cases', '🏆 See the cases') : L('📋 Ver telas reais', '📋 See real screens'), valor: 'det' }, { rotulo: L('✖ Sair', '✖ Leave'), valor: null }];
  const abreE = sorteiaSemRepetir('est:' + id, [c.abre, ...((EST_ABRE_ALT[id] && EST_ABRE_ALT[id][st.lang]) || [])]);
  if (ANTES[id]) finais.splice(1, 0, { rotulo: L('🔁 Ver o antes e depois', '🔁 See before and after'), valor: 'antes' });
  if (BIB_DE[id]) finais.splice(finais.length - 1, 0, { rotulo: L('📚 Ver tudo sobre isso', '📚 See everything about it'), valor: 'bib' });
  const r = await arvore({ quem: 'Heitor', retrato: RET, abre: abreE.map((t) => '@' + t), ops: opsE, finais });
  if (r === 'antes') return antesDepois(id);
  if (r === 'jogar') jogar(p.jogo, id); else if (r === 'det') mostraPainel(); else if (r === 'demo') extras.demos(id); else if (r === 'bib') { const [ab, pr] = BIB_DE[id]; biblio.abrir(ab, pr); }
}
const celular = () => matchMedia('(max-width:900px)').matches;
function abreFicha() { $('painel').classList.add('aberto'); }
function fechaFicha() { $('painel').classList.remove('aberto'); canvas.focus({ preventScroll: true }); }
$('btFicha').addEventListener('click', () => { som.clique(); $('painel').classList.toggle('aberto'); });
$('fechaFicha').addEventListener('click', fechaFicha);
function mostraPainel() {
  if (celular()) abreFicha();
  else { $('painel').classList.remove('pisca'); void $('painel').offsetWidth; $('painel').classList.add('pisca'); }
}
$('btSom').addEventListener('click', () => { acorda(); st.som = !estaLigado(); setLigado(st.som); $('btSom').textContent = st.som ? '🔊' : '🔇'; gravar(); if (st.som && clima) tocaChuva(); });
$('btSom').textContent = st.som ? '🔊' : '🔇';
$('btLang').addEventListener('click', () => { st.lang = st.lang === 'pt' ? 'en' : 'pt'; gravar(); textos(); som.clique(); });
$('luzX').addEventListener('click', fechaGal);
$('luz').addEventListener('click', (e) => { if (e.target.id === 'luz') fechaGal(); });

// ---------- início ----------
let iniciado = false;
$('ibtn').addEventListener('click', entrar);
function entrar() {
  if (iniciado) return; iniciado = true; acorda(); $('intro').classList.add('fora'); canvas.focus({ preventScroll: true });
  if (clima) tocaChuva();
  sala.eu.acao = 'acenar'; sala.eu.tAcao = 2.2; som.abre(); atualizaTrilha();
  if (params.get('missao') === 'cartao') { setTimeout(missaoCartao, 900); return; }
  const h = location.hash.slice(1); if (ITEM(h)) { setTimeout(() => sala.irPara(h), 500); return; }
  if (h === 'vila') { setTimeout(irVila, 400); return; } if (h === 'trajetoria') { setTimeout(() => trajetoria(), 500); return; }
  const T = TUTORIAL[st.lang], toque = matchMedia('(pointer:coarse)').matches;
  setTimeout(async () => {
    if (st.tut) { await dlg.dizer([{ quem: 'Louro', retrato: '🦜', txt: T.volta }, ...(st.vila ? [] : [{ quem: 'Louro', retrato: '🦜', txt: T.vila }])]); return; }
    await dlg.dizer([{ quem: 'Louro', retrato: '🦜', txt: T.louro1 }, { quem: 'Heitor', retrato: RET, txt: T.heitor1 }, { quem: 'Heitor', retrato: RET, txt: toque ? T.cel : T.pc }, { quem: 'Louro', retrato: '🦜', txt: T.louro2 }, { quem: 'Louro', retrato: '🦜', txt: T.vila }]);
    st.tut = true; gravar();
  }, 700);
}
async function iniciar() {
  textos();
  let p = 0; const bar = $('ibar'), msgs = L('carregando a sede…|acordando o Caramelo…|enchendo o aquário…|ligando os servidores…|pronto!', 'loading the HQ…|waking up Caramelo…|filling the aquarium…|booting the servers…|ready!').split('|');
  const iv = setInterval(() => { p = Math.min(4, p + 1); bar.style.width = (p + 1) * 20 + '%'; $('iload').textContent = msgs[p]; if (p === 4) { clearInterval(iv); $('ibtn').classList.remove('esconde'); $('ibtn').focus(); } }, 320);
  try { await document.fonts.load('8px "Pixelify Sans"'); await document.fonts.load('20px "VT323"'); } catch (e) {}
  await atualizaClima().catch(() => {});
  if (params.has('auto')) setTimeout(entrar, 1700);
}
aplicaVisual(); aplicaA11y();
iniciar();
if (params.has('dev')) window.sede = { antesDepois, guardaRoupa, acessibilidade, jogar: (j) => jogos.jogar(j), sala, vila, inter, irInterior, extras, trofeus, encontro, cena: () => cena, irVila, irSala, falaNpc, biblio, abreApresentacao, cartaoResultado, catalogo, encontroRaro, raroDia, missaoCartao, st };
