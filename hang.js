/* דף תוכנית לתלייה: עמוד A4 לכל פעילות, עם שלבים גדולים, משפטים לומר ו-QR.
   pitputHang.print(items, day) בונה את העמודים, מתאים את גודל הטקסט ופותח הדפסה. */
(function () {
  var COLORS = { change: '#FFE3EC', breakfast: '#FFF1C2', lunch: '#FFE1CC', art: '#ECE4FF', socio: '#D8F3EA', build: '#DDF0FB', book: '#FCE9D6', yard: '#E4F6D8' };
  var NUMS = ['#FF6B57', '#FFC93C', '#6FC3E8', '#B49CFF', '#7ED9B8'];
  // ספארי לא תמיד מכבד שוליים אפס ב-@page, לכן שם העמוד קטן יותר ונשאר בתוך השוליים.
  var safari = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Safari/.test(navigator.userAgent) && !/Chrom|Android/.test(navigator.userAgent));
  var box = safari ? { w: 184, h: 260, pad: 0, m: '10mm' } : { w: 210, h: 296.5, pad: 10, m: '0' };
  var CSS = '@page{size:A4 portrait;margin:' + box.m + '}' +
    '@media screen{#hang{position:fixed;top:0;left:-9999px;visibility:hidden;pointer-events:none}}' +
    '@media print{html,body{background:#fff !important;margin:0 !important;padding:0 !important;height:auto !important;min-height:0 !important}body>*:not(#hang){display:none !important}#hang,#hang *{visibility:visible !important}}' +
    '#hang{direction:rtl;font-family:Rubik,Arial,sans-serif;font-weight:700;color:#1A1A1A;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    '#hang *{box-sizing:border-box;margin:0;padding:0}#hang img{display:block}' +
    '#hang .pg{width:' + box.w + 'mm;height:' + box.h + 'mm;padding:' + box.pad + 'mm;margin:0 auto;display:flex;flex-direction:column;gap:5mm;overflow:hidden;background:#fff;break-after:page;break-inside:avoid}' +
    '#hang .pg:last-child{break-after:auto}' +
    '#hang .hd{flex:none;height:47mm;border-radius:12mm 12mm 12mm 26mm;padding:5mm 8mm;display:flex;align-items:center;gap:5mm}' +
    '#hang .hd img{width:28mm;height:28mm;flex:none}#hang .hd div{flex:1;min-width:0}' +
    '#hang .hd h1{height:26mm;line-height:1.1;font-weight:800;white-space:nowrap;display:flex;align-items:center}#hang .hd p{height:8mm;line-height:1.2;white-space:nowrap}' +
    '#hang .fit{min-height:0;overflow:hidden}' +
    '#hang .st{list-style:none;flex:1.5;display:flex;flex-direction:column;justify-content:space-evenly;line-height:1.15}' +
    '#hang .st li{display:flex;align-items:center;gap:5mm}#hang .st b{flex:none;width:19mm;height:19mm;border-radius:50%;border:1.6mm solid;display:flex;align-items:center;justify-content:center;font-size:36pt;font-weight:800}#hang .st span{flex:1;min-width:0}' +
    '#hang .say{flex:1;border:1.2mm solid #FF6B57;border-radius:10mm;padding:3mm 7mm;display:flex;flex-direction:column;min-height:0}#hang .say h2{font-size:22pt;line-height:1.2;color:#C2410C;flex:none}' +
    '#hang .ph{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;line-height:1.12;font-weight:800}' +
    '#hang .ft{display:flex;align-items:center;gap:5mm;flex:none;font-size:15pt;line-height:1.3}#hang .ft .qr{width:27mm;height:27mm}#hang .ft div{flex:1}#hang .ft small{display:block;font-size:12.5pt;font-weight:500}' +
    '#hang .ft strong{display:flex;align-items:center;gap:2mm;font-size:19pt;font-weight:800}#hang .ft strong img{width:12mm;height:12mm}';

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function page(it, day) {
    return '<section class="pg"><header class="hd" style="background:' + (COLORS[it.sp] || '#FFF1C2') + '"><img src="/img/sp-' + esc(it.sp) + '.svg" alt=""><div><h1 class="fit" data-max="66">' + esc(it.t) + '</h1><p class="fit" data-max="17">' + esc(it.where) + ' · ' + esc(it.day || day) + '</p></div></header>' +
      '<ol class="st fit" data-max="44">' + it.steps.map(function (s, i) { return '<li><b style="border-color:' + NUMS[i % NUMS.length] + '">' + (i + 1) + '</b><span>' + esc(s) + '</span></li>'; }).join('') + '</ol>' +
      '<div class="say"><h2>מה אומרים?</h2><div class="ph fit" data-max="58">' + it.ph.map(function (p) { return '<p>״' + esc(p) + '״</p>'; }).join('') + '</div></div>' +
      '<footer class="ft"><img class="qr" src="/img/qr.svg" alt=""><div>סורקים ומגיעים לפעילויות נוספות<small>pitput.education</small></div><strong><img src="/img/logo.svg" alt="">פִּטְפּוּט</strong></footer></section>';
  }

  // הגודל הגדול ביותר שנכנס למסגרת בלי גלישה.
  function fit(el) {
    var lo = 8, hi = +el.getAttribute('data-max'), h, m;
    el.style.fontSize = lo + 'pt';
    h = el.getBoundingClientRect().height;
    while (hi - lo > 0.25) {
      m = (lo + hi) / 2; el.style.fontSize = m + 'pt';
      if (el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1 && el.getBoundingClientRect().height <= h + 1) lo = m; else hi = m;
    }
    el.style.fontSize = lo + 'pt';
  }

  function clear() { ['hang', 'hang-css'].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); }); }

  function build(items, day) {
    clear();
    var css = document.createElement('style'); css.id = 'hang-css'; css.textContent = CSS; document.head.appendChild(css);
    var root = document.createElement('div'); root.id = 'hang'; root.setAttribute('aria-hidden', 'true');
    root.innerHTML = items.map(function (it) { return page(it, day); }).join('');
    document.body.appendChild(root);
    var fonts = document.fonts ? Promise.all(['500', '700', '800'].map(function (w) { return document.fonts.load(w + ' 40px Rubik', 'אב12ab'); })) : Promise.resolve();
    var imgs = Promise.all([].map.call(root.querySelectorAll('img'), function (i) { return i.decode ? i.decode().catch(function () {}) : null; }));
    var limit = new Promise(function (r) { setTimeout(r, 3000); });
    return Promise.race([Promise.all([fonts, imgs]).catch(function () {}), limit]).then(function () { [].forEach.call(root.querySelectorAll('.fit'), fit); });
  }

  // הדפסה מתפריט הדפדפן במסך אחר: לא משאירים עמודים ישנים.
  window.addEventListener('beforeprint', function () { if (!document.querySelector('.print-card')) clear(); });

  window.pitputHang = { build: build, clear: clear, print: function (items, day) { return build(items, day).then(function () { window.print(); }); } };
})();
