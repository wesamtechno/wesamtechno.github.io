// حركة صفحة اللينكات (الخلفية، زرار نسخ اللينك، الظهور). ثابت ومش بيتغير من المحرر.
(function () {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(() => document.body.classList.add('shown'), 2200);
  addEventListener('pageshow', (e) => { // رجوع بزرار Back
    if (e.persisted) document.body.classList.add('shown');
    if (document.scrollingElement) document.scrollingElement.scrollLeft = 0;
  });

  // ---------------- زرار نسخ اللينك ----------------
  const toast = document.getElementById('toast');
  document.getElementById('share').addEventListener('click', async () => {
    const url = location.origin + location.pathname.replace(/index\.html$/, '');
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ title: document.title, url }); return; }
      await navigator.clipboard.writeText(url);
    } catch (e) { /* المستخدم قفل نافذة المشاركة أو النسخ مش مسموح */ return; }
    toast.classList.add('on'); setTimeout(() => toast.classList.remove('on'), 1600);
  });

  // ---------------- فيديو الخلفية (لو موجود) ----------------
  const vid = document.getElementById('bgv');
  if (vid) {
    const snd = document.getElementById('snd');
    const tryPlay = () => { const p = vid.play(); if (p && p.catch) p.catch(() => {}); };
    tryPlay();
    document.addEventListener('visibilitychange', () => { if (document.hidden) vid.pause(); else tryPlay(); });
    addEventListener('pageshow', tryPlay);
    if (snd) snd.addEventListener('click', () => { vid.muted = !vid.muted; snd.classList.toggle('on', !vid.muted); snd.setAttribute('aria-pressed', String(!vid.muted)); if (!vid.muted) tryPlay(); });
  }

  // ---------------- هدايا وقلوب طايرة في الخلفية ----------------
  const cv = document.getElementById('fx');
  const ctx = cv && cv.getContext('2d');
  if (!ctx || reduce || vid) { if (cv) cv.remove(); return; } // مع الفيديو مفيش داعي للإيموجي
  const EM = ['❤️', '🌹', '🎁', '⭐', '💎', '🎮', '🔥', '👑'];
  let W = 0, H = 0, dpr = 1, parts = [], last = 0, running = true;
  const sprites = {};
  function sprite(e) { // نرسم كل إيموجي مرة واحدة بس عشان الأداء
    if (sprites[e]) return sprites[e];
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'); x.font = '48px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, 32, 36);
    return (sprites[e] = c);
  }
  function spawn(y) {
    return { x: Math.random() * W, y: y ?? H + 40, s: 14 + Math.random() * 20, v: 12 + Math.random() * 26, w: Math.random() * Math.PI * 2, a: .18 + Math.random() * .3, e: EM[Math.floor(Math.random() * EM.length)] };
  }
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(34, Math.max(14, W * H / 38000)));
    parts = Array.from({ length: n }, () => spawn(Math.random() * H));
  }
  function frame(t) {
    if (!running) return;
    const dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.y -= p.v * dt; p.w += dt * .9;
      if (p.y < -40) Object.assign(p, spawn());
      ctx.globalAlpha = p.a;
      ctx.drawImage(sprite(p.e), p.x + Math.sin(p.w) * 18 - p.s / 2, p.y - p.s / 2, p.s, p.s);
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  addEventListener('resize', size, { passive: true });
  document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) { last = 0; requestAnimationFrame(frame); } });
  size(); requestAnimationFrame(frame);
})();
