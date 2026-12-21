/*
 * Cookie consent and Google Analytics.
 *
 * Google Consent Mode v2: analytics and ad storage are denied by default,
 * and Google's script is only loaded after a visitor presses Accept.
 * Decline loads nothing. The choice is kept on this device for 12 months,
 * then asked again. "Cookie settings" in the footer shows the banner
 * again; declining after accepting deletes Google's cookies.
 *
 * GA_ID is the site's measurement ID (G-…, Google Analytics: Admin, Data
 * streams). While it is empty there is nothing to consent to: no banner,
 * no script. The visitor counter (js/visits.js) uses no cookies and is
 * not part of this.
 */
(function () {
  var GA_ID = 'G-V8Q83PL2ES';
  var KEY = 'sg-consent';
  var YEAR = 365 * 86400000;
  if (!GA_ID) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });

  var loaded = false;
  function loadGoogle() {
    if (loaded) return;
    loaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_ID);
  }

  /** The visitor's answer, if given in the last 12 months: 'accepted' or 'declined'. */
  function answer() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY) || 'null');
      return c && c.at && Date.now() - new Date(c.at).getTime() < YEAR ? c.choice : null;
    } catch (e) { return null; }
  }

  function clearGoogleCookies() {
    var host = location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^_ga(_|$)|^_gid$|^_gat/.test(name)) return;
      [host, '.' + host, ''].forEach(function (d) {
        document.cookie = name + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  function choose(choice) {
    var before = answer();
    try { localStorage.setItem(KEY, JSON.stringify({ choice: choice, at: new Date().toISOString() })); } catch (e) { /* asked again next time */ }
    if (choice === 'accepted') {
      gtag('consent', 'update', { analytics_storage: 'granted' });
      loadGoogle();
    } else {
      gtag('consent', 'update', { analytics_storage: 'denied' });
      if (before === 'accepted') clearGoogleCookies();
    }
    hide();
  }

  var banner = null;
  function show() {
    if (banner) return;
    banner = document.createElement('section');
    banner.className = 'cc-banner';
    banner.setAttribute('aria-label', 'Cookie consent');
    var p = document.createElement('p');
    p.appendChild(document.createTextNode('We use cookies to analyse site traffic and improve your experience. By clicking “Accept”, you consent to our use of cookies. '));
    var link = document.createElement('a');
    link.href = '/privacy/';
    link.textContent = 'Privacy policy';
    p.appendChild(link);
    var actions = document.createElement('div');
    actions.className = 'cc-actions';
    [['Decline', 'declined'], ['Accept', 'accepted']].forEach(function (b) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = b[1] === 'accepted' ? 'btn' : 'btn ghost';
      btn.textContent = b[0];
      btn.onclick = function () { choose(b[1]); };
      actions.appendChild(btn);
    });
    banner.appendChild(p);
    banner.appendChild(actions);
    document.body.appendChild(banner);
  }
  function hide() { if (banner) { banner.remove(); banner = null; } }

  // "Cookie settings" in the footer: ask again.
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-cookie-settings]');
    if (!t) return;
    e.preventDefault();
    show();
  });

  function start() {
    document.querySelectorAll('[data-cookie-settings]').forEach(function (e) { e.hidden = false; });
    var a = answer();
    if (a === 'accepted') { gtag('consent', 'update', { analytics_storage: 'granted' }); loadGoogle(); }
    else if (!a) show();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();

  // Besides page views, these clicks (only counted once accepted).
  function track(name, params) { if (loaded) gtag('event', name, params || {}); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var where = { link_text: (a.textContent || '').trim().slice(0, 60), page: location.pathname };
    if (href.indexOf('book.scarboroughgetaways.com') !== -1 || /#stay$/.test(href)) track('book_click', where);
    else if (href.indexOf('wa.me/') !== -1) track('whatsapp_click', where);
    else if (href.indexOf('mailto:') === 0) track('email_click', where);
  }, true);
})();
