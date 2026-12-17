(function () {
  'use strict';
  var html = document.documentElement;
  html.classList.add('js');

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- ظهور العناصر عند السكرول ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var revObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach(function (el) { revObserver.observe(el); });
  }

  /* ---------- الأرقام اللي بتعد ---------- */
  var nums = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    if (reduce) { el.textContent = String(target); return; }
    var start = null;
    var dur = 1100;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) window.requestAnimationFrame(step);
      else el.textContent = String(target);
    }
    window.requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var numObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          numObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    nums.forEach(function (el) { numObserver.observe(el); });
  }

  /* ---------- الهيدر ---------- */
  var header = document.getElementById('header');
  var sticky = document.getElementById('stickyCta');
  var contact = document.getElementById('contact');

  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (header) header.classList.toggle('scrolled', y > 8);
    if (sticky) {
      var show = y > 380;
      if (contact) {
        var r = contact.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.85) show = false;
      }
      sticky.classList.toggle('show', show);
    }
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(function () { onScroll(); ticking = false; });
    }
  }, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ---------- تشغيل الريل بالضغط بس (عشان الموقع يفضل سريع) ---------- */
  var reel = document.getElementById('reel');
  if (reel) {
    var facade = reel.querySelector('.reel-facade');
    if (facade) {
      facade.addEventListener('click', function () {
        var base = reel.getAttribute('data-src') || '';
        var frame = document.createElement('iframe');
        frame.src = base + (base.indexOf('?') > -1 ? '&' : '?') + 'autoplay=1';
        frame.title = 'ريل من صفحة تِك ستور';
        frame.setAttribute('loading', 'eager');
        frame.setAttribute('allow', 'autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share');
        frame.setAttribute('allowfullscreen', 'true');
        frame.setAttribute('scrolling', 'no');
        reel.innerHTML = '';
        reel.appendChild(frame);
      });
    }
  }

  /* ---------- تنقّل ناعم مع مساحة الهيدر ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var id = a.getAttribute('href');
    if (!id || id === '#') return;
    var el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    var top = el.getBoundingClientRect().top + window.pageYOffset - 76;
    window.scrollTo({ top: top < 0 ? 0 : top, behavior: reduce ? 'auto' : 'smooth' });
    if (history.replaceState) history.replaceState(null, '', id);
  });
})();
