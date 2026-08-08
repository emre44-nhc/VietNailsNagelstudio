/* Viet Nails — kleine Helfer: Menü, Einblenden, Öffnungsstatus */
(function () {
  'use strict';

  /* ---- Mobiles Menü ---- */
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('hauptnavigation');

  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!open));
      burger.setAttribute('aria-label', open ? 'Menü öffnen' : 'Menü schließen');
      nav.classList.toggle('is-open', !open);
    });

    // Nach Klick auf einen Anker schließen
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && window.innerWidth < 900) {
        burger.setAttribute('aria-expanded', 'false');
        burger.setAttribute('aria-label', 'Menü öffnen');
        nav.classList.remove('is-open');
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        burger.setAttribute('aria-expanded', 'false');
        nav.classList.remove('is-open');
        burger.focus();
      }
    });
  }

  /* ---- Header bekommt beim Scrollen eine Trennlinie ---- */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-stuck', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---- Einblenden beim Scrollen ---- */
  var items = document.querySelectorAll('.reveal');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var siblings = Array.prototype.slice.call(el.parentElement.children);
        var i = Math.min(siblings.indexOf(el), 5);
        el.style.transitionDelay = (i * 70) + 'ms';
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    items.forEach(function (el) { io.observe(el); });
  }

  /* ---- Öffnungszeiten: heutigen Tag markieren, Status im Hero ---- */
  var HOURS = {
    0: null,            // Sonntag geschlossen
    1: [540, 1140], 2: [540, 1140], 3: [540, 1140], 4: [540, 1140], 5: [540, 1140],
    6: [540, 1080]      // Samstag bis 18 Uhr
  };

  var now = new Date();
  var day = now.getDay();
  var minutes = now.getHours() * 60 + now.getMinutes();

  var todayRow = document.querySelector('.hours__table tr[data-day="' + day + '"]');
  if (todayRow) todayRow.classList.add('is-today');

  var dot = document.getElementById('status-dot');
  var text = document.getElementById('status-text');
  var today = HOURS[day];

  if (dot && text) {
    if (today && minutes >= today[0] && minutes < today[1]) {
      text.textContent = 'Heute geöffnet bis ' + Math.floor(today[1] / 60) + ' Uhr';
    } else {
      dot.classList.add('is-closed');
      // nächsten geöffneten Tag suchen
      var names = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
      if (today && minutes < today[0]) {
        text.textContent = 'Heute ab ' + Math.floor(today[0] / 60) + ' Uhr geöffnet';
      } else {
        for (var i = 1; i <= 7; i++) {
          var next = (day + i) % 7;
          if (HOURS[next]) {
            text.textContent = 'Wieder ' + (i === 1 ? 'morgen' : 'am ' + names[next]) +
              ' ab ' + Math.floor(HOURS[next][0] / 60) + ' Uhr';
            break;
          }
        }
      }
    }
  }
})();
