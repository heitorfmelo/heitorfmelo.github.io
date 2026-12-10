// Sede Nexora · a ilha em 3D (Three.js): terreno, mar, prédios, robô, clima e caminhão
// © Nexora Team · Heitor Freitas Melo
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { PREDIOS } from './dados.js';

if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
const ILHA = 66, AREIA = 82, PRACA = 14, ANEL = 25;
const C = (h) => new THREE.Color(h);
const forma = (a) => 1 + 0.05 * Math.sin(3 * a + 0.4) + 0.03 * Math.sin(7 * a + 1.3) + 0.02 * Math.sin(11 * a + 2.1);
const limite = (a) => (AREIA - 2.5) * forma(a);
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const posAng = (angGraus, R) => { const a = THREE.MathUtils.degToRad(angGraus); return new THREE.Vector3(R * Math.sin(a), 0, -R * Math.cos(a)); };

// ---------- materiais ----------
const cacheMat = new Map();
function mat(cor, o = {}) {
  const k = cor + JSON.stringify(o);
  if (!cacheMat.has(k)) cacheMat.set(k, new THREE.MeshStandardMaterial({ color: cor, roughness: o.r ?? 0.8, metalness: o.m ?? 0.05, flatShading: o.flat ?? true, emissive: o.e ?? 0, emissiveIntensity: o.ei ?? 1, transparent: !!o.op, opacity: o.op ?? 1 }));
  return cacheMat.get(k);
}
const brilhos = []; // materiais que acendem à noite: [material, intensidadeDia, intensidadeNoite]
function neon(cor, dia = 0.6, noite = 2.6) { const m = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: cor, emissiveIntensity: dia, roughness: 0.4 }); brilhos.push([m, dia, noite]); return m; }
function caixa(w, h, d, m, x = 0, y = 0, z = 0, pai, sombra = true) {
  const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); g.position.set(x, y + h / 2, z);
  g.castShadow = sombra; g.receiveShadow = true; if (pai) pai.add(g); return g;
}
function rcaixa(w, h, d, raio, m, x = 0, y = 0, z = 0, pai) {
  const g = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, raio), m); g.position.set(x, y + h / 2, z);
  g.castShadow = true; g.receiveShadow = true; if (pai) pai.add(g); return g;
}
function cil(rt, rb, h, m, x = 0, y = 0, z = 0, pai, seg = 12) {
  const g = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); g.position.set(x, y + h / 2, z);
  g.castShadow = true; g.receiveShadow = true; if (pai) pai.add(g); return g;
}
function texto(txt, cor, { w = 512, h = 128, fonte = 'bold 78px "Space Grotesk", sans-serif', fundo = 'rgba(0,0,0,0)' } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = fundo; g.fillRect(0, 0, w, h); g.font = fonte; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = cor; g.shadowBlur = 18; g.fillStyle = cor; g.fillText(txt, w / 2, h / 2 + 4); g.shadowBlur = 0; g.fillStyle = '#ffffff'; g.globalAlpha = 0.55; g.fillText(txt, w / 2, h / 2 + 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function placa(txt, cor, larg) {
  const t = texto(txt, cor);
  const m = new THREE.MeshStandardMaterial({ map: t, transparent: true, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.9, roughness: 0.5, depthWrite: false });
  brilhos.push([m, 0.9, 2.2]);
  return new THREE.Mesh(new THREE.PlaneGeometry(larg, larg / 4), m);
}

export function criarMundo(canvas, op = {}) {
  const alta = !op.leve;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: alta, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, alta ? 1.75 : 1.2));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.72;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = alta ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xbfd8ff, 140, 650);
  const cam = new THREE.PerspectiveCamera(52, 1, 0.3, 3000);
  const anim = []; const tick = (f) => anim.push(f);
  const colisores = []; // {t:'c', x, z, r} | {t:'b', x, z, a, hx, hz}
  const alvos = [];     // pontos de interação {id, x, z, olhar}
  const R = rng(2026);

  // ---------- céu ----------
  const sky = new Sky(); sky.scale.setScalar(2500); scene.add(sky);
  const skyU = sky.material.uniforms; skyU.mieCoefficient.value = 0.005; skyU.mieDirectionalG.value = 0.8;
  const domoU = { topo: { value: C('#0b1030') }, horiz: { value: C('#1a1f4a') }, alfa: { value: 1 } };
  const domo = new THREE.Mesh(new THREE.SphereGeometry(1100, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, transparent: true, uniforms: domoU,
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 topo;uniform vec3 horiz;uniform float alfa;varying vec3 p;void main(){float k=smoothstep(-.05,.55,p.y);gl_FragColor=vec4(mix(horiz,topo,k),alfa);}',
  }));
  domo.renderOrder = -2; sky.renderOrder = -3; scene.add(domo);
  const ePos = []; for (let i = 0; i < 1600; i++) { const v = new THREE.Vector3().randomDirection(); if (v.y < 0.05) v.y = Math.abs(v.y) + 0.05; v.multiplyScalar(1000); ePos.push(v.x, v.y, v.z); }
  const eGeo = new THREE.BufferGeometry(); eGeo.setAttribute('position', new THREE.Float32BufferAttribute(ePos, 3));
  const estrelas = new THREE.Points(eGeo, new THREE.PointsMaterial({ color: 0xdfe6ff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); estrelas.renderOrder = -1; scene.add(estrelas);
  const lua = new THREE.Mesh(new THREE.SphereGeometry(26, 24, 16), new THREE.MeshBasicMaterial({ color: 0xf4f1e0, fog: false })); scene.add(lua);

  // luzes
  const hemi = new THREE.HemisphereLight(0xcfe3ff, 0x6b8f4e, 1.1); scene.add(hemi);
  const sol = new THREE.DirectionalLight(0xfff2dc, 2.6); sol.castShadow = true;
  sol.shadow.mapSize.set(alta ? 2048 : 1024, alta ? 2048 : 1024);
  Object.assign(sol.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 1, far: 260 });
  sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.04; scene.add(sol, sol.target);

  // ---------- terreno (grama + areia), feito em anéis ----------
  const aneis = [0, 8, 16, 26, 36, 46, 56, ILHA - 3, ILHA, ILHA + 4, ILHA + 9, AREIA - 3, AREIA, AREIA + 5, AREIA + 14, AREIA + 40];
  const alturas = [0, 0, 0, 0, 0, 0, 0, 0, -0.02, -0.12, -0.3, -0.5, -0.72, -1.6, -3.2, -7];
  const SEG = 160, pos = [], cor = [], idx = [];
  const gA = C('#79b85a'), gB = C('#5e9f47'), gC = C('#8fc663'), areia = C('#ead7a4'), molhada = C('#c9b07a'), fundo = C('#7d8a6a');
  for (let i = 0; i < aneis.length; i++) for (let s = 0; s <= SEG; s++) {
    const a = (s / SEG) * Math.PI * 2, f = aneis[i] > 30 ? forma(a) : 1 + (forma(a) - 1) * (aneis[i] / 30);
    const r = aneis[i] * f + (i > 0 && i < 8 ? (R() - 0.5) * 1.2 : 0);
    pos.push(r * Math.sin(a), alturas[i] + (i > 0 && i < 7 ? (R() - 0.5) * 0.06 : 0), -r * Math.cos(a));
    let c; if (i <= 8) c = gA.clone().lerp(R() < 0.5 ? gB : gC, R() * 0.7); else if (i <= 10) c = areia.clone().lerp(C('#f2e3b8'), R() * 0.5); else if (i <= 12) c = molhada.clone().lerp(areia, R() * 0.3); else c = fundo;
    cor.push(c.r, c.g, c.b);
  }
  for (let i = 0; i < aneis.length - 1; i++) for (let s = 0; s < SEG; s++) { const a = i * (SEG + 1) + s, b = a + SEG + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const tGeo = new THREE.BufferGeometry(); tGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); tGeo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); tGeo.setIndex(idx); tGeo.computeVertexNormals();
  const matTerra = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95, metalness: 0 });
  const terreno = new THREE.Mesh(tGeo, matTerra); terreno.receiveShadow = true; scene.add(terreno);

  // ---------- mar (shader low-poly com espuma) ----------
  const marU = { tempo: { value: 0 }, solDir: { value: new THREE.Vector3(0, 1, 0) }, solCor: { value: C('#ffffff') }, ceuCor: { value: C('#9fc8ff') }, fogCor: { value: C('#bfd8ff') }, fogPerto: { value: 140 }, fogLonge: { value: 650 }, chuva: { value: 0 }, noite: { value: 0 } };
  const mar = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400, alta ? 220 : 120, alta ? 220 : 120), new THREE.ShaderMaterial({
    uniforms: marU, fog: false,
    vertexShader: `uniform float tempo;varying vec3 wp;varying float vd;
      void main(){vec4 w=modelMatrix*vec4(position,1.);float r=length(w.xz);float amp=mix(.12,.55,smoothstep(80.,160.,r));
      w.y+=sin(w.x*.18+tempo*1.1)*amp*.6+cos(w.z*.15+tempo*.9)*amp*.5+sin((w.x+w.z)*.35+tempo*1.7)*amp*.25;
      wp=w.xyz;vec4 mv=viewMatrix*w;vd=-mv.z;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform float tempo;uniform vec3 solDir;uniform vec3 solCor;uniform vec3 ceuCor;uniform vec3 fogCor;uniform float fogPerto;uniform float fogLonge;uniform float chuva;uniform float noite;varying vec3 wp;varying float vd;
      float forma(float a){return 1.+.05*sin(3.*a+.4)+.03*sin(7.*a+1.3)+.02*sin(11.*a+2.1);}
      void main(){vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));if(n.y<0.)n=-n;
        float r=length(wp.xz);float a=atan(wp.x,-wp.z);float borda=${AREIA.toFixed(1)}*forma(a);
        float raso=1.-smoothstep(borda-2.,borda+26.,r);
        vec3 fundo=mix(vec3(.02,.2,.38),vec3(.05,.55,.62),raso);
        float esp=smoothstep(borda+3.5,borda-1.,r+sin(a*40.+tempo*2.)*.8+sin(tempo*1.3)*1.2);
        vec3 v=normalize(cameraPosition-wp);float fr=pow(1.-max(dot(n,v),0.),3.);
        float dif=max(dot(n,solDir),0.);vec3 h=normalize(solDir+v);float esp2=pow(max(dot(n,h),0.),90.)*(1.-chuva*.7);
        vec3 c=fundo*(.45+.55*dif)+mix(ceuCor,vec3(1.),.1)*fr*.55+solCor*esp2*1.4;
        c=mix(c,vec3(.95,.98,1.),esp*.85);c*=mix(1.,.35,noite);
        float f=smoothstep(fogPerto,fogLonge,vd);gl_FragColor=vec4(mix(c,fogCor,f),1.);
        #include <colorspace_fragment>
      }`,
  }));
  mar.rotation.x = -Math.PI / 2; mar.position.y = -0.55; scene.add(mar);

  // ---------- praça, monumento e caminhos ----------
  const pedra = mat('#e6dccb', { r: 0.9 }), pedraEsc = mat('#cdbfa6', { r: 0.9 });
  const praca = new THREE.Mesh(new THREE.CylinderGeometry(PRACA, PRACA, 0.12, 64), pedra); praca.position.y = 0.0; praca.receiveShadow = true; scene.add(praca);
  [6, 10].forEach((r) => { const an = new THREE.Mesh(new THREE.RingGeometry(r - 0.25, r + 0.25, 64), pedraEsc); an.rotation.x = -Math.PI / 2; an.position.y = 0.065; an.receiveShadow = true; scene.add(an); });
  const anelRua = new THREE.Mesh(new THREE.RingGeometry(ANEL - 1.7, ANEL + 1.7, 96), pedra); anelRua.rotation.x = -Math.PI / 2; anelRua.position.y = 0.03; anelRua.receiveShadow = true; scene.add(anelRua);
  function caminho(ang, de, ate, larg = 3.2) {
    const a = THREE.MathUtils.degToRad(ang), len = ate - de;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, len), pedra); m.rotation.order = 'YXZ'; m.rotation.y = -a; m.rotation.x = -Math.PI / 2;
    const p = posAng(ang, de + len / 2); m.position.set(p.x, 0.035, p.z); m.receiveShadow = true; scene.add(m);
  }

  // fonte com o logo da Nexora em 3D
  const fonte = new THREE.Group(); scene.add(fonte);
  cil(6.2, 6.6, 0.7, pedraEsc, 0, 0, 0, fonte, 40);
  const aguaFonte = new THREE.Mesh(new THREE.CylinderGeometry(5.7, 5.7, 0.1, 40), new THREE.MeshStandardMaterial({ color: 0x2aa9d8, roughness: 0.1, metalness: 0.3, emissive: 0x0b4a66, emissiveIntensity: 0.6, transparent: true, opacity: 0.85 }));
  aguaFonte.position.y = 0.6; fonte.add(aguaFonte);
  cil(1.2, 1.7, 1.6, mat('#2b2f45', { r: 0.4, m: 0.5 }), 0, 0.6, 0, fonte, 24);
  const anelNeon = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.06, 8, 48), neon(0x3fc3ff, 1.5, 3)); anelNeon.rotation.x = Math.PI / 2; anelNeon.position.y = 2.25; fonte.add(anelNeon);
  const logoG = new THREE.Group(); logoG.position.y = 4.6; fonte.add(logoG);
  fetch('logo3d.json').then((r) => r.json()).then((formas) => {
    const shapes = formas.map((f) => new THREE.Shape(f.o.map(([x, y]) => new THREE.Vector2(x, y))));
    const geo = new THREE.ExtrudeGeometry(shapes, { depth: 0.45, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.05, bevelSegments: 3, curveSegments: 6 }); geo.center();
    const p = geo.attributes.position, cs = new Float32Array(p.count * 3), a = C('#3fc3ff'), b = C('#8a6cff'), t = new THREE.Color();
    for (let i = 0; i < p.count; i++) { t.copy(a).lerp(b, THREE.MathUtils.clamp((p.getX(i) + 2) / 4, 0, 1)); cs.set([t.r, t.g, t.b], i * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(cs, 3));
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.4, emissive: 0x3d46ff, emissiveIntensity: 0.25 });
    brilhos.push([m, 0.25, 0.9]);
    const logo = new THREE.Mesh(geo, m); logo.scale.setScalar(1.25); logo.castShadow = true; logoG.add(logo);
  }).catch(() => {});
  colisores.push({ t: 'c', x: 0, z: 0, r: 6.8 });
  // jatos d'água
  const jN = 220, jPos = new Float32Array(jN * 3), jVel = [];
  for (let i = 0; i < jN; i++) { jVel.push(new THREE.Vector3()); jPos[i * 3 + 1] = -10; }
  const jGeo = new THREE.BufferGeometry(); jGeo.setAttribute('position', new THREE.BufferAttribute(jPos, 3));
  fonte.add(new THREE.Points(jGeo, new THREE.PointsMaterial({ color: 0xbfefff, size: 0.16, transparent: true, opacity: 0.85, depthWrite: false })));
  let jI = 0;
  tick((dt, t) => {
    logoG.rotation.y = Math.atan2(cam.position.x, cam.position.z) + Math.sin(t * 0.5) * 0.7; logoG.position.y = 4.6 + Math.sin(t * 1.1) * 0.25; anelNeon.rotation.z = t;
    for (let k = 0; k < 4; k++) { const i = jI++ % jN, a = (i % 8) / 8 * Math.PI * 2; jPos.set([Math.cos(a) * 1.7, 2.2, Math.sin(a) * 1.7], i * 3); jVel[i].set(Math.cos(a) * 2.4, 3 + Math.random(), Math.sin(a) * 2.4); }
    for (let i = 0; i < jN; i++) { const v = jVel[i]; if (jPos[i * 3 + 1] < 0.6) continue; v.y -= 9.8 * dt; jPos[i * 3] += v.x * dt; jPos[i * 3 + 1] += v.y * dt; jPos[i * 3 + 2] += v.z * dt; }
    jGeo.attributes.position.needsUpdate = true;
  });
  // bancos ao redor da praça
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 360 + 22.5, p = posAng(a, 11.5), b = new THREE.Group(); b.position.copy(p); b.rotation.y = -THREE.MathUtils.degToRad(a); scene.add(b);
    caixa(2.4, 0.12, 0.7, mat('#a0683c'), 0, 0.45, 0, b); caixa(2.4, 0.5, 0.1, mat('#a0683c'), 0, 0.57, 0.32, b);
    [-1, 1].forEach((s) => caixa(0.1, 0.45, 0.6, mat('#3b3f4a', { m: 0.6 }), s * 1.05, 0, 0, b));
    colisores.push({ t: 'c', x: p.x, z: p.z, r: 1.1 });
  }

  // ---------- postes ----------
  const lampadas = [];
  const angPostes = [];
  for (let i = 0; i < 16; i++) { let a = (i / 16) * 360 + 11; for (const pr of PREDIOS) { let d = ((a - pr.ang) % 360 + 540) % 360 - 180; if (Math.abs(d) < 7) a = pr.ang + (d < 0 ? -7 : 7); } angPostes.push(a); }
  for (let i = 0; i < 16; i++) {
    const a = angPostes[i], p = posAng(a, ANEL + 2.6);
    cil(0.09, 0.12, 4.2, mat('#2f3340', { m: 0.6, r: 0.4 }), p.x, 0, p.z, scene, 8);
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), neon(0xffd9a0, 0.1, 3.2)); l.position.set(p.x, 4.35, p.z); scene.add(l); lampadas.push(l);
    colisores.push({ t: 'c', x: p.x, z: p.z, r: 0.3 });
  }
  const luzesNoite = [0, 4, 8, 12].map((i) => { const p = posAng(angPostes[i], ANEL + 2.6); const L = new THREE.PointLight(0xffc98a, 0, 22, 1.6); L.position.set(p.x, 4, p.z); scene.add(L); return L; });

  // ---------- prédios ----------
  const janelas = new THREE.MeshStandardMaterial({ color: 0x23324a, roughness: 0.2, metalness: 0.4, emissive: 0xffd89a, emissiveIntensity: 0.0 }); brilhos.push([janelas, 0.0, 1.1]);
  const vidro = new THREE.MeshStandardMaterial({ color: 0x9fc6e6, roughness: 0.1, metalness: 0.6, transparent: true, opacity: 0.55 });
  const predios = {};
  function predioBase(p, { w, d, h, parede = '#f3efe7', teto = '#3a3f52' }) {
    const g = new THREE.Group(); const P = posAng(p.ang, p.R); g.position.copy(P); g.rotation.y = Math.atan2(-P.x, -P.z); scene.add(g);
    const cor = C(p.cor);
    const corParede = C(parede).lerp(cor, parede === '#2a2d3e' ? 0 : 0.16).getStyle();
    rcaixa(w, h, d, 0.35, mat(corParede, { r: 0.85, flat: false }), 0, 0, 0, g);
    [-1, 1].forEach((s) => { const j = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.3), janelas); j.position.set(s * Math.min(w / 2 - 1.4, 3.4), h * 0.42, d / 2 + 0.02); g.add(j); });
    rcaixa(w + 0.6, 0.45, d + 0.6, 0.2, mat(cor.clone().lerp(C(teto), 0.45).getStyle(), { r: 0.6, flat: false }), 0, h, 0, g);
    caixa(w + 0.1, 0.35, d + 0.1, mat(C(parede).multiplyScalar(0.72).getStyle(), { r: 0.9 }), 0, 0, 0, g);
    const faixa = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, 0.22, d + 0.05), neon(cor, 0.7, 2.8)); faixa.position.y = h - 0.5; g.add(faixa);
    // janelas nas laterais e fundo
    const nj = Math.max(2, Math.floor(d / 3));
    for (let i = 0; i < nj; i++) [-1, 1].forEach((s) => { const j = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.2), janelas); j.position.set(s * (w / 2 + 0.02), h * 0.55, -d / 2 + (i + 0.5) * (d / nj)); j.rotation.y = s * Math.PI / 2; g.add(j); });
    // porta com moldura neon
    caixa(2.2, 2.9, 0.12, mat('#1e2233', { r: 0.4 }), 0, 0, d / 2 + 0.02, g);
    const mold = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.07, 6, 4, Math.PI), neon(cor, 1, 3)); mold.rotation.z = 0; mold.scale.set(0.95, 1.55, 1); mold.position.set(0, 0.6, d / 2 + 0.1); g.add(mold);
    const tapete = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.6), neon(cor, 0.35, 1.2)); tapete.rotation.x = -Math.PI / 2; tapete.position.set(0, 0.07, d / 2 + 1.2); g.add(tapete);
    // placa
    const pl = placa(p.placa, p.cor, Math.min(w - 0.6, 8)); pl.position.set(0, h - 0.5, d / 2 + 0.25); g.add(pl);
    // colisão e ponto de interação
    g.updateMatrixWorld();
    colisores.push({ t: 'b', x: P.x, z: P.z, a: g.rotation.y, hx: w / 2 + 0.2, hz: d / 2 + 0.2 });
    const porta = new THREE.Vector3(0, 0, d / 2 + 2.4).applyMatrix4(g.matrixWorld);
    alvos.push({ id: p.id, x: porta.x, z: porta.z, olhar: g.rotation.y + Math.PI, raio: 3.6 });
    caminho(p.ang, PRACA, p.R - d / 2);
    const e = { g, P, w, d, h, cor, porta, api: {} }; predios[p.id] = e;
    return e;
  }
  const P_ = Object.fromEntries(PREDIOS.map((p) => [p.id, p]));

  // Estúdio de TV (Agenda)
  { const e = predioBase(P_.agenda, { w: 12, d: 9, h: 6.2, teto: '#2e2a4a' }); const g = e.g;
    const prato = new THREE.Group(); prato.position.set(3.4, 6.7, -1.5); g.add(prato);
    cil(0.12, 0.12, 1.2, mat('#c9ced8', { m: 0.7 }), 0, 0, 0, prato);
    const conc = new THREE.Mesh(new THREE.SphereGeometry(1.4, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2.6), mat('#eef1f6', { r: 0.4, m: 0.3, flat: false })); conc.rotation.x = Math.PI * 0.7; conc.position.y = 1.5; conc.material.side = THREE.DoubleSide; conc.castShadow = true; prato.add(conc);
    const noar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.6, 0.15), neon(0xff2244, 1.4, 3.2)); noar.position.set(-3.6, 4.3, 4.58); g.add(noar);
    const tn = placa('NO AR', '#ff3355', 2.0); tn.position.set(-3.6, 4.3, 4.68); g.add(tn);
    // telão com a programação
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 288; const cg = cv.getContext('2d'); const tt = new THREE.CanvasTexture(cv); tt.colorSpace = THREE.SRGBColorSpace;
    const prog = [['06:30', 'Bom Dia', '#ff4d6d'], ['12:00', 'Jornal', '#ff4d6d'], ['14:00', 'Entrevista', '#a78bfa'], ['16:30', 'Comercial', '#a78bfa']];
    const desenha = (t) => { cg.fillStyle = '#0d0a24'; cg.fillRect(0, 0, 512, 288); cg.fillStyle = '#fff'; cg.font = 'bold 34px sans-serif'; cg.fillText('PROGRAMAÇÃO', 22, 46);
      prog.forEach(([h, n, c], i) => { const y = 74 + i * 52; cg.fillStyle = 'rgba(255,255,255,.06)'; cg.fillRect(16, y, 480, 44); cg.fillStyle = c; cg.fillRect(16, y, 6, 44); cg.fillStyle = '#fff'; cg.font = 'bold 26px monospace'; cg.fillText(h, 32, y + 31); cg.font = '24px sans-serif'; cg.fillText(n, 140, y + 30); if (i === 1 && Math.sin(t * 4) > 0) { cg.fillStyle = '#ff2244'; cg.beginPath(); cg.arc(470, y + 22, 8, 0, 7); cg.fill(); } });
      tt.needsUpdate = true; };
    const telaM = new THREE.MeshStandardMaterial({ color: 0, emissive: 0xffffff, emissiveMap: tt, emissiveIntensity: 1 }); brilhos.push([telaM, 0.9, 1.4]);
    const tl = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.6), telaM); tl.position.set(6.03, 3.4, 0.5); tl.rotation.y = Math.PI / 2; g.add(tl);
    let acc = 0; tick((dt, t) => { noar.material.emissiveIntensity = (Math.sin(t * 3) > -0.2 ? 1 : 0.15) * (noar.material.userData.max || 2.6); acc += dt; if (acc > 0.5) { acc = 0; desenha(t); } conc.rotation.z = Math.sin(t * 0.2) * 0.3; });
    noar.material.userData.max = 2.6;
  }
  // Rádio
  { const e = predioBase(P_.radio, { w: 8, d: 7, h: 4.6, teto: '#4a2f22' }); const g = e.g;
    const torre = new THREE.Group(); torre.position.set(0, 4.9, -1); g.add(torre);
    const ferro = mat('#d9dde6', { m: 0.7, r: 0.3 }), verm = mat('#ff5a3d', { m: 0.3 });
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; const p = cil(0.06, 0.1, 13, i ? ferro : verm, Math.cos(a) * 0.7, 0, Math.sin(a) * 0.7, torre, 6); p.rotation.z = Math.cos(a) * -0.045; p.rotation.x = Math.sin(a) * 0.045; }
    for (let y = 1; y < 13; y += 1.2) { const an = new THREE.Mesh(new THREE.TorusGeometry(0.75 - y * 0.035, 0.03, 4, 3), (y | 0) % 2 ? ferro : verm); an.rotation.x = Math.PI / 2; an.position.y = y; torre.add(an); }
    const topo = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), neon(0xff2244, 1.5, 4)); topo.position.y = 13.3; torre.add(topo);
    const ondas = [0, 1, 2].map(() => { const o = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 6, 48), new THREE.MeshBasicMaterial({ color: e.cor, transparent: true, opacity: 0, depthWrite: false })); o.rotation.x = Math.PI / 2; o.position.y = 13.3; torre.add(o); return o; });
    tick((dt, t) => { topo.material.emissiveIntensity = Math.sin(t * 3) > 0 ? 4 : 0.3; ondas.forEach((o, i) => { const f = (t * 0.45 + i / 3) % 1; o.scale.setScalar(1 + f * 7); o.material.opacity = (1 - f) * 0.6; }); });
  }
  // Refeitório
  { const e = predioBase(P_.refeitorio, { w: 11, d: 8, h: 4.8, teto: '#2d4a3a' }); const g = e.g;
    for (let i = 0; i < 7; i++) { const tol = new THREE.Mesh(new THREE.BoxGeometry(11 / 7, 0.08, 1.8), mat(i % 2 ? '#ffffff' : '#22c97a')); tol.position.set(-5.5 + (i + 0.5) * 11 / 7, 3.55, 4.75); tol.rotation.x = 0.35; tol.castShadow = true; g.add(tol); }
    [[-3.6, 7.2], [3.6, 7.2]].forEach(([x, z]) => {
      cil(0.9, 0.9, 0.08, mat('#ffffff'), x, 0.85, z, g, 18); cil(0.06, 0.06, 0.85, mat('#555'), x, 0, z, g, 6);
      const gu = new THREE.Mesh(new THREE.ConeGeometry(1.6, 0.7, 10), mat('#22c97a')); gu.position.set(x, 2.6, z); gu.castShadow = true; g.add(gu); cil(0.04, 0.04, 2.4, mat('#ddd'), x, 0.3, z, g, 6);
      [0, 2.1, 4.2].forEach((a) => cil(0.28, 0.28, 0.5, mat('#ffb020'), x + Math.cos(a) * 1.3, 0, z + Math.sin(a) * 1.3, g, 10));
      const w = new THREE.Vector3(x, 0, z).applyMatrix4(g.matrixWorld); colisores.push({ t: 'c', x: w.x, z: w.z, r: 1.4 });
    });
  }
  // Galpão do Estoque
  { const p = P_.estoque; const e = predioBase(p, { w: 13, d: 10, h: 5.2, parede: '#e7ecf2', teto: '#344a5a' }); const g = e.g;
    const arco = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 5.4, 10.6, 24, 1, false, -Math.PI / 2, Math.PI), mat('#8ea6b8', { r: 0.5, m: 0.5 })); arco.rotation.z = Math.PI / 2; arco.rotation.y = Math.PI / 2; arco.scale.set(1, 1, 0.45); arco.position.y = 5.6; arco.castShadow = true; g.add(arco);
    for (let i = 0; i < 6; i++) { const ps = new THREE.Group(); ps.position.set(-6.4 + (i % 3) * 1.8, 0, 6.2 + Math.floor(i / 3) * 1.6); ps.rotation.y = R() * 0.3; g.add(ps); caixa(1.4, 0.15, 1.2, mat('#a77b4a'), 0, 0, 0, ps); const n = 1 + Math.floor(R() * 3); for (let k = 0; k < n; k++) caixa(1.1, 0.7, 0.95, mat(k % 2 ? '#c99257' : '#b78048'), 0, 0.15 + k * 0.7, 0, ps); }
    const w1 = new THREE.Vector3(-4.6, 0, 7).applyMatrix4(g.matrixWorld); colisores.push({ t: 'b', x: w1.x, z: w1.z, a: g.rotation.y, hx: 2.4, hz: 1.6 });
  }
  // Pátio da GSI (escritório pequeno + caminhão)
  { const e = predioBase(P_.gsi, { w: 7, d: 6, h: 4, teto: '#5a3c12' }); const g = e.g;
    for (let i = 0; i < 9; i++) { const x = -9 + i * 2.2; cil(0.07, 0.07, 1.2, mat('#ffb020'), x, 0, -4.2, g, 6); }
    [[-6, 5], [-7, 6.5], [6.5, 6], [7.5, 4.5]].forEach(([x, z]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.75, 10), mat('#ff7a1a')); c.position.set(x, 0.38, z); c.castShadow = true; g.add(c); });
  }
  // Barbearia & Tattoo
  { const e = predioBase(P_.studio, { w: 9, d: 7.5, h: 4.6, parede: '#fbeef7', teto: '#3a1f3a' }); const g = e.g;
    const vit = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), vidro); vit.position.set(-2.9, 1.8, 3.77); g.add(vit);
    const vit2 = vit.clone(); vit2.position.x = 2.9; g.add(vit2);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256; const cg = cv.getContext('2d'); cg.fillStyle = '#fff'; cg.fillRect(0, 0, 64, 256);
    for (let i = -4; i < 12; i++) { cg.fillStyle = i % 2 ? '#ff2bd6' : '#3fc3ff'; cg.beginPath(); cg.moveTo(0, i * 32); cg.lineTo(64, i * 32 - 40); cg.lineTo(64, i * 32 - 20); cg.lineTo(0, i * 32 + 20); cg.fill(); }
    const tp = new THREE.CanvasTexture(cv); tp.wrapS = tp.wrapT = THREE.RepeatWrapping; tp.colorSpace = THREE.SRGBColorSpace;
    const pm = new THREE.MeshStandardMaterial({ map: tp, emissive: 0xffffff, emissiveMap: tp, emissiveIntensity: 0.5 }); brilhos.push([pm, 0.4, 1.6]);
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 2, 20, 1, true), pm); poste.position.set(1.9, 2.0, 3.95); g.add(poste);
    cil(0.34, 0.34, 0.15, mat('#d9dde6', { m: 0.8 }), 1.9, 0.92, 3.95, g); cil(0.34, 0.34, 0.15, mat('#d9dde6', { m: 0.8 }), 1.9, 3.0, 3.95, g);
    tick((dt) => { tp.offset.y -= dt * 0.4; });
  }
  // Cofre de Licenças
  { const e = predioBase(P_.licencas, { w: 9, d: 9, h: 5.6, parede: '#2a2d3e', teto: '#141625' }); const g = e.g;
    for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(9.06, 0.06, 0.06), neon(0xffd54a, 0.4, 2)); l.position.set(0, 0.8 + i * 0.75, 4.53); g.add(l); }
    const escudo = new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), new THREE.MeshStandardMaterial({ color: 0, emissive: 0xffd54a, emissiveIntensity: 1.4, wireframe: true })); escudo.position.y = 8.2; g.add(escudo); brilhos.push([escudo.material, 1.2, 3]);
    tick((dt, t) => { escudo.rotation.y = t; escudo.position.y = 8.2 + Math.sin(t * 1.5) * 0.3; });
  }
  // Escritório do Heitor (com mural dos cases)
  { const e = predioBase(P_.escritorio, { w: 11, d: 8, h: 5, parede: '#f4f6fa', teto: '#233046' }); const g = e.g;
    const vit = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.4), vidro); vit.position.set(-3.4, 2.2, 4.02); g.add(vit);
    for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(2, 0.08, 1.3), mat('#1d3a6e', { m: 0.6, r: 0.3 })); s.position.set(-3 + i * 2.6, 5.75, -1); s.rotation.x = -0.3; s.castShadow = true; g.add(s); }
    // mural com fotos dos cases
    const mural = new THREE.Group(); mural.position.set(7.6, 0, 4.5); mural.rotation.y = -0.5; g.add(mural);
    caixa(0.18, 2.2, 0.18, mat('#3b3f4a'), -2.1, 0, 0, mural); caixa(0.18, 2.2, 0.18, mat('#3b3f4a'), 2.1, 0, 0, mural);
    caixa(4.6, 2.4, 0.15, mat('#1e2233'), 0, 1.6, 0, mural);
    const ld = new THREE.TextureLoader();
    ['radio_farol', 'agenda_quadro', 'memorandos', 'gsi_site'].forEach((n, i) => {
      const m = new THREE.MeshStandardMaterial({ color: 0x333344, roughness: 0.6 });
      const q = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.05), m); q.position.set(-1.08 + (i % 2) * 2.16, 3.4 - Math.floor(i / 2) * 1.15, 0.09); mural.add(q);
      ld.load(`../portfolio/img/${n}.jpg`, (t) => { t.colorSpace = THREE.SRGBColorSpace; m.map = t; m.color.set(0xffffff); m.emissive.set(0xffffff); m.emissiveMap = t; m.emissiveIntensity = 0.25; m.needsUpdate = true; });
    });
    const w = new THREE.Vector3(7.6, 0, 4.5).applyMatrix4(g.matrixWorld); colisores.push({ t: 'c', x: w.x, z: w.z, r: 2.3 });
  }
  // Farol (contato), na praia
  { const p = P_.farol, P = posAng(p.ang, p.R), g = new THREE.Group(); g.position.copy(P); g.rotation.y = Math.atan2(-P.x, -P.z); scene.add(g);
    cil(3, 3.4, 0.8, mat('#9aa3ad', { r: 0.9 }), 0, -0.2, 0, g, 16);
    for (let i = 0; i < 5; i++) cil(2.1 - (i + 1) * 0.18, 2.1 - i * 0.18, 2.4, mat(i % 2 ? '#ffffff' : '#e8353a', { r: 0.6, flat: false }), 0, 0.6 + i * 2.4, 0, g, 24);
    cil(1.3, 1.3, 0.3, mat('#2b2f45'), 0, 12.6, 0, g, 20);
    const lanterna = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.6, 16), new THREE.MeshStandardMaterial({ color: 0xfff6c8, emissive: 0xffe28a, emissiveIntensity: 1.2, transparent: true, opacity: 0.9 })); lanterna.position.y = 13.7; g.add(lanterna); brilhos.push([lanterna.material, 0.6, 3.5]);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    cone.geometry.translate(0, -0.5, 0); cone.geometry.rotateX(-Math.PI / 2); cone.scale.set(14, 14, 60); const feixe = new THREE.Group(); feixe.position.y = 13.7; feixe.add(cone); g.add(feixe);
    const ct = new THREE.Mesh(new THREE.ConeGeometry(1.5, 1.4, 16), mat('#e8353a', { flat: false })); ct.position.y = 15.2; ct.castShadow = true; g.add(ct);
    caixa(1.6, 2.4, 0.2, mat('#1e2233'), 0, 0.6, 2.0, g);
    const mold = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.07, 6, 4, Math.PI), neon(C(p.cor), 1, 3)); mold.scale.set(0.95, 1.5, 1); mold.position.set(0, 1.2, 2.12); g.add(mold);
    const pl = placa('FALE COMIGO', p.cor, 5); pl.position.set(0, 5.6, 2.02); pl.rotation.x = -0.05; g.add(pl);
    g.updateMatrixWorld(); colisores.push({ t: 'c', x: P.x, z: P.z, r: 3.3 });
    const porta = new THREE.Vector3(0, 0, 4.4).applyMatrix4(g.matrixWorld); alvos.push({ id: 'farol', x: porta.x, z: porta.z, olhar: g.rotation.y + Math.PI, raio: 3.4 });
    predios.farol = { g, P, porta, cor: C(p.cor) };
    tick((dt, t) => { feixe.rotation.y = t * 0.8; cone.material.opacity = estado.noite * 0.22 + estado.nuvens * 0.04; });
  }

  // píer de madeira
  const pierA = THREE.MathUtils.degToRad(118), pierDe = AREIA * forma(pierA) - 8, pierAte = pierDe + 26;
  { const g = new THREE.Group(); g.rotation.y = -pierA; scene.add(g);
    for (let z = pierDe; z < pierAte; z += 0.9) caixa(3.2, 0.14, 0.8, mat(z % 1.8 < 0.9 ? '#a67c52' : '#9a7049'), 0, 0.1, -z, g);
    for (let z = pierDe + 2; z < pierAte; z += 3) [-1.5, 1.5].forEach((x) => cil(0.14, 0.14, 2.6, mat('#6b4c30'), x, -2.4, -z, g, 6));
  }
  const noPier = (x, z) => { const ca = Math.cos(pierA), sa = Math.sin(pierA); const lz = x * sa - z * ca; const lx = x * ca + z * sa; return Math.abs(lx) < 1.5 && lz > pierDe - 1 && lz < pierAte - 0.5; };

  // ---------- obras (entregas do minijogo) ----------
  const obras = [{ ang: 28, R: 56 }, { ang: 108, R: 57 }, { ang: 232, R: 55 }].map((o, i) => {
    const P = posAng(o.ang, o.R), g = new THREE.Group(); g.position.copy(P); g.rotation.y = R() * 6; scene.add(g);
    caixa(3, 0.6, 3, mat('#d9c38f'), -2.5, 0, 1.5, g); const ar = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.4, 8), mat('#d4b06a')); ar.position.set(2.4, 0.7, -1.4); ar.castShadow = true; g.add(ar);
    // gruinha
    cil(0.18, 0.18, 7, mat('#ffb020', { m: 0.3 }), -3, 0, -2.6, g, 6); caixa(6, 0.3, 0.3, mat('#ffb020', { m: 0.3 }), -1, 7, -2.6, g);
    [[1, 2], [-1, 2.5], [0.5, -2.5]].forEach(([x, z]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.75, 10), mat('#ff7a1a')); c.position.set(x, 0.38, z); g.add(c); });
    const farol = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 40, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xffb020, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    farol.position.y = 20; g.add(farol);
    let nuvem = null;
    if (i === 1) { nuvem = new THREE.Group(); nuvem.position.y = 9; g.add(nuvem); for (let k = 0; k < 6; k++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4 + R(), 0), mat('#5b6170', { r: 1 })); s.position.set((R() - 0.5) * 5, R(), (R() - 0.5) * 3); nuvem.add(s); } nuvem.visible = false; }
    colisores.push({ t: 'c', x: P.x, z: P.z, r: 1.2 });
    return { P, g, farol, nuvem, semSinal: i === 1 };
  });

  // ---------- vegetação (instanciada) ----------
  const ocupado = (x, z, m = 0) => {
    const r = Math.hypot(x, z); if (r < PRACA + 2 + m) return true; if (Math.abs(r - ANEL) < 3.2 + m) return true;
    for (const p of PREDIOS) { const P = posAng(p.ang, p.R); if (Math.hypot(x - P.x, z - P.z) < 10 + m) return true; const a = Math.atan2(x, -z), pa = THREE.MathUtils.degToRad(p.ang); let d = Math.abs(a - pa); d = Math.min(d, Math.PI * 2 - d); if (d * r < 3 + m && r < p.R) return true; }
    for (const o of obras) if (Math.hypot(x - o.P.x, z - o.P.z) < 7 + m) return true;
    if (noPier(x, z)) return true;
    return false;
  };
  const tronco = mat('#7a5232'), copaCores = ['#3f8f3a', '#4fa046', '#2f7a34', '#68b04c'];
  const nArv = alta ? 70 : 40, arvT = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.32, 1.8, 6), tronco, nArv), arvC = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.5, 0), mat('#ffffff', { r: 0.9 }), nArv);
  arvT.castShadow = arvC.castShadow = true; arvT.receiveShadow = arvC.receiveShadow = true;
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3();
  let ia = 0; for (let tent = 0; ia < nArv && tent < 3000; tent++) {
    const a = R() * Math.PI * 2, r = 18 + R() * (ILHA - 22); const x = r * Math.sin(a), z = -r * Math.cos(a); if (ocupado(x, z, 1)) continue;
    const s = 0.8 + R() * 0.7; M4.compose(V.set(x, 0.9 * s, z), Q.identity(), S.set(s, s, s)); arvT.setMatrixAt(ia, M4);
    Q.setFromEuler(new THREE.Euler(R(), R() * 6, R())); M4.compose(V.set(x, (1.8 + 1.1) * s, z), Q, S.set(s * (0.9 + R() * 0.3), s * (1 + R() * 0.4), s)); arvC.setMatrixAt(ia, M4); arvC.setColorAt(ia, C(copaCores[(R() * 4) | 0]));
    colisores.push({ t: 'c', x, z, r: 0.5 * s }); ia++;
  }
  arvT.count = arvC.count = ia; scene.add(arvT, arvC);
  // coqueiros na orla
  const segs = []; for (let i = 0; i < 7; i++) { const g = new THREE.CylinderGeometry(0.2 - i * 0.015, 0.26 - i * 0.015, 1.05, 6); g.translate(i * i * 0.04, 0.52 + i * 1.0, 0); segs.push(g); }
  const troncoCoq = mergeGeometries(segs);
  const folhas = []; for (let i = 0; i < 7; i++) { const f = new THREE.BoxGeometry(0.5, 0.05, 3.2); f.translate(0, 0, 1.6); f.rotateX(0.45); f.rotateY((i / 7) * Math.PI * 2); f.translate(36 * 0.04, 7.1, 0); folhas.push(f); }
  const coco = new THREE.SphereGeometry(0.22, 6, 5); coco.translate(36 * 0.04, 6.85, 0.25); folhas.push(coco);
  const copaCoq = mergeGeometries(folhas.map((g) => g.toNonIndexed ? g.toNonIndexed() : g));
  const nCoq = alta ? 34 : 22, coqT = new THREE.InstancedMesh(troncoCoq, mat('#9b7651'), nCoq), coqF = new THREE.InstancedMesh(copaCoq, mat('#3e9a3b', { r: 0.8 }), nCoq);
  coqT.castShadow = coqF.castShadow = true;
  let ic = 0; for (let tent = 0; ic < nCoq && tent < 2000; tent++) {
    const a = R() * Math.PI * 2, r = (ILHA - 1 + R() * 10) * forma(a); const x = r * Math.sin(a), z = -r * Math.cos(a); if (ocupado(x, z, 0)) continue;
    const s = 0.85 + R() * 0.35; Q.setFromEuler(new THREE.Euler(0, R() * 6.28, 0)); M4.compose(V.set(x, -0.1, z), Q, S.set(s, s, s)); coqT.setMatrixAt(ic, M4); coqF.setMatrixAt(ic, M4);
    colisores.push({ t: 'c', x, z, r: 0.4 }); ic++;
  }
  coqT.count = coqF.count = ic; scene.add(coqT, coqF);
  // flores e pedras
  const nFl = alta ? 260 : 120, flores = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.13, 0), mat('#ffffff', { r: 0.7 }), nFl); const cf = ['#ff6b9a', '#ffd54a', '#ffffff', '#b38bff', '#ff8a3d'];
  let ifl = 0; for (let tent = 0; ifl < nFl && tent < 4000; tent++) { const a = R() * 6.28, r = 16 + R() * (ILHA - 18); const x = r * Math.sin(a), z = -r * Math.cos(a); if (ocupado(x, z, -1)) continue; M4.compose(V.set(x, 0.12, z), Q.identity(), S.setScalar(0.7 + R() * 0.6)); flores.setMatrixAt(ifl, M4); flores.setColorAt(ifl, C(cf[(R() * 5) | 0])); ifl++; }
  flores.count = ifl; scene.add(flores);
  const nPd = 26, pedras = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.8, 0), mat('#8f949c', { r: 0.9 }), nPd); pedras.castShadow = true;
  for (let i = 0; i < nPd; i++) { const a = R() * 6.28, r = (AREIA - 1 + R() * 5) * forma(a); const x = r * Math.sin(a), z = -r * Math.cos(a); Q.setFromEuler(new THREE.Euler(R() * 3, R() * 3, R() * 3)); M4.compose(V.set(x, -0.4, z), Q, S.set(0.6 + R() * 1.4, 0.5 + R() * 0.8, 0.6 + R())); pedras.setMatrixAt(i, M4); }
  scene.add(pedras);

  // ---------- nuvens e gaivotas ----------
  const nuvens = [];
  for (let i = 0; i < 22; i++) {
    const g = new THREE.Group(); const n = 4 + ((R() * 4) | 0);
    for (let k = 0; k < n; k++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(3 + R() * 3, 0), mat('#ffffff', { r: 1 })); s.position.set((R() - 0.5) * 12, R() * 2.5, (R() - 0.5) * 6); s.scale.y = 0.65; g.add(s); }
    g.position.set((R() - 0.5) * 360, 48 + R() * 26, (R() - 0.5) * 360); g.userData.v = 1 + R() * 2; scene.add(g); nuvens.push(g);
  }
  const matNuvem = (cinza) => nuvens.forEach((g) => g.children.forEach((s) => { s.material = mat(cinza, { r: 1 }); }));
  const gaivotas = [];
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group(); const asa = new THREE.BoxGeometry(1.1, 0.04, 0.3);
    const ae = new THREE.Mesh(asa, mat('#ffffff')); ae.position.x = -0.55; const ad = ae.clone(); ad.position.x = 0.55;
    const ce = new THREE.Group(), cd = new THREE.Group(); ce.add(ae); cd.add(ad); g.add(ce, cd); caixa(0.25, 0.2, 0.6, mat('#eeeeee'), 0, -0.1, 0, g, false);
    g.userData = { ce, cd, r: 30 + R() * 50, h: 16 + R() * 10, v: 0.15 + R() * 0.15, f: R() * 6 }; scene.add(g); gaivotas.push(g);
  }
  tick((dt, t) => {
    nuvens.forEach((g) => { g.position.x += g.userData.v * dt * (1 + estado.vento * 0.05); if (g.position.x > 200) g.position.x = -200; });
    gaivotas.forEach((g) => { const u = g.userData, a = t * u.v + u.f; g.position.set(Math.sin(a) * u.r, u.h + Math.sin(t + u.f) * 1.5, Math.cos(a) * u.r); g.rotation.y = a + Math.PI / 2 + Math.PI; const b = Math.sin(t * 8 + u.f) * 0.5; u.ce.rotation.z = b; u.cd.rotation.z = -b; g.visible = estado.noite < 0.5 && estado.chuva < 0.6; });
  });

  // ---------- chips colecionáveis ----------
  const chipsPos = [
    [0, PRACA + 3.5, 'pr'], [22, 47], [62, 54], [100, 47], [145, 54], [185, 46], [236, 47], [278, 54], [322, 47],
    [118, 0, 'pier'], [340, 74], [70, 75],
  ].map(([a, r, k]) => { if (k === 'pier') { const z = pierAte - 2; return new THREE.Vector3(z * Math.sin(pierA), 1.3, -z * Math.cos(pierA)); } const p = posAng(a, r); p.y = 1.3; return p; });
  const chipGeo = new THREE.OctahedronGeometry(0.45, 0);
  const chips = chipsPos.map((p, i) => {
    const g = new THREE.Group(); g.position.copy(p); scene.add(g);
    const m = new THREE.MeshStandardMaterial({ color: 0x3fc3ff, emissive: i % 2 ? 0x8a6cff : 0x3fc3ff, emissiveIntensity: 1.4, metalness: 0.6, roughness: 0.2 });
    const c = new THREE.Mesh(chipGeo, m); c.castShadow = true; g.add(c);
    const an = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.035, 6, 32), new THREE.MeshBasicMaterial({ color: i % 2 ? 0x8a6cff : 0x3fc3ff, transparent: true, opacity: 0.7 })); an.rotation.x = Math.PI / 2; g.add(an);
    return { g, c, an, pego: false, i };
  });
  tick((dt, t) => chips.forEach((ch) => { if (ch.pego && ch.g.scale.x > 0.01) { ch.g.scale.multiplyScalar(0.85); ch.g.position.y += dt * 4; if (ch.g.scale.x < 0.02) ch.g.visible = false; } ch.c.rotation.y = t * 2 + ch.i; ch.g.position.y = ch.pego ? ch.g.position.y : 1.3 + Math.sin(t * 2 + ch.i) * 0.25; ch.an.scale.setScalar(1 + Math.sin(t * 3 + ch.i) * 0.15); }));

  // ---------- o robô Heitor ----------
  const robo = criarRobo(); scene.add(robo.g);
  robo.g.position.set(0, 0, PRACA + 4);

  // ---------- caminhão da GSI ----------
  const caminhao = criarCaminhao(); scene.add(caminhao.g);
  const vagaGsi = new THREE.Vector3(6.5, 0, 4.2).applyMatrix4(predios.gsi.g.matrixWorld);
  caminhao.g.position.copy(vagaGsi); caminhao.g.rotation.y = predios.gsi.g.rotation.y + Math.PI / 2;

  // ---------- chuva ----------
  const nGotas = alta ? 5000 : 2200, gPos = new Float32Array(nGotas * 6);
  for (let i = 0; i < nGotas; i++) { const x = (Math.random() - 0.5) * 90, y = Math.random() * 40, z = (Math.random() - 0.5) * 90; gPos.set([x, y, z, x + 0.12, y + 0.9, z], i * 6); }
  const gGeo = new THREE.BufferGeometry(); gGeo.setAttribute('position', new THREE.BufferAttribute(gPos, 3));
  const chuvaM = new THREE.LineSegments(gGeo, new THREE.LineBasicMaterial({ color: 0xb8c9e6, transparent: true, opacity: 0.45, depthWrite: false })); chuvaM.frustumCulled = false; scene.add(chuvaM);

  // ---------- fogos ----------
  const fN = 600, fPos = new Float32Array(fN * 3), fCor = new Float32Array(fN * 3), fVel = Array.from({ length: fN }, () => new THREE.Vector3()), fVida = new Float32Array(fN);
  const fGeo = new THREE.BufferGeometry(); fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3)); fGeo.setAttribute('color', new THREE.BufferAttribute(fCor, 3));
  const fogosM = new THREE.Points(fGeo, new THREE.PointsMaterial({ size: 0.6, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); fogosM.frustumCulled = false; scene.add(fogosM);
  let fI = 0;
  function estoura(x, y, z, cor) { const c = C(cor); for (let k = 0; k < 90; k++) { const i = fI++ % fN; fPos.set([x, y, z], i * 3); fVel[i].randomDirection().multiplyScalar(8 + Math.random() * 6); fCor.set([c.r, c.g, c.b], i * 3); fVida[i] = 1.6 + Math.random(); } }
  tick((dt) => { for (let i = 0; i < fN; i++) { if (fVida[i] <= 0) { fPos[i * 3 + 1] = -999; continue; } fVida[i] -= dt; const v = fVel[i]; v.y -= 6 * dt; v.multiplyScalar(0.985); fPos[i * 3] += v.x * dt; fPos[i * 3 + 1] += v.y * dt; fPos[i * 3 + 2] += v.z * dt; } fGeo.attributes.position.needsUpdate = true; });

  // ---------- pós-processamento ----------
  let composer = null, bloom = null;
  if (alta) { composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam)); bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.35, 0.5, 0.88); composer.addPass(bloom); composer.addPass(new OutputPass()); }

  // ---------- clima ----------
  const estado = { nuvens: 0.1, chuva: 0, neblina: 0, noite: 0, trovoada: false, vento: 8, hora: 12 };
  let flash = 0, proxTrovao = 6;
  function setClima(e) {
    Object.assign(estado, { nuvens: e.nuvens, chuva: e.chuva, neblina: e.neblina, trovoada: e.trovoada, hora: e.hora, vento: e.vento ?? 8 });
    const h = e.hora, dia = h >= 5.6 && h <= 18.4;
    const el = dia ? Math.sin(((h - 5.6) / 12.8) * Math.PI) : -0.4; // -1..1
    const elev = THREE.MathUtils.degToRad(el * 72), az = THREE.MathUtils.degToRad(h < 12 ? 95 : 265 - (18.4 - h) * 2);
    const sp = new THREE.Vector3().setFromSphericalCoords(1, Math.PI / 2 - elev, az);
    const noite = THREE.MathUtils.clamp(1 - (el + 0.08) / 0.22, 0, 1); estado.noite = noite;
    const crep = THREE.MathUtils.clamp(1 - Math.abs(el) / 0.4, 0, 1) * (1 - noite); // pôr do sol
    const cinza = THREE.MathUtils.clamp(Math.max(e.nuvens - 0.6, 0) / 0.4 + e.chuva, 0, 1);
    skyU.sunPosition.value.copy(sp); skyU.turbidity.value = 1.6 + e.nuvens * 7; skyU.rayleigh.value = 0.9 + crep * 2.2 + e.nuvens * 0.8; skyU.mieCoefficient.value = 0.003 + crep * 0.004;
    sky.visible = noite < 0.95 && cinza < 0.9;
    const topoDia = C('#6f7d90').lerp(C('#4c5566'), e.chuva), horizDia = C('#aab4c2').lerp(C('#8a94a3'), e.chuva);
    domoU.topo.value.copy(topoDia).lerp(C('#050818'), noite); domoU.horiz.value.copy(horizDia).lerp(C('#141a3a'), noite);
    domoU.alfa.value = sky.visible ? Math.min(1, noite * 1.2) : 1; domo.visible = domoU.alfa.value > 0.01;
    estrelas.material.opacity = noite * (1 - e.nuvens * 0.8);
    lua.position.copy(new THREE.Vector3().setFromSphericalCoords(900, Math.PI / 2 - 0.7, THREE.MathUtils.degToRad(140))); lua.visible = noite > 0.3 && e.nuvens < 0.85;
    // luz do sol / lua
    const solDir = noite > 0.5 ? lua.position.clone().normalize() : sp.clone();
    sol.position.copy(solDir).multiplyScalar(120); sol.intensity = noite > 0.5 ? 0.45 * (1 - e.nuvens * 0.6) : (0.8 + 2.2 * Math.max(el, 0.1)) * (1 - cinza * 0.65) * (1 - noite);
    sol.color.copy(noite > 0.5 ? C('#9fb2ff') : C('#fff2dc').lerp(C('#ffb26b'), crep));
    hemi.color.copy(C('#cfe3ff').lerp(C('#9aa6b8'), cinza).lerp(C('#3a4a8a'), noite)); hemi.groundColor.copy(C('#6b8f4e').lerp(C('#1a2230'), noite));
    hemi.intensity = (1.2 - cinza * 0.15) * (1 - noite * 0.45);
    const neb = C('#a9c8ec').lerp(C('#ffb98a'), crep * 0.6).lerp(C('#8a94a3'), cinza).lerp(C('#0b1026'), noite);
    scene.fog.color.copy(neb); scene.fog.near = 90 + (1 - e.chuva) * 90 - e.neblina * 60; scene.fog.far = 900 - e.chuva * 560 - e.neblina * 640;
    marU.solDir.value.copy(solDir); marU.solCor.value.copy(sol.color).multiplyScalar(Math.min(1.4, sol.intensity)); marU.ceuCor.value.copy(neb); marU.fogCor.value.copy(neb);
    marU.fogPerto.value = scene.fog.near; marU.fogLonge.value = scene.fog.far; marU.chuva.value = e.chuva; marU.noite.value = noite * 0.8;
    renderer.toneMappingExposure = 0.78 + noite * 0.08;
    // brilhos (janelas, neon, postes)
    brilhos.forEach(([m, d, n]) => { m.emissiveIntensity = THREE.MathUtils.lerp(d, n, Math.max(noite, cinza * 0.5)); });
    luzesNoite.forEach((l) => { l.intensity = noite * 14; });
    if (bloom) { bloom.strength = 0.22 + noite * 0.38; bloom.threshold = 0.9 - noite * 0.05; }
    // nuvens visíveis e cor
    nuvens.forEach((g, i) => { g.visible = i < Math.round(e.nuvens * nuvens.length); });
    matNuvem(noite > 0.5 ? '#3a4260' : cinza > 0.3 ? '#8d95a3' : '#ffffff');
    // chão molhado
    matTerra.roughness = 0.95 - e.chuva * 0.5; matTerra.color.setScalar(1 - e.chuva * 0.25); pedra.color.set('#e6dccb').multiplyScalar(1 - e.chuva * 0.25); pedra.roughness = 0.9 - e.chuva * 0.5;
    chuvaM.visible = e.chuva > 0.02; chuvaM.geometry.setDrawRange(0, Math.floor(nGotas * e.chuva) * 2);
  }

  // ---------- câmera e controles ----------
  const ctrl = { yaw: 0, pitch: 0.34, dist: 10, alvoDist: 10, teclas: { f: 0, t: 0, e: 0, d: 0, corre: 0 }, joy: { x: 0, y: 0 }, pausado: false, ultimoGiro: -9 };
  const vel = new THREE.Vector3(); let vy = 0, noChao = true, dirOlhar = Math.PI;
  const alvoCam = new THREE.Vector3(), posCam = new THREE.Vector3(); let primeira = true;
  function girar(dx, dy) { ctrl.yaw -= dx * 0.005; ctrl.pitch = THREE.MathUtils.clamp(ctrl.pitch + dy * 0.004, 0.06, 1.25); ctrl.ultimoGiro = relogio.elapsedTime; }
  let arrasto = null;
  canvas.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') return; arrasto = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); op.gesto && op.gesto(); });
  canvas.addEventListener('pointermove', (e) => { if (!arrasto) return; girar(e.clientX - arrasto.x, e.clientY - arrasto.y); arrasto = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener('pointerup', () => { arrasto = null; });
  canvas.addEventListener('wheel', (e) => { ctrl.alvoDist = THREE.MathUtils.clamp(ctrl.alvoDist + e.deltaY * 0.01, 4.5, 22); e.preventDefault(); }, { passive: false });

  function colide(p, raio) {
    if (!cmh.ativo && raio < 1) { const q = caminhao.g.position, dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz); if (d < 2.6 && d > 1e-4) { p.x = q.x + (dx / d) * 2.6; p.z = q.z + (dz / d) * 2.6; } }
    for (const c of colisores) {
      if (c.t === 'c') { const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), m = c.r + raio; if (d < m && d > 1e-4) { p.x = c.x + (dx / d) * m; p.z = c.z + (dz / d) * m; } }
      else {
        const dx = p.x - c.x, dz = p.z - c.z; if (dx * dx + dz * dz > (c.hx + c.hz + raio + 2) ** 2) continue;
        const ca = Math.cos(c.a), sa = Math.sin(c.a); const lx = dx * ca - dz * sa, lz = dx * sa + dz * ca;
        const qx = THREE.MathUtils.clamp(lx, -c.hx, c.hx), qz = THREE.MathUtils.clamp(lz, -c.hz, c.hz); let ox = lx - qx, oz = lz - qz; const d = Math.hypot(ox, oz);
        let nx = lx, nz = lz;
        if (d > 1e-4) { if (d >= raio) continue; nx = qx + (ox / d) * raio; nz = qz + (oz / d) * raio; }
        else { const px = c.hx - Math.abs(lx), pz = c.hz - Math.abs(lz); if (px < pz) nx = Math.sign(lx || 1) * (c.hx + raio); else nz = Math.sign(lz || 1) * (c.hz + raio); }
        p.x = c.x + nx * ca + nz * sa; p.z = c.z - nx * sa + nz * ca;
      }
    }
    const a = Math.atan2(p.x, -p.z), r = Math.hypot(p.x, p.z), L = limite(a);
    if (r > L && !noPier(p.x, p.z)) { p.x *= L / r; p.z *= L / r; }
  }

  // ---------- modo caminhão ----------
  const cmh = { ativo: false, v: 0, rumo: 0, cb: null };
  function iniciarCaminhao(cb) {
    cmh.ativo = true; cmh.v = 0; cmh.rumo = caminhao.g.rotation.y; cmh.cb = cb; robo.g.visible = false; ctrl.alvoDist = 15;
    obras.forEach((o) => { o.farol.material.opacity = 0.28; if (o.nuvem) o.nuvem.visible = true; });
  }
  function pararCaminhao() {
    cmh.ativo = false; robo.g.visible = true; ctrl.alvoDist = 10;
    const lado = new THREE.Vector3(2.6, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), caminhao.g.rotation.y); robo.g.position.copy(caminhao.g.position).add(lado); colide(robo.g.position, 0.5);
    obras.forEach((o) => { o.farol.material.opacity = 0; if (o.nuvem) o.nuvem.visible = false; });
  }
  function obraAtiva(i, on) { obras[i].farol.material.opacity = on ? 0.28 : 0.05; obras[i].farol.material.color.set(on ? 0xffb020 : 0x22ff88); }

  // ---------- laço ----------
  const relogio = new THREE.Clock(); let tPasso = 0, rodando = true, aoQuadro = () => {}, aoChip = () => {}, aoPouso = () => {};
  function redimensiona() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; cam.aspect = w / h; cam.fov = w / h < 0.8 ? 62 : 52; cam.updateProjectionMatrix(); renderer.setSize(w, h, false); if (composer) { composer.setSize(w, h); bloom.setSize(w / 2, h / 2); } }
  new ResizeObserver(redimensiona).observe(canvas); redimensiona();
  document.addEventListener('visibilitychange', () => { rodando = !document.hidden; });

  const fwd = new THREE.Vector3(), dir = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  let fps = 60, acum = 0, quadros = 0, lento = 0;
  function laco() {
    requestAnimationFrame(laco);
    if (!rodando) { relogio.getDelta(); return; }
    const dt = Math.min(relogio.getDelta(), 0.05), t = relogio.elapsedTime;
    marU.tempo.value = t;
    // entrada
    const k = ctrl.teclas; let ix = (k.d - k.e) + ctrl.joy.x, iy = (k.f - k.t) + ctrl.joy.y;
    if (ctrl.pausado) ix = iy = 0;
    const mag = Math.min(1, Math.hypot(ix, iy)); const correndo = k.corre || Math.hypot(ctrl.joy.x, ctrl.joy.y) > 0.92;
    if (!cmh.ativo) {
      fwd.set(-Math.sin(ctrl.yaw), 0, -Math.cos(ctrl.yaw)); const dirX = new THREE.Vector3(Math.cos(ctrl.yaw), 0, -Math.sin(ctrl.yaw));
      dir.set(0, 0, 0).addScaledVector(fwd, iy).addScaledVector(dirX, ix); if (dir.lengthSq() > 1) dir.normalize();
      const vMax = correndo ? 11 : 5.6;
      vel.lerp(dir.multiplyScalar(vMax * (mag > 0 ? 1 : 0)), Math.min(1, dt * (mag > 0 ? 9 : 12)));
      const p = robo.g.position; p.x += vel.x * dt; p.z += vel.z * dt;
      vy -= 22 * dt; p.y += vy * dt; if (p.y <= 0) { if (!noChao && vy < -6) aoPouso(); p.y = 0; vy = 0; noChao = true; }
      colide(p, 0.5);
      const v = Math.hypot(vel.x, vel.z);
      if (v > 0.3) { dirOlhar = lerpAng(dirOlhar, Math.atan2(vel.x, vel.z), Math.min(1, dt * 12)); }
      robo.g.rotation.y = dirOlhar;
      robo.anima(dt, t, v, noChao);
      if (v > 0.5 && noChao) { tPasso += dt * v; if (tPasso > 2.2) { tPasso = 0; const r = Math.hypot(p.x, p.z); op.passo && op.passo(r > ILHA * forma(Math.atan2(p.x, -p.z)) + 9); } }
      // chips
      chips.forEach((ch) => { if (!ch.pego && ch.g.position.distanceTo(V.set(p.x, 1.3, p.z)) < 1.6) { ch.pego = true; aoChip(ch.i); } });
      alvoCam.set(p.x, p.y * 0.5 + 2.3, p.z);
    } else {
      const thr = iy, st = -ix;
      cmh.v += thr * (thr * cmh.v < 0 ? 26 : 14) * dt; cmh.v *= Math.pow(0.55, dt); cmh.v = THREE.MathUtils.clamp(cmh.v, -6, 19);
      cmh.rumo += st * dt * THREE.MathUtils.clamp(cmh.v / 6, -1, 1) * 1.6;
      const g = caminhao.g, p = g.position; p.x += Math.sin(cmh.rumo) * cmh.v * dt; p.z += Math.cos(cmh.rumo) * cmh.v * dt;
      const antes = p.clone(); colide(p, 1.8); if (antes.distanceToSquared(p) > 1e-4) cmh.v *= 0.6;
      g.rotation.y = cmh.rumo; caminhao.anima(dt, cmh.v, st, estado.noite);
      if (t - ctrl.ultimoGiro > 1.2) ctrl.yaw = lerpAng(ctrl.yaw, cmh.rumo + Math.PI, Math.min(1, dt * 2));
      alvoCam.set(p.x, 2.2, p.z);
      op.motor && op.motor(Math.abs(cmh.v));
      if (cmh.cb) cmh.cb(p);
    }
    // câmera
    ctrl.dist += (ctrl.alvoDist - ctrl.dist) * Math.min(1, dt * 4);
    const cp = Math.cos(ctrl.pitch), sp = Math.sin(ctrl.pitch);
    posCam.set(alvoCam.x + Math.sin(ctrl.yaw) * cp * ctrl.dist, alvoCam.y + sp * ctrl.dist, alvoCam.z + Math.cos(ctrl.yaw) * cp * ctrl.dist);
    if (posCam.y < 0.8) posCam.y = 0.8;
    if (primeira) { cam.position.copy(posCam); primeira = false; } else cam.position.lerp(posCam, Math.min(1, dt * 8));
    cam.lookAt(alvoCam);
    // sombra segue o robô
    sol.target.position.copy(alvoCam); sol.target.updateMatrixWorld();
    { const d = (noiteOuLua() ? lua.position.clone().normalize() : skyU.sunPosition.value.clone().normalize()); sol.position.copy(alvoCam).addScaledVector(d, 120); }
    // chuva acompanha a câmera
    if (chuvaM.visible) {
      const n = Math.floor(nGotas * estado.chuva), qd = 34 * dt; chuvaM.position.set(cam.position.x, 0, cam.position.z);
      for (let i = 0; i < n; i++) { const b = i * 6; gPos[b + 1] -= qd; gPos[b + 4] -= qd; gPos[b] += 0.05 * qd * 0.1; gPos[b + 3] += 0.05 * qd * 0.1; if (gPos[b + 1] < -2) { const y = 36 + Math.random() * 6; gPos[b + 1] = y; gPos[b + 4] = y + 0.9; } }
      gGeo.attributes.position.needsUpdate = true;
    }
    if (estado.trovoada) { proxTrovao -= dt; if (proxTrovao < 0) { proxTrovao = 7 + Math.random() * 14; flash = 0.35; op.trovao && op.trovao(); } }
    if (flash > 0) { flash -= dt; hemi.intensity = hemiBase + (Math.random() > 0.5 ? 3 : 0); } else if (estado.trovoada) setHemiBase();
    anim.forEach((f) => f(dt, t));
    composer ? composer.render() : renderer.render(scene, cam);
    aoQuadro(dt);
    // desempenho
    acum += dt; quadros++; if (acum > 2) { fps = quadros / acum; if (fps < 26 && composer) { lento++; if (lento > 1) { composer = null; renderer.setPixelRatio(1); redimensiona(); } } else lento = 0; acum = 0; quadros = 0; }
  }
  let hemiBase = 1.1; const setHemiBase = () => { hemi.intensity = hemiBase; };
  const noiteOuLua = () => estado.noite > 0.5;
  const _setClima = setClima;
  function setClimaPub(e) { _setClima(e); hemiBase = hemi.intensity; }
  laco();

  function lerpAng(a, b, k) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + d * k; }
  const proj = new THREE.Vector3();

  return {
    ctrl, girar, setClima: setClimaPub, estado, robo, obras, chips, alvos, predios, cmh, caminhao,
    set aoQuadro(f) { aoQuadro = f; }, set aoChip(f) { aoChip = f; }, set aoPouso(f) { aoPouso = f; },
    pular() { if (noChao && !cmh.ativo && !ctrl.pausado) { vy = 8.2; noChao = false; op.pulo && op.pulo(); } },
    perto() { if (cmh.ativo) return null; const p = robo.g.position; let m = null, md = 99; alvos.forEach((a) => { const d = Math.hypot(p.x - a.x, p.z - a.z); if (d < a.raio && d < md) { md = d; m = a.id; } }); return m; },
    posicao: () => (cmh.ativo ? caminhao.g.position : robo.g.position),
    rumo: () => (cmh.ativo ? cmh.rumo : dirOlhar), yaw: () => ctrl.yaw,
    teleporta(id) { const a = alvos.find((x) => x.id === id); if (!a) return; robo.g.position.set(a.x, 0, a.z); colide(robo.g.position, 0.5); dirOlhar = a.olhar; ctrl.yaw = a.olhar + Math.PI; vel.set(0, 0, 0); primeira = true; },
    projetar(v3) { proj.copy(v3).project(cam); return { x: (proj.x * 0.5 + 0.5) * canvas.clientWidth, y: (-proj.y * 0.5 + 0.5) * canvas.clientHeight, atras: proj.z > 1 }; },
    caminhaoIniciar: iniciarCaminhao, caminhaoParar: pararCaminhao, obraAtiva,
    fogos() { let n = 0; const id = setInterval(() => { estoura((Math.random() - 0.5) * 30, 26 + Math.random() * 10, (Math.random() - 0.5) * 30, ['#3fc3ff', '#8a6cff', '#ff2bd6', '#ffd54a', '#22ff88'][n % 5]); op.fogos && op.fogos(); if (++n > 12) clearInterval(id); }, 420); },
    fps: () => fps, mapa: { ILHA, AREIA, forma, PRACA, ANEL },
  };
}

