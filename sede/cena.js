// Sede Nexora · o mundo 3D (Three.js)
// © Nexora Team · Heitor Freitas Melo
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const R_SALA = 13, R_PARADA = 9.4, R_ANDAR = 10.2, R_CENTRO = 2.6;
const C = (h) => new THREE.Color(h);

// ---------- utilidades ----------
const mats = new Map();
function mat(cor, o = {}) {
  const k = cor + JSON.stringify(o);
  if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: cor, roughness: o.r ?? 0.7, metalness: o.m ?? 0.1, emissive: o.e ?? 0x000000, emissiveIntensity: o.ei ?? 1, transparent: o.t ?? false, opacity: o.op ?? 1 }));
  return mats.get(k);
}
function neon(cor, int = 2.2) { return new THREE.MeshStandardMaterial({ color: 0x000000, emissive: cor, emissiveIntensity: int, roughness: 0.4 }); }
function caixa(w, h, d, m, x = 0, y = 0, z = 0, pai) {
  const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); g.position.set(x, y + h / 2, z);
  g.castShadow = true; g.receiveShadow = true; if (pai) pai.add(g); return g;
}
function cil(rt, rb, h, m, x = 0, y = 0, z = 0, pai, seg = 16) {
  const g = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); g.position.set(x, y + h / 2, z);
  g.castShadow = true; g.receiveShadow = true; if (pai) pai.add(g); return g;
}
function texCanvas(w, h, desenha) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  t.redesenha = (...a) => { desenha(c.getContext('2d'), w, h, ...a); t.needsUpdate = true; };
  t.redesenha(); return t;
}
function tela(w, h, tex, int = 1.4) {
  const m = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: int, roughness: 0.3 });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
}
const ease = (t) => 1 - Math.pow(1 - t, 3);

