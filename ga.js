/* פִּטְפּוּט: Google Analytics 4 לתנועה לאתר בלבד.
   עקרונות:
   - רץ רק בעמודים הציבוריים ובמסך הכניסה, לפני כניסה למעון/אורח/מנהל.
   - לא רץ באפליקציה (TWA) ולא באתר שהותקן כאפליקציה: שם השימוש נמדד ב-Supabase.
   - אחרי כניסה GA מנוטרל לגמרי, כך שלא נשלח לגוגל שום דבר מתוך ממשק המעון.
   - נשלחת כתובת נקייה: דומיין + נתיב + פרמטרי utm בלבד.
   - בלי פרסום, בלי Google signals ובלי התאמה אישית של מודעות.
   - הסכמה: GA נטען רק אחרי "אישור" בחלון ההסכמה. לפני כן לא נטען שום סקריפט של גוגל ולא נוצרות עוגיות.
     הבחירה נשמרת ב-localStorage ‏(pitput-consent), ואפשר לשנות אותה בקישור href="#cookie-settings". */
(function () {
  'use strict';
  var GA_ID = 'G-NE8RCRR31R'; // Measurement ID של stream "אתר פטפוט". ריק = GA כבוי.
  var SESSKEY = 'patput-session';
  var TWAKEY = 'pitput-twa';
  var CKEY = 'pitput-consent';

  function off() { if (GA_ID) window['ga-disable-' + GA_ID] = true; }
  function hideLinks() {
    try {
      var st = document.createElement('style');
      st.textContent = 'a[href="#cookie-settings"]{display:none!important}';
      document.head.appendChild(st);
    } catch (e) {}
  }
  window.pitputGA = { off: off, login: function () {}, consent: function () {} };
  if (!GA_ID || !/^G-[A-Z0-9]+$/.test(GA_ID)) { hideLinks(); return; }
  if (location.hostname !== 'pitput.education') { hideLinks(); return; }

  // אפליקציה: TWA מגיע עם referrer של android-app בטעינה הראשונה; נשמר לכל הסשן.
  var inApp = false;
  try {
    if (/^android-app:\/\//.test(document.referrer)) sessionStorage.setItem(TWAKEY, '1');
    inApp = sessionStorage.getItem(TWAKEY) === '1';
  } catch (e) {}
  try { if (window.matchMedia && matchMedia('(display-mode: standalone)').matches) inApp = true; } catch (e) {}
  if (navigator.standalone) inApp = true;
  if (inApp) { off(); hideLinks(); return; }

  // כבר מחוברים (מעון, אורח או מנהל): לא טוענים בכלל.
  try { if (localStorage.getItem(SESSKEY)) { off(); hideLinks(); return; } } catch (e) {}

  var loaded = false;
  function getChoice() {
    try { var c = JSON.parse(localStorage.getItem(CKEY) || 'null'); return c && (c.v === 'yes' || c.v === 'no') ? c.v : null; } catch (e) { return null; }
  }
  function setChoice(v) {
    try { localStorage.setItem(CKEY, JSON.stringify({ v: v, t: new Date().toISOString().slice(0, 10) })); } catch (e) {}
  }
  function clearCookies() {
    var host = location.hostname, doms = ['', host, '.' + host];
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (!/^_ga/.test(n)) return;
      doms.forEach(function (d) {
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  function load() {
    if (loaded) return;
    loaded = true;
    if (GA_ID) window['ga-disable-' + GA_ID] = false;
    var path = location.pathname;
    var q = new URLSearchParams(location.search), clean = new URLSearchParams();
    q.forEach(function (v, k) { if (/^utm_(source|medium|campaign|term|content|id)$/.test(k)) clean.set(k, v.slice(0, 100)); });
    var qs = clean.toString();
    var pageLocation = location.origin + path + (qs ? '?' + qs : '');

    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', GA_ID, {
      page_location: pageLocation,
      page_referrer: document.referrer ? document.referrer.split(/[?#]/)[0] : '',
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });

    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }

  // חלון ההסכמה
  var box = null, lastFocus = null;
  function closeBox() {
    if (!box) return;
    box.parentNode && box.parentNode.removeChild(box);
    box = null;
    try { if (lastFocus && lastFocus.focus) lastFocus.focus(); } catch (e) {}
  }
  function choose(v) {
    setChoice(v);
    closeBox();
    if (v === 'yes') load();
    else { off(); clearCookies(); }
  }
  function css() {
    if (document.getElementById('pp-consent-css')) return;
    var st = document.createElement('style');
    st.id = 'pp-consent-css';
    st.textContent =
      '#pp-consent{position:fixed;z-index:2147483000;left:12px;right:12px;bottom:12px;margin:0 auto;max-width:520px;box-sizing:border-box;' +
      'background:#fff;color:#23223A;border-radius:28px 28px 28px 10px;padding:18px 20px 16px;box-shadow:0 10px 30px rgba(35,34,58,.22),inset 0 0 0 2px rgba(35,34,58,.18);' +
      'font-family:Assistant,Arial,sans-serif;font-size:16px;line-height:1.55;text-align:right;direction:rtl}' +
      '#pp-consent h2{margin:0 0 6px;font-family:Rubik,Arial,sans-serif;font-weight:800;font-size:19px;line-height:1.3}' +
      '#pp-consent p{margin:0 0 12px}' +
      '#pp-consent a{color:#0B6E73;font-weight:700}' +
      '#pp-consent .pp-row{display:flex;gap:10px}' +
      '#pp-consent button{flex:1 1 0;min-height:50px;border-radius:999px;border:2px solid #23223A;background:#fff;color:#23223A;' +
      'font-family:Rubik,Arial,sans-serif;font-weight:800;font-size:18px;cursor:pointer}' +
      '#pp-consent button:focus-visible{outline:3px solid #0B6E73;outline-offset:2px}';
    document.head.appendChild(st);
  }
  function showBox() {
    if (box || !document.body) return;
    css();
    lastFocus = document.activeElement;
    box = document.createElement('div');
    box.id = 'pp-consent';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-labelledby', 'pp-consent-t');
    box.setAttribute('aria-describedby', 'pp-consent-d');
    box.innerHTML =
      '<h2 id="pp-consent-t">מדידת תנועה לאתר</h2>' +
      '<p id="pp-consent-d">נשמח להשתמש ב-Google Analytics כדי להבין מאיפה מגיעים לאתר ואילו עמודים נקראים. המדידה שומרת עוגיות בדפדפן, ופועלת רק לפני הכניסה לשירות. ' +
      'אפשר לשנות את הבחירה בכל עת בקישור "הגדרות עוגיות". <a href="/privacy/#analytics">פרטים במדיניות הפרטיות</a></p>' +
      '<div class="pp-row"><button type="button" data-v="yes">אישור</button><button type="button" data-v="no">דחייה</button></div>';
    box.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button[data-v]');
      if (b) choose(b.getAttribute('data-v'));
    });
    document.body.appendChild(box);
  }
  function whenReady(fn) {
    if (document.body) fn(); else document.addEventListener('DOMContentLoaded', fn);
  }

  // קישור "הגדרות עוגיות" בכל מקום בעמוד, גם במסכים שנבנים אחרי הטעינה
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#cookie-settings"]');
    if (!a) return;
    e.preventDefault();
    showBox();
  });

  // נקרא מהאפליקציה ברגע הכניסה: אירוע אחד בלי פרטי מעון (רק אם אושרה מדידה), ואז ניתוק.
  window.pitputGA.login = function (kind) {
    closeBox();
    hideLinks();
    if (!loaded || (kind !== 'org' && kind !== 'guest')) { off(); return; }
    window.gtag('event', 'login', { method: kind === 'org' ? 'daycare' : 'guest', transport_type: 'beacon', event_callback: off, event_timeout: 1000 });
    setTimeout(off, 1200);
  };
  window.pitputGA.off = off;
  window.pitputGA.consent = function () { whenReady(showBox); };

  var choice = getChoice();
  if (choice === 'yes') load();
  else if (choice === 'no') off();
  else whenReady(showBox);
})();