// ---------- robô inspirado no Heitor: cabelo ondulado, óculos redondos dourados, cavanhaque e camisa grafite ----------
function criarRobo() {
  const g = new THREE.Group(); const corpo = new THREE.Group(); g.add(corpo);
  const casco = mat('#eef1f6', { r: 0.35, m: 0.25, flat: false }), metal = mat('#a9b0bd', { r: 0.3, m: 0.8, flat: false }), camisa = mat('#5a6270', { r: 0.7, flat: false }), camisaEsc = mat('#2e3b58', { r: 0.8, flat: false });
  const cab1 = mat('#5b3b26', { r: 0.8 }), cab2 = mat('#6f4a30', { r: 0.8 }), ouro = mat('#d8b878', { r: 0.25, m: 0.95, flat: false });
  // pernas
  const pernas = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.17, 0.95, 0); corpo.add(p);
    const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.32, 4, 10), camisaEsc); c.position.y = -0.25; c.castShadow = true; p.add(c);
    const j = new THREE.Group(); j.position.y = -0.5; p.add(j);
    const cn = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.28, 4, 10), metal); cn.position.y = -0.18; cn.castShadow = true; j.add(cn);
    const pe = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.13, 0.36, 3, 0.05), casco); pe.position.set(0, -0.4, 0.05); pe.castShadow = true; j.add(pe);
    const sola = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.34), neon(0x3fc3ff, 1.2, 2.4)); sola.position.set(0, -0.47, 0.05); j.add(sola);
    return { p, j }; });
  // tronco (camisa grafite com gola e botões)
  const tronco = new THREE.Mesh(new RoundedBoxGeometry(0.78, 0.8, 0.46, 4, 0.14), camisa); tronco.position.y = 1.4; tronco.castShadow = true; corpo.add(tronco);
  [-1, 1].forEach((s) => { const gl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.13, 0.05), camisaEsc); gl.position.set(s * 0.1, 1.77, 0.22); gl.rotation.z = s * 0.5; corpo.add(gl); });
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), mat('#f2f2f2')); b.position.set(0, 1.62 - i * 0.18, 0.235); corpo.add(b); }
  const tl = new THREE.TextureLoader().load('img/nexora-simbolo.png'); tl.colorSpace = THREE.SRGBColorSpace;
  const emb = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.12), new THREE.MeshStandardMaterial({ map: tl, transparent: true, emissive: 0xffffff, emissiveMap: tl, emissiveIntensity: 0.8, depthWrite: false })); emb.position.set(-0.2, 1.6, 0.232); corpo.add(emb);
  const cinto = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.035, 6, 24), neon(0x3fc3ff, 0.8, 2)); cinto.rotation.x = Math.PI / 2; cinto.scale.z = 0.62; cinto.position.y = 1.04; corpo.add(cinto);
  // braços
  const bracos = [-1, 1].map((s) => { const b = new THREE.Group(); b.position.set(s * 0.47, 1.68, 0); corpo.add(b);
    const om = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), camisa); om.castShadow = true; b.add(om);
    const s1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.24, 4, 8), camisa); s1.position.y = -0.22; s1.castShadow = true; b.add(s1);
    const cot = new THREE.Group(); cot.position.y = -0.42; b.add(cot);
    const s2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.22, 4, 8), metal); s2.position.y = -0.15; s2.castShadow = true; cot.add(s2);
    const mao = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), casco); mao.position.y = -0.34; mao.castShadow = true; cot.add(mao);
    return { b, cot }; });
  // cabeça
  const cab = new THREE.Group(); cab.position.y = 2.0; corpo.add(cab);
  cil(0.09, 0.11, 0.14, metal, 0, -0.18, 0, cab, 10);
  const cranio = new THREE.Mesh(new RoundedBoxGeometry(0.74, 0.62, 0.62, 4, 0.2), casco); cranio.position.y = 0.2; cranio.castShadow = true; cab.add(cranio);
  // tela do rosto com olhos, bigode e cavanhaque
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 192; const cg = cv.getContext('2d'); const tf = new THREE.CanvasTexture(cv); tf.colorSpace = THREE.SRGBColorSpace;
  let expressao = 'normal', piscar = 0;
  function rosto() {
    const gr = cg.createLinearGradient(0, 0, 0, 192); gr.addColorStop(0, '#13203d'); gr.addColorStop(1, '#070c1a'); cg.fillStyle = gr; cg.beginPath(); cg.roundRect(0, 0, 256, 192, 46); cg.fill();
    cg.shadowColor = '#7fe3ff'; cg.shadowBlur = 16; cg.fillStyle = '#c9f4ff'; cg.strokeStyle = '#c9f4ff'; cg.lineWidth = 10; cg.lineCap = 'round';
    [78, 178].forEach((x) => {
      if (expressao === 'feliz') { cg.beginPath(); cg.arc(x, 88, 18, Math.PI * 1.1, Math.PI * 1.9); cg.stroke(); }
      else { const h = Math.max(4, 40 * (1 - piscar)); cg.beginPath(); cg.roundRect(x - 15, 80 - h / 2, 30, h, 12); cg.fill(); }
    });
    cg.shadowBlur = 0;
    // bigode e cavanhaque (fios castanhos, como na foto)
    cg.strokeStyle = '#7a5235'; cg.lineWidth = 7; cg.beginPath(); cg.moveTo(104, 136); cg.quadraticCurveTo(128, 128, 152, 136); cg.stroke();
    cg.fillStyle = '#7a5235'; cg.beginPath(); cg.roundRect(118, 160, 20, 22, 8); cg.fill();
    cg.strokeStyle = '#c9f4ff'; cg.lineWidth = 5; cg.beginPath(); if (expressao === 'feliz') cg.arc(128, 140, 16, 0.2 * Math.PI, 0.8 * Math.PI); else cg.arc(128, 132, 18, 0.32 * Math.PI, 0.68 * Math.PI); cg.stroke();
    tf.needsUpdate = true;
  }
  rosto();
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.45), new THREE.MeshStandardMaterial({ map: tf, emissive: 0xffffff, emissiveMap: tf, emissiveIntensity: 0.9, roughness: 0.15, metalness: 0.2 }));
  face.position.set(0, 0.17, 0.313); cab.add(face);
  // óculos redondos dourados alinhados aos olhos
  [-1, 1].forEach((s) => { const aro = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.013, 8, 28), ouro); aro.position.set(s * 0.117, 0.205, 0.33); cab.add(aro);
    const haste = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.36), ouro); haste.position.set(s * 0.33, 0.215, 0.16); cab.add(haste);
    const lente = new THREE.Mesh(new THREE.CircleGeometry(0.095, 24), new THREE.MeshStandardMaterial({ color: 0xd9c9ff, transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.5 })); lente.position.set(s * 0.117, 0.205, 0.328); cab.add(lente); });
  const ponte = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.04, 6), ouro); ponte.rotation.z = Math.PI / 2; ponte.position.set(0, 0.215, 0.33); cab.add(ponte);
  // orelhas com anel de luz
  [-1, 1].forEach((s) => { const o = cil(0.08, 0.08, 0.06, metal, 0, 0, 0, null, 14); o.rotation.z = Math.PI / 2; o.position.set(s * 0.39, 0.18, 0); cab.add(o); const an = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 18), neon(0x3fc3ff, 1.2, 2.4)); an.rotation.y = Math.PI / 2; an.position.set(s * 0.425, 0.18, 0); cab.add(an); });
  // cabelo ondulado com volume em cima e laterais curtas
  const cabelo = new THREE.Group(); cab.add(cabelo);
  const tufos = [[-0.24, 0.5, 0.2, 0.15], [-0.08, 0.56, 0.24, 0.16], [0.09, 0.57, 0.22, 0.16], [0.24, 0.52, 0.17, 0.14], [-0.2, 0.58, 0.02, 0.16], [0, 0.62, 0.05, 0.17], [0.18, 0.6, 0.0, 0.16], [-0.18, 0.56, -0.18, 0.15], [0.02, 0.58, -0.17, 0.16], [0.2, 0.55, -0.16, 0.14], [-0.1, 0.5, -0.29, 0.13], [0.1, 0.5, -0.29, 0.13], [-0.32, 0.4, 0.08, 0.1], [0.32, 0.42, 0.06, 0.1], [-0.31, 0.38, -0.14, 0.1], [0.31, 0.38, -0.14, 0.1], [0.14, 0.6, 0.26, 0.11], [-0.02, 0.63, 0.25, 0.1]];
  tufos.forEach(([x, y, z, r], i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), i % 3 ? cab1 : cab2); m.position.set(x, y, z); m.scale.y = 0.72; m.rotation.set(i, i * 2, 0); m.castShadow = true; cabelo.add(m); });
  const lateral = new THREE.Mesh(new RoundedBoxGeometry(0.77, 0.2, 0.6, 3, 0.08), mat('#3e2a1c', { r: 0.9 })); lateral.position.set(0, 0.42, -0.04); cabelo.add(lateral);

  let tPisca = 2, tRosto = 0, comemora = 0, acena = 0, fase = 0;
  function anima(dt, t, v, chao) {
    const ritmo = v > 7 ? 13 : 9; fase += dt * (v > 0.3 ? ritmo * Math.min(1.2, v / 5) : 0);
    const s = Math.sin(fase), amp = Math.min(1, v / 5.5) * (v > 7 ? 1.1 : 0.75);
    pernas[0].p.rotation.x = s * amp; pernas[1].p.rotation.x = -s * amp;
    pernas[0].j.rotation.x = Math.max(0, -Math.cos(fase)) * amp * 0.9; pernas[1].j.rotation.x = Math.max(0, Math.cos(fase)) * amp * 0.9;
    bracos[0].b.rotation.x = -s * amp * 0.9; bracos[1].b.rotation.x = s * amp * 0.9; bracos[0].cot.rotation.x = -0.3 - amp * 0.5; bracos[1].cot.rotation.x = -0.3 - amp * 0.5;
    bracos[0].b.rotation.z = 0.06; bracos[1].b.rotation.z = -0.06;
    corpo.position.y = v > 0.3 ? Math.abs(Math.cos(fase)) * 0.07 * amp : Math.sin(t * 2.2) * 0.015;
    corpo.rotation.x = v > 7 ? 0.12 : v > 0.3 ? 0.05 : 0;
    if (!chao) { bracos[0].b.rotation.x = -2.4; bracos[1].b.rotation.x = -2.4; pernas[0].j.rotation.x = 0.8; pernas[1].j.rotation.x = 0.3; }
    if (acena > 0) { acena -= dt; bracos[1].b.rotation.x = -2.7; bracos[1].b.rotation.z = -0.4 + Math.sin(t * 14) * 0.35; bracos[1].cot.rotation.x = -0.4; }
    if (comemora > 0) { comemora -= dt; corpo.position.y += Math.abs(Math.sin(t * 9)) * 0.25; bracos[0].b.rotation.x = bracos[1].b.rotation.x = -2.8; bracos[0].b.rotation.z = 0.3; bracos[1].b.rotation.z = -0.3; }
    cab.rotation.y = v < 0.3 ? Math.sin(t * 0.6) * 0.25 : 0; cab.rotation.z = v < 0.3 ? Math.sin(t * 0.9) * 0.04 : 0;
    cabelo.position.y = v > 0.3 ? Math.abs(Math.cos(fase)) * 0.012 : 0;
    // olhos
    tPisca -= dt; if (tPisca < 0) { piscar = 1; tPisca = 2 + Math.random() * 3; } if (piscar > 0) { piscar = Math.max(0, piscar - dt * 7); tRosto = 0; }
    tRosto -= dt; if (tRosto <= 0) { tRosto = 0.05; rosto(); }
    if (expressao === 'feliz' && comemora <= 0 && acena <= 0) expressao = 'normal';
  }
  return { g, anima, acenar() { acena = 1.6; expressao = 'feliz'; }, comemorar() { comemora = 2.2; expressao = 'feliz'; } };
}