// ---------- o mundo ----------
export function criarCena(canvas, salas, opcoes) {
  const qualidade = { alta: !opcoes.baixa };
  let renderer;
  renderer = new THREE.WebGLRenderer({ canvas, antialias: qualidade.alta, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, qualidade.alta ? 1.6 : 1.25));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.25;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x090620, 75, 170);

  // câmera isométrica
  const cam = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 300);
  cam.position.set(22, 30, 22);
  const controls = new OrbitControls(cam, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.08; controls.enablePan = false;
  controls.minPolarAngle = 0.55; controls.maxPolarAngle = 1.12;
  controls.minZoom = 0.6; controls.maxZoom = 2.4; controls.zoomSpeed = 0.8; controls.rotateSpeed = 0.55;
  controls.target.set(0, 1, 0); controls.update();
  let base = 22;

  // céu (degradê) e estrelas
  const ceuU = { topo: { value: C('#120a35') }, baixo: { value: C('#05030f') } };
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(140, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: ceuU,
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 topo;uniform vec3 baixo;varying vec3 p;void main(){gl_FragColor=vec4(mix(baixo,topo,smoothstep(-.2,.8,p.y)),1.);}',
  }));
  scene.add(ceu);
  const ePos = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(110); v.y = Math.abs(v.y) * 0.9 + 5; ePos.set([v.x, v.y, v.z], i * 3); }
  const eGeo = new THREE.BufferGeometry(); eGeo.setAttribute('position', new THREE.BufferAttribute(ePos, 3));
  const estrelas = new THREE.Points(eGeo, new THREE.PointsMaterial({ color: 0xbfc8ff, size: 0.35, transparent: true, opacity: 0.8, fog: false }));
  scene.add(estrelas);

  // luzes
  const hemi = new THREE.HemisphereLight(0x9d93ff, 0x1a1238, 1.1); scene.add(hemi);
  scene.add(new THREE.AmbientLight(0x6a5acd, 0.45));
  const sol = new THREE.DirectionalLight(0xffffff, 1.6);
  sol.position.set(18, 30, 10); sol.castShadow = true;
  sol.shadow.mapSize.set(qualidade.alta ? 2048 : 1024, qualidade.alta ? 2048 : 1024);
  Object.assign(sol.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 80 });
  sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.03; sol.shadow.radius = 4;
  scene.add(sol);
  const luzCentro = new THREE.PointLight(0x6f7dff, 30, 18, 1.6); luzCentro.position.set(0, 4, 0); scene.add(luzCentro);

  // piso da sede
  const texPiso = texCanvas(1024, 1024, (g, w, h) => {
    const rg = g.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w / 2);
    rg.addColorStop(0, '#1a1342'); rg.addColorStop(0.55, '#0e0a26'); rg.addColorStop(1, '#09061a');
    g.fillStyle = rg; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(140,120,255,.10)'; g.lineWidth = 1.5;
    for (let i = 0; i <= w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
    g.strokeStyle = 'rgba(63,195,255,.22)'; g.lineWidth = 3;
    [170, 300].forEach((r) => { g.beginPath(); g.arc(w / 2, h / 2, r, 0, Math.PI * 2); g.stroke(); });
  });
  const piso = new THREE.Mesh(new THREE.CylinderGeometry(18, 18.6, 1.4, 96), [mat('#0b0820', { r: 0.6, m: 0.3 }), new THREE.MeshStandardMaterial({ map: texPiso, roughness: 0.55, metalness: 0.25 }), mat('#07051a')]);
  piso.position.y = -0.7; piso.receiveShadow = true; scene.add(piso);
  const borda = new THREE.Mesh(new THREE.TorusGeometry(18.05, 0.06, 8, 160), neon(0x3fc3ff, 3)); borda.rotation.x = Math.PI / 2; scene.add(borda);
  const borda2 = new THREE.Mesh(new THREE.TorusGeometry(18.6, 0.05, 8, 160), neon(0x8a6cff, 2.4)); borda2.rotation.x = Math.PI / 2; borda2.position.y = -1.4; scene.add(borda2);
  // anel interno
  const anel = new THREE.Mesh(new THREE.RingGeometry(R_PARADA - 0.04, R_PARADA + 0.04, 128), new THREE.MeshBasicMaterial({ color: 0x3fc3ff, transparent: true, opacity: 0.25 }));
  anel.rotation.x = -Math.PI / 2; anel.position.y = 0.012; scene.add(anel);

  // grade infinita embaixo
  const gradeInf = new THREE.GridHelper(260, 130, 0x2a1f6a, 0x15103a); gradeInf.position.y = -6; gradeInf.material.transparent = true; gradeInf.material.opacity = 0.5; scene.add(gradeInf);

  const anim = [];
  const tick = (f) => anim.push(f);

  // ---------- centro: logo Nexora em 3D ----------
  const centro = new THREE.Group(); scene.add(centro);
  cil(2.2, 2.5, 0.5, mat('#141038', { r: 0.4, m: 0.6 }), 0, 0, 0, centro, 48);
  const topoPed = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.04, 8, 64), neon(0x3fc3ff, 2.2)); topoPed.rotation.x = Math.PI / 2; topoPed.position.y = 0.52; centro.add(topoPed);
  const holo = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.0, 5, 48, 1, true), new THREE.MeshBasicMaterial({ color: 0x5f8bff, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false }));
  holo.position.y = 3; centro.add(holo);
  const logoG = new THREE.Group(); logoG.position.y = 3.3; centro.add(logoG);
  fetch('logo3d.json').then((r) => r.json()).then((formas) => {
    const shapes = formas.map((f) => new THREE.Shape(f.o.map(([x, y]) => new THREE.Vector2(x, y))));
    const geo = new THREE.ExtrudeGeometry(shapes, { depth: 0.32, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.04, bevelSegments: 3, curveSegments: 6 });
    geo.center();
    const pos = geo.attributes.position, cores = new Float32Array(pos.count * 3), a = C('#3fc3ff'), b = C('#8a6cff'), t = new THREE.Color();
    for (let i = 0; i < pos.count; i++) { t.copy(a).lerp(b, THREE.MathUtils.clamp((pos.getX(i) + 2) / 4, 0, 1)); cores.set([t.r, t.g, t.b], i * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(cores, 3));
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0x4a50ff, emissiveIntensity: 0.55, roughness: 0.25, metalness: 0.5 }));
    m.scale.setScalar(0.95); m.castShadow = true; logoG.add(m);
  }).catch(() => {});
  const aneis = [];
  [[2.3, 0x3fc3ff], [2.8, 0x8a6cff]].forEach(([r, c], i) => {
    const a = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 6, 96), neon(c, 2.5)); a.position.y = 3.3; a.rotation.x = Math.PI / 2 + (i ? 0.35 : -0.25); centro.add(a); aneis.push(a);
  });
  // partículas subindo no holograma
  const pN = 120, pPos = new Float32Array(pN * 3), pVel = [];
  for (let i = 0; i < pN; i++) { const a = Math.random() * 6.28, r = Math.random() * 1.7; pPos.set([Math.cos(a) * r, Math.random() * 5 + 0.6, Math.sin(a) * r], i * 3); pVel.push(0.4 + Math.random() * 0.8); }
  const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const part = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0x8fb4ff, size: 0.09, transparent: true, opacity: 0.85, depthWrite: false })); centro.add(part);
  tick((dt, t) => {
    logoG.rotation.y = Math.atan2(cam.position.x - controls.target.x, cam.position.z - controls.target.z) + Math.sin(t * 0.6) * 0.55; logoG.position.y = 3.3 + Math.sin(t * 1.2) * 0.18;
    aneis[0].rotation.z = t * 0.6; aneis[1].rotation.z = -t * 0.4;
    const p = pGeo.attributes.position;
    for (let i = 0; i < pN; i++) { let y = p.getY(i) + pVel[i] * dt; if (y > 5.8) y = 0.6; p.setY(i, y); }
    p.needsUpdate = true;
  });

  // ---------- salas ----------
  const estacoes = {};
  const alvoClique = [];
  salas.forEach((s, i) => {
    const ang = THREE.MathUtils.degToRad(45 + i * (360 / salas.length));
    const dir = new THREE.Vector3(Math.sin(ang), 0, Math.cos(ang));
    const g = new THREE.Group(); g.position.copy(dir).multiplyScalar(R_SALA); g.lookAt(0, 0, 0); scene.add(g);
    const cor = C(s.cor);
    // piso da sala
    const pad = new THREE.Mesh(new THREE.BoxGeometry(7, 0.12, 5.6), mat('#221a52', { r: 0.55, m: 0.25 })); pad.position.y = 0.06; pad.receiveShadow = true; g.add(pad);
    const contorno = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(7, 0.12, 5.6)), new THREE.LineBasicMaterial({ color: cor, transparent: true, opacity: 0.9 }));
    contorno.position.y = 0.06; g.add(contorno);
    // parede do fundo com faixa neon
    const parede = caixa(7, 3.2, 0.25, new THREE.MeshStandardMaterial({ color: '#16113a', roughness: 0.8, transparent: true }), 0, 0.12, -2.68, g);
    const faixa = new THREE.Mesh(new THREE.BoxGeometry(7, 0.07, 0.08), neon(cor, 2.4)); faixa.position.set(0, 3.32, -2.52); g.add(faixa);
    faixa.material.transparent = true;
    // caminho brilhante do centro até a sala
    const comp = R_PARADA - R_CENTRO;
    const trilha = new THREE.Mesh(new THREE.PlaneGeometry(0.18, comp), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.18, depthWrite: false }));
    trilha.rotation.x = -Math.PI / 2; trilha.position.copy(dir).multiplyScalar(R_CENTRO + comp / 2); trilha.position.y = 0.02; trilha.rotation.z = ang; scene.add(trilha);
    // pulso que corre na trilha
    const pulso = new THREE.Mesh(new THREE.CircleGeometry(0.22, 20), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0, depthWrite: false }));
    pulso.rotation.x = -Math.PI / 2; pulso.position.y = 0.03; scene.add(pulso);
    // alvo invisível para clique
    const hit = new THREE.Mesh(new THREE.BoxGeometry(7.4, 4.5, 6), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 2.2; hit.userData.sala = s.id; g.add(hit); alvoClique.push(hit);
    // luz de status (licença)
    const status = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), neon(0x22ff88, 3)); status.position.set(3.25, 2.9, -2.5); g.add(status);
    const parada = dir.clone().multiplyScalar(R_PARADA);
    if (qualidade.alta) { const pl = new THREE.PointLight(cor, 9, 8, 1.5); pl.position.set(0, 2.8, -0.2); g.add(pl); }
    else { const pl = new THREE.PointLight(cor, 6, 7, 1.5); pl.position.set(0, 2.8, -0.2); if (i % 2 === 0) g.add(pl); }
    const props = new THREE.Group(); g.add(props);
    const e = { id: s.id, g, props, parede, faixa, cor, dir, ang, parada, trilha, pulso, status, topo: dir.clone().multiplyScalar(R_SALA - 3.1).setY(0.25), api: {} };
    estacoes[s.id] = e;
    (MOVEIS[s.id] || (() => {}))(props, e, tick, cor);
  });

  const camDir = new THREE.Vector3();
  tick((dt) => {
    camDir.set(cam.position.x - controls.target.x, 0, cam.position.z - controls.target.z).normalize();
    for (const id in estacoes) {
      const e = estacoes[id], frente = e.dir.dot(camDir) > 0.2;
      const alvo = frente ? 0.1 : 1, m = e.parede.material;
      m.opacity += (alvo - m.opacity) * Math.min(1, dt * 6); m.depthWrite = m.opacity > 0.9; e.parede.castShadow = !frente;
      e.faixa.material.opacity = m.opacity;
    }
  });
  tick((dt, t) => {
    for (const id in estacoes) {
      const e = estacoes[id];
      if (e.pulsoOn) { const f = (t * 0.55) % 1, r = R_CENTRO + f * (R_PARADA - R_CENTRO); e.pulso.position.set(e.dir.x * r, 0.03, e.dir.z * r); e.pulso.material.opacity = 0.95 * (1 - f * 0.6); }
      else e.pulso.material.opacity = 0;
    }
  });

  // ---------- o personagem (Heitor) ----------
  const heroi = new THREE.Group(); scene.add(heroi);
  const pele = mat('#c98b62', { r: 0.8 }), camisa = mat('#2a3590', { r: 0.8 }), calca = mat('#3a3f5c', { r: 0.9 }), tenis = mat('#f2f2f7', { r: 0.6 }), cabelo = mat('#1b120c', { r: 0.9 });
  const corpo = new THREE.Group(); heroi.add(corpo);
  const pernaE = new THREE.Group(), pernaD = new THREE.Group(); pernaE.position.set(-0.17, 0.82, 0); pernaD.position.set(0.17, 0.82, 0);
  [pernaE, pernaD].forEach((p) => { caixa(0.24, 0.78, 0.26, calca, 0, -0.78, 0, p); caixa(0.27, 0.13, 0.38, tenis, 0, -0.82, 0.05, p); corpo.add(p); });
  const tronco = caixa(0.66, 0.78, 0.38, camisa, 0, 0.8, 0, corpo);
  const logoPeito = new THREE.Mesh(new THREE.CircleGeometry(0.08, 16), neon(0x3fc3ff, 3)); logoPeito.position.set(0.14, 1.35, 0.195); corpo.add(logoPeito);
  const bracoE = new THREE.Group(), bracoD = new THREE.Group(); bracoE.position.set(-0.43, 1.52, 0); bracoD.position.set(0.43, 1.52, 0);
  [bracoE, bracoD].forEach((b) => { caixa(0.18, 0.36, 0.22, camisa, 0, -0.36, 0, b); caixa(0.16, 0.36, 0.18, pele, 0, -0.72, 0, b); corpo.add(b); });
  cil(0.1, 0.12, 0.12, pele, 0, 1.58, 0, corpo, 10);
  const cabeca = new THREE.Group(); cabeca.position.y = 1.95; corpo.add(cabeca);
  caixa(0.5, 0.52, 0.46, pele, 0, -0.26, 0, cabeca);
  caixa(0.54, 0.2, 0.5, cabelo, 0, 0.14, -0.01, cabeca); caixa(0.54, 0.3, 0.12, cabelo, 0, -0.06, -0.22, cabeca);
  caixa(0.08, 0.08, 0.02, mat('#0b0b12'), -0.11, -0.04, 0.23, cabeca); caixa(0.08, 0.08, 0.02, mat('#0b0b12'), 0.11, -0.04, 0.23, cabeca);
  const sombra = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.55, 32), new THREE.MeshBasicMaterial({ color: 0x3fc3ff, transparent: true, opacity: 0.55 }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.02; heroi.add(sombra);
  heroi.position.set(0, 0, 5.2); heroi.rotation.y = Math.PI * 0.25;

  // marcador de destino
  const marca = new THREE.Mesh(new THREE.RingGeometry(0.25, 0.36, 28), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }));
  marca.rotation.x = -Math.PI / 2; marca.position.y = 0.03; scene.add(marca);

  // ---------- confete ----------
  const cfN = 260, cfPos = new Float32Array(cfN * 3), cfCor = new Float32Array(cfN * 3), cfVel = [];
  const cfGeo = new THREE.BufferGeometry(); cfGeo.setAttribute('position', new THREE.BufferAttribute(cfPos, 3)); cfGeo.setAttribute('color', new THREE.BufferAttribute(cfCor, 3));
  const confete = new THREE.Points(cfGeo, new THREE.PointsMaterial({ size: 0.22, vertexColors: true, transparent: true, opacity: 0 })); scene.add(confete);
  let cfT = -1;
  tick((dt) => {
    if (cfT < 0) return; cfT += dt;
    const p = cfGeo.attributes.position;
    for (let i = 0; i < cfN; i++) { const v = cfVel[i]; v.y -= 9 * dt; p.setXYZ(i, p.getX(i) + v.x * dt, Math.max(0.05, p.getY(i) + v.y * dt), p.getZ(i) + v.z * dt); }
    p.needsUpdate = true; confete.material.opacity = Math.max(0, 1 - Math.max(0, cfT - 2.5));
    if (cfT > 3.6) cfT = -1;
  });

  // ---------- pós-processamento ----------
  let composer = null, bloom = null;
  function montaComposer() {
    if (!qualidade.alta) { composer = null; return; }
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, cam));
    bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.75, 0.55, 0.78); composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }
  montaComposer();

  // ---------- dia e noite (horário de Aracaju, UTC-3) ----------
  function ceuDeAgora() {
    const d = new Date(Date.now() - 3 * 3600e3); const h = d.getUTCHours() + d.getUTCMinutes() / 60;
    const dia = h >= 6 && h < 18; const lus = dia ? Math.sin(((h - 6) / 12) * Math.PI) : 0;
    ceuU.topo.value.set(dia ? '#2a3d8f' : '#120a35').lerp(C('#3d5fc4'), lus * 0.5);
    ceuU.baixo.value.set(dia ? '#151036' : '#05030f');
    scene.fog.color.set(dia ? '#151036' : '#090620');
    sol.color.set(dia ? '#fff1dc' : '#9fb0ff'); sol.intensity = dia ? 1.5 + lus * 0.9 : 0.75;
    hemi.intensity = dia ? 1.35 : 0.95; estrelas.material.opacity = dia ? 0.15 : 0.85;
    const ang = dia ? ((h - 6) / 12) * Math.PI : 1.2;
    sol.position.set(Math.cos(ang) * 26, 14 + Math.sin(ang) * 20, 12);
    if (bloom) bloom.strength = dia ? 0.55 : 0.85;
    return { dia, hora: `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}` };
  }

  // ---------- tamanho ----------
  function redimensiona() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    const asp = w / h; base = asp < 1 ? Math.max(22, 21 / asp) : 26;
    cam.left = -base * asp / 2; cam.right = base * asp / 2; cam.top = base / 2; cam.bottom = -base / 2; cam.updateProjectionMatrix();
    renderer.setSize(w, h, false); if (composer) { composer.setSize(w, h); bloom && bloom.setSize(w / 2, h / 2); }
  }
  new ResizeObserver(redimensiona).observe(canvas); redimensiona();

  // ---------- movimento ----------
  const mov = { alvo: null, sala: null, vel: 5.2, teclas: { up: 0, down: 0, left: 0, right: 0 }, andando: false, fase: 0, tPasso: 0, acao: 0 };
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  function limita(v) {
    const r = Math.hypot(v.x, v.z);
    if (r > R_ANDAR) { v.x *= R_ANDAR / r; v.z *= R_ANDAR / r; }
    if (r < R_CENTRO) { const k = R_CENTRO / Math.max(r, 0.001); v.x *= k; v.z *= k; if (r < 0.001) v.z = R_CENTRO; }
    return v;
  }
  // desvia do pedestal: se a reta cruza o centro, passa por um ponto lateral
  function rota(de, para) {
    const d = tmp2.copy(para).sub(de); const L = d.length(); if (L < 0.01) return [para.clone()];
    const t = THREE.MathUtils.clamp(-(de.x * d.x + de.z * d.z) / (L * L), 0, 1);
    const px = de.x + d.x * t, pz = de.z + d.z * t;
    if (Math.hypot(px, pz) < R_CENTRO + 0.3 && t > 0.05 && t < 0.95) {
      const lado = new THREE.Vector3(-d.z, 0, d.x).normalize().multiplyScalar(R_CENTRO + 1.2);
      const a = lado.clone(), b = lado.clone().negate();
      const via = a.distanceTo(de) + a.distanceTo(para) < b.distanceTo(de) + b.distanceTo(para) ? a : b;
      return [via, para.clone()];
    }
    return [para.clone()];
  }
  let fila = [];
  function andarAte(p, sala = null) {
    const alvo = limita(p.clone().setY(0)); fila = rota(heroi.position, alvo); mov.sala = sala;
    marca.position.set(alvo.x, 0.03, alvo.z); marca.material.opacity = 0.9; marca.scale.setScalar(1.4);
  }
  function olhar(e) {
    const off = cam.position.clone().sub(controls.target), r = Math.hypot(off.x, off.z);
    girando = { de: off, para: new THREE.Vector3(-e.dir.x * r, off.y, -e.dir.z * r), t: 0 }; zoomAlvo = 1.45;
  }
  let zoomAlvo = null;
  canvas.addEventListener('wheel', () => { zoomAlvo = null; }, { passive: true });
  canvas.addEventListener('touchstart', (ev) => { if (ev.touches.length > 1) zoomAlvo = null; }, { passive: true });
  tick((dt) => { if (zoomAlvo === null) return; cam.zoom += (zoomAlvo - cam.zoom) * Math.min(1, dt * 2.5); cam.updateProjectionMatrix(); if (Math.abs(cam.zoom - zoomAlvo) < 0.005) zoomAlvo = null; });
  function irSala(id) { const e = estacoes[id]; if (e) { andarAte(e.parada, id); olhar(e); } }
  function teleporta(id) {
    const e = estacoes[id]; if (!e) return;
    heroi.position.copy(e.parada); heroi.rotation.y = Math.atan2(e.dir.x, e.dir.z); fila = []; mov.sala = null;
        controls.target.copy(e.parada).multiplyScalar((R_PARADA + 3.6) / R_PARADA).setY(1); cam.zoom = 1.45; cam.updateProjectionMatrix(); cam.position.copy(controls.target).add(new THREE.Vector3(-e.dir.x * 26, 32, -e.dir.z * 26)); controls.update();
  }
  function girar() {
    const off = cam.position.clone().sub(controls.target); off.applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
    girando = { de: cam.position.clone().sub(controls.target), para: off, t: 0 };
  }
  let girando = null;

  let aoChegar = () => {}, aoPerto = () => {};
  tick((dt, t) => {
    // teclado relativo à câmera
    const k = mov.teclas; const ix = (k.right - k.left), iz = (k.down - k.up);
    if (ix || iz) {
      fila = []; mov.sala = null; marca.material.opacity = 0;
      const az = Math.atan2(cam.position.x - controls.target.x, cam.position.z - controls.target.z);
      tmp.set(ix, 0, iz).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), az);
      const novo = heroi.position.clone().addScaledVector(tmp, mov.vel * dt); limita(novo);
      heroi.position.copy(novo); heroi.rotation.y = lerpAng(heroi.rotation.y, Math.atan2(tmp.x, tmp.z), 0.25); mov.andando = true;
      aoPerto(maisPerto());
    } else if (fila.length) {
      const alvo = fila[0]; tmp.copy(alvo).sub(heroi.position); tmp.y = 0; const d = tmp.length();
      const passo = mov.vel * dt;
      if (d <= passo) { heroi.position.copy(alvo); fila.shift(); if (!fila.length) { marca.material.opacity = 0; if (mov.sala) { const e = estacoes[mov.sala]; heroi.rotation.y = Math.atan2(e.dir.x, e.dir.z); mov.acao = 1; aoChegar(mov.sala); mov.sala = null; } } }
      else { tmp.normalize(); heroi.position.addScaledVector(tmp, passo); heroi.rotation.y = lerpAng(heroi.rotation.y, Math.atan2(tmp.x, tmp.z), 0.22); }
      mov.andando = fila.length > 0;
    } else mov.andando = false;
    // animação do corpo
    if (mov.andando) {
      mov.fase += dt * 11; const s = Math.sin(mov.fase);
      pernaE.rotation.x = s * 0.7; pernaD.rotation.x = -s * 0.7; bracoE.rotation.x = -s * 0.6; bracoD.rotation.x = s * 0.6;
      corpo.position.y = Math.abs(Math.cos(mov.fase)) * 0.07;
      mov.tPasso += dt; if (mov.tPasso > 0.3) { mov.tPasso = 0; opcoes.passo && opcoes.passo(); }
    } else {
      const amort = (x) => x * 0.8; pernaE.rotation.x = amort(pernaE.rotation.x); pernaD.rotation.x = amort(pernaD.rotation.x); bracoE.rotation.x = amort(bracoE.rotation.x);
      corpo.position.y = Math.sin(t * 2) * 0.015;
      if (mov.acao > 0) { mov.acao -= dt * 0.8; bracoD.rotation.x = -2.6 * Math.sin(Math.min(1, mov.acao) * Math.PI); bracoD.rotation.z = 0.3 * Math.sin(Math.min(1, mov.acao) * Math.PI * 4); }
      else { bracoD.rotation.x = amort(bracoD.rotation.x); bracoD.rotation.z = 0; }
    }
    cabeca.rotation.y = Math.sin(t * 0.7) * 0.12;
    sombra.material.opacity = 0.35 + Math.sin(t * 3) * 0.15;
    if (marca.material.opacity > 0) { marca.scale.setScalar(1 + (marca.scale.x - 1) * 0.9); marca.rotation.z += dt; }
    // câmera segue
    { const r = Math.hypot(heroi.position.x, heroi.position.z), q = THREE.MathUtils.clamp((r - 6) / 3.4, 0, 1), rr = r <= 6 ? r * 0.4 : 2.4 + (R_PARADA + 3.6 - 2.4) * q * q * (3 - 2 * q), k = r > 0.01 ? rr / r : 0; tmp.set(heroi.position.x * k, 1, heroi.position.z * k); }
    const dlt = tmp.sub(controls.target).multiplyScalar(Math.min(1, dt * 3));
    controls.target.add(dlt); cam.position.add(dlt);
    if (girando) {
      girando.t = Math.min(1, girando.t + dt * 1.6); const q = ease(girando.t);
      const a0 = Math.atan2(girando.de.x, girando.de.z), a1 = Math.atan2(girando.para.x, girando.para.z);
      let da = a1 - a0; if (da > Math.PI) da -= Math.PI * 2; if (da < -Math.PI) da += Math.PI * 2;
      const r = Math.hypot(girando.de.x, girando.de.z), a = a0 + da * q;
      cam.position.set(controls.target.x + Math.sin(a) * r, controls.target.y + girando.de.y, controls.target.z + Math.cos(a) * r);
      if (girando.t >= 1) girando = null;
    }
  });
  function lerpAng(a, b, k) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + d * k; }
  function maisPerto() {
    let melhor = null, md = 1.8;
    for (const id in estacoes) { const d = estacoes[id].parada.distanceTo(heroi.position); if (d < md) { md = d; melhor = id; } }
    return melhor;
  }

  // ---------- clique / toque ----------
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), planoChao = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let baixo = null;
  canvas.addEventListener('pointerdown', (ev) => { baixo = { x: ev.clientX, y: ev.clientY, t: performance.now() }; opcoes.gesto && opcoes.gesto(); });
  canvas.addEventListener('pointerup', (ev) => {
    if (!baixo) return; const mv = Math.hypot(ev.clientX - baixo.x, ev.clientY - baixo.y), dur = performance.now() - baixo.t; baixo = null;
    if (mv > 8 || dur > 500) return;
    const r = canvas.getBoundingClientRect(); ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, cam);
    const hit = ray.intersectObjects(alvoClique, false)[0];
    if (hit) { opcoes.clique && opcoes.clique(hit.object.userData.sala); return; }
    const p = new THREE.Vector3(); if (ray.ray.intersectPlane(planoChao, p) && Math.hypot(p.x, p.z) < 18) { andarAte(p); opcoes.passo && opcoes.passo(); }
  });

  // ---------- rótulos ----------
  const vp = new THREE.Vector3();
  function projeta(v3) { vp.copy(v3).project(cam); return [(vp.x * 0.5 + 0.5) * canvas.clientWidth, (-vp.y * 0.5 + 0.5) * canvas.clientHeight]; }

  // ---------- laço ----------
  const relogio = new THREE.Clock(); let rodando = true, visivel = true, lento = 0, quadros = 0, acum = 0;
  let aoQuadro = () => {};
  function laco() {
    requestAnimationFrame(laco);
    if (!rodando || !visivel) { relogio.getDelta(); return; }
    const dt = Math.min(relogio.getDelta(), 0.05), t = relogio.elapsedTime;
    anim.forEach((f) => f(dt, t)); controls.update();
    composer ? composer.render() : renderer.render(scene, cam);
    aoQuadro();
    // queda de desempenho: desliga brilho e sombras suaves
    acum += dt; quadros++;
    if (acum > 2) { if (quadros / acum < 28 && qualidade.alta) { lento++; if (lento >= 2) { qualidade.alta = false; composer = null; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.setPixelRatio(1); redimensiona(); } } else lento = 0; acum = 0; quadros = 0; }
  }
  document.addEventListener('visibilitychange', () => { rodando = !document.hidden; });
  new IntersectionObserver(([en]) => { visivel = en.isIntersecting; }).observe(canvas);
  const ceuInfo = ceuDeAgora(); setInterval(ceuDeAgora, 60e3);
  laco();

  return {
    estacoes, projeta, irSala, andarAte, teleporta, girar, ceu: () => ceuDeAgora(), ceuInfo,
    set aoChegar(f) { aoChegar = f; }, set aoPerto(f) { aoPerto = f; }, set aoQuadro(f) { aoQuadro = f; },
    teclas: mov.teclas, maisPerto, heroi,
    confete() {
      const p = cfGeo.attributes.position, cores = ['#3fc3ff', '#8a6cff', '#22ff88', '#ff2bd6', '#ffd54a', '#ff8a3d'];
      for (let i = 0; i < cfN; i++) { p.setXYZ(i, 0, 4, 0); const c = C(cores[i % cores.length]); cfCor.set([c.r, c.g, c.b], i * 3); const a = Math.random() * 6.28, v = 4 + Math.random() * 7; cfVel[i] = new THREE.Vector3(Math.cos(a) * v, 6 + Math.random() * 7, Math.sin(a) * v); }
      p.needsUpdate = true; cfGeo.attributes.color.needsUpdate = true; confete.material.opacity = 1; cfT = 0;
    },
    destaca(ids) {
      for (const id in estacoes) {
        const e = estacoes[id], on = ids.includes(id);
        e.trilha.material.opacity = on ? 0.55 : 0.16; e.pulsoOn = on && ids[0] === id;
      }
    },
    status(id, ok) { const e = estacoes[id]; if (!e) return; e.status.material.emissive.set(ok ? 0x22ff88 : 0xff3355); e.props.traverse((o) => { const b = o.material && o.material.userData && o.material.userData.brilho; if (b !== undefined && b !== null) o.material.emissiveIntensity = ok ? b : b * 0.08; }); },
  };
}

