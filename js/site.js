(function () {
  // Nav turns solid once past the hero
  var nav = document.querySelector('.nav');
  var sticky = document.querySelector('.sticky');
  var hero = document.querySelector('.hero');
  var booking = document.getElementById('booking');
  function onScroll() {
    var y = window.scrollY, h = hero ? hero.offsetHeight - 80 : 0;
    if (nav) nav.classList.toggle('solid', y > h);
    if (sticky) {
      var b = booking ? booking.getBoundingClientRect() : null;
      var inBooking = b && b.top < window.innerHeight && b.bottom > 0;
      sticky.classList.toggle('on', y > h && !inBooking);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Lightbox gallery
  var btns = [].slice.call(document.querySelectorAll('.gallery button'));
  if (btns.length) {
    var lb = document.createElement('div');
    lb.className = 'lb';
    lb.innerHTML = '<img alt=""><button class="x" aria-label="Close">×</button><button class="p" aria-label="Previous">‹</button><button class="n" aria-label="Next">›</button><div class="c"></div>';
    document.body.appendChild(lb);
    var img = lb.querySelector('img'), cap = lb.querySelector('.c'), i = 0;
    function show(n) {
      i = (n + btns.length) % btns.length;
      var b = btns[i], t = b.querySelector('img');
      img.src = b.getAttribute('data-full'); img.alt = t.alt;
      cap.textContent = (i + 1) + ' / ' + btns.length + (t.alt ? ' — ' + t.alt : '');
      lb.classList.add('on'); document.body.style.overflow = 'hidden';
    }
    function close() { lb.classList.remove('on'); document.body.style.overflow = ''; }
    btns.forEach(function (b, n) { b.addEventListener('click', function () { show(n); }); });
    lb.querySelector('.x').onclick = close;
    lb.querySelector('.p').onclick = function (e) { e.stopPropagation(); show(i - 1); };
    lb.querySelector('.n').onclick = function (e) { e.stopPropagation(); show(i + 1); };
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('on')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(i - 1);
      if (e.key === 'ArrowRight') show(i + 1);
    });
  }

  // Booking iframe reports its height
  // If the calendar has not reported in a few seconds after the page loads (blocked or
  // slow), show a button to the booking page instead of an empty space. A late report
  // brings the calendar back.
  var frame = document.getElementById('sg-booking');
  var fallback = document.getElementById('sg-fallback');
  if (frame) {
    var reported = false;
    window.addEventListener('message', function (e) {
      if (e.origin !== 'https://book.scarboroughgetaways.com') return;
      var d = e.data || {};
      if (d.type !== 'sg-booking-height') return;
      reported = true;
      if (fallback) fallback.hidden = true;
      frame.style.visibility = '';
      frame.style.height = (Number(d.height) + 8) + 'px';
    });
    window.addEventListener('load', function () {
      setTimeout(function () {
        if (reported || !fallback) return;
        frame.style.visibility = 'hidden';
        frame.style.height = '0';
        fallback.hidden = false;
      }, 5000);
    });
  }
})();
