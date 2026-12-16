// Sede Nexora · encontro com Bug selvagem: mira, Nexobola, sacudidas e cupom de desconto
// © Nexora Team · Heitor Freitas Melo
import { som } from './som.js';
import { focar } from './controle.js';
import { heitor, bug, bugTam } from './pixel.js';
import { BUGDEX, WHATS } from './dados.js';

const GW = 320, GH = 200, CHAVE = 'sedeNexora.bugs.v1', BASE = 3;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hoje = () => new Date().toLocaleDateString('sv-SE');
const rnd = (a, b) => a + Math.random() * (b - a);

// estado guardado neste aparelho: tentativas do dia, cupom e Bugdex
export function estadoBugs() {
  let e; try { e = JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (x) { e = {}; }
  if (e.dia !== hoje()) { e.dia = hoje(); e.usadas = 0; e.mis = null; }
  if (!e.mis) e.mis = { ids: sorteiaMissoes(e.dia), prog: {}, feitas: [] };
  e.dex = e.dex || {}; if (e.cupom && e.cupom.ate < Date.now()) { e.vencidos = (e.vencidos || 0) + 1; e.cupom = null; }
  return e;
}
const salva = (e) => { try { localStorage.setItem(CHAVE, JSON.stringify(e)); } catch (x) {} };
const total = (e) => BASE + e.mis.feitas.length;
export const totalBolas = () => total(estadoBugs());
export const restam = () => { const e = estadoBugs(); return Math.max(0, total(e) - e.usadas); };
// ---------- missões diárias do Prof. Debug: cada uma cumprida vale +1 Nexobola ----------
export const MISSOES = [
  { id: 'falar3', ev: 'npc', meta: 3, pt: 'Converse com 3 moradores da Vila', en: 'Talk to 3 villagers' },
  { id: 'estrela2', ev: 'estrelas2', meta: 1, pt: 'Faça 2 estrelas ou mais em um minijogo', en: 'Score 2 stars or more in a mini game' },
  { id: 'estacoes4', ev: 'estacao', meta: 4, pt: 'Visite 4 estações da sede', en: 'Visit 4 HQ stations' },
  { id: 'segredo', ev: 'segredo', meta: 1, pt: 'Descubra o segredo de um bicho da sede', en: 'Find an animal secret at the HQ' },
  { id: 'historia', ev: 'historia', meta: 1, pt: 'Ouça a trajetória do Heitor até o fim', en: "Hear Heitor's story to the end" },
  { id: 'placas', ev: 'placa', meta: 2, pt: 'Leia as 2 placas da Vila', en: 'Read the 2 Village signs' },
  { id: 'piada', ev: 'piada', meta: 1, pt: 'Peça um "Mito ou verdade?" a um morador', en: 'Ask a villager for "Myth or truth?"' },
  { id: 'jogar3', ev: 'jogo', meta: 3, pt: 'Jogue 3 minijogos diferentes', en: 'Play 3 different mini games' },
];
function sorteiaMissoes(dia) { let h = 0; for (const c of dia) h = (h * 31 + c.charCodeAt(0)) >>> 0; const l = MISSOES.map((m) => m.id); const r = []; while (r.length < 3) { h = (h * 1103515245 + 12345) >>> 0; const i = h % l.length; r.push(l.splice(i, 1)[0]); } return r; }
export function missoesHoje(lang) { const e = estadoBugs(); return e.mis.ids.map((id) => { const m = MISSOES.find((x) => x.id === id), p = (e.mis.prog[id] || []).length; return { id, txt: m[lang] || m.pt, prog: Math.min(p, m.meta), meta: m.meta, feita: e.mis.feitas.includes(id) }; }); }
export function evento(ev, chave = '1', lang = 'pt') {
  const e = estadoBugs(), novas = [];
  e.mis.ids.forEach((id) => { const m = MISSOES.find((x) => x.id === id); if (m.ev !== ev || e.mis.feitas.includes(id)) return; const l = e.mis.prog[id] || (e.mis.prog[id] = []); if (!l.includes(chave)) l.push(chave); if (l.length >= m.meta) { e.mis.feitas.push(id); novas.push(m[lang] || m.pt); } });
  if (novas.length || ev) salva(e); return novas;
}
export const cupomAtivo = () => estadoBugs().cupom || null;
export const dataBR = (t, en) => new Date(t).toLocaleDateString(en ? 'en-GB' : 'pt-BR');
export function msgCupom(c, en) {
  return en ? `Hi Heitor! I caught a Bug in Nexora Village and won coupon ${c.codigo}: ${c.pct}% off a Nexora Team service, valid until ${dataBR(c.ate, true)}.`
    : `Olá Heitor! Capturei um Bug na Vila Nexora e ganhei o cupom ${c.codigo}: ${c.pct}% de desconto em um serviço da Nexora Team, válido até ${dataBR(c.ate)}.`;
}
function sorteiaCupom() {
  const pct = 5 + Math.floor(Math.random() * 6), meses = 1 + Math.floor(Math.random() * 6);
  const d = new Date(), ate = new Date(d); ate.setMonth(ate.getMonth() + meses); ate.setHours(23, 59, 59, 0);
  const ymd = d.toLocaleDateString('sv-SE').slice(2).replace(/-/g, ''), al = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const cod = Array.from({ length: 4 }, () => al[(Math.random() * al.length) | 0]).join('');
  return { pct, meses, ate: ate.getTime(), emitido: d.getTime(), codigo: `NX-${pct}P${meses}M-${ymd}-${cod}` };
}
function sorteiaBug() { const tot = BUGDEX.reduce((a, b) => a + b.peso, 0); let r = Math.random() * tot; for (const b of BUGDEX) { r -= b.peso; if (r <= 0) return b; } return BUGDEX[0]; }

export function criarCaptura(raiz, ctx) {
  const L = (pt, en) => (ctx.lang() === 'en' ? en : pt);
  let ativo = false;
  // sprite do Heitor de costas, ampliado
  const costas = (() => { const c = document.createElement('canvas'); c.width = 20; c.height = 32; const g = c.getContext('2d'); heitor(g, 10, 31, { dir: 'nw' }); return c; })();

  function encontro(op = {}) {
    return new Promise((resolve) => {
      ativo = true; const B = op.bug ? (BUGDEX.find((b) => b.id === op.bug) || sorteiaBug()) : sorteiaBug(), raro = !!op.raro, nome = (raro ? L('✨ ', '✨ ') : '') + B[ctx.lang()][0] + (raro ? L(' dourado', ' (golden)') : ''), [bw, bh] = bugTam(B.id);
      raiz.classList.add('on');
      raiz.innerHTML = `<div class="jcard bat" role="dialog" aria-modal="true" aria-label="${L('Encontro com Bug selvagem', 'Wild Bug encounter')}">
        <header class="jtop"><b>${raro ? '✨ ' + L('Bug raro do dia', 'Rare Bug of the day') : '🌿 ' + L('Mato alto', 'Tall grass')}</b><span class="jhud" id="bhud"></span><button class="jx" id="bx" type="button" aria-label="${L('Fugir', 'Run')}">✕</button></header>
        <div class="jtela"><canvas id="bc" width="${GW}" height="${GH}"></canvas></div>
        <div class="dlg-box bat-box"><p class="dlg-txt" id="btx"></p><div class="bat-menu" id="bmenu"></div></div></div>`;
      const cv = raiz.querySelector('#bc'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
      const s = { t: 0, fase: 'entra', anel: 1, bola: null, sac: 0, bugA: 1, bugEsc: 4, msg: '', fuga: false, flash: 0, parts: [] };
      const BX = 228, BY = 70;
      const hud = () => { const e = estadoBugs(); raiz.querySelector('#bhud').innerHTML = `<span>🔴 ${Math.max(0, total(e) - e.usadas)}/${total(e)}</span>`; };
      const txt = (t) => { raiz.querySelector('#btx').innerHTML = t; };
      let opcoes = [], sel = 0;
      function menu(ops) {
        opcoes = ops; sel = 0; const m = raiz.querySelector('#bmenu');
        m.innerHTML = ops.map((o, i) => `<button type="button" data-i="${i}" class="${i === 0 ? 'on' : ''}" ${o.off ? 'disabled' : ''}>${o.rotulo}</button>`).join('');
        m.querySelectorAll('button').forEach((b) => { b.addEventListener('click', (e) => { e.stopPropagation(); escolhe(+b.dataset.i); }); });
      }
      const marca = () => raiz.querySelectorAll('#bmenu button').forEach((b, i) => b.classList.toggle('on', i === sel));
      function escolhe(i) { const o = opcoes[i]; if (!o || o.off) return; som.clique(); opcoes = []; raiz.querySelector('#bmenu').innerHTML = ''; o.f(); }
      function principal() {
        s.fase = 'menu'; hud(); const r = restam();
        txt(r ? L(`O que fazer? Você tem <b>${r}</b> Nexobola${r > 1 ? 's' : ''} hoje.`, `What now? You have <b>${r}</b> Nexoball${r > 1 ? 's' : ''} today.`) : L('Suas Nexobolas de hoje acabaram. Cumpra as missões do Prof. Debug para ganhar mais, ou volte amanhã! 🌙', 'Your Nexoballs for today are gone. Complete Prof. Debug missions for more, or come back tomorrow! 🌙'));
        menu([{ rotulo: `🔴 ${L('Jogar Nexobola', 'Throw Nexoball')}`, off: !r, f: mira }, { rotulo: `🏃 ${L('Fugir', 'Run')}`, f: () => sair(null) }]);
      }
      function mira() {
        s.fase = 'mira'; s.anel = 1; s.tMira = 0;
        txt(L('Aperte <b>Ⓐ</b> ou <b>toque na tela</b> quando o círculo ficar <b style="color:#16a34a">VERDE</b> e pequeno!', 'Press <b>Ⓐ</b> or <b>tap the screen</b> when the circle turns <b style="color:#16a34a">GREEN</b> and small!'));
      }
      function joga() {
        if (s.fase !== 'mira') return;
        const e = estadoBugs(); if (e.usadas >= total(e)) return principal(); e.usadas++; salva(e); hud();
        const a = s.anel, mult = a < 0.3 ? 1.35 : a < 0.6 ? 1 : 0.6; s.qual = a < 0.3 ? L('Excelente!', 'Excellent!') : a < 0.6 ? L('Boa!', 'Nice!') : L('Ok…', 'Ok…');
        s.pega = Math.random() < Math.min(0.92, Math.max(0.1, B.base * mult)); s.nSac = s.pega ? 3 : Math.floor(Math.random() * 3);
        s.fase = 'voa'; s.bola = { t: 0 }; som.whoosh(); txt(`${s.qual} ${L('Lá vai a Nexobola!', 'There goes the Nexoball!')}`);
      }
      function resultado() {
        if (s.pega) {
          som.conquista(); s.fase = 'pegou'; for (let k = 0; k < 30; k++) s.parts.push({ x: BX, y: BY + 30, vx: rnd(-90, 90), vy: rnd(-140, -30), v: 1.2, c: ['#ffd54a', '#5fd3ff', '#22e58a', '#ff6bd6'][k % 4] });
          const e = estadoBugs(); e.dex[B.id] = (e.dex[B.id] || 0) + 1; if (raro) { e.raros = e.raros || {}; e.raros[B.id] = (e.raros[B.id] || 0) + 1; }
          let premio = null; if (!e.cupom) { premio = sorteiaCupom(); e.cupom = premio; } salva(e);
          txt(L(`Pegou! <b>${esc(nome)}</b> foi para o seu Bugdex. ✨`, `Gotcha! <b>${esc(nome)}</b> went into your Bugdex. ✨`) + `<br><small>💡 ${esc(B.dica[ctx.lang() === 'en' ? 1 : 0])}</small>`);
          menu([{ rotulo: premio ? `🎟️ ${L('Ver meu prêmio', 'See my prize')}` : `👉 ${L('Continuar', 'Continue')}`, f: () => (premio ? mostraCupom(premio, true) : jaTem(e.cupom)) }]);
        } else {
          som.erro(); s.fase = 'escapou'; s.bugA = 1; s.bugEsc = 4; s.flash = 0.5; s.fuga = Math.random() < 0.35;
          txt(s.fuga ? L(`Ah não! O <b>${esc(nome)}</b> escapou e fugiu pro mato.`, `Oh no! <b>${esc(nome)}</b> broke free and ran into the grass.`) : L(`Quase! O <b>${esc(nome)}</b> escapou da Nexobola.`, `So close! <b>${esc(nome)}</b> broke out of the Nexoball.`));
          if (s.fuga) { s.fase = 'fugiu'; menu([{ rotulo: `👉 ${L('Continuar', 'Continue')}`, f: () => sair(null) }]); } else setTimeout(principal, 1300);
        }
      }
      function jaTem(c) {
        txt(L(`Você já tem um cupom ativo de <b>${c.pct}%</b> até <b>${dataBR(c.ate)}</b>. Um cupom novo só depois dessa data. O Bug ficou no seu Bugdex!`, `You already have an active <b>${c.pct}%</b> coupon until <b>${dataBR(c.ate, true)}</b>. A new coupon only after that date. The Bug stays in your Bugdex!`));
        menu([{ rotulo: `🎟️ ${L('Ver meu cupom', 'See my coupon')}`, f: () => mostraCupom(c, false) }, { rotulo: `👉 ${L('Voltar para a vila', 'Back to the village')}`, f: () => sair({ pegou: B.id }) }]);
      }
      function mostraCupom(c, novo) {
        s.fase = 'cupom'; txt(novo ? L('🎉 Você ganhou um cupom!', '🎉 You won a coupon!') : L('Seu cupom ativo:', 'Your active coupon:'));
        raiz.querySelector('.jtela').insertAdjacentHTML('beforeend', `<div class="cupom"><span class="cp-k">${L('cupom Nexora Team', 'Nexora Team coupon')}</span><b class="cp-pct">${c.pct}%</b><span class="cp-txt">${L('de desconto em um serviço', 'off a service')}<br>${L('válido até', 'valid until')} <b>${dataBR(c.ate, ctx.lang() === 'en')}</b> · ${c.meses} ${L(c.meses > 1 ? 'meses' : 'mês', c.meses > 1 ? 'months' : 'month')}</span><code>${c.codigo}</code></div>`);
        menu([{ rotulo: `💬 ${L('Resgatar no WhatsApp', 'Redeem on WhatsApp')}`, f: () => { window.open(`https://wa.me/${WHATS}?text=${encodeURIComponent(msgCupom(c, ctx.lang() === 'en'))}`, '_blank', 'noopener'); sair({ pegou: B.id, cupom: c }); } }, { rotulo: `👉 ${L('Guardar e voltar', 'Keep it and go back')}`, f: () => sair({ pegou: B.id, cupom: c }) }]);
      }
      // laço de desenho
      let ult = performance.now(), raf = 0, vivo = true;
      function fundo() {
        const gr = g.createLinearGradient(0, 0, 0, GH); gr.addColorStop(0, '#8fd3ff'); gr.addColorStop(0.55, '#c9f0ff'); gr.addColorStop(0.56, '#58b85c'); gr.addColorStop(1, '#3f9a48'); g.fillStyle = gr; g.fillRect(0, 0, GW, GH);
        g.fillStyle = '#2b8fd1'; g.fillRect(0, 104, GW, 6); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect((s.t * 20) % GW, 106, 10, 1);
        g.fillStyle = '#ffffff'; [[30, 24], [200, 14], [120, 36]].forEach(([x, y], i) => { const xx = (x + s.t * (4 + i)) % (GW + 60) - 30; g.fillRect(xx, y, 30, 6); g.fillRect(xx + 6, y - 4, 16, 4); });
        g.fillStyle = '#7fc96a'; g.beginPath(); g.ellipse(BX, BY + 46, 52, 12, 0, 0, 7); g.fill(); g.fillStyle = '#6ab35a'; g.beginPath(); g.ellipse(BX, BY + 46, 40, 8, 0, 0, 7); g.fill();
        g.fillStyle = '#7fc96a'; g.beginPath(); g.ellipse(84, 178, 64, 14, 0, 0, 7); g.fill();
        for (let i = 0; i < 14; i++) { const x = i * 24 + 4, b = Math.sin(s.t * 2 + i) * 1.5; g.fillStyle = i % 2 ? '#2f8f3e' : '#3fb24e'; g.fillRect(x, GH - 14 + b, 3, 14); g.fillRect(x + 6, GH - 10 - b, 3, 10); }
      }
      function texto(t, x, y, tam, cor) { g.font = `${tam}px "Pixelify Sans"`; g.letterSpacing = '0.2px'; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillText(t, x + 1, y + 1); g.fillStyle = cor; g.fillText(t, x, y); }
      function nexobola(x, y, r) { g.fillStyle = '#1b1424'; g.beginPath(); g.arc(x, y, r + 1, 0, 7); g.fill(); g.fillStyle = '#e2453a'; g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.fill(); g.fillStyle = '#f4f2ff'; g.beginPath(); g.arc(x, y, r, 0, Math.PI); g.fill(); g.fillStyle = '#1b1424'; g.fillRect(x - r, y - 1, r * 2, 2); g.fillStyle = '#5fd3ff'; g.beginPath(); g.arc(x, y, Math.max(1.5, r * 0.35), 0, 7); g.fill(); }
      function loop(t) {
        if (!vivo) return; const dt = Math.min(0.05, (t - ult) / 1000); ult = t; s.t += dt;
        if (s.fase === 'entra') { s.bugEsc = Math.min(4, s.bugEsc); if (s.t > 0.9) { txt(L(`Um <b>${esc(nome)}</b> selvagem apareceu! ${'★'.repeat(B.rar)}`, `A wild <b>${esc(nome)}</b> appeared! ${'★'.repeat(B.rar)}`) + `<br><small>${esc(B[ctx.lang()][1])}</small>`); principal(); } }
        if (s.fase === 'mira') { s.tMira += dt; s.anel = 0.5 + 0.5 * Math.cos(s.tMira * 4.2); }
        if (s.fase === 'voa') { s.bola.t += dt / 0.65; if (s.bola.t >= 1) { s.fase = 'suga'; s.tS = 0; s.flash = 0.6; som.foto(); } }
        if (s.fase === 'suga') { s.tS += dt; s.bugA = Math.max(0, 1 - s.tS * 2.5); s.bugEsc = 4 * s.bugA; if (s.tS > 0.6) { s.fase = 'sacode'; s.sac = 0; s.tS = 0; } }
        if (s.fase === 'sacode') { s.tS += dt; if (s.tS > 0.75) { s.tS = 0; s.sac++; if (s.sac <= s.nSac) som.tique(); if (s.sac > s.nSac || s.sac >= 3) resultado(); } }
        if (s.flash > 0) s.flash -= dt;
        g.setTransform(1, 0, 0, 1, 0, 0); fundo();
        // Bug
        const bob = Math.round(Math.sin(s.t * 3) * 2);
        if (raro && s.bugA > 0) { const gr = g.createRadialGradient(BX, BY + 24, 2, BX, BY + 24, 46); gr.addColorStop(0, `rgba(255,213,74,${0.55 * s.bugA})`); gr.addColorStop(1, 'rgba(255,213,74,0)'); g.fillStyle = gr; g.fillRect(BX - 46, BY - 22, 92, 92); }
        if (s.bugA > 0 && s.fase !== 'pegou' && s.fase !== 'cupom') bug(g, BX - (bw * s.bugEsc) / 2, BY + 44 - bh * s.bugEsc + bob, B.id, { esc: Math.max(1, Math.round(s.bugEsc)), alpha: s.bugA });
        if (raro && s.bugA > 0 && s.fase !== 'pegou' && s.fase !== 'cupom') { for (let k = 0; k < 8; k++) { const an = s.t * 2 + k * 0.785, r = 26 + Math.sin(s.t * 5 + k) * 5; g.fillStyle = k % 2 ? '#fff3b0' : '#ffd54a'; g.fillRect(Math.round(BX + Math.cos(an) * r), Math.round(BY + 20 + Math.sin(an) * r * 0.6), 2, 2); } }
        if (s.fase === 'entra') { g.fillStyle = `rgba(255,255,255,${Math.max(0, 1 - s.t * 1.4)})`; g.fillRect(0, 0, GW, GH); }
        // anel de mira
        if (s.fase === 'mira') { const r = 10 + s.anel * 40, c = s.anel < 0.3 ? '#22e58a' : s.anel < 0.6 ? '#ffd54a' : '#ffffff'; g.strokeStyle = '#1b1424'; g.lineWidth = 5; g.beginPath(); g.arc(BX, BY + 24, r, 0, 7); g.stroke(); g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.arc(BX, BY + 24, r, 0, 7); g.stroke();
          g.strokeStyle = 'rgba(34,229,138,.55)'; g.lineWidth = 1; g.beginPath(); g.arc(BX, BY + 24, 10 + 0.3 * 40, 0, 7); g.stroke(); texto(s.anel < 0.3 ? L('AGORA!', 'NOW!') : '', BX, BY - 34, 12, '#22e58a'); }
        // Heitor de costas
        g.drawImage(costas, 40, 104, 60, 96);
        // bola voando / parada
        if (s.fase === 'voa') { const k = s.bola.t, x = 96 + (BX - 96) * k, y = 140 + (BY + 30 - 140) * k - Math.sin(k * Math.PI) * 70; nexobola(x, y, 7); }
        if (['suga', 'sacode', 'escapou', 'pegou', 'cupom', 'fugiu'].includes(s.fase) && !(s.fase === 'escapou' || s.fase === 'fugiu')) { const ang = s.fase === 'sacode' && s.tS < 0.3 && s.sac < s.nSac ? Math.sin(s.tS * 40) * 0.5 : 0; g.save(); g.translate(BX, BY + 38); g.rotate(ang); nexobola(0, 0, 8); g.restore(); if (s.fase === 'pegou' || s.fase === 'cupom') { for (let i = 0; i < 3; i++) texto('★', BX - 16 + i * 16, BY + 6 - Math.abs(Math.sin(s.t * 4 + i)) * 6, 12, '#ffd54a'); } }
        if (s.fase === 'sacode') for (let i = 0; i < 3; i++) { g.fillStyle = i < s.sac ? '#ffd54a' : 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(BX - 14 + i * 14, BY + 62, 3, 0, 7); g.fill(); }
        if (s.flash > 0) { g.fillStyle = `rgba(255,255,255,${s.flash})`; g.fillRect(0, 0, GW, GH); }
        s.parts.forEach((p) => { p.v -= dt; p.vy += 200 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), 3, 3); }); s.parts = s.parts.filter((p) => p.v > 0);
        // nome e raridade
        g.fillStyle = 'rgba(255,254,246,.95)'; g.fillRect(8, 8, 132, 26); g.fillStyle = '#1b1424'; g.fillRect(8, 32, 132, 2);
        g.font = '10px "Pixelify Sans"'; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillStyle = '#1b1424'; g.fillText(nome, 14, 11); g.fillStyle = '#c28a00'; g.fillText('★'.repeat(B.rar) + '☆'.repeat(3 - B.rar), 14, 22);
        raf = requestAnimationFrame(loop);
      }
      raf = requestAnimationFrame(loop); som.aviso(); hud();
      cv.addEventListener('pointerdown', (e) => { e.preventDefault(); if (s.fase === 'mira') joga(); });
      const solta = focar({
        dir: (d) => { if (!opcoes.length) return; if (d === 'cima' || d === 'esq') sel = (sel + opcoes.length - 1) % opcoes.length; else sel = (sel + 1) % opcoes.length; marca(); som.tique(); },
        a: () => { if (s.fase === 'mira') return joga(); if (opcoes.length) escolhe(sel); },
        b: () => { if (['menu', 'fugiu', 'cupom'].includes(s.fase)) sair(s.fase === 'cupom' ? { pegou: B.id } : null); },
      });
      raiz.querySelector('#bx').addEventListener('click', () => { if (!['voa', 'suga', 'sacode'].includes(s.fase)) sair(s.fase === 'pegou' || s.fase === 'cupom' ? { pegou: B.id } : null); });
      function sair(r) { if (!vivo) return; vivo = false; cancelAnimationFrame(raf); solta(); raiz.classList.remove('on'); raiz.innerHTML = ''; ativo = false; resolve(r); }
    });
  }
  return { encontro, ativo: () => ativo };
}