// ---------- móveis de cada sala ----------
// coordenadas locais: +z aponta para o centro da sede; parede do fundo em z = -2.6
function marcaBrilho(x) { const m = x.isMaterial ? x : x.material; m.userData.brilho = m.emissiveIntensity; return x; }
const MOVEIS = {
  sobre(g, e, tick, cor) {
    const madeira = mat('#3a2a55', { r: 0.6 }), metal = mat('#2b2950', { m: 0.6, r: 0.4 });
    caixa(3.2, 0.1, 1.3, madeira, 0, 0.95, -1.4, g); [-1.45, 1.45].forEach((x) => caixa(0.1, 0.95, 1.2, metal, x, 0, -1.4, g));
    const texCod = texCanvas(512, 320, (c, w, h) => {
      c.fillStyle = '#070512'; c.fillRect(0, 0, w, h); c.font = '22px monospace';
      const l = [['#8a6cff', 'heitor@nexora:~$'], ['#3fc3ff', 'flask run --sede'], ['#9c98c4', '> 6 produtos no ar'], ['#22ff88', '> 2.285 testes ok'], ['#ffd54a', '> pronto para o seu'], ['#ffd54a', '  projeto_']];
      l.forEach(([cor, s], i) => { c.fillStyle = cor; c.fillText(s, 22, 44 + i * 44); });
    });
    [-0.75, 0.75].forEach((x, i) => {
      const mon = new THREE.Group(); mon.position.set(x, 1.05, -1.65); mon.rotation.y = i ? -0.18 : 0.18; g.add(mon);
      caixa(1.3, 0.82, 0.06, mat('#0d0b1c'), 0, 0.15, 0, mon); caixa(0.08, 0.2, 0.08, metal, 0, 0, 0, mon);
      const t = marcaBrilho(tela(1.2, 0.72, texCod, 1.3)); t.position.set(0, 0.56, 0.035); mon.add(t);
    });
    const cad = new THREE.Group(); cad.position.set(0, 0, -0.3); g.add(cad);
    caixa(0.8, 0.12, 0.8, mat('#1e1a3a'), 0, 0.55, 0, cad); caixa(0.8, 0.9, 0.1, mat('#1e1a3a'), 0, 0.67, 0.38, cad); cil(0.05, 0.05, 0.55, metal, 0, 0, 0, cad);
    // estante com diploma e troféus
    caixa(1.6, 2.4, 0.4, madeira, -2.5, 0.12, -2.3, g);
    [0.8, 1.5].forEach((y) => caixa(1.5, 0.05, 0.38, mat('#4a3a70'), -2.5, y, -2.3, g));
    caixa(0.5, 0.36, 0.06, mat('#f2efe6'), -2.7, 0.88, -2.12, g); caixa(0.3, 0.42, 0.3, mat('#ffd54a', { m: 0.8, r: 0.3 }), -2.2, 1.58, -2.3, g);
    // planta
    cil(0.28, 0.22, 0.5, mat('#2a2050'), 2.6, 0.12, -1.9, g); const folhas = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0), mat('#1fbf6a', { r: 0.9 })); folhas.position.set(2.6, 1.1, -1.9); folhas.castShadow = true; g.add(folhas);
    // quadro neon com o símbolo
    const q = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.04, 8, 4), marcaBrilho(neon(cor, 1.8))); q.position.set(1.5, 2.3, -2.5); q.rotation.z = Math.PI / 4; g.add(q);
    tick((dt, t) => { folhas.rotation.y = Math.sin(t) * 0.1; });
  },

  agenda(g, e, tick, cor) {
    // telão com o quadro do dia
    let linhas = [['06:30', 'Bom Dia Horizonte', 'AO VIVO'], ['12:00', 'Jornal do Meio-Dia', 'AO VIVO'], ['14:00', 'Entrevista da Semana', 'ESTÚDIO'], ['16:30', 'Comercial Padaria', 'ESTÚDIO']];
    const texQ = texCanvas(768, 432, (c, w, h, novas) => {
      if (novas) linhas = novas;
      c.fillStyle = '#0e0a24'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.font = 'bold 40px sans-serif'; c.fillText('PROGRAMAÇÃO', 28, 58);
      c.fillStyle = '#9c98c4'; c.font = '24px monospace'; c.fillText('quadro do dia', 560, 54);
      linhas.forEach(([h, n, tp], i) => {
        const y = 100 + i * 78; c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(20, y, w - 40, 66);
        c.fillStyle = tp === 'AO VIVO' ? '#ff4d6d' : tp === 'NOVA' ? '#22ff88' : '#a78bfa'; c.fillRect(20, y, 6, 66);
        c.fillStyle = '#fff'; c.font = 'bold 34px monospace'; c.fillText(h, 42, y + 45); c.font = '28px sans-serif'; c.fillText(n, 170, y + 43);
        c.font = 'bold 18px monospace'; c.fillStyle = tp === 'AO VIVO' ? '#ff4d6d' : tp === 'NOVA' ? '#22ff88' : '#a78bfa'; c.fillText(tp, 600, y + 41);
      });
    });
    caixa(4.4, 2.6, 0.12, mat('#0a0818'), 0, 0.6, -2.45, g);
    const tq = marcaBrilho(tela(4.2, 2.36, texQ, 1.2)); tq.position.set(0, 1.9, -2.38); g.add(tq);
    // bancada do jornal
    caixa(2.6, 0.9, 0.9, mat('#221a4a', { m: 0.3 }), 0, 0.12, -0.9, g);
    const frente = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.08, 0.02), marcaBrilho(neon(cor, 2))); frente.position.set(0, 0.7, -0.44); g.add(frente);
    // câmera no tripé
    const cam = new THREE.Group(); cam.position.set(1.9, 0, 1); cam.rotation.y = -2.6; g.add(cam);
    [0, 2.1, 4.2].forEach((a) => { const p = cil(0.03, 0.03, 1.3, mat('#333'), Math.sin(a) * 0.25, 0, Math.cos(a) * 0.25, cam, 6); p.rotation.x = Math.cos(a) * 0.2; p.rotation.z = -Math.sin(a) * 0.2; });
    caixa(0.42, 0.42, 0.7, mat('#1a1a22', { m: 0.5 }), 0, 1.25, 0, cam);
    const lente = cil(0.15, 0.17, 0.3, mat('#0d0d14', { m: 0.8, r: 0.2 }), 0, 1.31, 0.45, cam); lente.rotation.x = Math.PI / 2;
    const rec = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), neon(0xff2244, 3)); rec.position.set(0.16, 1.75, -0.2); cam.add(rec);
    // luz NO AR
    const noar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.34, 0.1), neon(0xff2244, 2.6)); noar.position.set(-2.4, 2.85, -2.45); g.add(noar);
    const texNoar = texCanvas(256, 80, (c) => { c.fillStyle = '#000'; c.fillRect(0, 0, 256, 80); c.fillStyle = '#ff3355'; c.font = 'bold 50px sans-serif'; c.fillText('NO AR', 50, 58); });
    const pl = tela(1.0, 0.3, texNoar, 2.4); pl.position.set(-2.4, 3.02, -2.39); g.add(pl);
    // refletor
    const ref = new THREE.Group(); ref.position.set(-2.2, 0, 0.6); g.add(ref);
    cil(0.03, 0.03, 1.8, mat('#333'), 0, 0, 0, ref, 6); const sb = caixa(0.6, 0.5, 0.25, mat('#ffffff', { e: 0xfff3d6, ei: 0.9 }), 0, 1.7, 0, ref); sb.rotation.y = 0.8;
    let flash = 0;
    tick((dt, t) => { flash = Math.max(0, flash - dt); const pis = flash > 0 ? (Math.sin(t * 30) > 0 ? 1 : 0.1) : 0.6 + Math.sin(t * 3) * 0.4; noar.material.emissiveIntensity = 2.8 * pis; pl.material.emissiveIntensity = 2.6 * pis; rec.material.emissiveIntensity = Math.sin(t * 4) > 0 ? 3 : 0.2; });
    e.api = { quadro: (l) => texQ.redesenha(l), noar: () => { flash = 2.2; } };
  },

  radio(g, e, tick, cor) {
    caixa(3.2, 0.1, 1.2, mat('#2b2050'), 0, 0.95, -1.5, g); caixa(3.2, 0.95, 0.1, mat('#1e1840'), 0, 0, -1.0, g);
    // mesa de som
    const mesa = caixa(1.4, 0.12, 0.7, mat('#121022', { m: 0.4 }), 0.5, 1.05, -1.6, g); mesa.rotation.x = -0.25;
    const leds = []; for (let i = 0; i < 8; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.3), neon(i < 5 ? 0x22ff88 : i < 7 ? 0xffd54a : 0xff3355, 2)); l.position.set(-0.05 + i * 0.15, 1.22, -1.6); g.add(l); leds.push(l); }
    // microfone no braço
    const braco = new THREE.Group(); braco.position.set(-0.8, 1.05, -1.8); g.add(braco);
    cil(0.03, 0.03, 0.9, mat('#555', { m: 0.7 }), 0, 0, 0, braco, 6);
    const haste = cil(0.025, 0.025, 0.8, mat('#555', { m: 0.7 }), 0, 0.9, 0, braco, 6); haste.rotation.x = 1.0; haste.position.z = 0.33; haste.position.y = 1.08;
    const mic = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.22, 4, 10), mat('#2a2a35', { m: 0.6, r: 0.3 })); mic.position.set(0, 1.12, 0.75); mic.rotation.x = 1.2; braco.add(mic);
    // caixas de som
    [-2.6, 2.6].forEach((x) => { caixa(0.7, 1.3, 0.6, mat('#141228'), x, 0.12, -2.1, g); [0.5, 1.05].forEach((y, i) => { const c = new THREE.Mesh(new THREE.CircleGeometry(i ? 0.14 : 0.22, 20), mat('#2b2b3a', { m: 0.5 })); c.position.set(x, 0.12 + y, -1.79); g.add(c); }); });
    // ON AIR
    const texOn = texCanvas(256, 80, (c) => { c.fillStyle = '#000'; c.fillRect(0, 0, 256, 80); c.fillStyle = '#ff8a3d'; c.font = 'bold 48px sans-serif'; c.fillText('ON AIR', 38, 57); });
    const on = tela(1.1, 0.34, texOn, 2.2); on.position.set(0, 2.7, -2.53); g.add(on);
    // torre de transmissão
    const torre = new THREE.Group(); torre.position.set(2.5, 0, 1.2); g.add(torre);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.78; const p = cil(0.03, 0.03, 4.2, mat('#b8b8cc', { m: 0.8, r: 0.3 }), Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32, torre, 6); p.rotation.x = Math.sin(a) * -0.07; p.rotation.z = Math.cos(a) * 0.07; }
    for (let y = 0.5; y < 4; y += 0.6) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.32 - y * 0.06, 0.015, 4, 4), mat('#b8b8cc', { m: 0.8 })); r.rotation.x = Math.PI / 2; r.rotation.z = Math.PI / 4; r.position.y = y; torre.add(r); }
    const topo = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), neon(0xff3355, 3)); topo.position.y = 4.3; torre.add(topo);
    const ondas = [0, 1, 2].map(() => { const o = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 6, 48), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0 })); o.position.y = 4.3; o.rotation.x = Math.PI / 2; torre.add(o); return o; });
    let tocando = false;
    tick((dt, t) => {
      topo.material.emissiveIntensity = Math.sin(t * 3) > 0 ? 3 : 0.3;
      ondas.forEach((o, i) => { const f = ((t * (tocando ? 0.7 : 0.35) + i / 3) % 1); o.scale.setScalar(1 + f * (tocando ? 5 : 2.5)); o.material.opacity = (1 - f) * (tocando ? 0.8 : 0.25); });
      leds.forEach((l, i) => { l.visible = !tocando ? i < 2 : Math.random() < 0.85 - i * 0.08; });
      on.material.emissiveIntensity = tocando ? 2.4 : 0.5;
    });
    e.api = { tocando: (v) => { tocando = v; } };
  },

  refeitorio(g, e, tick, cor) {
    // balcão com bandejas
    caixa(4.6, 1.0, 0.9, mat('#2a2350', { m: 0.3 }), -0.4, 0.12, -1.8, g);
    const vidro = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.5, 0.05), mat('#aee9ff', { t: true, op: 0.25, m: 0.9, r: 0.05 })); vidro.position.set(-0.4, 1.42, -1.5); vidro.rotation.x = -0.4; g.add(vidro);
    const cores = ['#ff8a3d', '#22ff88', '#ffd54a', '#ff4d6d', '#3fc3ff'];
    cores.forEach((c, i) => { cil(0.3, 0.26, 0.12, mat('#e8e6f2', { r: 0.4 }), -2.2 + i * 0.9, 1.12, -1.85, g, 20); const comida = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 6, 0, 6.3, 0, 1.4), mat(c, { r: 0.8 })); comida.position.set(-2.2 + i * 0.9, 1.25, -1.85); g.add(comida); });
    // totem com crachá
    const totem = new THREE.Group(); totem.position.set(2.5, 0, -0.4); totem.rotation.y = -0.6; g.add(totem);
    caixa(0.6, 1.4, 0.4, mat('#1a1636', { m: 0.4 }), 0, 0.12, 0, totem);
    const texT = texCanvas(256, 200, (c, w, h, s) => { c.fillStyle = s ? '#06281a' : '#0e0a24'; c.fillRect(0, 0, w, h); c.fillStyle = s ? '#22ff88' : '#3fc3ff'; c.font = 'bold 30px sans-serif'; c.fillText(s ? 'LIBERADO' : 'PASSE O', 40, 80); c.fillText(s ? 'Bom apetite!' : 'CRACHÁ', 40, 130); });
    const tt = marcaBrilho(tela(0.5, 0.4, texT, 1.4)); tt.position.set(0, 1.2, 0.205); totem.add(tt);
    caixa(0.45, 0.3, 0.4, mat('#e8e6f2'), 0, 1.52, -0.05, totem);
    const papel = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.5), mat('#f4f1e8', { r: 0.9 })); papel.position.set(0, 1.85, 0.0); papel.scale.y = 0.001; totem.add(papel);
    // mesa com banquinhos
    cil(0.9, 0.9, 0.08, mat('#3a2e6a'), -1.2, 0.85, 0.7, g, 24); cil(0.08, 0.1, 0.85, mat('#555'), -1.2, 0, 0.7, g, 8);
    [0, 1.57, 3.14, 4.71].forEach((a) => cil(0.25, 0.25, 0.5, mat(cor.getStyle()), -1.2 + Math.cos(a) * 1.2, 0, 0.7 + Math.sin(a) * 1.2, g, 12));
    let tImp = -1;
    tick((dt) => { if (tImp < 0) return; tImp += dt; papel.scale.y = Math.min(1, tImp / 0.9); papel.position.y = 1.67 + papel.scale.y * 0.25; if (tImp > 3.2) { tImp = -1; papel.scale.y = 0.001; texT.redesenha(false); } });
    e.api = { ticket: () => { tImp = 0; texT.redesenha(true); } };
  },

  gsi(g, e, tick, cor) {
    // rota no chão
    const pts = [new THREE.Vector3(-2.6, 0.14, 1.4), new THREE.Vector3(-2.6, 0.14, -1.3), new THREE.Vector3(2.6, 0.14, -1.3), new THREE.Vector3(2.6, 0.14, 1.4)];
    const curva = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.3);
    const linha = new THREE.Mesh(new THREE.TubeGeometry(curva, 80, 0.035, 6, true), marcaBrilho(neon(cor, 1.8))); g.add(linha);
    const paradas = [0.12, 0.45, 0.78].map((u) => { const p = curva.getPointAt(u); const pin = new THREE.Group(); pin.position.copy(p); g.add(pin); const c = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.4, 12), neon(0xff4d6d, 1.8)); c.rotation.x = Math.PI; c.position.y = 0.55; pin.add(c); const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), neon(0xff4d6d, 1.8)); b.position.y = 0.8; pin.add(b); return [c, b]; });
    // caminhão
    const cam = new THREE.Group(); g.add(cam);
    const corpoC = new THREE.Group(); cam.add(corpoC); corpoC.position.y = 0.2;
    caixa(0.95, 1.0, 1.5, mat('#f4f1e8', { r: 0.5 }), 0, 0.2, -0.35, corpoC);
    caixa(0.95, 0.75, 0.7, mat('#ff8a3d', { r: 0.4, m: 0.2 }), 0, 0.2, 0.75, corpoC);
    caixa(0.85, 0.3, 0.05, mat('#9fd8ff', { m: 0.9, r: 0.1, e: 0x3fc3ff, ei: 0.3 }), 0, 0.58, 1.1, corpoC);
    const faixaC = new THREE.Mesh(new THREE.BoxGeometry(0.97, 0.12, 1.52), marcaBrilho(neon(cor, 1.6))); faixaC.position.set(0, 0.55, -0.35); corpoC.add(faixaC);
    [[-0.48, 0.75], [0.48, 0.75], [-0.48, -0.6], [0.48, -0.6]].forEach(([x, z]) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 14), mat('#111')); r.rotation.z = Math.PI / 2; r.position.set(x, 0.2, z); r.castShadow = true; cam.add(r); });
    [[-0.3], [0.3]].forEach(([x]) => { const f = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), neon(0xfff3d6, 2.5)); f.position.set(x, 0.55, 1.11); corpoC.add(f); });
    let u = 0.0, rodando = false, alvoU = null;
    const pos = (uu) => { const p = curva.getPointAt(uu % 1), tg = curva.getTangentAt(uu % 1); cam.position.set(p.x, 0.12, p.z); cam.rotation.y = Math.atan2(tg.x, tg.z); };
    pos(0);
    tick((dt, t) => {
      if (rodando || alvoU !== null) { u += dt * 0.09; if (alvoU !== null && u >= alvoU) { u = alvoU; alvoU = null; } pos(u); corpoC.position.y = 0.2 + Math.sin(t * 20) * 0.01; }
      paradas.forEach(([c, b], i) => { b.position.y = 0.8 + Math.sin(t * 2 + i) * 0.06; });
    });
    e.api = {
      ate: (i) => { const us = [0.12, 0.45, 0.78]; let alvo = Math.floor(u) + us[i]; if (alvo < u) alvo += 1; alvoU = alvo; },
      entregue: (i) => paradas[i].forEach((m) => m.material.emissive.set(0x22ff88)),
      reset: () => { paradas.forEach((p) => p.forEach((m) => m.material.emissive.set(0xff4d6d))); },
      rodar: (v) => { rodando = v; },
    };
  },

  estoque(g, e, tick, cor) {
    const metal = mat('#3a3a5a', { m: 0.7, r: 0.4 });
    const caixas = [];
    [[-1.6, -1.9], [1.6, -1.9]].forEach(([x, z]) => {
      [-1.2, 1.2].forEach((dx) => [-0.4, 0.4].forEach((dz) => caixa(0.07, 2.8, 0.07, metal, x + dx, 0.12, z + dz, g)));
      [0.5, 1.3, 2.1].forEach((y) => caixa(2.5, 0.06, 0.85, mat('#2a2a48', { m: 0.5 }), x, y, z, g));
      [0.56, 1.36, 2.16].forEach((y) => { for (let i = 0; i < 4; i++) { const c = caixa(0.5, 0.5, 0.6, mat(i % 2 ? '#c9925a' : '#b07c48', { r: 0.9 }), x - 0.9 + i * 0.6, y, z, g); caixas.push(c); } });
    });
    // palete
    caixa(1.4, 0.14, 1.2, mat('#8a6a42'), 2.4, 0.12, 1.1, g);
    for (let i = 0; i < 4; i++) caixas.push(caixa(0.6, 0.5, 0.55, mat('#c9925a', { r: 0.9 }), 2.1 + (i % 2) * 0.62, 0.26 + Math.floor(i / 2) * 0.5, 1.1, g));
    // leitor de código de barras com laser
    const laser = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.01, 0.01), new THREE.MeshBasicMaterial({ color: 0xff2244 })); laser.position.set(2.4, 1.4, 1.1); g.add(laser);
    // painel de alerta
    const texA = texCanvas(256, 128, (c, w, h, nivel = 1) => {
      c.fillStyle = '#0e0a24'; c.fillRect(0, 0, w, h); const baixo = nivel < 0.42;
      c.fillStyle = baixo ? '#ff4d6d' : '#22ff88'; c.font = 'bold 26px sans-serif'; c.fillText(baixo ? 'COMPRAR' : 'ESTOQUE OK', 20, 44);
      c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(20, 70, 216, 24); c.fillStyle = baixo ? '#ff4d6d' : '#3fc3ff'; c.fillRect(20, 70, 216 * nivel, 24);
    });
    const ta = marcaBrilho(tela(1.3, 0.65, texA, 1.4)); ta.position.set(0, 2.5, -2.53); g.add(ta);
    tick((dt, t) => { laser.position.y = 1.0 + Math.sin(t * 2) * 0.4; laser.material.opacity = 1; });
    e.api = { nivel: (f) => { const n = Math.round(caixas.length * f); caixas.forEach((c, i) => { c.visible = i < n; }); texA.redesenha(f); } };
  },

  studio(g, e, tick, cor) {
    // cadeira de barbeiro
    const cad = new THREE.Group(); cad.position.set(-0.8, 0, -0.9); g.add(cad);
    cil(0.45, 0.55, 0.12, mat('#c0c0d0', { m: 0.9, r: 0.2 }), 0, 0, 0, cad, 20); cil(0.08, 0.08, 0.5, mat('#c0c0d0', { m: 0.9 }), 0, 0.1, 0, cad, 10);
    const couro = mat('#1a0f24', { r: 0.5 }); caixa(0.8, 0.18, 0.75, couro, 0, 0.6, 0, cad); caixa(0.8, 0.95, 0.16, couro, 0, 0.75, -0.35, cad); caixa(0.12, 0.25, 0.6, couro, -0.42, 0.75, 0, cad); caixa(0.12, 0.25, 0.6, couro, 0.42, 0.75, 0, cad);
    // espelho com moldura neon
    const esp = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9), mat('#bcd6ff', { m: 1, r: 0.05 })); esp.position.set(-0.8, 1.8, -2.53); g.add(esp);
    const mold = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.04, 6, 4), marcaBrilho(neon(cor, 2.2))); mold.position.set(-0.8, 1.8, -2.5); mold.rotation.z = Math.PI / 4; mold.scale.set(0.97, 1.22, 1); g.add(mold);
    // poste de barbeiro girando
    const texPoste = texCanvas(64, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let i = -4; i < 12; i++) { c.fillStyle = i % 2 ? '#ff2bd6' : '#3fc3ff'; c.beginPath(); c.moveTo(0, i * 32); c.lineTo(w, i * 32 - 40); c.lineTo(w, i * 32 - 20); c.lineTo(0, i * 32 + 20); c.fill(); } });
    texPoste.wrapS = texPoste.wrapT = THREE.RepeatWrapping;
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.3, 20, 1, true), new THREE.MeshStandardMaterial({ map: texPoste, emissive: 0xffffff, emissiveMap: texPoste, emissiveIntensity: 0.6 }));
    poste.position.set(2.7, 1.75, -2.2); g.add(poste);
    cil(0.2, 0.2, 0.1, mat('#c0c0d0', { m: 0.9 }), 2.7, 1.05, -2.2, g); cil(0.2, 0.2, 0.1, mat('#c0c0d0', { m: 0.9 }), 2.7, 2.4, -2.2, g);
    // bancada de tatuagem com luminária
    caixa(1.2, 0.85, 0.6, mat('#241c48'), 1.6, 0.12, -2.0, g);
    const lum = new THREE.Group(); lum.position.set(1.2, 0.97, -2.0); g.add(lum);
    cil(0.03, 0.03, 1.0, mat('#777', { m: 0.8 }), 0, 0, 0, lum, 6); const cab = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.25, 16, 1, true), mat('#ddd', { m: 0.6, e: 0xfff3d6, ei: 0.4 })); cab.position.set(0.25, 1.05, 0.2); cab.rotation.z = 0.7; lum.add(cab);
    // poltrona de espera
    caixa(1.4, 0.45, 0.7, mat(cor.getStyle(), { r: 0.6 }), 1.9, 0.12, 1.2, g); caixa(1.4, 0.55, 0.2, mat(cor.getStyle(), { r: 0.6 }), 1.9, 0.5, 0.9, g);
    let vel = 0.3;
    tick((dt) => { texPoste.offset.y -= dt * vel; vel += (0.3 - vel) * dt * 0.5; });
    e.api = { gira: () => { vel = 2.4; } };
  },

  licencas(g, e, tick, cor) {
    const leds = [];
    [-2.2, -1.2, 1.2, 2.2].forEach((x) => {
      caixa(0.85, 2.6, 0.9, mat('#121026', { m: 0.6, r: 0.35 }), x, 0.12, -1.9, g);
      for (let r = 0; r < 9; r++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.02), neon(r % 3 ? 0x3fc3ff : 0x22ff88, 2)); l.position.set(x, 0.45 + r * 0.25, -1.44); g.add(l); leds.push(l); }
    });
    // cofre
    const porta = new THREE.Group(); porta.position.set(0, 1.5, -2.48); g.add(porta);
    const disco = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.18, 40), mat('#8a8aa0', { m: 0.9, r: 0.25 })); disco.rotation.x = Math.PI / 2; disco.castShadow = true; porta.add(disco);
    const anelC = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.05, 8, 48), marcaBrilho(neon(cor, 2))); porta.add(anelC);
    const volante = new THREE.Group(); volante.position.z = 0.14; porta.add(volante);
    for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.06), mat('#d8d8e8', { m: 0.9 })); b.rotation.z = (i * Math.PI) / 3; volante.add(b); }
    // escudo holográfico
    const esc = new THREE.Mesh(new THREE.OctahedronGeometry(0.35, 0), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: cor, emissiveIntensity: 1.6, wireframe: true })); esc.position.set(0, 1.4, 0.8); g.add(esc);
    caixa(0.7, 0.8, 0.7, mat('#1a1636', { m: 0.5 }), 0, 0.12, 0.8, g);
    let alarme = 0;
    tick((dt, t) => {
      alarme = Math.max(0, alarme - dt);
      leds.forEach((l, i) => { l.material.emissiveIntensity = alarme > 0 ? (Math.sin(t * 20) > 0 ? 3 : 0.2) : (Math.sin(t * 3 + i * 1.7) > -0.3 ? 2 : 0.3); if (alarme > 0) l.material.emissive.set(0xff3355); else l.material.emissive.set(i % 3 ? 0x3fc3ff : 0x22ff88); });
      volante.rotation.z = t * 0.3; esc.rotation.y = t; esc.position.y = 1.4 + Math.sin(t * 2) * 0.1;
    });
    e.api = { alarme: () => { alarme = 1.6; } };
  },

  cases(g, e, tick, cor) {
    // mural com quadros dos cases (texturas carregadas sob demanda)
    const loader = new THREE.TextureLoader();
    const imgs = ['radio_farol', 'agenda_quadro', 'refeitorio_terminal', 'memorandos', 'glpi_1', 'gsi_site'];
    imgs.forEach((nome, i) => {
      const x = -2.2 + (i % 3) * 2.2, y = i < 3 ? 2.15 : 0.95;
      caixa(1.9, 1.08, 0.06, mat('#0a0818'), x, y - 0.54, -2.5, g);
      const m = new THREE.MeshStandardMaterial({ color: 0x222233, emissive: 0xffffff, emissiveIntensity: 0.0, roughness: 0.4 });
      const q = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.0), m); q.position.set(x, y, -2.46); g.add(q);
      loader.load(`../portfolio/img/${nome}.jpg`, (t) => { t.colorSpace = THREE.SRGBColorSpace; m.emissiveMap = t; m.map = t; m.color.set(0x000000); m.emissiveIntensity = 0.9; m.needsUpdate = true; });
      const spot = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, 0.08), neon(cor, 1.5)); spot.position.set(x, y + 0.62, -2.4); g.add(spot);
    });
    // troféu
    cil(0.5, 0.6, 0.9, mat('#1a1636', { m: 0.5 }), 0, 0.12, 0.6, g, 24);
    const taca = new THREE.Group(); taca.position.set(0, 1.0, 0.6); g.add(taca);
    const ouro = mat('#ffd54a', { m: 1, r: 0.2, e: 0x664400, ei: 0.5 });
    cil(0.25, 0.3, 0.12, ouro, 0, 0, 0, taca, 20); cil(0.05, 0.05, 0.4, ouro, 0, 0.12, 0, taca, 10);
    const copo = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.12, 0.5, 24, 1, true), ouro); copo.position.y = 0.78; taca.add(copo);
    [-1, 1].forEach((s) => { const al = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 6, 16, Math.PI), ouro); al.position.set(s * 0.4, 0.82, 0); al.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2; taca.add(al); });
    tick((dt, t) => { taca.rotation.y = t * 0.8; });
  },

  contato(g, e, tick, cor) {
    // recepção com letreiro
    caixa(3.4, 1.0, 0.8, mat('#1f1a44', { m: 0.3 }), 0, 0.12, -1.2, g);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.06, 0.02), marcaBrilho(neon(cor, 2))); fr.position.set(0, 0.85, -0.79); g.add(fr);
    const texL = texCanvas(512, 120, (c) => { c.fillStyle = '#000'; c.fillRect(0, 0, 512, 120); c.fillStyle = '#25d366'; c.font = 'bold 64px sans-serif'; c.fillText('FALE COMIGO', 34, 84); });
    const let_ = marcaBrilho(tela(3.2, 0.75, texL, 2.2)); let_.position.set(0, 2.5, -2.53); g.add(let_);
    // celular holográfico
    const cel = new THREE.Group(); cel.position.set(0, 1.9, -1.2); g.add(cel);
    const corpoCel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.8, 0.05), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: cor, emissiveIntensity: 1.2, wireframe: true })); cel.add(corpoCel);
    const bolha = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), neon(cor, 2.5)); bolha.position.set(0.32, 0.38, 0); cel.add(bolha);
    // caixa de correio
    cil(0.05, 0.05, 1.0, mat('#555', { m: 0.7 }), 2.4, 0.12, 0.6, g, 8);
    const cx = caixa(0.5, 0.42, 0.7, mat('#ff4d6d', { r: 0.4 }), 2.4, 1.1, 0.6, g);
    const band = caixa(0.04, 0.3, 0.06, mat('#ffd54a'), 2.68, 1.4, 0.75, g);
    // sofá
    caixa(1.6, 0.45, 0.7, mat('#2c2560'), -2.1, 0.12, 1.0, g); caixa(1.6, 0.5, 0.18, mat('#2c2560'), -2.1, 0.5, 0.7, g);
    tick((dt, t) => { cel.rotation.y = Math.sin(t) * 0.5; cel.position.y = 1.9 + Math.sin(t * 2) * 0.08; bolha.scale.setScalar(1 + Math.sin(t * 5) * 0.2); });
    e.api = { bandeira: (v) => { band.rotation.z = v ? -1.2 : 0; } };
  },
};
