// Sede Nexora · contagem anônima de uso (painel só do Heitor)
// Usa o GoatCounter: gratuito, sem cookies e sem guardar IP ou dados pessoais. Fica desligado até CONTA ter o nome da conta.
// © Nexora Team · Heitor Freitas Melo
export const CONTA = ''; // ex.: 'nexora' para https://nexora.goatcounter.com
const ligado = () => !!CONTA && !/^(localhost|127\.)/.test(location.hostname) && navigator.doNotTrack !== '1';
let fila = [];
export function iniciarContagem() {
  if (!ligado()) return;
  window.goatcounter = { no_onload: false, allow_local: false };
  const s = document.createElement('script'); s.async = true; s.src = '//gc.zgo.at/count.js'; s.dataset.goatcounter = `https://${CONTA}.goatcounter.com/count`;
  s.onload = () => { const f = fila; fila = []; f.forEach(conta); }; document.head.appendChild(s);
}
// eventos: só o nome da ação (ex.: "estacao:estoque", "whatsapp:biblioteca"), nunca o que a pessoa digitou
export function conta(nome) {
  if (!ligado()) return; const ev = String(nome).slice(0, 60).replace(/[^\w:\-.]/g, '');
  if (!window.goatcounter || !window.goatcounter.count) { if (fila.length < 30) fila.push(ev); return; }
  try { window.goatcounter.count({ path: 'sede/' + ev, title: ev, event: true }); } catch (e) {}
}
