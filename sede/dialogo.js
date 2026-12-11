// Sede Nexora · caixa de diálogo estilo RPG: texto digitando, ▼ para continuar e menu com cursor ▶
// © Nexora Team · Heitor Freitas Melo
import { focar } from './controle.js';
import { som } from './som.js';

export function criarDialogo(caixa) {
  let ativo = null;
  // falas: [{ quem, retrato, txt }], opcoes: [{ rotulo, valor }]
  function dizer(falas, opcoes = null) {
    if (ativo) ativo.encerrar(null);
    return new Promise((resolve) => {
      let i = 0, n = 0, timer = 0, menu = false, sel = 0, vivo = true;
      const soltar = focar({ a: avanca, b: () => (menu ? escolhe(opcoes.length - 1) : pula()), dir: (d) => { if (!menu) return; if (d === 'cima') mover(-1); if (d === 'baixo') mover(1); } });
      caixa.classList.add('on');
      function desenha() {
        const f = falas[i]; const txt = f.txt.slice(0, n), fim = n >= f.txt.length, ultimo = i === falas.length - 1;
        caixa.innerHTML = `<div class="dlg-box">${f.retrato ? `<span class="dlg-ret">${f.retrato}</span>` : ''}<div class="dlg-txt">${f.quem ? `<b>${f.quem}</b>` : ''}<p>${txt}<i class="${fim && !(ultimo && opcoes) ? 'on' : ''}">▼</i></p></div></div>
          ${menu ? `<div class="dlg-menu" role="menu">${opcoes.map((o, k) => `<button type="button" role="menuitem" data-k="${k}" class="${k === sel ? 'sel' : ''}">${o.rotulo}</button>`).join('')}</div>` : ''}`;
        caixa.querySelector('.dlg-box').onclick = avanca;
        caixa.querySelectorAll('[data-k]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); escolhe(+b.dataset.k); }; b.onpointerenter = () => { sel = +b.dataset.k; marca(); }; });
      }
      function marca() { caixa.querySelectorAll('[data-k]').forEach((b) => b.classList.toggle('sel', +b.dataset.k === sel)); }
      function digita() {
        clearInterval(timer); n = 0; desenha();
        timer = setInterval(() => { n += 1; if (n % 3 === 0) som.tique(); if (n >= falas[i].txt.length) { n = falas[i].txt.length; clearInterval(timer); if (i === falas.length - 1 && opcoes) { menu = true; } } desenha(); }, 22);
      }
      function avanca() {
        if (!vivo) return;
        if (n < falas[i].txt.length) { n = falas[i].txt.length; clearInterval(timer); if (i === falas.length - 1 && opcoes) menu = true; desenha(); return; }
        if (menu) return escolhe(sel);
        if (i < falas.length - 1) { i++; som.clique(); digita(); return; }
        encerrar(null);
      }
      function pula() { if (!opcoes) encerrar(null); else { n = falas[i].txt.length; i = falas.length - 1; n = falas[i].txt.length; clearInterval(timer); menu = true; desenha(); } }
      function mover(d) { sel = (sel + d + opcoes.length) % opcoes.length; som.tique(); marca(); }
      function escolhe(k) { som.clique(); encerrar(opcoes[k].valor); }
      function encerrar(v) { if (!vivo) return; vivo = false; clearInterval(timer); soltar(); caixa.classList.remove('on'); caixa.innerHTML = ''; ativo = null; resolve(v); }
      ativo = { encerrar };
      digita();
    });
  }
  return { dizer, aberto: () => !!ativo, fechar: () => ativo && ativo.encerrar(undefined) };
}
