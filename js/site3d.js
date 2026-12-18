// مشهد 3D للموقع (weso.live و weso.live/deck): مكتب ستريمر حقيقي، والكاميرا بتتحرك مع السكرول.
// خفيف على الجهاز: بيرسم بس والصفحة قدامك، وبيقلل الجودة على الموبايل، ولو الجهاز مش بيدعم 3D الصفحة بتفضل زي ما هي.
import * as THREE from '../vendor/three/three.module.min.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);

function roundRectShape(w, h, r) {
  const s = new THREE.Shape(); const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
function roundBox(w, h, d, r, mat) {
  const g = new THREE.ExtrudeGeometry(roundRectShape(w, h, r), { depth: d, bevelEnabled: true, bevelThickness: Math.min(r, d) * .35, bevelSize: Math.min(r, d) * .35, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, -d / 2); return new THREE.Mesh(g, mat);
}
// شاشة بحواف مدوّرة: الصورة بتتقص على الحواف
function screenPlane(w, h, r, tex) {
  const g = new THREE.ShapeGeometry(roundRectShape(w, h, r), 8);
  const pos = g.attributes.position, uv = [];
  for (let i = 0; i < pos.count; i++) uv.push(pos.getX(i) / w + .5, pos.getY(i) / h + .5);
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
}
function glyphTexture(ch, color, size = 128) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d');
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${size * .62}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;
  if (color) { x.fillStyle = color; x.shadowColor = color; x.shadowBlur = size * .12; }
  x.fillText(ch, size / 2, size / 2 + size * .04);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function glowTexture(stops) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([o, col]) => g.addColorStop(o, col));
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); return t;
}
function stripTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 4; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 512, 0);
  ['#7c6cff', '#ff3d7f', '#22d3ee', '#34d399', '#ffcc4d', '#7c6cff'].forEach((col, i, a) => g.addColorStop(i / (a.length - 1), col));
  x.fillStyle = g; x.fillRect(0, 0, 512, 4);
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function init(opts) {
  const o = Object.assign({ shots: {}, stops: [], focus: 'desk', keys: false }, opts || {});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 760px)').matches;
  const canvas = document.createElement('canvas');
  canvas.className = 'scene3d'; canvas.setAttribute('aria-hidden', 'true');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return null; } // الجهاز مش بيدعم: الصفحة زي ما هي
  document.body.prepend(canvas);
  document.documentElement.classList.add('has3d');
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x06070b, 6, 16);
  const camera = new THREE.PerspectiveCamera(small ? 50 : 38, 1, .05, 40);
  const loader = new THREE.TextureLoader();
  const tex = (u) => { const t = loader.load(u); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

  // ---------- الإضاءة ----------
  scene.add(new THREE.HemisphereLight(0x8a80ff, 0x0b0a14, .55));
  const key = new THREE.DirectionalLight(0xffffff, .9); key.position.set(2, 4, 3); scene.add(key);
  const pv = new THREE.PointLight(0x7c6cff, 18, 7, 1.6); pv.position.set(-1.6, 1.6, -.4); scene.add(pv);
  const pp = new THREE.PointLight(0xff3d7f, 14, 7, 1.6); pp.position.set(1.8, 1.4, -.3); scene.add(pp);
  const pc = new THREE.PointLight(0x22d3ee, 8, 5, 1.6); pc.position.set(-1, .6, 1.2); scene.add(pc);

  const matDark = new THREE.MeshStandardMaterial({ color: 0x14151f, roughness: .55, metalness: .4 });
  const matDesk = new THREE.MeshStandardMaterial({ color: 0x0f1018, roughness: .35, metalness: .25 });
  const matMetal = new THREE.MeshStandardMaterial({ color: 0x2a2c3d, roughness: .3, metalness: .85 });

  const rig = new THREE.Group(); scene.add(rig);

  // ---------- الحيطة والإضاءة اللي وراها ----------
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), new THREE.MeshStandardMaterial({ color: 0x0a0b12, roughness: .9 }));
  wall.position.set(0, 1.6, -1.6); rig.add(wall);
  const glowV = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture([[0, 'rgba(124,108,255,.85)'], [1, 'rgba(124,108,255,0)']]), blending: THREE.AdditiveBlending, depthWrite: false }));
  glowV.scale.set(5, 3.2, 1); glowV.position.set(-1.2, 1.5, -1.55); rig.add(glowV);
  const glowP = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture([[0, 'rgba(255,61,127,.7)'], [1, 'rgba(255,61,127,0)']]), blending: THREE.AdditiveBlending, depthWrite: false }));
  glowP.scale.set(4.4, 3, 1); glowP.position.set(1.5, 1.3, -1.55); rig.add(glowP);
  const strip = stripTexture();
  const led = new THREE.Mesh(new THREE.PlaneGeometry(5.4, .035), new THREE.MeshBasicMaterial({ map: strip, toneMapped: false }));
  led.position.set(0, 2.35, -1.58); rig.add(led);

  // ---------- المكتب ----------
  const desk = roundBox(3.4, 1.5, .07, .06, matDesk); desk.rotation.x = -Math.PI / 2; desk.position.set(0, 0, -.1); rig.add(desk);
  const deskEdge = new THREE.Mesh(new THREE.PlaneGeometry(3.3, .02), new THREE.MeshBasicMaterial({ map: strip, toneMapped: false }));
  deskEdge.position.set(0, -.04, .66); rig.add(deskEdge);

  // ---------- الشاشة الكبيرة (البرنامج) ----------
  const mon = new THREE.Group(); mon.position.set(-.15, .78, -.55); rig.add(mon);
  const monBody = roundBox(1.72, .99, .045, .035, matDark); mon.add(monBody);
  const monScreen = screenPlane(1.66, .93, .025, tex(o.shots.main)); monScreen.position.z = .038; mon.add(monScreen);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.03, .04, .42, 16), matMetal); neck.position.set(0, -.62, -.06); mon.add(neck);
  const foot = roundBox(.42, .22, .025, .05, matMetal); foot.rotation.x = -Math.PI / 2; foot.position.set(0, -.8, .0); mon.add(foot);

  // ---------- الشاشة التانية (البث) ----------
  const mon2 = new THREE.Group(); mon2.position.set(1.32, .66, -.38); mon2.rotation.y = -.5; rig.add(mon2);
  mon2.add(roundBox(1.04, .62, .04, .03, matDark));
  const s2 = screenPlane(.99, .57, .02, tex(o.shots.stream)); s2.position.z = .033; mon2.add(s2);
  const n2 = new THREE.Mesh(new THREE.CylinderGeometry(.025, .03, .36, 12), matMetal); n2.position.set(0, -.48, -.05); mon2.add(n2);

  // ---------- الموبايل على الحامل (الـ Deck) ----------
  const phone = new THREE.Group(); phone.position.set(-1.12, .3, .12); phone.rotation.set(-.18, .42, 0); rig.add(phone);
  phone.add(roundBox(.25, .52, .025, .035, new THREE.MeshStandardMaterial({ color: 0x1b1c27, roughness: .25, metalness: .7 })));
  const ps = screenPlane(.232, .5, .028, tex(o.shots.phone)); ps.position.z = .024; phone.add(ps);
  const stand = new THREE.Mesh(new THREE.BoxGeometry(.2, .02, .16), matMetal); stand.position.set(0, -.27, .03); phone.add(stand);
  const phoneGlow = new THREE.PointLight(0x7c6cff, 1.2, 1.2, 2); phoneGlow.position.set(0, -.1, -.2); phone.add(phoneGlow);

  // ---------- الكيبورد ----------
  const kb = roundBox(1.05, .34, .035, .03, matDark); kb.rotation.x = -Math.PI / 2 + .06; kb.position.set(-.1, .03, .28); rig.add(kb);
  const kbGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.02, .31), new THREE.MeshBasicMaterial({ map: strip, transparent: true, opacity: .32, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  kbGlow.rotation.x = -Math.PI / 2 + .06; kbGlow.position.set(-.1, .055, .28); rig.add(kbGlow);
  // ماوس
  const mouse = new THREE.Mesh(new THREE.CapsuleGeometry(.05, .06, 6, 12), matDark); mouse.rotation.x = Math.PI / 2; mouse.scale.set(1, 1, .55); mouse.position.set(.7, .03, .3); rig.add(mouse);

  // ---------- المايك بحلقة نيون (واقف على المكتب، ما بيغطيش الشاشات) ----------
  const mic = new THREE.Group(); mic.position.set(.95, 0, .32); mic.rotation.y = -.5; rig.add(mic);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.09, .1, .02, 24), matMetal); base.position.y = .01; mic.add(base);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .2, 10), matMetal); rod.position.y = .11; mic.add(rod);
  const micHead = new THREE.Mesh(new THREE.CapsuleGeometry(.055, .12, 8, 16), new THREE.MeshStandardMaterial({ color: 0x1a1a22, roughness: .5, metalness: .6 }));
  micHead.position.set(0, .3, 0); micHead.rotation.x = .25; mic.add(micHead);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.075, .007, 8, 40), new THREE.MeshBasicMaterial({ color: 0xff3d7f, toneMapped: false }));
  ring.position.copy(micHead.position); ring.rotation.x = Math.PI / 2 + .25; mic.add(ring);

  // ---------- الهدايا اللي طالعة لفوق ----------
  const gifts = [];
  const G = ['🌹', '🦁', '💎', '🎁', '❤️', '🚀', '👑', '🍩'];
  const gTex = G.map((g) => glyphTexture(g));
  const nG = small ? 10 : 22;
  for (let i = 0; i < nG; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: gTex[i % gTex.length], transparent: true, depthWrite: false }));
    const sz = .12 + Math.random() * .14; s.scale.set(sz, sz, 1);
    s.userData = { x: (Math.random() - .5) * 4.4, z: -1.2 + Math.random() * 1.6, y: Math.random() * 2.8, v: .08 + Math.random() * .12, ph: Math.random() * 6 };
    rig.add(s); gifts.push(s);
  }

  // ---------- زراير الـ Deck الطايرة (صفحة الـ Deck) ----------
  const keys = [];
  if (o.keys) {
    const K = [['♪', '#ff5fa2'], ['⚙', '#e8e9ee'], ['🎚', '#22d3ee'], ['⏱', '#ffcc4d'], ['🎁', '#ffcc4d'], ['👁', '#34d399'], ['🎮', '#b4aaff'], ['🔊', '#38bdf8']];
    const kMat = new THREE.MeshStandardMaterial({ color: 0x191a28, roughness: .35, metalness: .55 });
    K.forEach(([g, col], i) => {
      const k = new THREE.Group();
      k.add(roundBox(.16, .16, .05, .035, kMat));
      const face = new THREE.Mesh(new THREE.PlaneGeometry(.12, .12), new THREE.MeshBasicMaterial({ map: glyphTexture(g, col), transparent: true, toneMapped: false }));
      face.position.z = .04; k.add(face);
      const a = (i / K.length) * Math.PI * 2;
      k.userData = { a, r: .42 + (i % 2) * .1, y: .05 + (i % 3) * .14, sp: .18 + (i % 4) * .03 };
      phone.add(k); keys.push(k);
    });
  }

  // ---------- الكاميرا والسكرول ----------
  // كل محطة: at = نسبة السكرول (0..1)، pos = مكان الكاميرا، look = بتبص على إيه، dim = قد إيه المشهد يخفت ورا الكلام
  const stops = (o.stops.length ? o.stops : [{ at: 0, pos: [2.2, 1.5, 3.4], look: [-.2, .6, -.4], dim: 0 }]).map((s) => ({ ...s, pos: new THREE.Vector3(...s.pos), look: new THREE.Vector3(...s.look) }));
  // محطة مربوطة بقسم في الصفحة (el): مكانها بيتحسب من مكان القسم نفسه، فالحركة بتفضل ماشية مع الكلام مهما الصفحة طولت
  function placeStops() {
    const max = document.documentElement.scrollHeight - innerHeight;
    stops.forEach((st) => {
      if (!st.el) return; const el = document.querySelector(st.el); if (!el || max <= 0) return;
      const y = el.getBoundingClientRect().top + scrollY - innerHeight * (st.off != null ? st.off : .25);
      st.at = clamp(y / max, 0, 1);
    });
    stops.sort((x, y) => x.at - y.at);
  }
  placeStops(); addEventListener('load', placeStops); setTimeout(placeStops, 1500);
  const camPos = stops[0].pos.clone(), camLook = stops[0].look.clone();
  const tgtPos = new THREE.Vector3(), tgtLook = new THREE.Vector3();
  let dim = stops[0].dim || 0, dimT = dim;
  const mouseP = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', (e) => { mouseP.tx = e.clientX / innerWidth - .5; mouseP.ty = e.clientY / innerHeight - .5; }, { passive: true });

  function scrollProgress() {
    const max = document.documentElement.scrollHeight - innerHeight;
    return max > 0 ? clamp(scrollY / max, 0, 1) : 0;
  }
  function target(p) {
    let a = stops[0], b = stops[stops.length - 1];
    for (let i = 0; i < stops.length - 1; i++) if (p >= stops[i].at && p <= stops[i + 1].at) { a = stops[i]; b = stops[i + 1]; break; }
    const t = b.at > a.at ? ease(clamp((p - a.at) / (b.at - a.at), 0, 1)) : 0;
    tgtPos.lerpVectors(a.pos, b.pos, t); tgtLook.lerpVectors(a.look, b.look, t);
    dimT = lerp(a.dim || 0, b.dim || 0, t);
  }

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    // على الشاشات الطويلة (موبايل) نبعد شوية عشان المكتب كله يبان
    camera.zoom = w / h < .8 ? .62 : 1; camera.updateProjectionMatrix();
  }
  addEventListener('resize', () => { resize(); placeStops(); }); resize();

  let visible = true, last = performance.now(), t0 = last, raf = 0;
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible) { last = performance.now(); loop(); } });

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; const t = (now - t0) / 1000;
    target(scrollProgress());
    const k = 1 - Math.pow(.0016, dt); // نعومة الحركة
    camPos.lerp(tgtPos, k); camLook.lerp(tgtLook, k);
    mouseP.x = lerp(mouseP.x, mouseP.tx, k); mouseP.y = lerp(mouseP.y, mouseP.ty, k);
    dim = lerp(dim, dimT, k);
    // الشاشات الأضيق من 16:10 الكاميرا بترجع لورا شوية عشان المكتب ما يتقصّش
    const f = camera.aspect >= .8 ? clamp(1.55 / camera.aspect, 1, 1.35) : 1;
    camera.position.set(camLook.x + (camPos.x - camLook.x) * f + mouseP.x * .35, camLook.y + (camPos.y - camLook.y) * f - mouseP.y * .2, camLook.z + (camPos.z - camLook.z) * f);
    camera.lookAt(camLook);
    canvas.style.opacity = String(1 - dim);
    if (!reduce) {
      strip.offset.x = (t * .06) % 1;
      ring.material.color.setHSL((.95 + Math.sin(t * .8) * .05) % 1, .9, .6);
      glowV.material.opacity = .75 + Math.sin(t * .7) * .2; glowP.material.opacity = .7 + Math.sin(t * .9 + 1) * .2;
      gifts.forEach((s) => { const u = s.userData; u.y += u.v * dt; if (u.y > 3) u.y = -.2; s.position.set(u.x + Math.sin(t * .6 + u.ph) * .08, u.y, u.z); s.material.opacity = clamp(Math.min(u.y + .2, 3 - u.y) * 1.4, 0, .9); });
      keys.forEach((kk) => { const u = kk.userData; const a = u.a + t * u.sp; kk.position.set(Math.cos(a) * u.r, u.y + Math.sin(t * 1.3 + u.a) * .03, Math.sin(a) * u.r * .6 + .12); kk.rotation.set(Math.sin(t + u.a) * .2, -a * .3, 0); });
      phoneGlow.intensity = 1.1 + Math.sin(t * 2) * .4;
    }
    renderer.render(scene, camera);
  }
  function loop() { cancelAnimationFrame(raf); const step = (now) => { if (!visible) return; frame(now); raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); }
  loop();
  const api = { renderer, scene, camera, stops, V: THREE.Vector3 };
  if (/[?&]debug3d/.test(location.search)) window.__site3d = api; // للتظبيط بس
  return api;
}