function criarCaminhao() {
  const g = new THREE.Group(); const c = new THREE.Group(); g.add(c);
  rcaixa(2.3, 2.3, 4.2, 0.15, mat('#f5f3ee', { flat: false }), 0, 0.75, -0.9, c);
  rcaixa(2.3, 1.8, 1.8, 0.25, mat('#ffb020', { flat: false, r: 0.4, m: 0.2 }), 0, 0.75, 2.1, c);
  const pb = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.8), new THREE.MeshStandardMaterial({ color: 0x9fd8ff, roughness: 0.05, metalness: 0.7 })); pb.position.set(0, 2.05, 3.01); pb.rotation.x = -0.15; c.add(pb);
  const fx = new THREE.Mesh(new THREE.BoxGeometry(2.33, 0.25, 4.22), neon(0xffb020, 0.6, 2)); fx.position.set(0, 2.2, -0.9); c.add(fx);
  const pl = placa('GSI', '#ffb020', 2.6); pl.position.set(1.17, 1.9, -0.9); pl.rotation.y = Math.PI / 2; c.add(pl); const pl2 = pl.clone(); pl2.position.x = -1.17; pl2.rotation.y = -Math.PI / 2; c.add(pl2);
  const rodas = [[-1.15, 2.1], [1.15, 2.1], [-1.15, -1.9], [1.15, -1.9]].map(([x, z]) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.38, 16), mat('#1b1d24', { r: 0.9 })); r.rotation.z = Math.PI / 2; r.position.set(x, 0.48, z); r.castShadow = true; g.add(r); return r; });
  const farois = [-0.7, 0.7].map((x) => { const f = new THREE.Mesh(new THREE.CircleGeometry(0.18, 14), neon(0xfff3d6, 1, 4)); f.position.set(x, 1.25, 3.02); c.add(f); return f; });
  const luz = new THREE.SpotLight(0xfff1d0, 0, 40, 0.5, 0.5, 1.2); luz.position.set(0, 1.4, 3.2); const alvo = new THREE.Object3D(); alvo.position.set(0, 0, 14); g.add(luz, alvo); luz.target = alvo;
  let giro = 0;
  return { g, anima(dt, v, st, noite) { giro += v * dt / 0.48; rodas.forEach((r, i) => { r.rotation.x = giro; if (i < 2) r.rotation.y = st * 0.4; }); c.rotation.z = -st * Math.min(1, Math.abs(v) / 15) * 0.05; luz.intensity = noite * 60; } };
}
