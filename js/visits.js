/*
 * The visitor counter, in our own booking app: no cookies, nothing stored
 * on the visitor's device and nothing that identifies them, so no consent
 * bar is needed. The app counts a visitor once a day and shows it all on
 * its Website page.
 *
 * Sent: the page, the site or ad link that brought the visitor, and these
 * clicks: book_click (Check availability, the booking calendar),
 * whatsapp_click, email_click and search_dates (the date search). The
 * booking calendar counts its own steps: dates picked, payment started.
 */
(function () {
  var URL_ = 'https://book.scarboroughgetaways.com/book/visit';

  function send(kind, extra) {
    try {
      var msg = { k: kind, p: location.pathname };
      for (var k in extra) msg[k] = extra[k];
      var body = JSON.stringify(msg);
      if (navigator.sendBeacon) navigator.sendBeacon(URL_, new Blob([body], { type: 'text/plain' }));
      else fetch(URL_, { method: 'POST', body: body, mode: 'no-cors', keepalive: true });
    } catch (e) { /* never in a visitor's way */ }
  }

  var qs = new URLSearchParams(location.search);
  send('pageview', {
    r: document.referrer,
    us: qs.get('utm_source'), um: qs.get('utm_medium'), uc: qs.get('utm_campaign'),
    g: qs.get('gclid') ? 1 : null, f: qs.get('fbclid') ? 1 : null,
  });

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('book.scarboroughgetaways.com') !== -1 || /#stay$/.test(href)) send('book_click');
    else if (href.indexOf('wa.me/') !== -1) send('whatsapp_click');
    else if (href.indexOf('mailto:') === 0) send('email_click');
  }, true);

  document.addEventListener('submit', function (e) {
    if (e.target.closest && e.target.closest('.dates')) send('search_dates');
  }, true);
})();
