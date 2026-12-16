// Sede Nexora · clima real de Aracaju (Open-Meteo, sem chave)
// © Nexora Team · Heitor Freitas Melo
import { ARACAJU } from './dados.js';

// hora local de Aracaju (UTC-3, sem horário de verão)
export function horaAracaju() {
  const d = new Date(Date.now() - 3 * 3600e3);
  return d.getUTCHours() + d.getUTCMinutes() / 60;
}

// estado do clima normalizado: nuvens 0..1, chuva 0..1, neblina 0..1, trovoada, noite
export function interpretar(codigo, nuvens = null, chuvaMm = 0, hora = horaAracaju()) {
  const c = codigo ?? 0;
  const e = { codigo: c, nuvens: 0.1, chuva: 0, neblina: 0, trovoada: false, hora };
  if (c === 1) e.nuvens = 0.3; else if (c === 2) e.nuvens = 0.55; else if (c === 3) e.nuvens = 0.9;
  if (c === 45 || c === 48) { e.nuvens = 0.8; e.neblina = 0.8; }
  if (c >= 51 && c <= 57) { e.nuvens = 0.85; e.chuva = 0.25; }
  if (c >= 61 && c <= 67) { e.nuvens = 0.95; e.chuva = c >= 65 ? 1 : c >= 63 ? 0.65 : 0.4; }
  if (c >= 80 && c <= 82) { e.nuvens = 0.9; e.chuva = c === 82 ? 1 : c === 81 ? 0.7 : 0.45; }
  if (c >= 95) { e.nuvens = 1; e.chuva = 0.9; e.trovoada = true; }
  if (nuvens !== null) e.nuvens = Math.max(e.nuvens * 0.5, nuvens / 100);
  if (chuvaMm > 0 && e.chuva === 0) e.chuva = Math.min(1, 0.2 + chuvaMm / 4);
  return e;
}

export const CENARIOS = {
  sol: () => interpretar(0, 10, 0, 11),
  nublado: () => interpretar(3, 95, 0, 15),
  chuva: () => interpretar(63, 100, 2, 16),
  trovoada: () => interpretar(95, 100, 6, 18.6),
  noite: () => interpretar(1, 25, 0, 21.5),
  'por-do-sol': () => interpretar(2, 45, 0, 17.6),
  neve: () => { const e = interpretar(3, 85, 0, 10); e.neve = 1; e.codigo = 71; return e; },
};
// época de festas: Natal de 1º/12 a 6/1 e virada de 26/12 a 6/1 (ou forçado por ?festa=natal|ano)
// Páscoa (algoritmo de Meeus) para achar o Carnaval de cada ano
function pascoa(a) { const b = Math.floor(a / 100), c = a % 100, d = (19 * (a % 19) + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - (c % 4)) % 7, f = Math.floor((a % 19 + 11 * d + 22 * e) / 451), m = Math.floor((d + e - 7 * f + 114) / 31), dia = ((d + e - 7 * f + 114) % 31) + 1; return Date.UTC(a, m - 1, dia); }
export function festas(forcado) {
  const d = new Date(Date.now() - 3 * 3600e3), m = d.getUTCMonth() + 1, dia = d.getUTCDate(), a = d.getUTCFullYear();
  const hoje = Date.UTC(a, m - 1, dia), DIA = 864e5;
  const terca = pascoa(a) - 47 * DIA; // terça de Carnaval
  const sextaBF = (() => { const p = new Date(Date.UTC(a, 10, 1)); const primeiraQui = 1 + ((4 - p.getUTCDay() + 7) % 7); return Date.UTC(a, 10, primeiraQui + 21 + 1); })();
  const nao = forcado === 'nao';
  const natal = !nao && (forcado === 'natal' || forcado === 'ano' || (!forcado && (m === 12 || (m === 1 && dia <= 6))));
  const ano = !nao && (forcado === 'ano' || (!forcado && ((m === 12 && dia >= 26) || (m === 1 && dia <= 6))));
  const virada = forcado === 'ano' || (!forcado && ((m === 12 && dia === 31) || (m === 1 && dia === 1)));
  const saoJoao = !nao && (forcado === 'saojoao' || (!forcado && m === 6));
  const carnaval = !nao && (forcado === 'carnaval' || (!forcado && hoje >= terca - 5 * DIA && hoje <= terca + DIA));
  const black = !nao && (forcado === 'black' || (!forcado && hoje >= sextaBF - 4 * DIA && hoje <= sextaBF + 3 * DIA));
  const evento = natal ? (ano ? 'ano' : 'natal') : saoJoao ? 'saojoao' : carnaval ? 'carnaval' : black ? 'black' : null;
  return { natal, ano, virada, novoAno: m === 12 ? a + 1 : a, saoJoao, carnaval, black, evento };
}

export function rotulo(codigo) {
  const ks = [95, 80, 71, 65, 63, 61, 51, 45, 3, 2, 1, 0];
  return ks.find((k) => codigo >= k) ?? 0;
}

export async function climaAoVivo() {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${ARACAJU.lat}&longitude=${ARACAJU.lon}&current=temperature_2m,weather_code,cloud_cover,precipitation,is_day,wind_speed_10m&timezone=America%2FMaceio`;
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 5000);
  try {
    const r = await fetch(url, { signal: ctl.signal }); const j = await r.json(); const c = j.current;
    const e = interpretar(c.weather_code, c.cloud_cover, c.precipitation);
    e.temp = Math.round(c.temperature_2m); e.vento = c.wind_speed_10m; e.aoVivo = true;
    return e;
  } catch (err) {
    const e = interpretar(1, 30, 0); e.aoVivo = false; return e;
  } finally { clearTimeout(t); }
}
