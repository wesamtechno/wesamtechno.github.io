// بيبني صفحة اللينكات (index.html) من البيانات (links.json).
// بيستخدمه محرر الصفحة (wesam/edit) عشان المعاينة والحفظ، وبيستخدمه سكربت tools/site_links/pages/build.js.
// أمان: كل كلام بيتعمله escape، وأي لينك مش http/https/mailto/tel/مسار داخلي بيتحوّل لـ "#".
(function (root) {
  'use strict';

  const ICONS = {
    bell: 'M12 22a2.5 2.5 0 0 0 2.4-2H9.6a2.5 2.5 0 0 0 2.4 2Zm7-6v-5a7 7 0 0 0-5.5-6.8v-.7a1.5 1.5 0 0 0-3 0v.7A7 7 0 0 0 5 11v5l-2 2v1h18v-1l-2-2Z',
    telegram: 'M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-5 9.2-8.3c.4-.4-.1-.6-.6-.2L6.2 13.1l-4.9-1.5c-1.1-.3-1.1-1.1.2-1.6L20.6 2.6c.9-.3 1.7.2 1.3 1.7Z',
    users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7.5 0a3.5 3.5 0 1 0-1.4-6.7A5.9 5.9 0 0 1 16 7c0 1.4-.3 2.6-.9 3.7.4.2.9.3 1.4.3ZM9 13c-4 0-7 2-7 4.5V20h14v-2.5C16 15 13 13 9 13Zm8.5.2c.6.9 1 2 1 3.3V20H22v-2.5c0-2.2-2-3.8-4.5-4.3Z',
    discord: 'M20.3 4.4A19 19 0 0 0 15.6 3l-.6 1.2a17.6 17.6 0 0 0-6 0L8.4 3a19 19 0 0 0-4.7 1.4C.7 8.9 0 13.2.3 17.5a19.3 19.3 0 0 0 5.8 2.9l1.2-1.9c-.7-.2-1.3-.5-1.9-.9l.5-.4a13.7 13.7 0 0 0 12.2 0l.5.4c-.6.4-1.2.7-1.9.9l1.2 1.9a19.2 19.2 0 0 0 5.8-2.9c.4-5-.8-9.3-3.4-13.1ZM8.3 14.9c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4Zm7.4 0c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4Z',
    youtube: 'M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .6 12a31 31 0 0 0 .4 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .4-4.8 31 31 0 0 0-.4-4.8ZM9.8 15.1V8.9l5.7 3.1-5.7 3.1Z',
    gamepad: 'M7 7h10a5 5 0 0 1 4.9 6l-.9 4.2a2.6 2.6 0 0 1-4.5 1.2L14.3 16H9.7l-2.2 2.4A2.6 2.6 0 0 1 3 17.2L2.1 13A5 5 0 0 1 7 7Zm-.6 3v1.4H5v1.6h1.4v1.4H8V13h1.4v-1.6H8V10H6.4Zm10.1 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm-2 2a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z',
    bag: 'M6 7V6a6 6 0 0 1 12 0v1h3l-1.5 15h-15L3 7h3Zm2 0h8V6a4 4 0 0 0-8 0v1Z',
    tiktok: 'M16.6 3c.3 2.2 1.7 3.7 3.9 3.9v3.1a7 7 0 0 1-3.9-1.2v6.1A5.9 5.9 0 1 1 10.7 9v3.2a2.8 2.8 0 1 0 2 2.7V3h3.9Z',
    kick: 'M3 3h5.5v5H11V5.5h2.5V3H19v6.5h-2.5V12h-2.5v1h2.5v2.5H19V21h-5.5v-2.5H11V16H8.5v5H3V3Z',
    twitch: 'M4 2 2.5 5.5V20h5v2.5h2.8L13 20h4l5-5V2H4Zm16 12-3 3h-4.5l-2.7 2.6V17H6V4h14v10ZM15.5 7.5h-2v5h2v-5Zm-5 0h-2v5h2v-5Z',
    facebook: 'M14 8.5V6.6c0-.9.6-1.1 1-1.1h2.6V1.6L14 1.5c-4 0-4.9 3-4.9 4.9v2.1H6.8v4h2.3v10H14v-10h3.3l.4-4H14Z',
    instagram: 'M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4Zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0ZM16.5 2h-9A5.5 5.5 0 0 0 2 7.5v9A5.5 5.5 0 0 0 7.5 22h9a5.5 5.5 0 0 0 5.5-5.5v-9A5.5 5.5 0 0 0 16.5 2Zm3.7 14.5a3.7 3.7 0 0 1-3.7 3.7h-9a3.7 3.7 0 0 1-3.7-3.7v-9a3.7 3.7 0 0 1 3.7-3.7h9a3.7 3.7 0 0 1 3.7 3.7v9Z',
    whatsapp: 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z',
    mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm0 2v.5l8 5.5 8-5.5V6H4Zm16 2.9-7.4 5.1a1 1 0 0 1-1.2 0L4 8.9V18h16V8.9Z',
    link: 'M10.6 13.4a1 1 0 0 0 1.4 0l4-4a3 3 0 0 0-4.2-4.2l-1.5 1.5 1.4 1.4 1.5-1.5a1 1 0 0 1 1.4 1.4l-4 4a1 1 0 0 0 0 1.4Zm2.8-2.8a1 1 0 0 0-1.4 0l-4 4a3 3 0 0 0 4.2 4.2l1.5-1.5-1.4-1.4-1.5 1.5a1 1 0 0 1-1.4-1.4l4-4a1 1 0 0 0 0-1.4Z',
    heart: 'M12 21s-7.5-4.6-9.6-9.2C.8 8.3 2.7 4.5 6.4 4.5c2.1 0 3.5 1.2 4.1 2.3h3c.6-1.1 2-2.3 4.1-2.3 3.7 0 5.6 3.8 4 7.3C19.5 16.4 12 21 12 21Z',
    gift: 'M20 7h-2.2A3 3 0 0 0 12 3.8 3 3 0 0 0 6.2 7H4a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1Zm-5-2a1 1 0 0 1 0 2h-2V6a1 1 0 0 1 1-1h1ZM9 5h1a1 1 0 0 1 1 1v1H9a1 1 0 0 1 0-2Zm2 15H6v-8h5v8Zm0-10H5V9h6v1Zm7 10h-5v-8h5v8Zm1-10h-6V9h6v1Z',
    star: 'm12 2 3 6.6 7 .7-5.3 4.8 1.6 7L12 17.5 5.7 21l1.6-7L2 9.3l7-.7L12 2Z',
    globe: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm6.9 9h-3a15 15 0 0 0-1.3-6 8 8 0 0 1 4.3 6ZM12 4c.9 1.2 1.7 3.6 1.9 7h-3.8c.2-3.4 1-5.8 1.9-7ZM9.4 5a15 15 0 0 0-1.3 6h-3a8 8 0 0 1 4.3-6Zm-4.3 8h3a15 15 0 0 0 1.3 6 8 8 0 0 1-4.3-6ZM12 20c-.9-1.2-1.7-3.6-1.9-7h3.8c-.2 3.4-1 5.8-1.9 7Zm2.6-1a15 15 0 0 0 1.3-6h3a8 8 0 0 1-4.3 6Z',
  };
  // أسامي الأيقونات بالعربي للمحرر
  const ICON_NAMES = { bell: 'جرس', weso: 'Weso', telegram: 'تليجرام', users: 'ناس', discord: 'ديسكورد', youtube: 'يوتيوب', gamepad: 'ألعاب', bag: 'متجر', tiktok: 'تيك توك', kick: 'كيك', twitch: 'تويتش', facebook: 'فيسبوك', instagram: 'إنستجرام', whatsapp: 'واتساب', mail: 'إيميل', link: 'لينك', heart: 'قلب', gift: 'هدية', star: 'نجمة', globe: 'موقع' };

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function safeUrl(u) {
    u = String(u || '').trim();
    if (/^(https?:\/\/|mailto:|tel:)/i.test(u)) return u;
    if (/^(\/(?![\/\\])|\.\.\/)[^\s]*$/.test(u)) return u; // مسار داخلي بس (مش //موقع-تاني)
    return '#';
  }
  const safeColor = (c, d) => (/^#[0-9a-f]{3,8}$/i.test(String(c || '')) ? c : d);
  const icon = (k) => `<svg viewBox="0 0 24 24"><path d="${ICONS[k] || ICONS.link}"/></svg>`;
  const GO = '<span class="go"><svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg></span>';
  // الكلام اللي تحت الزرار: لو شكله لينك (إنجليزي من غير مسافات) يتكتب من الشمال لليمين
  const isDomain = (s) => /^[a-z0-9.\-/@_:]+$/i.test(String(s || '').trim());

  function linkHtml(l, i) {
    const style = l.style === 'hot' ? ' hot' : l.style === 'app' ? ' app' : '';
    const acc = style ? '' : `;--accent:${safeColor(l.color, '#7c6cff')}`;
    const ico = l.icon === 'weso' ? '<img src="/media/weso-logo.svg" alt="" width="34" height="34">' : icon(l.icon);
    const tag = l.tag ? ` <span class="tag">${esc(l.tag)}</span>` : '';
    const sub = l.sub ? `<small${isDomain(l.sub) ? ' class="dom"' : ''}>${esc(l.sub)}</small>` : '';
    const ext = /^https?:/i.test(safeUrl(l.url)) ? ' target="_blank" rel="noopener"' : '';
    return `    <a class="link${style}" style="--i:${i}${acc}" href="${esc(safeUrl(l.url))}"${ext}>
${style === ' hot' ? '      <span class="pulse"></span>\n' : ''}      <span class="ico">${ico}</span>
      <span class="txt"><b>${esc(l.title)}${tag}</b>${sub}</span>
      ${GO}
    </a>`;
  }
  function socialHtml(s) {
    const lbl = esc(s.label || ICON_NAMES[s.icon] || '');
    const ext = /^https?:/i.test(safeUrl(s.url)) ? ' target="_blank" rel="noopener"' : '';
    return `      <a class="soc" style="--c:${safeColor(s.color, '#ffffff')}" href="${esc(safeUrl(s.url))}"${ext} aria-label="${lbl}" title="${lbl}">${icon(s.icon)}</a>`;
  }

  // اسم الصفحة في اللينك (weso.live/<slug>): حروف إنجليزي صغيرة وأرقام وشرطة بس
  const safeSlug = (s) => (/^[a-z0-9][a-z0-9-]{1,29}$/.test(String(s || '')) ? s : 'wesam');
  const ASSET_V = '2';
  const VIDEO_RX = /^bg\.(mp4|webm)$/;
  const SND = '<button class="snd" id="snd" type="button" aria-label="صوت الفيديو" aria-pressed="false"><svg class="off-i" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3Zm13.6 3 2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4-2.7-2.7Z"/></svg><svg class="on-i" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3Zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4ZM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6Z"/></svg></button>';

  function render(d, opts) {
    const slug = safeSlug((opts && opts.slug) || d.slug);
    const own = slug === 'wesam';
    const ASSETS = '/wesam/'; // الشكل والحركة مشتركين بين كل الصفحات
    const p = d.profile || {};
    const name = p.name || 'Weso Gaming';
    const v = ASSET_V; // رقم نسخة الشكل والحركة: زوّده لما page.css أو page.js يتغيروا
    const links = (d.links || []).filter((l) => l.on !== false && l.title);
    const socials = (d.socials || []).filter((s) => s.on !== false && s.url);
    const title = `${name} | كل لينكاتي`;
    const desc = p.description || `كل لينكات ${name} في مكان واحد.`;
    const url = `https://weso.live/${slug}/`;
    const avatarFile = /^avatar\.(webp|png|jpg)$/.test(p.avatar || '') ? p.avatar : 'avatar.webp';
    const ogImg = own ? 'https://weso.live/wesam/og.jpg' : url + avatarFile;
    const bg = d.bg || {};
    const video = VIDEO_RX.test(bg.video || '') ? bg.video : '';
    const dim = Math.min(0.85, Math.max(0.2, Number(bg.dim) || 0.55));
    const head = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="${d.closed ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="profile">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="weso.live">
<meta property="og:locale" content="ar_EG">
<meta property="og:image" content="${esc(ogImg)}">
${own ? '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n' : ''}<meta property="og:image:alt" content="${esc(name)}: كل لينكاتي في مكان واحد">
<meta name="twitter:card" content="${own ? 'summary_large_image' : 'summary'}">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:image" content="${esc(ogImg)}">
<meta name="theme-color" content="#070912">
<link rel="icon" type="image/png" href="${own ? 'icon.png' : esc(avatarFile)}">
<link rel="apple-touch-icon" href="${own ? 'icon.png' : esc(avatarFile)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@500;700;800&family=Changa:wght@700;800&display=swap">
<link rel="stylesheet" href="${ASSETS}page.css?v=${v}">
<!-- الصفحة دي بتتعمل أوتوماتيك من links.json (المحرر: weso.live/wesam/edit). ما تعدّلهاش بإيدك. -->
</head>`;
    if (d.closed) {
      return head + `
<body>
<div class="bg" aria-hidden="true"><div class="blob a"></div><div class="blob b"></div><div class="vignette"></div></div>
<main class="closed"><div><h1>الصفحة دي مش متاحة دلوقتي</h1><p>ارجع تاني بعدين.</p><a href="https://weso.live/">weso.live</a></div></main>
</body>
</html>
`;
    }
    return head + `
<body${video ? ' class="has-video"' : ''}>
<div class="bg" aria-hidden="true">
${video ? `  <video class="bgv" id="bgv" src="${esc(video)}?v=${esc(bg.v || 1)}" autoplay muted loop playsinline preload="auto"></video>
  <div class="dimmer" style="--dim:${dim}"></div>` : `  <div class="blob a"></div><div class="blob b"></div><div class="blob c"></div>
  <div class="grid"></div>
  <canvas id="fx"></canvas>`}
  <div class="vignette"></div>
</div>
${video && bg.sound ? SND + '\n' : ''}
<button class="share" id="share" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 16a3 3 0 0 0-2.4 1.2l-6.7-3.4a3 3 0 0 0 0-1.6l6.7-3.4A3 3 0 1 0 15 7l-6.7 3.4a3 3 0 1 0 0 3.2L15 17a3 3 0 1 0 3-1Z"/></svg>انسخ اللينك</button>

<main class="page">
  <header class="profile">
    <div class="ava">
      <img src="${esc(avatarFile)}?v=${esc(p.avatarV || 1)}" alt="${esc(name)}" width="160" height="160">
${p.verified === false ? '' : '      <span class="badge" title="حساب موثّق"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 16.2 5.3 12l-1.4 1.4 5.6 5.6 11-11-1.4-1.4z"/></svg></span>\n'}    </div>
    <h1>${esc(name)}</h1>
${p.handle ? `    <div class="handle">@${esc(String(p.handle).replace(/^@/, ''))}</div>\n` : ''}${p.bio ? `    <p class="bio">${esc(p.bio)}</p>\n` : ''}  </header>

  <nav class="links" aria-label="لينكاتي">
${links.map(linkHtml).join('\n')}
  </nav>
${socials.length ? `
  <section class="follow">
    <h2>${esc(d.followTitle || 'تابعني في كل حتة')}</h2>
    <div class="socials">
${socials.map(socialHtml).join('\n')}
    </div>
  </section>
` : ''}
  <footer>${own ? `© ${esc(name)} · <a href="https://weso.live/" target="_blank" rel="noopener">weso.live</a>` : `معمولة بـ <a href="https://weso.live/" target="_blank" rel="noopener">weso.live</a> 💜`}</footer>
</main>
<div class="toast" id="toast" role="status" aria-live="polite">✓ اتنسخ اللينك</div>
<script src="${ASSETS}page.js?v=${v}" defer></script>
</body>
</html>
`;
  }

  // أسامي ممنوع تتاخد لصفحات الأصدقاء (فولدرات الموقع واللينكات القصيرة)
  const RESERVED = ['wesam', 'wesogaming', 'deck', 'js', 'privacy', 'vendor', 'next', 'k', 'guide', 'media', 'youtube', 'tiktok', 'discord', 'agency-discord', 'agency', 'alerts', 'kick', 'twitch', 'facebook', 'instagram', 'telegram', 'whatsapp', 'bot', 'links', 'edit', 'admin', 'api', 'assets', 'index', 'en', 'activate', 'robots', 'sitemap', 'cname', 'www', 'weso', 'library', 'store', 'shop', 'support', 'help', 'download', 'pricing', 'blog', 'app', 'login'];
  const api = { render, ICONS, ICON_NAMES, safeUrl, esc, safeSlug, RESERVED };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.WesoLinks = api;
})(typeof window !== 'undefined' ? window : globalThis);
