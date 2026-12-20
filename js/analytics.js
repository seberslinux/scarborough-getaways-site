/*
 * Google Analytics 4, only for visitors who say yes.
 *
 * Nothing is loaded and no cookie is set until a visitor presses "Accept"
 * on the bar at the bottom of the page. "No thanks" is remembered too, so
 * the bar is asked once. Set GA_ID to the site's measurement ID (G-…,
 * from Google Analytics: Admin, Data streams); while it is empty this
 * file does nothing at all.
 *
 * Besides page views it records:
 *   book_click       a link or button to the booking page or calendar
 *   whatsapp_click   a WhatsApp link
 *   email_click      an email link
 *   search_dates     the date search on a house page
 *   select_dates     dates picked in the booking calendar (from the frame)
 *   begin_checkout   the guest went on to pay (from the frame)
 */
(function () {
  var GA_ID = '';
  var KEY = 'sg-analytics';
  if (!GA_ID) return;

  var answer = null;
  try { answer = localStorage.getItem(KEY); } catch (e) { /* private mode: ask each visit */ }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  var started = false;

  function start() {
    if (started) return;
    started = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_ID, { anonymize_ip: true });
  }

  function track(name, params) { if (started) gtag('event', name, params || {}); }

  function remember(value) { try { localStorage.setItem(KEY, value); } catch (e) { /* not kept */ } }

  function ask() {
    var bar = document.createElement('div');
    bar.className = 'consent';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Analytics');
    var p = document.createElement('p');
    p.textContent = 'May we count your visit with Google Analytics? It tells us how guests find us. Nothing is stored until you say yes.';
    var yes = document.createElement('button');
    yes.className = 'btn';
    yes.type = 'button';
    yes.textContent = 'Accept';
    var no = document.createElement('button');
    no.className = 'btn ghost';
    no.type = 'button';
    no.textContent = 'No thanks';
    var buttons = document.createElement('div');
    buttons.appendChild(no);
    buttons.appendChild(yes);
    bar.appendChild(p);
    bar.appendChild(buttons);
    document.body.appendChild(bar);
    yes.addEventListener('click', function () { remember('yes'); bar.remove(); start(); });
    no.addEventListener('click', function () { remember('no'); bar.remove(); });
  }

  if (answer === 'yes') start();
  else if (answer !== 'no') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ask);
    else ask();
  }

  // Clicks on booking, WhatsApp and email links, wherever they are on the page.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var where = { link_text: (a.textContent || '').trim().slice(0, 60), page: location.pathname };
    if (href.indexOf('book.scarboroughgetaways.com') !== -1 || href === '#stay' || href === '#book') track('book_click', where);
    else if (href.indexOf('wa.me/') !== -1) track('whatsapp_click', where);
    else if (href.indexOf('mailto:') === 0) track('email_click', where);
  }, true);

  // The date search above the calendar on each house page.
  document.addEventListener('submit', function (e) {
    if (e.target.closest && e.target.closest('.dates')) track('search_dates', { page: location.pathname });
  }, true);

  // The booking calendar is a frame from book.scarboroughgetaways.com; it
  // says when a guest picks dates and when they go on to pay.
  window.addEventListener('message', function (e) {
    if (e.origin !== 'https://book.scarboroughgetaways.com') return;
    var d = e.data || {};
    if (d.type !== 'sg-booking-event') return;
    if (d.name === 'select_dates') track('select_dates', { house: d.house, nights: d.nights });
    if (d.name === 'begin_checkout') track('begin_checkout', { house: d.house, nights: d.nights, value: d.value, currency: 'ZAR', plan: d.plan });
  });
})();
