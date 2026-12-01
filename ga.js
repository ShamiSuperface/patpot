/* פִּטְפּוּט: Google Analytics 4 לתנועה לאתר בלבד.
   עקרונות:
   - רץ רק בעמודים הציבוריים ובמסך הכניסה, לפני כניסה למעון/אורח/מנהל.
   - לא רץ באפליקציה (TWA) ולא באתר שהותקן כאפליקציה: שם השימוש נמדד ב-Supabase.
   - אחרי כניסה GA מנוטרל לגמרי, כך שלא נשלח לגוגל שום דבר מתוך ממשק המעון.
   - נשלחת כתובת נקייה: דומיין + נתיב + פרמטרי utm בלבד.
   - בלי פרסום, בלי Google signals ובלי התאמה אישית של מודעות. */
(function () {
  'use strict';
  var GA_ID = 'G-NE8RCRR31R'; // Measurement ID של stream "אתר פטפוט". ריק = GA כבוי.
  var SESSKEY = 'patput-session';
  var TWAKEY = 'pitput-twa';

  function off() { if (GA_ID) window['ga-disable-' + GA_ID] = true; }
  window.pitputGA = { off: off, login: function () {} };
  if (!GA_ID || !/^G-[A-Z0-9]+$/.test(GA_ID)) return;
  if (location.hostname !== 'pitput.education') return;

  // אפליקציה: TWA מגיע עם referrer של android-app בטעינה הראשונה; נשמר לכל הסשן.
  var inApp = false;
  try {
    if (/^android-app:\/\//.test(document.referrer)) sessionStorage.setItem(TWAKEY, '1');
    inApp = sessionStorage.getItem(TWAKEY) === '1';
  } catch (e) {}
  try { if (window.matchMedia && matchMedia('(display-mode: standalone)').matches) inApp = true; } catch (e) {}
  if (navigator.standalone) inApp = true;
  if (inApp) { off(); return; }

  // כבר מחוברים (מעון, אורח או מנהל): לא טוענים בכלל.
  try { if (localStorage.getItem(SESSKEY)) { off(); return; } } catch (e) {}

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

  // נקרא מהאפליקציה ברגע הכניסה: אירוע אחד בלי פרטי מעון, ואז ניתוק.
  window.pitputGA.login = function (kind) {
    if (kind !== 'org' && kind !== 'guest') { off(); return; }
    gtag('event', 'login', { method: kind === 'org' ? 'daycare' : 'guest', transport_type: 'beacon', event_callback: off, event_timeout: 1000 });
    setTimeout(off, 1200);
  };
  window.pitputGA.off = off;

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(s);
})();
