// Sede Nexora · etiquetas em HTML por cima do canvas: texto nítido em qualquer tela, mesmo estilo pixel
// Quando duas etiquetas se encostam, a de trás sobe um pouco para as duas ficarem legíveis.
// © Nexora Team · Heitor Freitas Melo
export function criarCamada(canvas) {
  const camada = document.createElement('div'); camada.className = 'rotulos'; canvas.parentElement.appendChild(camada);
  const pool = [], largura = new Map();
  return function render(lista) {
    const k = canvas.clientWidth / canvas.width || 1, tam = Math.max(10, Math.min(16, Math.round(6.6 * k))), alt = tam + 7;
    const caixas = [];
    lista.map((r, i) => ({ r, i })).sort((a, b) => b.r.y - a.r.y).forEach(({ r, i }) => {
      let el = pool[i]; if (!el) { el = document.createElement('span'); el.className = 'rot'; camada.appendChild(el); pool[i] = el; }
      if (el.dataset.t !== r.txt) { el.textContent = r.txt; el.dataset.t = r.txt; }
      el.style.fontSize = tam + 'px'; el.style.display = 'block';
      const chave = r.txt + '|' + tam; let w = largura.get(chave); if (!w) { w = el.offsetWidth || r.txt.length * tam * 0.6; largura.set(chave, w); }
      let x = Math.round(r.x * k), y = Math.round(r.y * k);
      for (let tent = 0; tent < 4; tent++) { const bate = caixas.find((c) => Math.abs(c.x - x) < (c.w + w) / 2 + 2 && Math.abs(c.y - y) < alt); if (!bate) break; y = bate.y - alt - 1; }
      caixas.push({ x, y, w });
      el.style.color = r.cor; el.style.background = r.fundo; el.style.boxShadow = r.borda ? `inset 0 -2px 0 ${r.borda},0 2px 0 rgba(0,0,0,.35)` : '0 2px 0 rgba(0,0,0,.35)';
      el.style.transform = `translate(${x}px,${y}px) translateX(-50%)`;
    });
    for (let i = lista.length; i < pool.length; i++) pool[i].style.display = 'none';
  };
}
