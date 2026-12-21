(function () {
  'use strict';

  // Small-screen menu
  var nav = document.querySelector('.nav');
  var menu = document.querySelector('.menu');
  if (nav && menu) {
    menu.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('ul a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('open'); });
    });
  }

  // "Book" in the header opens a short list of the two houses
  var bookmenu = document.querySelector('.bookmenu');
  if (bookmenu) {
    var bookbtn = bookmenu.querySelector('button');
    var setBook = function (open) {
      bookmenu.classList.toggle('open', open);
      bookbtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    bookbtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setBook(!bookmenu.classList.contains('open'));
    });
    document.addEventListener('click', function (e) {
      if (!bookmenu.contains(e.target)) setBook(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && bookmenu.classList.contains('open')) { setBook(false); bookbtn.focus(); }
    });
  }

  // Dates bar: pass the chosen dates to the booking calendar and scroll to it
  var dates = document.querySelector('.dates form');
  var frame = document.getElementById('sg-booking');
  if (dates) {
    var ci = dates.querySelector('[name=arrival]');
    var co = dates.querySelector('[name=departure]');
    var today = new Date().toISOString().slice(0, 10);
    if (ci) ci.min = today;
    if (ci && co) ci.addEventListener('change', function () { co.min = ci.value || today; });
    dates.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = '';
      if (ci && ci.value) q += '&check_in=' + ci.value;
      if (co && co.value) q += '&check_out=' + co.value;
      var target = dates.getAttribute('data-target');
      if (frame && q) {
        var base = frame.getAttribute('data-src') || frame.src;
        frame.setAttribute('data-src', base);
        frame.src = base + q;
      }
      var wa = document.getElementById('wa-enquire');
      if (wa && ci && ci.value && co && co.value) {
        wa.href = wa.getAttribute('data-href').replace('...%20to%20...', ci.value + '%20to%20' + co.value);
      }
      if (target) {
        var el = document.querySelector(target);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  // Carousels: arrows scroll one slide
  document.querySelectorAll('.carousel').forEach(function (c) {
    var track = c.querySelector('.track');
    if (!track) return;
    c.querySelectorAll('.arrow').forEach(function (b) {
      b.addEventListener('click', function () {
        var first = track.firstElementChild;
        var w = first ? first.getBoundingClientRect().width + 10 : 600;
        track.scrollBy({ left: b.classList.contains('next') ? w : -w, behavior: 'smooth' });
      });
    });
  });

  // Read more on the story
  document.querySelectorAll('.readmore').forEach(function (b) {
    var target = document.getElementById(b.getAttribute('aria-controls'));
    if (!target) return;
    b.addEventListener('click', function () {
      var clipped = target.classList.toggle('clip');
      b.textContent = clipped ? 'Read more' : 'Read less';
      b.setAttribute('aria-expanded', clipped ? 'false' : 'true');
    });
  });

  // Lightbox over every element with data-full
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-full]'));
  if (items.length) {
    var lb = document.createElement('div');
    lb.className = 'lb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-label', 'Photograph');
    lb.innerHTML = '<button class="x" aria-label="Close">×</button><button class="p" aria-label="Previous photograph">‹</button><img alt=""><button class="n" aria-label="Next photograph">›</button>';
    document.body.appendChild(lb);
    var img = lb.querySelector('img');
    var i = 0;
    var show = function (k) {
      i = (k + items.length) % items.length;
      img.src = items[i].getAttribute('data-full');
      var thumb = items[i].querySelector('img');
      img.alt = thumb ? thumb.alt : '';
      lb.classList.add('on');
      document.body.style.overflow = 'hidden';
    };
    var hide = function () {
      lb.classList.remove('on');
      document.body.style.overflow = '';
    };
    items.forEach(function (b, k) { b.addEventListener('click', function () { show(k); }); });
    lb.querySelector('.x').addEventListener('click', hide);
    lb.querySelector('.p').addEventListener('click', function () { show(i - 1); });
    lb.querySelector('.n').addEventListener('click', function () { show(i + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) hide(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('on')) return;
      if (e.key === 'Escape') hide();
      if (e.key === 'ArrowLeft') show(i - 1);
      if (e.key === 'ArrowRight') show(i + 1);
    });
  }

  // Booking calendar: size the frame from the booking page, or fall back to a link
  var fallback = document.getElementById('sg-fallback');
  if (frame) {
    var reported = false;
    window.addEventListener('message', function (e) {
      if (e.origin !== 'https://book.scarboroughgetaways.com') return;
      var d = e.data || {};
      if (d.type !== 'sg-booking-height') return;
      reported = true;
      if (fallback) fallback.hidden = true;
      // Wording that depends on there being a calendar (.when-cal / .when-nocal)
      document.documentElement.classList.add('has-cal');
      if (frame.parentNode) frame.parentNode.classList.remove('pending');
      frame.style.visibility = '';
      frame.style.height = (Number(d.height) + 8) + 'px';
    });
    window.addEventListener('load', function () {
      setTimeout(function () {
        if (reported || !fallback) return;
        frame.style.visibility = 'hidden';
        frame.style.height = '0';
        frame.style.minHeight = '0';
        fallback.hidden = false;
      }, 5000);
    });
  }

  // Guest reviews: the latest five-star ones from the booking app, in place
  // of the quotes written into the page. Those stay whenever the app cannot
  // be reached or has too few, so the section is never empty.
  var BOOK = 'https://book.scarboroughgetaways.com/book/';
  var HOUSE = { 'the-loft': 'Scarborough Loft', 'hill-top-lodge': 'Hilltop Lodge' };
  document.querySelectorAll('.quotes[data-reviews]').forEach(function (box) {
    var slugs = box.getAttribute('data-reviews').split(/\s+/).filter(Boolean);
    var want = box.querySelectorAll('.quote').length || 3;
    var both = slugs.length > 1;
    Promise.all(slugs.map(function (slug) {
      return fetch(BOOK + slug + '/reviews?limit=' + want)
        .then(function (r) { return r.ok ? r.json() : { reviews: [] }; })
        .then(function (j) { return (j.reviews || []).map(function (rv) { rv.house = HOUSE[slug] || ''; return rv; }); })
        .catch(function () { return []; });
    })).then(function (lists) {
      // Taken in turn from each house, newest first, so the home page shows both.
      var picked = [];
      for (var i = 0; picked.length < want && lists.some(function (l) { return l[i]; }); i++) {
        lists.forEach(function (l) { if (l[i] && picked.length < want) picked.push(l[i]); });
      }
      if (picked.length < want) return;
      box.textContent = '';
      picked.forEach(function (rv) {
        var fig = document.createElement('figure');
        fig.className = 'quote';
        var p = document.createElement('p');
        p.textContent = '\u201C' + rv.text + '\u201D';
        var cite = document.createElement('cite');
        cite.textContent = [rv.name, both ? rv.house : rv.platform, rv.date].filter(Boolean).join(' \u00B7 ');
        fig.appendChild(p);
        fig.appendChild(cite);
        box.appendChild(fig);
      });
    });
  });
})();
